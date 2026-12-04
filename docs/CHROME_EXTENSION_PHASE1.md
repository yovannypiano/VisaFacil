# Extensión de Chrome VisaFácil (Manifest V3) — Guía de Instalación, Pruebas y Limitaciones

## 1. Propósito y Alcance (Fase 1)

La extensión de Chrome **VisaFácil — Asistente de Transferencia DS-160 (Fase 1)** (`chrome-extension/`) conecta de forma segura la plataforma web **VisaFácil** con los campos verificados del formulario oficial DS-160 (y con el simulador local de pruebas `/simulador-ceac`).

En esta **Fase 1**, la extensión transfiere exclusivamente los **tres grupos de datos iniciales**, respetando la estructura real de controles del sistema oficial CEAC:

| Dato en VisaFácil | Sección Oficial CEAC | Controles Oficiales CEAC Verificados | Formato y Reglas |
| :--- | :--- | :--- | :--- |
| **1. Nombre y apellidos** (`surname`, `givenNames`) | `Personal Information 1` | `#ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME` (`INPUT`)<br>`#ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME` (`INPUT`) | Campos separados para apellidos y nombres en mayúsculas ASCII sin tildes ni `ñ`. |
| **2. Fecha de nacimiento** (`birthDate`) | `Personal Information 1` | `#ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay` (`SELECT`)<br>`#ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth` (`SELECT`)<br>`#ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear` (`INPUT`) | Admite tanto `YYYY-MM-DD` como `DD/MM/YYYY` (`15/06/1990` → Día `15`, Mes `JUN`, Año `1990`). Preserva el cero inicial en días `< 10` (`05`). |
| **3. Número de pasaporte** (`passportNumber`) | `Passport Information` | `#ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM` (`INPUT`) | Cadena alfanumérica (`String`). Jamás se convierte a número; preserva ceros iniciales (`00123456`) y letras (`TEST123456`). |

---

## 2. Cómo Instalar la Extensión en Chrome (Modo Desarrollador)

1. Abre Google Chrome y navega a `chrome://extensions/`.
2. En la esquina superior derecha, activa el interruptor **«Modo de desarrollador»** (*Developer mode*).
3. Haz clic en el botón **«Cargar descomprimida»** (*Load unpacked*) en la esquina superior izquierda.
4. Selecciona la carpeta del proyecto:
   ```text
   c:\Users\yovan\Downloads\VisaFacil\chrome-extension
   ```
5. Verifica que la extensión **«VisaFácil — Asistente de Transferencia DS-160 (Fase 1)»** aparezca activa y fíjala en la barra de herramientas de Chrome.

---

## 3. Flujo de Uso Paso a Paso

1. **En VisaFácil (`http://localhost:5185`):**
   - Completa o revisa tu solicitud en el asistente DS-160 y ve al último paso (**Revisión final y transferencia**).
   - Pulsa el botón **«Transferir al DS-160»**.
   - VisaFácil preparará el paquete sanitizado de Fase 1 (sin exponer tokens JWT ni credenciales) y generará un **código efímero de un solo uso** (`VFT-...`, con validez de 10 minutos).
2. **En el Simulador Local (`/simulador-ceac`) o en el portal oficial (`https://ceac.state.gov/genniv/`):**
   - Abre el icono de la extensión VisaFácil en la barra de Chrome.
   - Si pulsaste «Transferir al DS-160» con la extensión activa, verás de inmediato la **vista previa** de los 3 campos (o puedes pegar el código efímero `VFT-...`).
3. **Confirmación y Revisión:**
   - Pulsa **«Verificar campos compatibles en esta pestaña»** para comprobar qué selectores están presentes en la pantalla actual.
   - Marca la casilla obligatoria de confirmación del usuario y pulsa **«Confirmar y transferir a esta página»**.
   - La extensión completará **únicamente** los campos oficiales verificados en esa página, los resaltará en verde para tu revisión y te mostrará cuáles se completaron y cuáles requieren intervención manual (por estar en otra página o no coincidir con el selector oficial).

---

## 4. Cómo Ejecutar las Pruebas Automatizadas (con Datos Ficticios)

El proyecto incluye pruebas automatizadas reproducibles con Vitest, Supertest y JSDOM que validan todos los requisitos del Paso 3 utilizando exclusivamente datos ficticios (`TEST USER`, `15/06/1990`, `TEST123456` y `00123456`):

```powershell
# Ejecutar toda la suite de pruebas automatizadas (aplicación base + integración Fase 1)
npm.cmd test

# Verificar tipado estático de TypeScript
npm.cmd run typecheck
```

También puedes probar visualmente en el navegador abriendo:
```text
http://localhost:5185/simulador-ceac
```

---

## 5. Limitaciones Técnicas y Legales Documentadas

1. **Arquitectura multi-página y sesión del portal oficial CEAC (`ceac.state.gov`):**
   - El portal oficial del Departamento de Estado de EE. UU. divide el formulario DS-160 en múltiples pantallas ASP.NET WebForms protegidas por CAPTCHA inicial, identificador de solicitud (`Application ID`), preguntas de seguridad y tiempos de sesión estrictos.
   - Los campos de **Nombre y Fecha de nacimiento** residen en la pantalla *Personal Information 1*, mientras que el **Número de pasaporte** reside en la pantalla *Passport Information*.
   - Por diseño seguro, la extensión **no navega entre pantallas ni envía postbacks de ASP.NET**: el usuario avanza manualmente a cada pantalla en el portal oficial y activa la transferencia en la página visible.
2. **Verificación en producción vs. entorno local:**
   - No se afirma que el autorrelleno funcione de forma desatendida en el portal oficial gubernamental en producción sin supervisión humana, ya que una sesión real de CEAC requiere resolver un CAPTCHA humano en vivo y el Departamento de Estado puede actualizar los identificadores internos de su plantilla ASP.NET (`ctl00_SiteContentPlaceHolder_FormView1_...`).
   - Si algún selector del sitio oficial cambia o no puede verificarse con certeza del 100%, la extensión **se abstiene de escribir en él** y presenta el valor exacto para su copia o transferencia manual.
3. **Restricciones estrictas de seguridad y cumplimiento legal:**
   - La extensión **nunca** elude CAPTCHAs, controles de acceso ni límites del portal oficial.
   - La extensión **nunca** envía (`Submit`) ni firma electrónicamente (`Sign and Submit`) la solicitud. El solicitante conserva en todo momento el control exclusivo y la responsabilidad legal de revisar y presentar su formulario oficial.
