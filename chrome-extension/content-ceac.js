/**
 * Content Script para la página del formulario DS-160 (CEAC oficial o entorno local de pruebas).
 *
 * Soporta tanto Fase 1 (3 campos básicos) como la pantalla completa de «Personal Information 1»
 * (Apellidos, Nombres, Nombre nativo + N/A, Otros nombres, Telecode, Sexo, Estado civil,
 * Fecha de nacimiento, Ciudad, Estado/Provincia + N/A, País de nacimiento) más Pasaporte.
 *
 * Cumplimiento estricto de reglas de seguridad y control del usuario:
 * 1. NUNCA rellena campos automáticamente al cargar la página.
 * 2. NUNCA identifica campos por posición visual: exige coincidencia exacta del selector ID oficial.
 * 3. NUNCA ejecuta la transferencia si `userConfirmed !== true`.
 * 4. NUNCA altera campos no identificados ni pierde ceros iniciales.
 * 5. NUNCA envía el formulario, nunca firma la solicitud ni elude CAPTCHAs.
 * 6. NUNCA imprime valores personales sensibles en `console.log`.
 */

(function initCeacContentScript() {
  if (window.__visafacilCeacContentScriptLoaded) {
    return;
  }
  window.__visafacilCeacContentScriptLoaded = true;

  function normalizeLabel(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .trim();
  }

  function findMatchingSelectOptionValue(selectEl, spec) {
    const options = Array.from(selectEl.options || []);
    const targetPrimary = String(spec.value || '').trim().toUpperCase();
    const targetAlt = String(spec.alternateSelectValue || '').trim().toUpperCase();

    if (targetPrimary) {
      const byPrimaryVal = options.find((o) => String(o.value || '').trim().toUpperCase() === targetPrimary);
      if (byPrimaryVal) return byPrimaryVal.value;
    }

    if (targetAlt) {
      const byAltVal = options.find((o) => String(o.value || '').trim().toUpperCase() === targetAlt);
      if (byAltVal) return byAltVal.value;
    }

    if (Array.isArray(spec.alternateSelectLabels) && spec.alternateSelectLabels.length > 0) {
      const targets = spec.alternateSelectLabels.map(normalizeLabel);
      // 1. Primero buscar coincidencia exacta en orden de prioridad (ej. "MEXICO - JALISCO" antes que "MEXICO")
      for (const target of targets) {
        const exactMatch = options.find((o) => normalizeLabel(o.textContent || '') === target);
        if (exactMatch) return exactMatch.value;
      }
      // 2. Solo si no hay exacta, buscar por prefijo (para listas de países con estado)
      for (const target of targets) {
        if (target.length < 4) continue;
        const prefixMatch = options.find((o) => normalizeLabel(o.textContent || '').startsWith(target));
        if (prefixMatch) return prefixMatch.value;
      }
    }
    return null;
  }

  function verifyCeacElement(doc, spec) {
    if (spec.isNA && spec.naCheckboxId) {
      const cb = doc.getElementById(spec.naCheckboxId);
      if (cb && (cb.tagName || '').toUpperCase() === 'INPUT' && (cb.type || '').toLowerCase() === 'checkbox' && !cb.disabled) {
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
          el = matches[0];
          break;
        }
      }
    }
    if (!el) {
      return {
        verified: false,
        notFound: true,
        reasonEs: `Este campo pertenece a la sección «${spec.officialSectionEn}» y no se encuentra en la pantalla actual. Avanza a esa sección o complétalo manualmente.`,
      };
    }

    const tagName = (el.tagName || '').toUpperCase();
    const expectedDomTag = spec.expectedTagName === 'RADIO' ? 'INPUT' : spec.expectedTagName;
    if (
      tagName !== expectedDomTag &&
      !(spec.expectedTagName === 'TEXTAREA' && tagName === 'INPUT')
    ) {
      return {
        verified: false,
        reasonEs: `El elemento #${spec.ceacId} no coincide con el tipo de control esperado (${expectedDomTag}). No se modifica.`,
      };
    }

    const nameAttr = (el.getAttribute('name') || '').toUpperCase();
    const expectedNamePart = String(spec.ceacNameSubstring || '').toUpperCase();
    if (nameAttr && expectedNamePart && !nameAttr.includes(expectedNamePart)) {
      return {
        verified: false,
        reasonEs: `El atributo name del campo #${spec.ceacId} no coincide con el identificador oficial esperado.`,
      };
    }

    if (el.disabled || el.readOnly) {
      return {
        verified: false,
        reasonEs: `El campo #${spec.ceacId} está deshabilitado o en modo de solo lectura.`,
      };
    }

    if (spec.expectedTagName === 'INPUT') {
      const inputType = (el.type || 'text').toLowerCase();
      if (inputType !== 'text') {
        return {
          verified: false,
          reasonEs: `El control #${spec.ceacId} no es un campo de texto estándar.`,
        };
      }
    }

    if (spec.expectedTagName === 'RADIO') {
      const inputType = (el.type || '').toLowerCase();
      if (inputType !== 'radio') {
        return {
          verified: false,
          reasonEs: `El control #${spec.ceacId} no es una opción radio estándar.`,
        };
      }
    }

    if (spec.expectedTagName === 'SELECT') {
      const matchedVal = findMatchingSelectOptionValue(el, spec);
      if (!matchedVal) {
        return {
          verified: false,
          reasonEs: `La lista desplegable #${spec.ceacId} no contiene una opción compatible con «${spec.value}».`,
        };
      }
      return {
        verified: true,
        element: el,
        matchedSelectValue: matchedVal,
        reasonEs: 'Campo oficial identificado y verificado en esta página.',
      };
    }

    return {
      verified: true,
      element: el,
      reasonEs: 'Campo oficial identificado y verificado en esta página.',
    };
  }

  function inspectCurrentPage(payload) {
    const items = [];
    let readyCount = 0;
    let manualInterventionCount = 0;

    for (const spec of payload.controls || []) {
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
          reasonEs: 'Dato no completado en VisaFácil.',
        });
        continue;
      }

      const previewText = spec.isNA ? 'NO APLICA (Casilla N/A)' : spec.value;
      const check = verifyCeacElement(document, spec);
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
          reasonEs: 'Campo verificado en la página actual y listo para transferir.',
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

  function executeTransferOnPage(payload, userConfirmed) {
    if (userConfirmed !== true) {
      return {
        ok: false,
        error: 'Se requiere la confirmación explícita del usuario antes de transferir los datos.',
      };
    }

    const items = [];
    let completedCount = 0;
    let manualInterventionCount = 0;

    for (const spec of payload.controls || []) {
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
          valuePreview: '(Sin valor)',
          status: 'SKIPPED_EMPTY_VALUE',
          reasonEs: 'Dato pendiente en VisaFácil; requiere intervención manual.',
        });
        continue;
      }

      const previewText = spec.isNA ? 'NO APLICA (Casilla N/A)' : spec.value;
      const check = verifyCeacElement(document, spec);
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
      if (check.useNaCheckbox) {
        if (!el.checked) {
          el.click();
        }
      } else if (spec.expectedTagName === 'RADIO') {
        if (!el.checked) {
          el.checked = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      } else if (spec.expectedTagName === 'SELECT') {
        if (check.matchedSelectValue && el.value !== check.matchedSelectValue) {
          el.value = check.matchedSelectValue;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      } else {
        // Preserva ceros iniciales y formato de cadena exacto
        const nextVal = String(spec.value);
        if (el.value !== nextVal) {
          el.value = nextVal;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      el.setAttribute('data-visafacil-transferred', 'true');
      el.style.outline = '2px solid #14804a';
      if (spec.expectedTagName !== 'RADIO' && !check.useNaCheckbox) {
        el.style.backgroundColor = '#effaf4';
      }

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
        reasonEs: 'Completado y resaltado en verde para tu revisión.',
      });
    }

    return {
      ok: true,
      report: {
        mode: 'TRANSFER_EXECUTED',
        applicationCode: payload.applicationCode,
        timestamp: new Date().toISOString(),
        autoSubmitExecuted: false,
        autoSignExecuted: false,
        completedCount,
        readyCount: completedCount,
        manualInterventionCount,
        items,
      },
    };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message.type !== 'string') {
      sendResponse({ ok: false });
      return false;
    }

    if (message.type === 'CEAC_INSPECT_PHASE1_FIELDS') {
      const report = inspectCurrentPage(message.payload);
      sendResponse({ ok: true, report });
      return false;
    }

    if (message.type === 'CEAC_EXECUTE_PHASE1_TRANSFER') {
      const result = executeTransferOnPage(message.payload, message.userConfirmed === true);
      sendResponse(result);
      return false;
    }

    sendResponse({ ok: false });
    return false;
  });
})();
