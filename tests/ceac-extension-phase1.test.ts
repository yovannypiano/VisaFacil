import { describe, it, expect, beforeAll, vi } from 'vitest';
import request from 'supertest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import { app } from '../src/server/app';
import {
  buildCeacPersonal1TransferPayload,
  buildPhase1TransferPayload,
  parseCeacDateParts,
  sanitizeCeacPassportNumber,
} from '../src/shared/ceacMapping';
import {
  executeCeacDomTransferPhase1,
  inspectCeacDomForPhase1,
} from '../src/shared/ceacDomEngine';
import { buildPdfSummaryDocument, buildPrintableSummaryHtml } from '../src/client/lib/pdfSummary';

/**
 * Construye un documento DOM simulado con los selectores exactos de CEAC (Personal Information 1 + Passport Information)
 * más un campo no relacionado y un botón de envío para comprobar todas las garantías de seguridad.
 */
function createMockCeacDom(includePassportField = true): JSDOM {
  const daysOptions = Array.from({ length: 31 }, (_, i) => {
    const d = String(i + 1).padStart(2, '0');
    return `<option value="${d}">${d}</option>`;
  }).join('');

  const monthsOptions = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
    .map((m) => `<option value="${m}">${m}</option>`)
    .join('');

  const passportHtml = includePassportField
    ? `<input id="ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM" name="ctl00$SiteContentPlaceHolder$FormView1$tbxPPT_NUM" type="text" value="" />`
    : '';

  const html = `<!DOCTYPE html>
  <html>
    <body>
      <form id="aspnetForm">
        <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_SURNAME" type="text" value="" />
        <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_GIVEN_NAME" type="text" value="" />
        <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay" name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBDay">
          <option value="">- Day -</option>
          ${daysOptions}
        </select>
        <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth" name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBMonth">
          <option value="">- Month -</option>
          ${monthsOptions}
        </select>
        <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear" name="ctl00$SiteContentPlaceHolder$FormView1$tbxDOBYear" type="text" value="" />
        ${passportHtml}
        <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxUNIDENTIFIED_FIELD" name="ctl00$SiteContentPlaceHolder$FormView1$tbxUNIDENTIFIED_FIELD" type="text" value="INTACT_ORIGINAL_VALUE" />
        <button id="ctl00_SiteContentPlaceHolder_UpdateButton3" type="submit">Submit / Sign</button>
      </form>
    </body>
  </html>`;

  return new JSDOM(html);
}

