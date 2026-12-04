import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/server/app';
import {
  DS160_STEPS,
  evaluateFullApplication,
  isQuestionVisible,
} from '../src/shared/ds160Schema';
import { buildCeacTransferBundle, toCeacAsciiUppercase, toCeacDateFormat } from '../src/shared/ceacMapping';

describe('VisaFácil — Motor DS-160, Correspondencia CEAC y Seguridad Multi-tenant', () => {
  it('1. Verifica que cada pregunta del esquema tiene ID único, versión, validaciones y correspondencia CEAC oficial', () => {
    const seenIds = new Set<string>();
    for (const step of DS160_STEPS) {
      expect(['GROUPED', 'SINGLE_COMPLEX']).toContain(step.mode);
      for (const q of step.questions) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);
        expect(q.version).toBe('DS160-2026.1');
        expect(q.ceacMapping.ceacSelectorId).toMatch(/^ctl00_SiteContentPlaceHolder_/);
        expect(q.ceacMapping.officialQuestionEn.length).toBeGreaterThan(2);
      }
    }
    expect(seenIds.size).toBeGreaterThan(35);
  });

  it('2. Evalúa visibilidad condicional sin ocultar preguntas obligatorias base', () => {
    const otherSurnameQ = DS160_STEPS.flatMap((s) => s.questions).find((q) => q.id === 'otherSurnames')!;
    expect(isQuestionVisible(otherSurnameQ, { otherNamesUsed: 'NO' })).toBe(false);
    expect(isQuestionVisible(otherSurnameQ, { otherNamesUsed: 'SI' })).toBe(true);

    const spouseQ = DS160_STEPS.flatMap((s) => s.questions).find((q) => q.id === 'spouseFullName')!;
    expect(isQuestionVisible(spouseQ, { maritalStatus: 'SOLTERO' })).toBe(false);
    expect(isQuestionVisible(spouseQ, { maritalStatus: 'CASADO' })).toBe(true);
  });

  it('3. Distingue entre errores comprobables (ERROR) y advertencias para revisión humana (WARNING)', () => {
    const evaluation = evaluateFullApplication({
      birthDate: '1995-05-10',
      passportIssueDate: '2024-06-01',
      passportExpiryDate: '2023-06-01', // Error comprobable: vence antes de expedición
      nationality: 'MEX',
      passportCountry: 'ESP', // Advertencia: nacionalidad distinta a país emisor
    });

    const expiryError = evaluation.errors.find((e) => e.code === 'PASSPORT_EXPIRY_BEFORE_ISSUE');
    expect(expiryError).toBeDefined();
    expect(expiryError?.severity).toBe('ERROR');

    const mismatchWarning = evaluation.warnings.find((w) => w.code === 'NATIONALITY_PASSPORT_MISMATCH');
    expect(mismatchWarning).toBeDefined();
    expect(mismatchWarning?.severity).toBe('WARNING');
  });

  it('4. Transforma valores para CEAC sin modificar las respuestas sustantivas originales del solicitante', () => {
    const originalAnswers = {
      surname: 'García Nuñez',
      givenNames: 'María José',
      birthDate: '1990-08-25',
      otherNamesUsed: 'NO',
    };
    const bundle = buildCeacTransferBundle('VF-2026-TEST01', originalAnswers);

    expect(originalAnswers.surname).toBe('García Nuñez'); // Intacto
    expect(toCeacAsciiUppercase(originalAnswers.surname)).toBe('GARCIA NUNEZ');
    expect(toCeacDateFormat(originalAnswers.birthDate)).toBe('25 AUG 1990');
    expect(bundle.autoSubmitEnabled).toBe(false);
    expect(bundle.captchaBypassEnabled).toBe(false);

    const surnameItem = bundle.items.find((i) => i.internalFieldId === 'surname');
    expect(surnameItem?.rawUserValue).toBe('García Nuñez');
    expect(surnameItem?.transformedCeacValue).toBe('GARCIA NUNEZ');
  });

  describe('API Backend: Autenticación, Guardado Automático con Conflictos y Aislamiento entre Usuarios/Agencias', () => {
    let tokenUserA = '';
    let tokenUserB = '';
    let tokenAgency1 = '';
    let tokenAgency2 = '';
    let appUserAId = '';
    let agency1Id = '';
    let appAgency1Id = '';

    const suffix = Date.now().toString().slice(-6);

    beforeAll(async () => {
      const resA = await request(app)
        .post('/api/auth/register')
        .send({
          email: `user.a.${suffix}@visafacil.test`,
          password: 'Password123!',
          fullName: 'Usuario Particular A',
          accountType: 'PERSONAL',
        });
      expect(resA.status).toBe(201);
      tokenUserA = resA.body.token;

      const resB = await request(app)
        .post('/api/auth/register')
        .send({
          email: `user.b.${suffix}@visafacil.test`,
          password: 'Password123!',
          fullName: 'Usuario Particular B',
          accountType: 'PERSONAL',
        });
      expect(resB.status).toBe(201);
      tokenUserB = resB.body.token;

      const resAg1 = await request(app)
        .post('/api/auth/register')
        .send({
          email: `agencia1.${suffix}@visafacil.test`,
          password: 'Password123!',
          fullName: 'Titular Agencia 1',
          accountType: 'AGENCY',
          agencyName: 'Agencia Uno S.A.',
        });
      expect(resAg1.status).toBe(201);
      tokenAgency1 = resAg1.body.token;
      agency1Id = resAg1.body.agency.id;

      const resAg2 = await request(app)
        .post('/api/auth/register')
        .send({
          email: `agencia2.${suffix}@visafacil.test`,
          password: 'Password123!',
          fullName: 'Titular Agencia 2',
          accountType: 'AGENCY',
          agencyName: 'Agencia Dos S.A.',
        });
      expect(resAg2.status).toBe(201);
      tokenAgency2 = resAg2.body.token;
    });

    it('5. Permite crear solicitud personal, guardar automáticamente y detectar conflicto 409 entre sesiones', async () => {
      const createRes = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({ visaCategory: 'B1/B2', clientFullName: 'Usuario Particular A' });

      expect(createRes.status).toBe(201);
      appUserAId = createRes.body.application.id;
      const rev1 = createRes.body.application.revision;

      // Primer guardado exitoso
      const save1 = await request(app)
        .put(`/api/applications/${appUserAId}/autosave`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({
          answers: { surname: 'PEREZ', givenNames: 'ANA' },
          currentStepIndex: 1,
          expectedRevision: rev1,
        });
      expect(save1.status).toBe(200);
      expect(save1.body.saved).toBe(true);
      expect(save1.body.revision).toBe(rev1 + 1);

      // Segundo guardado con expectedRevision desactualizado (simula otra sesión concurrente) -> debe devolver 409
      const conflictSave = await request(app)
        .put(`/api/applications/${appUserAId}/autosave`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({
          answers: { surname: 'PEREZ MODIFICADO EN SESION ANTIGUA' },
          expectedRevision: rev1,
        });
      expect(conflictSave.status).toBe(409);
      expect(conflictSave.body.code).toBe('REVISION_CONFLICT');
    });

    it('6. Impide que un usuario particular acceda o modifique el expediente de otro usuario (403 Forbidden)', async () => {
      const readAttempt = await request(app)
        .get(`/api/applications/${appUserAId}`)
        .set('Authorization', `Bearer ${tokenUserB}`);
      expect(readAttempt.status).toBe(403);

      const writeAttempt = await request(app)
        .put(`/api/applications/${appUserAId}/autosave`)
        .set('Authorization', `Bearer ${tokenUserB}`)
        .send({ answers: { surname: 'INTRUSO' } });
      expect(writeAttempt.status).toBe(403);
    });

    it('7. Garantiza aislamiento estricto entre Agencia 1 y Agencia 2 en el backend', async () => {
      const createAgApp = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${tokenAgency1}`)
        .send({
          agencyId: agency1Id,
          clientFullName: 'Cliente Exclusivo Agencia 1',
          visaCategory: 'B1/B2',
        });
      expect(createAgApp.status).toBe(201);
      appAgency1Id = createAgApp.body.application.id;

      // Agencia 2 intenta leer el panel de Agencia 1
      const crossAgencyDashboard = await request(app)
        .get(`/api/agencies/${agency1Id}`)
        .set('Authorization', `Bearer ${tokenAgency2}`);
      expect(crossAgencyDashboard.status).toBe(403);

      // Agencia 2 intenta abrir el expediente del cliente de Agencia 1
      const crossAgencyApp = await request(app)
        .get(`/api/applications/${appAgency1Id}`)
        .set('Authorization', `Bearer ${tokenAgency2}`);
      expect(crossAgencyApp.status).toBe(403);

      // Agencia 1 intenta asignar un estado engañoso no permitido ("APROBADA")
      const invalidStatus = await request(app)
        .patch(`/api/applications/${appAgency1Id}/status`)
        .set('Authorization', `Bearer ${tokenAgency1}`)
        .send({ status: 'VISA_APROBADA' });
      expect(invalidStatus.status).toBe(400);
    });

    it('8. Permite almacenar y descifrar respaldos documentales privados (AES-256-GCM)', async () => {
      const storeDoc = await request(app)
        .post(`/api/applications/${appUserAId}/documents`)
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({
          docType: 'PASSPORT_METADATA',
          fileName: 'pasaporte-nota.txt',
          contentText: 'FOLIO-SECRETO-998877',
        });
      expect(storeDoc.status).toBe(201);
      const docId = storeDoc.body.document.id;

      // Usuario B no puede descifrarlo
      const unauthorizedRead = await request(app)
        .get(`/api/applications/${appUserAId}/documents/${docId}`)
        .set('Authorization', `Bearer ${tokenUserB}`);
      expect(unauthorizedRead.status).toBe(403);

      // Usuario A puede descifrarlo
      const authorizedRead = await request(app)
        .get(`/api/applications/${appUserAId}/documents/${docId}`)
        .set('Authorization', `Bearer ${tokenUserA}`);
      expect(authorizedRead.status).toBe(200);
      expect(authorizedRead.body.document.contentText).toBe('FOLIO-SECRETO-998877');
    });
  });
});
