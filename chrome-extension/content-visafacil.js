/**
 * Content Script para la aplicación web VisaFácil.
 *
 * Responsabilidades:
 * - Escuchar cuando el usuario pulsa «Transferir al DS-160» en VisaFácil.
 * - Leer el paquete sanitizado de Fase 1 expuesto en el elemento puente `#visafacil-extension-bridge`
 *   (que NO contiene tokens JWT, contraseñas ni otros campos fuera de la Fase 1).
 * - Enviarlo al Service Worker de la extensión para guardarlo únicamente en `chrome.storage.session`.
 * - Responder también a solicitudes directas del popup si el usuario abre la extensión estando en VisaFácil.
 */

(function initVisaFacilBridge() {
  // Señalar a la aplicación web que la extensión Chrome está instalada y activa
  document.documentElement.setAttribute('data-visafacil-extension-ready', 'true');

  window.addEventListener('message', async (event) => {
    if (event.source !== window) return;
    const data = event.data;
    if (!data || data.source !== 'VISAFACIL_WEB_APP' || data.type !== 'STAGE_PHASE1_FOR_EXTENSION') {
      return;
    }

    try {
      const response = await chrome.runtime.sendMessage({
        type: 'VISAFACIL_STAGE_PHASE1_PAYLOAD',
        payload: data.payload,
      });

      window.postMessage(
        {
          source: 'VISAFACIL_CHROME_EXTENSION',
          type: 'PHASE1_STAGED_CONFIRMATION',
          ok: !!(response && response.ok),
        },
        window.location.origin
      );
    } catch {
      window.postMessage(
        {
          source: 'VISAFACIL_CHROME_EXTENSION',
          type: 'PHASE1_STAGED_CONFIRMATION',
          ok: false,
        },
        window.location.origin
      );
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    (async () => {
      if (message && message.type === 'READ_BRIDGE_FROM_ACTIVE_VISAFACIL_TAB') {
        const bridgeEl = document.getElementById('visafacil-extension-bridge');
        const rawJson = bridgeEl ? bridgeEl.getAttribute('data-phase1-payload') : null;
        if (!rawJson) {
          sendResponse({
            ok: false,
            error:
              'Abre primero una solicitud en VisaFácil y pulsa el botón «Transferir al DS-160».',
          });
          return;
        }
        try {
          const payload = JSON.parse(rawJson);
          await chrome.runtime.sendMessage({
            type: 'VISAFACIL_STAGE_PHASE1_PAYLOAD',
            payload,
          });
          sendResponse({ ok: true, payload });
        } catch {
          sendResponse({ ok: false, error: 'No se pudo leer el paquete de transferencia en la página.' });
        }
        return;
      }
      sendResponse({ ok: false });
    })();
    return true;
  });
})();
