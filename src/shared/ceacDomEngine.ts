/**
 * Motor determinista de identificación y transferencia DOM para el formulario DS-160 (CEAC).
 *
 * Soporta tanto la Fase 1 (3 grupos básicos) como la pantalla completa de «Personal Information 1»
 * (Apellidos, Nombres, Nombre nativo + N/A, Otros nombres, Telecode, Sexo, Estado civil,
 * Fecha de nacimiento, Ciudad, Estado/Provincia + N/A, País de nacimiento) más Número de pasaporte.
 *
 * Reglas de seguridad:
 * - Nunca identifica campos por posición visual.
 * - Verifica ID oficial CEAC, tipo de etiqueta (INPUT, SELECT o RADIO), atributo name y estado habilitado.
 * - Exige confirmación explícita del usuario (`userConfirmed: true`).
 * - Nunca modifica campos no identificados, nunca envía ni firma la solicitud y nunca imprime PII en consola.
 */

import { CeacPhase1ControlSpec, CeacPhase1TransferPayload } from './ceacMapping';

export type FieldTransferStatus =
  | 'READY_TO_FILL'
  | 'COMPLETED'
  | 'MANUAL_REQUIRED_NOT_ON_PAGE'
  | 'MANUAL_REQUIRED_UNVERIFIED_ELEMENT'
  | 'SKIPPED_EMPTY_VALUE';

export interface FieldInspectionItem {
  controlKey: CeacPhase1ControlSpec['controlKey'];
  logicalGroup: CeacPhase1ControlSpec['logicalGroup'];
  labelEs: string;
  officialQuestionEn: string;
  officialSectionEn: string;
  ceacId: string;
  valuePreview: string;
  status: FieldTransferStatus;
  reasonEs: string;
}

export interface Phase1DomTransferReport {
  mode: 'PREVIEW_ONLY' | 'TRANSFER_EXECUTED';
  applicationCode: string;
  timestamp: string;
  autoSubmitExecuted: false;
  autoSignExecuted: false;
  completedCount: number;
  readyCount: number;
  manualInterventionCount: number;
  items: FieldInspectionItem[];
}

