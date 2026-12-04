# Chrome Web Store Listing — VisaFácil

**Last Updated:** 2026-12-02  
**Extension Version:** 1.0.0  
**Manifest Version:** 3

## Store Listing Metadata

- **Name:** VisaFácil — Asistente de Transferencia DS-160
- **Short Description (<= 132 chars):**  
  Transfiere tus datos preparados en VisaFácil al formulario oficial DS-160 (CEAC) con vista previa y confirmación explícita.
- **Category:** Productivity
- **Language:** Español (Latinoamérica)

### Full Description

VisaFácil te ayuda a pasar las respuestas que ya preparaste y revisaste en tu cuenta de VisaFácil directamente a los campos correspondientes del formulario oficial DS-160 en `ceac.state.gov`, ahorrando tiempo y reduciendo errores de captura manual.

**Cómo funciona:**
1. Prepara y valida tus datos paso a paso en español dentro de VisaFácil.
2. Haz clic en «Transferir al DS-160» para preparar temporalmente tus respuestas en la sesión del navegador.
3. Abre el portal oficial `ceac.state.gov`, abre la extensión, revisa la vista previa campo por campo y marca la casilla de confirmación antes de transferir.

**Transparencia y seguridad:**
- **Siempre bajo tu control:** Muestra una vista previa antes de llenar cada pantalla y exige confirmación explícita en cada paso.
- **Sin envío ni firma automática:** Nunca hace clic en «Guardar», «Siguiente», «Firmar» ni «Enviar»; tú revisas y envías tu solicitud directamente en el portal oficial.
- **Sin evasión de seguridad:** No interactúa con códigos CAPTCHA ni controles de seguridad del sitio oficial.
- **Almacenamiento temporal:** Los datos preparados se guardan únicamente en la memoria de sesión del navegador y se eliminan automáticamente al cerrar Chrome o al pulsar «Limpiar».
- **Independiente:** VisaFácil es una herramienta independiente de preparación y no está afiliada al Departamento de Estado de los Estados Unidos.

---

## Single Purpose Statement

Assist users who have prepared their U.S. DS-160 visa application data in VisaFácil by previewing and transferring their confirmed answers into matching form fields on the official U.S. Department of State CEAC portal (`ceac.state.gov`), without auto-submitting, auto-signing, or bypassing security checks.

---

## Permissions Justification (Copy-Paste into Chrome Developer Dashboard)

- **`storage`:** Used exclusively with `chrome.storage.session` (volatile in-memory session storage that clears automatically when Chrome closes) to temporarily hold the user's prepared DS-160 transfer payload between the VisaFácil tab and the official `ceac.state.gov` tab. No credentials, tokens, or browsing history are stored.
- **`activeTab`:** Used only when the user explicitly clicks the extension icon to inspect which DS-160 form fields are currently visible on the active `ceac.state.gov` tab and to populate those fields after the user checks the mandatory confirmation box.
- **`scripting`:** Used as a fallback to inject the VisaFácil CEAC helper script into an already-open `ceac.state.gov` tab when the user invokes the extension popup on a tab that was opened before the extension was installed or updated.
- **Host Permission `https://ceac.state.gov/*`:** Required to detect which DS-160 section is open on the official CEAC portal and fill only the verified form controls after explicit user confirmation.
- **Host Permission `https://app.visafacil.com/*` (replace with your production domain):** Required to read the sanitized transfer payload when the user clicks «Transferir al DS-160» in VisaFácil and to redeem single-use ephemeral transfer tickets (`VFT-...`) without exposing user passwords or session tokens.

---

## Privacy & Data Use Disclosure

- **Data handled:** Form answers explicitly staged by the user from VisaFácil (personal, travel, passport, contact, family, work/education, and security declarations) for the sole purpose of filling matching inputs on `ceac.state.gov`.
- **No third-party selling or tracking:** Data is never sold, shared with advertisers, used for creditworthiness, or sent to third-party analytics.
- **Volatile storage:** All staged transfer data lives exclusively in `chrome.storage.session` and is cleared immediately when the user clicks «Limpiar» or closes the browser.
- **No PII console logging:** The extension does not log personal applicant data to the browser console.

### Privacy Policy Summary (Host at `https://app.visafacil.com/privacidad`)

1. **Qué datos procesa la extensión:** Únicamente las respuestas del formulario DS-160 que el propio usuario autoriza transferir desde su sesión de VisaFácil mediante el botón «Transferir al DS-160» o un código efímero de un solo uso.
2. **Dónde se almacenan:** Temporalmente en la memoria de sesión local del navegador (`chrome.storage.session`). Al cerrar Chrome o pulsar «Limpiar», los datos se borran de inmediato.
3. **Qué NO hacemos:** No guardamos contraseñas ni tokens JWT en la extensión, no registramos datos personales en consola, no rastreamos tu historial de navegación ni vendemos datos a terceros.
4. **Contacto:** Incluye tu correo de soporte oficial (ej. `soporte@visafacil.com`) en la página pública de privacidad.

---

## Pre-Publish Checklist

- [ ] Reemplazar `https://app.visafacil.com` por tu dominio real HTTPS al ejecutar `npm run build:extension -- --origin=https://tu-dominio.com`
- [ ] Publicar la página de Política de Privacidad en `https://tu-dominio.com/privacidad` y enlazarla en el Chrome Developer Dashboard
- [ ] Subir iconos PNG reales (`16x16`, `48x48`, `128x128`) si deseas un ícono personalizado (o mantener sin campo `icons` para pruebas iniciales)
- [ ] Preparar al menos 1 captura de pantalla de `1280x800` o `640x400` mostrando la vista previa de transferencia con confirmación del usuario
- [ ] Subir el archivo `dist/visafacil-extension-prod.zip` (excluye `.git/`, `node_modules/`, `.env` y `CHROMEWEBSTORE.md`)

---

## Version History

- **1.0.0 (2026-12-02):** Initial production release covering all 11 official DS-160 sections, multi-record (`ctl01+`) repeatable rows, strict selector verification, and mandatory user confirmation.
