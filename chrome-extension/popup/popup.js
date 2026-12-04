/**
 * Lógica del Popup de la extensión VisaFácil — Fase 1 (Manifest V3).
 *
 * - Usa exclusivamente async/await (sin cadenas .then()).
 * - Muestra siempre una vista previa de los 3 campos (Apellidos/Nombres, Fecha de nacimiento y Pasaporte).
 * - Exige que el usuario marque la casilla de confirmación antes de habilitar el botón de transferencia.
 * - Muestra claramente qué controles se completaron en la página actual y cuáles requieren intervención manual.
 * - Nunca imprime datos sensibles en console.log.
 */

const statusBanner = document.getElementById('statusBanner');
const emptyStateSection = document.getElementById('emptyStateSection');
const previewSection = document.getElementById('previewSection');
const reportSection = document.getElementById('reportSection');
const clearBtn = document.getElementById('clearBtn');

const captureFromTabBtn = document.getElementById('captureFromTabBtn');
const ticketForm = document.getElementById('ticketForm');
const ticketInput = document.getElementById('ticketInput');

const appCodeBadge = document.getElementById('appCodeBadge');
const phaseTag = document.getElementById('phaseTag');
const previewFullName = document.getElementById('previewFullName');
const previewExtraRow = document.getElementById('previewExtraRow');
const previewPersonalExtra = document.getElementById('previewPersonalExtra');
const previewBirthDate = document.getElementById('previewBirthDate');
const previewPassport = document.getElementById('previewPassport');

const inspectPageBtn = document.getElementById('inspectPageBtn');
const userConfirmCheckbox = document.getElementById('userConfirmCheckbox');
const executeTransferBtn = document.getElementById('executeTransferBtn');

const reportTitle = document.getElementById('reportTitle');
const reportSummaryText = document.getElementById('reportSummaryText');
const reportList = document.getElementById('reportList');

let currentPayload = null;

function showBanner(text, type = 'info') {
  statusBanner.textContent = text;
  statusBanner.className = `banner ${type}`;
}

function hideBanner() {
  statusBanner.className = 'banner hidden';
  statusBanner.textContent = '';
}

function renderPayloadPreview(payload) {
  currentPayload = payload;
  if (!payload) {
    emptyStateSection.classList.remove('hidden');
    previewSection.classList.add('hidden');
    reportSection.classList.add('hidden');
    clearBtn.classList.add('hidden');
    return;
  }

  emptyStateSection.classList.add('hidden');
  previewSection.classList.remove('hidden');
  clearBtn.classList.remove('hidden');

  appCodeBadge.textContent = payload.applicationCode || 'EXPEDIENTE';
  if (phaseTag) {
    phaseTag.textContent =
      payload.phase === 'PERSONAL_1_COMPLETE'
        ? 'Personal 1 completo + Pasaporte'
        : 'Fase 1: 3 campos verificados';
  }
  const s = payload.summary || {};
  previewFullName.textContent =
    s.surname || s.givenNames
      ? `Apellidos: ${s.surname || '(Pendiente)'} | Nombres: ${s.givenNames || '(Pendiente)'}`
      : 'Pendiente en VisaFácil';

  if (previewExtraRow && previewPersonalExtra) {
    const extras = [];
    if (s.sex) extras.push(`Sexo: ${s.sex}`);
    if (s.maritalStatus) extras.push(`Estado civil: ${s.maritalStatus}`);
    if (s.otherNamesUsed) extras.push(`Otros nombres: ${s.otherNamesUsed}`);
    if (s.hasTelecode) extras.push(`Telecode: ${s.hasTelecode}`);
    if (extras.length > 0) {
      previewExtraRow.classList.remove('hidden');
      previewPersonalExtra.textContent = extras.join(' · ');
    } else {
      previewExtraRow.classList.add('hidden');
    }
  }

  const dobText = s.birthDateFormatted ? `${s.birthDateFormatted}` : 'Pendiente';
  previewBirthDate.textContent = s.birthPlace ? `${dobText} · ${s.birthPlace}` : dobText;
  previewPassport.textContent = s.passportNumber || 'Pendiente en VisaFácil';

  userConfirmCheckbox.checked = false;
  executeTransferBtn.disabled = true;
}

function renderTransferReport(report) {
  if (!report || !Array.isArray(report.items)) return;
  reportSection.classList.remove('hidden');

  if (report.mode === 'TRANSFER_EXECUTED') {
    reportTitle.textContent = 'Resultado de la transferencia en esta página';
    reportSummaryText.textContent = `Completados automáticamente: ${report.completedCount} control(es) · Requieren intervención manual o están en otra sección: ${report.manualInterventionCount} control(es).`;
  } else {
    reportTitle.textContent = 'Verificación previa de campos en esta página';
    reportSummaryText.textContent = `Identificados en esta pantalla: ${report.readyCount} control(es) · En otra sección o manuales: ${report.manualInterventionCount} control(es).`;
  }

  reportList.innerHTML = '';
  for (const item of report.items) {
    const li = document.createElement('li');
    let statusClass = 'manual';
    let statusBadgeText = 'Intervención manual';

    if (item.status === 'COMPLETED') {
      statusClass = 'completed';
      statusBadgeText = '✓ Completado';
    } else if (item.status === 'READY_TO_FILL') {
      statusClass = 'ready';
      statusBadgeText = '● Listo en página';
    }

    li.className = `report-item ${statusClass}`;

    const header = document.createElement('div');
    header.className = 'report-item-header';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = item.labelEs;

    const statusSpan = document.createElement('span');
    statusSpan.textContent = statusBadgeText;

    header.appendChild(labelSpan);
    header.appendChild(statusSpan);

    const valDiv = document.createElement('div');
    valDiv.style.fontWeight = '700';
    valDiv.style.marginBottom = '2px';
    valDiv.textContent = `Valor: ${item.valuePreview} (${item.ceacId})`;

    const reasonDiv = document.createElement('div');
    reasonDiv.className = 'report-item-reason';
    reasonDiv.textContent = item.reasonEs;

    li.appendChild(header);
    li.appendChild(valDiv);
    li.appendChild(reasonDiv);
    reportList.appendChild(li);
  }
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0] || null;
}

