/**
 * Service Worker de la extensión VisaFácil (Manifest V3).
 *
 * Reglas de seguridad y privacidad aplicadas:
 * - No almacena estado en variables globales (los service workers son efímeros).
 * - Utiliza exclusivamente `chrome.storage.session` (memoria volátil que se borra al cerrar Chrome)
 *   para guardar temporalmente el paquete de Fase 1 autorizado por el usuario.
 * - No almacena tokens JWT ni contraseñas.
 * - No imprime datos personales sensibles (PII) en console.log.
 */

const SESSION_KEY = 'visafacil_phase1_payload';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (!message || typeof message.type !== 'string') {
        sendResponse({ ok: false, error: 'Mensaje no válido.' });
        return;
      }

      if (message.type === 'VISAFACIL_STAGE_PHASE1_PAYLOAD') {
        const payload = message.payload;
        const validPhases = ['PHASE_1_THREE_FIELDS', 'PERSONAL_1_COMPLETE'];
        if (!payload || !validPhases.includes(payload.phase) || !Array.isArray(payload.controls)) {
          sendResponse({ ok: false, error: 'Formato de paquete de transferencia inválido.' });
          return;
        }

        await chrome.storage.session.set({
          [SESSION_KEY]: {
            payload,
            stagedAt: new Date().toISOString(),
          },
        });

        await chrome.action.setBadgeText({ text: '1' });
        await chrome.action.setBadgeBackgroundColor({ color: '#2457d6' });

        sendResponse({ ok: true });
        return;
      }

      if (message.type === 'VISAFACIL_GET_STAGED_PAYLOAD') {
        const stored = await chrome.storage.session.get(SESSION_KEY);
        const record = stored[SESSION_KEY] || null;
        sendResponse({ ok: true, record });
        return;
      }

      if (message.type === 'VISAFACIL_CLEAR_STAGED_PAYLOAD') {
        await chrome.storage.session.remove(SESSION_KEY);
        await chrome.action.setBadgeText({ text: '' });
        sendResponse({ ok: true });
        return;
      }

      if (message.type === 'VISAFACIL_REDEEM_TICKET') {
        const ticketCode = String(message.ticketCode || '').trim().toUpperCase();
        const apiBaseUrl = String(message.apiBaseUrl || 'http://localhost:5185').replace(/\/+$/, '');

        if (!ticketCode) {
          sendResponse({ ok: false, error: 'Introduce un código de transferencia.' });
          return;
        }

        const response = await fetch(`${apiBaseUrl}/api/applications/redeem-transfer-ticket`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticketCode }),
        });

        const data = await response.json().catch(() => ({}));
        const chosenPayload = data.personal1Payload || data.phase1Payload;
        if (!response.ok || !chosenPayload) {
          sendResponse({
            ok: false,
            error: data.error || 'No se pudo canjear el código de transferencia.',
          });
          return;
        }

        await chrome.storage.session.set({
          [SESSION_KEY]: {
            payload: chosenPayload,
            stagedAt: new Date().toISOString(),
          },
        });

        await chrome.action.setBadgeText({ text: '1' });
        await chrome.action.setBadgeBackgroundColor({ color: '#2457d6' });

        sendResponse({ ok: true, payload: chosenPayload });
        return;
      }

      sendResponse({ ok: false, error: 'Acción no reconocida.' });
    } catch {
      sendResponse({ ok: false, error: 'Error interno en la extensión.' });
    }
  })();

  return true;
});