function normalizeLabel(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

function findMatchingSelectOptionValue(
  selectEl: HTMLSelectElement,
  spec: CeacPhase1ControlSpec
): string | null {
  const options = Array.from(selectEl.options || []);
  const targetPrimary = String(spec.value || '').trim().toUpperCase();
  const targetAlt = String(spec.alternateSelectValue || '').trim().toUpperCase();

  if (targetPrimary) {
    const byPrimary = options.find((o) => String(o.value || '').trim().toUpperCase() === targetPrimary);
    if (byPrimary) return byPrimary.value;
  }

  if (targetAlt) {
    const byAlt = options.find((o) => String(o.value || '').trim().toUpperCase() === targetAlt);
    if (byAlt) return byAlt.value;
  }

  if (spec.alternateSelectLabels && spec.alternateSelectLabels.length > 0) {
    const normalizedTargets = spec.alternateSelectLabels.map(normalizeLabel);
    for (const target of normalizedTargets) {
      const exactMatch = options.find((o) => normalizeLabel(o.textContent || '') === target);
      if (exactMatch) return exactMatch.value;
    }
    for (const target of normalizedTargets) {
      if (target.length < 4) continue;
      const prefixMatch = options.find((o) => normalizeLabel(o.textContent || '').startsWith(target));
      if (prefixMatch) return prefixMatch.value;
    }
  }
  return null;
}

function verifyCeacElement(
  doc: Document,
  spec: CeacPhase1ControlSpec
): {
  verified: boolean;
  element?: HTMLInputElement | HTMLSelectElement;
  matchedSelectValue?: string;
  useNaCheckbox?: boolean;
  reasonEs: string;
  notFound?: boolean;
} {
  // Caso especial: valor "NO APLICA" con casilla oficial N/A de CEAC
  if (spec.isNA && spec.naCheckboxId) {
    const cb = doc.getElementById(spec.naCheckboxId) as HTMLInputElement | null;
    if (cb && cb.tagName.toUpperCase() === 'INPUT' && cb.type.toLowerCase() === 'checkbox' && !cb.disabled) {
      return {
        verified: true,
        element: cb,
        useNaCheckbox: true,
        reasonEs: 'Casilla oficial «No aplica» verificada en esta página.',
      };
    }
  }

  let el = doc.getElementById(spec.ceacId);
  if (!el && Array.isArray(spec.alternateCeacIds)) {
    for (const altId of spec.alternateCeacIds) {
      el = doc.getElementById(altId);
      if (el) break;
    }
  }
  if (!el && Array.isArray(spec.ceacIdSuffixes)) {
    for (const suffix of spec.ceacIdSuffixes) {
      const matches = doc.querySelectorAll(
        `[id^="ctl00_SiteContentPlaceHolder_FormView1_"][id$="_${suffix}"]`
      );
      if (matches.length === 1) {
        el = matches[0] as HTMLElement;
        break;
      }
    }
  }
  if (!el) {
    return {
      verified: false,
      notFound: true,
      reasonEs: `Este campo pertenece a la sección oficial «${spec.officialSectionEn}» y no está visible en la pantalla actual. Podrás completarlo cuando avances a esa sección o introducirlo manualmente.`,
    };
  }

  const tagName = el.tagName.toUpperCase();
  const expectedDomTag = spec.expectedTagName === 'RADIO' ? 'INPUT' : spec.expectedTagName;
  if (
    tagName !== expectedDomTag &&
    !(spec.expectedTagName === 'TEXTAREA' && tagName === 'INPUT')
  ) {
    return {
      verified: false,
      reasonEs: `El elemento #${spec.ceacId} tiene tipo <${tagName}> en lugar de <${expectedDomTag}>. Por seguridad no se modifica.`,
    };
  }

  const nameAttr = (el.getAttribute('name') || '').toUpperCase();
  const expectedNamePart = String(spec.ceacNameSubstring || '').toUpperCase();
  if (nameAttr && expectedNamePart && !nameAttr.includes(expectedNamePart)) {
    return {
      verified: false,
      reasonEs: `El atributo name del elemento #${spec.ceacId} no coincide con el patrón oficial esperado (${spec.ceacNameSubstring}).`,
    };
  }

  const inputOrSelect = el as HTMLInputElement | HTMLSelectElement;
  if (inputOrSelect.disabled || (inputOrSelect as HTMLInputElement).readOnly) {
    return {
      verified: false,
      reasonEs: `El campo oficial #${spec.ceacId} está deshabilitado o bloqueado en esta página.`,
    };
  }

  if (spec.expectedTagName === 'INPUT') {
    const inputType = ((el as HTMLInputElement).type || 'text').toLowerCase();
    if (inputType !== 'text') {
      return {
        verified: false,
        reasonEs: `El campo #${spec.ceacId} no es un campo de texto estándar.`,
      };
    }
  }

  if (spec.expectedTagName === 'RADIO') {
    const inputType = ((el as HTMLInputElement).type || '').toLowerCase();
    if (inputType !== 'radio') {
      return {
        verified: false,
        reasonEs: `El campo #${spec.ceacId} no es un botón de opción (radio) estándar.`,
      };
    }
  }

  if (spec.expectedTagName === 'SELECT') {
    const selectEl = el as HTMLSelectElement;
    const matchedVal = findMatchingSelectOptionValue(selectEl, spec);
    if (!matchedVal) {
      return {
        verified: false,
        reasonEs: `La lista desplegable #${spec.ceacId} no contiene una opción compatible con «${spec.value}». Requiere selección manual.`,
      };
    }
    return {
      verified: true,
      element: selectEl,
      matchedSelectValue: matchedVal,
      reasonEs: 'Campo oficial identificado y verificado.',
    };
  }

  return {
    verified: true,
    element: inputOrSelect,
    reasonEs: 'Campo oficial identificado y verificado.',
  };
}

/**
 * Inspecciona la página actual para generar la vista previa antes de transferir.
 */
export function inspectCeacDomForPhase1(
  doc: Document,
  payload: CeacPhase1TransferPayload
): Phase1DomTransferReport {
  const items: FieldInspectionItem[] = [];
  let readyCount = 0;
  let manualInterventionCount = 0;

  for (const spec of payload.controls) {
    const hasValue = Boolean(spec.value) || Boolean(spec.isNA);
    if (!hasValue) {
      manualInterventionCount++;
      items.push({
        controlKey: spec.controlKey,
        logicalGroup: spec.logicalGroup,
        labelEs: spec.labelEs,
        officialQuestionEn: spec.officialQuestionEn,
        officialSectionEn: spec.officialSectionEn,
        ceacId: spec.ceacId,
        valuePreview: '(Sin valor en VisaFácil)',
        status: 'SKIPPED_EMPTY_VALUE',
        reasonEs: 'Este dato aún no ha sido completado en tu solicitud de VisaFácil.',
      });
      continue;
    }

    const previewText = spec.isNA ? 'NO APLICA (Casilla N/A)' : spec.value;
    const check = verifyCeacElement(doc, spec);
    if (check.verified) {
      readyCount++;
      items.push({
        controlKey: spec.controlKey,
        logicalGroup: spec.logicalGroup,
        labelEs: spec.labelEs,
        officialQuestionEn: spec.officialQuestionEn,
        officialSectionEn: spec.officialSectionEn,
        ceacId: check.useNaCheckbox && spec.naCheckboxId ? spec.naCheckboxId : spec.ceacId,
        valuePreview: previewText,
        status: 'READY_TO_FILL',
        reasonEs: 'Campo verificado en esta página y listo para completarse.',
      });
    } else {
      manualInterventionCount++;
      items.push({
        controlKey: spec.controlKey,
        logicalGroup: spec.logicalGroup,
        labelEs: spec.labelEs,
        officialQuestionEn: spec.officialQuestionEn,
        officialSectionEn: spec.officialSectionEn,
        ceacId: spec.ceacId,
        valuePreview: previewText,
        status: check.notFound
          ? 'MANUAL_REQUIRED_NOT_ON_PAGE'
          : 'MANUAL_REQUIRED_UNVERIFIED_ELEMENT',
        reasonEs: check.reasonEs,
      });
    }
  }

  return {
    mode: 'PREVIEW_ONLY',
    applicationCode: payload.applicationCode,
    timestamp: new Date().toISOString(),
    autoSubmitExecuted: false,
    autoSignExecuted: false,
    completedCount: 0,
    readyCount,
    manualInterventionCount,
    items,
  };
}

/**
 * Ejecuta la transferencia únicamente si `options.userConfirmed === true`.
 * Nunca altera campos no identificados, nunca pierde ceros iniciales y nunca envía el formulario.
 */
export function executeCeacDomTransferPhase1(
  doc: Document,
  payload: CeacPhase1TransferPayload,
  options: { userConfirmed: boolean }
): Phase1DomTransferReport {
  if (!options || options.userConfirmed !== true) {
    throw new Error(
      'OPERACIÓN BLOQUEADA: Se requiere confirmación explícita del usuario (userConfirmed: true) antes de transferir datos al formulario.'
    );
  }

  const items: FieldInspectionItem[] = [];
  let completedCount = 0;
  let manualInterventionCount = 0;

  for (const spec of payload.controls) {
    const hasValue = Boolean(spec.value) || Boolean(spec.isNA);
    if (!hasValue) {
      manualInterventionCount++;
      items.push({
        controlKey: spec.controlKey,
        logicalGroup: spec.logicalGroup,
        labelEs: spec.labelEs,
        officialQuestionEn: spec.officialQuestionEn,
        officialSectionEn: spec.officialSectionEn,
        ceacId: spec.ceacId,
        valuePreview: '(Sin valor en VisaFácil)',
        status: 'SKIPPED_EMPTY_VALUE',
        reasonEs: 'Dato vacío en VisaFácil; requiere completarse manualmente.',
      });
      continue;
    }

    const previewText = spec.isNA ? 'NO APLICA (Casilla N/A)' : spec.value;
    const check = verifyCeacElement(doc, spec);
    if (!check.verified || !check.element) {
      manualInterventionCount++;
      items.push({
        controlKey: spec.controlKey,
        logicalGroup: spec.logicalGroup,
        labelEs: spec.labelEs,
        officialQuestionEn: spec.officialQuestionEn,
        officialSectionEn: spec.officialSectionEn,
        ceacId: spec.ceacId,
        valuePreview: previewText,
        status: check.notFound
          ? 'MANUAL_REQUIRED_NOT_ON_PAGE'
          : 'MANUAL_REQUIRED_UNVERIFIED_ELEMENT',
        reasonEs: check.reasonEs,
      });
      continue;
    }

    const el = check.element;
    const win = doc.defaultView || window;
    const EventCtor = (win as any).Event || Event;

    if (check.useNaCheckbox) {
      const cb = el as HTMLInputElement;
      if (!cb.checked) {
        cb.checked = true;
        cb.dispatchEvent(new EventCtor('change', { bubbles: true }));
      }
    } else if (spec.expectedTagName === 'RADIO') {
      const radioEl = el as HTMLInputElement;
      radioEl.checked = true;
      radioEl.dispatchEvent(new EventCtor('change', { bubbles: true }));
    } else if (spec.expectedTagName === 'SELECT') {
      const selectEl = el as HTMLSelectElement;
      if (check.matchedSelectValue) {
        selectEl.value = check.matchedSelectValue;
      }
      selectEl.dispatchEvent(new EventCtor('input', { bubbles: true }));
      selectEl.dispatchEvent(new EventCtor('change', { bubbles: true }));
    } else {
      // Asignación directa de string (preserva ceros iniciales como "00123456" y caracteres alfanuméricos)
      (el as HTMLInputElement).value = String(spec.value);
      el.dispatchEvent(new EventCtor('input', { bubbles: true }));
      el.dispatchEvent(new EventCtor('change', { bubbles: true }));
    }

    el.setAttribute('data-visafacil-transferred', 'true');

    completedCount++;
    items.push({
      controlKey: spec.controlKey,
      logicalGroup: spec.logicalGroup,
      labelEs: spec.labelEs,
      officialQuestionEn: spec.officialQuestionEn,
      officialSectionEn: spec.officialSectionEn,
      ceacId: check.useNaCheckbox && spec.naCheckboxId ? spec.naCheckboxId : spec.ceacId,
      valuePreview: previewText,
      status: 'COMPLETED',
      reasonEs: 'Completado correctamente. Revisa el campo en la página.',
    });
  }

  return {
    mode: 'TRANSFER_EXECUTED',
    applicationCode: payload.applicationCode,
    timestamp: new Date().toISOString(),
    autoSubmitExecuted: false,
    autoSignExecuted: false,
    completedCount,
    readyCount: completedCount,
    manualInterventionCount,
    items,
  };
}