async function sendMessageWithScriptFallback(tabId, scriptFile, message) {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: [scriptFile],
    });
    return await chrome.tabs.sendMessage(tabId, message);
  }
}

userConfirmCheckbox.addEventListener('change', () => {
  executeTransferBtn.disabled = !userConfirmCheckbox.checked || !currentPayload;
});

clearBtn.addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: 'VISAFACIL_CLEAR_STAGED_PAYLOAD' });
  renderPayloadPreview(null);
  showBanner('Datos temporales eliminados de la sesión de la extensión.', 'info');
});

captureFromTabBtn.addEventListener('click', async () => {
  hideBanner();
  const tab = await getActiveTab();
  if (!tab || !tab.id) {
    showBanner('No se detectó una pestaña activa.', 'error');
    return;
  }

  try {
    const response = await sendMessageWithScriptFallback(tab.id, 'content-visafacil.js', {
      type: 'READ_BRIDGE_FROM_ACTIVE_VISAFACIL_TAB',
    });

    if (!response || !response.ok || !response.payload) {
      showBanner(
        (response && response.error) ||
          'Abre tu solicitud en VisaFácil y pulsa primero el botón «Transferir al DS-160».',
        'error'
      );
      return;
    }

    renderPayloadPreview(response.payload);
    showBanner('Datos de Fase 1 cargados correctamente. Ahora abre el formulario DS-160.', 'success');
  } catch {
    showBanner(
      'Esta pestaña no es de VisaFácil o aún no has pulsado «Transferir al DS-160». También puedes usar el código efímero abajo.',
      'error'
    );
  }
});

ticketForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideBanner();
  const code = ticketInput.value.trim().toUpperCase();
  if (!code) return;

  const response = await chrome.runtime.sendMessage({
    type: 'VISAFACIL_REDEEM_TICKET',
    ticketCode: code,
    apiBaseUrl: 'http://localhost:5185',
  });

  if (!response || !response.ok || !response.payload) {
    showBanner((response && response.error) || 'No se pudo validar el código.', 'error');
    return;
  }

  ticketInput.value = '';
  renderPayloadPreview(response.payload);
  showBanner('Solicitud vinculada mediante código efímero de un solo uso.', 'success');
});

inspectPageBtn.addEventListener('click', async () => {
  hideBanner();
  if (!currentPayload) return;

  const tab = await getActiveTab();
  if (!tab || !tab.id) {
    showBanner('No se encontró la pestaña activa.', 'error');
    return;
  }

  try {
    const response = await sendMessageWithScriptFallback(tab.id, 'content-ceac.js', {
      type: 'CEAC_INSPECT_PHASE1_FIELDS',
      payload: currentPayload,
    });

    if (!response || !response.ok || !response.report) {
      showBanner('No se pudieron verificar los campos en esta página.', 'error');
      return;
    }

    renderTransferReport(response.report);
    showBanner(
      `Inspección completada: ${response.report.readyCount} control(es) compatibles encontrados en esta pantalla.`,
      'info'
    );
  } catch {
    showBanner(
      'La pestaña actual no corresponde a una página compatible del DS-160 (CEAC o simulador de pruebas).',
      'error'
    );
  }
});

executeTransferBtn.addEventListener('click', async () => {
  hideBanner();
  if (!currentPayload) return;
  if (!userConfirmCheckbox.checked) {
    showBanner('Debes confirmar la casilla de autorización antes de transferir.', 'error');
    return;
  }

  const tab = await getActiveTab();
  if (!tab || !tab.id) {
    showBanner('No se encontró la pestaña activa.', 'error');
    return;
  }

  try {
    const response = await sendMessageWithScriptFallback(tab.id, 'content-ceac.js', {
      type: 'CEAC_EXECUTE_PHASE1_TRANSFER',
      payload: currentPayload,
      userConfirmed: true,
    });

    if (!response || !response.ok || !response.report) {
      showBanner(
        (response && response.error) || 'No se pudo completar la transferencia en esta página.',
        'error'
      );
      return;
    }

    renderTransferReport(response.report);
    showBanner(
      `Transferencia realizada: ${response.report.completedCount} control(es) completados. Revisa los datos en la página.`,
      'success'
    );
  } catch {
    showBanner(
      'Abre primero la página del formulario DS-160 (o el simulador local de pruebas) antes de transferir.',
      'error'
    );
  }
});

(async function initPopup() {
  const response = await chrome.runtime.sendMessage({ type: 'VISAFACIL_GET_STAGED_PAYLOAD' });
  if (response && response.ok && response.record && response.record.payload) {
    renderPayloadPreview(response.record.payload);
  } else {
    renderPayloadPreview(null);
  }
})();
