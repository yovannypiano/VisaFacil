# Guía de Despliegue a Producción — VisaFácil

Esta guía resume los pasos exactos para publicar **VisaFácil (app web + API)** en un servidor HTTPS y empaquetar la **Extensión de Chrome** lista para la Chrome Web Store.

---

## 1. Preparar variables de entorno en el servidor

Copia [`.env.production.example`](../.env.production.example) a `.env` en tu servidor (Render, Railway, Fly.io o VPS) y genera claves únicas:

```bash
# Generar JWT_SECRET (96 caracteres hex)
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# Generar VAULT_MASTER_KEY (64 caracteres hex = 32 bytes AES-256-GCM)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Configura `CORS_ORIGINS` con tu dominio HTTPS real (ej. `https://app.visafacil.com`).

---

## 2. Migrar base de datos a PostgreSQL (recomendado para producción)

En desarrollo local Prisma usa SQLite (`file:./dev.db`). Para producción multiusuario:

1. En `prisma/schema.prisma`, cambia `provider = "sqlite"` por `provider = "postgresql"`.
2. Configura `DATABASE_URL` con la URL de tu base PostgreSQL administrada.
3. Ejecuta las migraciones / sincronización de esquema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

---

## 3. Compilar e iniciar la aplicación web + API

En producción, un solo proceso Node sirve tanto la API (`/api/*`) como la interfaz React compilada (`dist/client/`):

```bash
npm ci
npm run build
npm start
```

Comprueba el estado del servidor en:
- `https://tu-dominio.com/api/health`

---

## 4. Empaquetar la Extensión de Chrome para producción (Chrome Web Store)

Ejecuta el script oficial indicando tu dominio HTTPS real:

```bash
npm run build:extension -- --origin=https://tu-dominio.com
```

Esto generará automáticamente:
- `dist/chrome-extension/` — Extensión limpia sin permisos de `localhost`, apuntando únicamente a `https://tu-dominio.com/*` y `https://ceac.state.gov/*`.
- `dist/visafacil-extension-prod.zip` — Archivo `.zip` listo para subir al **Chrome Web Store Developer Dashboard**.

Para llenar el formulario de revisión de Google (descripción, justificación de permisos y declaración de privacidad), copia directamente las secciones preparadas en [`CHROMEWEBSTORE.md`](../CHROMEWEBSTORE.md).