describe('PASO 3 — Pruebas Obligatorias de Integración VisaFácil ↔ DS-160 (Fase 1 con Datos Ficticios)', () => {
  let authToken = '';
  let testApplicationId = '';

  const FICTITIOUS_ANSWERS = {
    surname: 'TEST SURNAME',
    givenNames: 'TEST USER',
    birthDate: '1990-06-15', // 15/06/1990
    passportNumber: 'TEST123456',
  };

  beforeAll(async () => {
    const suffix = Date.now().toString().slice(-6);
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: `test.ext.${suffix}@visafacil.test`,
        password: 'Password123!',
        fullName: 'TEST USER FICTITIOUS',
        accountType: 'PERSONAL',
      });
    expect(regRes.status).toBe(201);
    authToken = regRes.body.token;

    const appRes = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        visaCategory: 'B1/B2',
        clientFullName: 'TEST USER',
        title: 'Solicitud Ficticia de Prueba Fase 1',
      });
    expect(appRes.status).toBe(201);
    testApplicationId = appRes.body.application.id;

    const saveRes = await request(app)
      .put(`/api/applications/${testApplicationId}/autosave`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        answers: FICTITIOUS_ANSWERS,
        currentStepIndex: 1,
      });
    expect(saveRes.status).toBe(200);
  });

  it('Prueba 1 y 2: Verifica que VisaFácil entrega los datos ficticios correctos y que la extensión recibe el paquete esperado mediante ticket efímero de un solo uso sin exponer JWT', async () => {
    const ticketRes = await request(app)
      .post(`/api/applications/${testApplicationId}/phase1-transfer-ticket`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(ticketRes.status).toBe(201);
    expect(ticketRes.body.ticketCode).toMatch(/^VFT-[A-F0-9]+$/);
    expect(ticketRes.body.phase1Payload.phase).toBe('PHASE_1_THREE_FIELDS');
    expect(ticketRes.body.phase1Payload.summary).toEqual({
      surname: 'TEST SURNAME',
      givenNames: 'TEST USER',
      birthDateFormatted: '15 JUN 1990',
      birthDateIso: '1990-06-15',
      passportNumber: 'TEST123456',
    });

    // La extensión canjea el ticket sin necesitar el JWT del usuario
    const redeemRes = await request(app)
      .post('/api/applications/redeem-transfer-ticket')
      .send({ ticketCode: ticketRes.body.ticketCode });

    expect(redeemRes.status).toBe(200);
    expect(redeemRes.body.phase1Payload.summary.givenNames).toBe('TEST USER');
    expect(redeemRes.body.phase1Payload.summary.passportNumber).toBe('TEST123456');

    // Verificar que el ticket es estrictamente de un solo uso (un segundo intento devuelve 404)
    const secondRedeem = await request(app)
      .post('/api/applications/redeem-transfer-ticket')
      .send({ ticketCode: ticketRes.body.ticketCode });
    expect(secondRedeem.status).toBe(404);
  });

  it('Prueba 3: Verifica que cada dato ficticio se asigna exactamente al campo oficial CEAC correspondiente', () => {
    const payload = buildPhase1TransferPayload('VF-TEST-01', FICTITIOUS_ANSWERS);
    const dom = createMockCeacDom(true);
    const doc = dom.window.document;

    const report = executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });
    expect(report.completedCount).toBe(6);
    expect(report.manualInterventionCount).toBe(0);

    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME') as HTMLInputElement).value
    ).toBe('TEST SURNAME');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME') as HTMLInputElement).value
    ).toBe('TEST USER');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay') as HTMLSelectElement).value
    ).toBe('15');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth') as HTMLSelectElement).value
    ).toBe('JUN');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear') as HTMLInputElement).value
    ).toBe('1990');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM') as HTMLInputElement).value
    ).toBe('TEST123456');
  });

  it('Prueba 4: Comprueba los formatos de fecha tanto desde DD/MM/YYYY (15/06/1990) como desde ISO (1990-06-15)', () => {
    const fromDmy = parseCeacDateParts('15/06/1990');
    const fromIso = parseCeacDateParts('1990-06-15');

    expect(fromDmy).not.toBeNull();
    expect(fromIso).not.toBeNull();
    expect(fromDmy).toEqual(fromIso);
    expect(fromDmy?.day).toBe('15');
    expect(fromDmy?.monthAbbr).toBe('JUN');
    expect(fromDmy?.year).toBe('1990');
    expect(fromDmy?.formattedCeac).toBe('15 JUN 1990');
  });

  it('Prueba 5: Comprueba que los ceros iniciales NO se pierden en el número de pasaporte (00123456) ni en el día de nacimiento (05/01/1985)', () => {
    const zeroAnswers = {
      surname: 'TEST ZERO',
      givenNames: 'USER ZERO',
      birthDate: '05/01/1985',
      passportNumber: '00123456',
    };

    expect(sanitizeCeacPassportNumber('00123456')).toBe('00123456');
    const payload = buildPhase1TransferPayload('VF-TEST-ZEROS', zeroAnswers);
    expect(payload.summary.passportNumber).toBe('00123456');

    const dom = createMockCeacDom(true);
    const doc = dom.window.document;
    executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });

    const pptInput = doc.getElementById(
      'ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM'
    ) as HTMLInputElement;
    const daySelect = doc.getElementById(
      'ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay'
    ) as HTMLSelectElement;

    expect(pptInput.value).toBe('00123456');
    expect(pptInput.value.startsWith('00')).toBe(true);
    expect(daySelect.value).toBe('05');
  });

  it('Prueba 6: Verifica que los campos no identificados se dejan intactos y que los campos de otra sección se reportan para intervención manual', () => {
    const payload = buildPhase1TransferPayload('VF-TEST-PARTIAL', FICTITIOUS_ANSWERS);
    // Simulamos que estamos en Personal Information 1 donde NO existe tbxPPT_NUM
    const dom = createMockCeacDom(false);
    const doc = dom.window.document;

    const report = executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });

    // 5 controles de Personal Information 1 completados, 1 control (Pasaporte) marcado como intervención manual
    expect(report.completedCount).toBe(5);
    expect(report.manualInterventionCount).toBe(1);

    const passportItem = report.items.find((i) => i.controlKey === 'passportNumber');
    expect(passportItem?.status).toBe('MANUAL_REQUIRED_NOT_ON_PAGE');

    // El campo no identificado en la página permanece con su valor original intacto
    const unrelatedInput = doc.getElementById(
      'ctl00_SiteContentPlaceHolder_FormView1_tbxUNIDENTIFIED_FIELD'
    ) as HTMLInputElement;
    expect(unrelatedInput.value).toBe('INTACT_ORIGINAL_VALUE');
  });

  it('Prueba 7: Comprueba que el usuario DEBE confirmar explícitamente la transferencia antes de escribir en cualquier campo', () => {
    const payload = buildPhase1TransferPayload('VF-TEST-CONFIRM', FICTITIOUS_ANSWERS);
    const dom = createMockCeacDom(true);
    const doc = dom.window.document;

    // 1. La vista previa (inspect) no modifica ningún campo
    const previewReport = inspectCeacDomForPhase1(doc, payload);
    expect(previewReport.mode).toBe('PREVIEW_ONLY');
    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME') as HTMLInputElement).value
    ).toBe('');

    // 2. Intentar transferir con userConfirmed: false lanza excepción y deja los campos vacíos
    expect(() =>
      executeCeacDomTransferPhase1(doc, payload, { userConfirmed: false })
    ).toThrow(/confirmación explícita del usuario/i);

    expect(
      (doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME') as HTMLInputElement).value
    ).toBe('');
  });

  it('Prueba 8: Verifica que la transferencia NUNCA envía ni firma la solicitud ni pulsa botones de submit', () => {
    const payload = buildPhase1TransferPayload('VF-TEST-NOSUBMIT', FICTITIOUS_ANSWERS);
    const dom = createMockCeacDom(true);
    const doc = dom.window.document;

    let formSubmitted = false;
    let submitBtnClicked = false;
    const form = doc.getElementById('aspnetForm') as HTMLFormElement;
    const submitBtn = doc.getElementById('ctl00_SiteContentPlaceHolder_UpdateButton3') as HTMLButtonElement;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      formSubmitted = true;
    });
    submitBtn.addEventListener('click', () => {
      submitBtnClicked = true;
    });

    const report = executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });

    expect(report.autoSubmitExecuted).toBe(false);
    expect(report.autoSignExecuted).toBe(false);
    expect(formSubmitted).toBe(false);
    expect(submitBtnClicked).toBe(false);
  });

  it('Prueba 9: Comprueba que no se exponen datos personales sensibles en la consola y que la extensión Manifest V3 cumple las reglas de seguridad', () => {
    const logSpy = vi.spyOn(console, 'log');
    const infoSpy = vi.spyOn(console, 'info');

    const payload = buildPhase1TransferPayload('VF-TEST-NOLOG', FICTITIOUS_ANSWERS);
    const dom = createMockCeacDom(true);
    inspectCeacDomForPhase1(dom.window.document, payload);
    executeCeacDomTransferPhase1(dom.window.document, payload, { userConfirmed: true });

    const allLoggedArgs = [...logSpy.mock.calls, ...infoSpy.mock.calls].flat().join(' ');
    expect(allLoggedArgs).not.toContain('TEST123456');
    expect(allLoggedArgs).not.toContain('TEST USER');

    logSpy.mockRestore();
    infoSpy.mockRestore();

    // Validar manifest.json de la extensión Chrome
    const manifestPath = path.resolve(process.cwd(), 'chrome-extension/manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.background?.service_worker).toBe('service-worker.js');
    expect(manifest.permissions).not.toContain('<all_urls>');
  });

  it('Prueba 10 (Personal 1 Completo): Verifica transferencia de toda la pantalla Personal Information 1 (incluyendo Telecode, Sexo, Estado civil, Nombre nativo y Lugar de nacimiento)', () => {
    const fullPersonal1Answers = {
      surname: 'GARCIA LOPEZ',
      givenNames: 'MARIA FERNANDA',
      fullNameNative: 'María Fernanda García López',
      otherNamesUsed: 'NO',
      hasTelecode: 'NO',
      sex: 'F',
      maritalStatus: 'SOLTERO',
      birthDate: '1992-05-14',
      birthCity: 'Guadalajara',
      birthState: 'Jalisco',
      birthCountry: 'MEX',
      passportNumber: 'G84920134',
    };

    const payload = buildCeacPersonal1TransferPayload('VF-PERSONAL1-TEST', fullPersonal1Answers);
    expect(payload.phase).toBe('PERSONAL_1_COMPLETE');

    const html = `<!DOCTYPE html><html><body><form id="aspnetForm">
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_SURNAME" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_GIVEN_NAME" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_FULL_NAME_NATIVE" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_FULL_NAME_NATIVE" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_cbexAPP_FULL_NAME_NATIVE_NA" type="checkbox" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames_0" name="ctl00$SiteContentPlaceHolder$FormView1$rblOtherNames" type="radio" value="Y" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames_1" name="ctl00$SiteContentPlaceHolder$FormView1$rblOtherNames" type="radio" value="N" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion_0" name="ctl00$SiteContentPlaceHolder$FormView1$rblTelecodeQuestion" type="radio" value="Y" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion_1" name="ctl00$SiteContentPlaceHolder$FormView1$rblTelecodeQuestion" type="radio" value="N" />
      <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_GENDER" name="ctl00$SiteContentPlaceHolder$FormView1$ddlAPP_GENDER">
        <option value="">- SELECT ONE -</option><option value="M">MALE</option><option value="F">FEMALE</option>
      </select>
      <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlMARITAL_STATUS" name="ctl00$SiteContentPlaceHolder$FormView1$ddlMARITAL_STATUS">
        <option value="">- SELECT ONE -</option><option value="S">SINGLE</option><option value="M">MARRIED</option>
      </select>
      <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay" name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBDay">
        <option value="">- Day -</option><option value="14">14</option>
      </select>
      <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth" name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBMonth">
        <option value="">- Month -</option><option value="MAY">MAY</option>
      </select>
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear" name="ctl00$SiteContentPlaceHolder$FormView1$tbxDOBYear" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_CITY" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_POB_CITY" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_ST_PROVINCE" name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_POB_ST_PROVINCE" type="text" />
      <select id="ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_POB_CNTRY" name="ctl00$SiteContentPlaceHolder$FormView1$ddlAPP_POB_CNTRY">
        <option value="">- SELECT ONE -</option><option value="MEX">MEXICO</option>
      </select>
    </form></body></html>`;

    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const report = executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });
    // 13 controles de Personal 1 completados en esa pantalla; los de Personal 2 y Pasaporte quedan para sus pantallas
    expect(report.completedCount).toBe(13);
    expect(report.manualInterventionCount).toBeGreaterThanOrEqual(1);

    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_FULL_NAME_NATIVE') as HTMLInputElement).value).toBe('María Fernanda García López');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_rblOtherNames_1') as HTMLInputElement).checked).toBe(true);
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_rblTelecodeQuestion_1') as HTMLInputElement).checked).toBe(true);
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_GENDER') as HTMLSelectElement).value).toBe('F');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_ddlMARITAL_STATUS') as HTMLSelectElement).value).toBe('S');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_CITY') as HTMLInputElement).value).toBe('GUADALAJARA');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_POB_ST_PROVINCE') as HTMLInputElement).value).toBe('JALISCO');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_ddlAPP_POB_CNTRY') as HTMLSelectElement).value).toBe('MEX');
  });

  it('Prueba 11 (Soporte multi-registro ctl01+): Genera y transfiere empleos, estudios, viajes, idiomas y países adicionales sin colisionar con ctl00', () => {
    const multiAnswers = {
      ...FICTITIOUS_ANSWERS,
      previouslyEmployed: 'SI',
      prevEmployerName: 'EMPRESA UNO',
      additionalPrevEmployers: JSON.stringify([
        {
          employerName: 'Empresa Dos S.A.',
          street: 'Av. Reforma 200',
          jobTitle: 'Coordinador',
          startDate: '2018-02-01',
          endDate: '2020-06-15',
          duties: 'Gestion de proyectos',
        },
      ]),
      attendedSecondaryOrHigher: 'SI',
      educSchoolName: 'UNIVERSIDAD UNO',
      additionalEducations: JSON.stringify([
        {
          schoolName: 'Preparatoria Dos',
          street: 'Calle Norte 10',
          courseOfStudy: 'Bachillerato',
          startDate: '2010-08-01',
          endDate: '2013-06-30',
        },
      ]),
      prevUsTravel: 'SI',
      prevUsVisitDate: '2023-05-10',
      prevUsVisitStayDays: '7',
      additionalPrevUsVisits: JSON.stringify([
        { visitDate: '2021-11-20', stayDays: '5' },
      ]),
      primaryLanguageSpoken: 'SPANISH',
      additionalLanguages: JSON.stringify([
        { language: 'ENGLISH' },
        { language: 'FRENCH' },
      ]),
      traveledLastFiveYears: 'SI',
      countryVisitedLastFiveYears: 'CAN',
      additionalCountriesVisited: JSON.stringify([
        { country: 'ESP' },
      ]),
    };

    const payload = buildCeacPersonal1TransferPayload('VF-MULTI-TEST', multiAnswers);

    const ctl01Emp = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlPrevEmpl_ctl01_tbEmployerName',
    );
    const ctl01Edu = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlEduc_ctl01_tbxSchoolName',
    );
    const ctl01Visit = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlPREV_US_VISIT_ctl01_tbxPREV_US_VISIT_LOS',
    );
    const ctl01Lang = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl01_tbxLANGUAGE_NAME',
    );
    const ctl02Lang = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl02_tbxLANGUAGE_NAME',
    );
    const ctl01Country = payload.controls.find(
      (c) => c.ceacId === 'ctl00_SiteContentPlaceHolder_FormView1_dtlCountriesVisited_ctl01_ddlCOUNTRIES_VISITED',
    );

    expect(ctl01Emp?.value).toBe('EMPRESA DOS SA');
    expect(ctl01Edu?.value).toBe('PREPARATORIA DOS');
    expect(ctl01Visit?.value).toBe('5');
    expect(ctl01Lang?.value).toBe('ENGLISH');
    expect(ctl02Lang?.value).toBe('FRENCH');
    expect(ctl01Country?.value).toBe('SPN');

    // Verificar en DOM que ctl00 y ctl01/ctl02 se llenan de forma independiente sin pisarse
    const html = `<!DOCTYPE html><html><body><form id="aspnetForm">
      <input id="ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl00_tbxLANGUAGE_NAME" name="ctl00$SiteContentPlaceHolder$FormView1$dtlLANGUAGES$ctl00$tbxLANGUAGE_NAME" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl01_tbxLANGUAGE_NAME" name="ctl00$SiteContentPlaceHolder$FormView1$dtlLANGUAGES$ctl01$tbxLANGUAGE_NAME" type="text" />
      <input id="ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl02_tbxLANGUAGE_NAME" name="ctl00$SiteContentPlaceHolder$FormView1$dtlLANGUAGES$ctl02$tbxLANGUAGE_NAME" type="text" />
    </form></body></html>`;

    const dom = new JSDOM(html);
    const doc = dom.window.document;
    const report = executeCeacDomTransferPhase1(doc, payload, { userConfirmed: true });

    expect(report.completedCount).toBe(3);
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl00_tbxLANGUAGE_NAME') as HTMLInputElement).value).toBe('SPANISH');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl01_tbxLANGUAGE_NAME') as HTMLInputElement).value).toBe('ENGLISH');
    expect((doc.getElementById('ctl00_SiteContentPlaceHolder_FormView1_dtlLANGUAGES_ctl02_tbxLANGUAGE_NAME') as HTMLInputElement).value).toBe('FRENCH');
  });

  it('Prueba 12 (Exportación PDF): Genera resumen imprimible con aviso oficial, multi-registro y escape XSS', () => {
    const html = buildPrintableSummaryHtml({
      applicationCode: 'VF-PDF-2026',
      title: 'Solicitud Turismo',
      clientFullName: 'María Fernanda García <script>alert(1)</script>',
      status: 'LISTA_PARA_REVISION',
      confirmedByApplicant: true,
      answers: {
        ...FICTITIOUS_ANSWERS,
        primaryLanguageSpoken: 'SPANISH',
        additionalLanguages: JSON.stringify([{ language: 'ENGLISH' }]),
      },
      generatedAt: '2026-12-02T12:00:00Z',
    });

    expect(html).toContain('VF-PDF-2026');
    expect(html).toContain('María Fernanda García');
    expect(html).toContain('No sustituye');
    expect(html).toContain('Visto bueno del solicitante');
    expect(html).toContain('Registro #2: Nombre del idioma: ENGLISH');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');

    // Verificar generación real de documento binario .pdf con jsPDF para descarga directa
    const pdfDoc = buildPdfSummaryDocument({
      applicationCode: 'VF-PDF-2026',
      title: 'Solicitud Turismo',
      clientFullName: 'María Fernanda García',
      status: 'LISTA_PARA_REVISION',
      confirmedByApplicant: true,
      answers: {
        ...FICTITIOUS_ANSWERS,
        primaryLanguageSpoken: 'SPANISH',
        additionalLanguages: JSON.stringify([{ language: 'ENGLISH' }]),
      },
      generatedAt: '2026-12-02T12:00:00Z',
    });
    const pdfRaw = pdfDoc.output();
    expect(pdfRaw.startsWith('%PDF-')).toBe(true);
    expect(pdfDoc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
  });
});
