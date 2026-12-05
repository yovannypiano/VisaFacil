# Guía de Despliegue a Producción — VisaFácil (VPS con CloudPanel + PM2)

Esta guía resume los pasos exactos para publicar **VisaFácil (app web + API)** en un VPS con **CloudPanel**, usando **GitHub**, **PM2** y **SQLite persistente**, además de empaquetar la **Extensión de Chrome**.

---

## 1. Crear el sitio Node.js en CloudPanel

1. En **CloudPanel**, ve a **Sites → Add Site → Create a Node.js Site**.
2. Configura:
   - **Domain Name:** tu dominio (ej. `app.visafacil.com`).
   - **Node.js Version:** **Node.js 20 LTS** o **Node.js 22 LTS**.
   - **App Port:** `4410` (o el puerto que elijas; debe coincidir con `PORT` en `.env`).
3. En la pestaña **SSL/TLS** del sitio, emite el certificado **Let's Encrypt** para habilitar HTTPS.

---

## 2. Conectar por SSH y clonar el repositorio desde GitHub

Inicia sesión en el VPS con el usuario del sitio creado por CloudPanel (ej. `ssh TU_USUARIO_SITIO@TU_IP_VPS`):

```bash
cd /home/TU_USUARIO_SITIO/htdocs/TU_DOMINIO
git clone https://github.com/yovannypiano/VisaFacil.git .
```

*(Si el repositorio es privado, configura una Deploy Key SSH en GitHub o autentícate con un Personal Access Token).*

---

## 3. Crear el directorio persistente para SQLite y configurar `.env`

Guarda la base de datos **fuera** de `htdocs/TU_DOMINIO` para que nunca se pierda al actualizar con `git pull`:

```bash
mkdir -p /home/TU_USUARIO_SITIO/data
cp .env.production.example .env
```

Genera claves únicas en el servidor (nunca las subas a GitHub):

```bash
# Generar JWT_SECRET (96 caracteres hex)
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# Generar ENCRYPTION_KEY (64 caracteres hex = 32 bytes AES-256-GCM)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Edita `.env` (`nano .env`) y completa:

- `NODE_ENV=production`
- `PORT=4410` (el mismo puerto configurado en CloudPanel)
- `DATABASE_URL="file:/home/TU_USUARIO_SITIO/data/visafacil.db"`
- `JWT_SECRET="<valor generado arriba>"`
- `ENCRYPTION_KEY="<valor generado arriba>"`
- `CORS_ORIGINS="https://TU_DOMINIO"`

---

## 4. Instalar dependencias, inicializar base de datos y compilar

```bash
npm ci
npx prisma generate
npx prisma db push
npm run build
```

---

## 5. Iniciar y mantener activo con PM2

```bash
pm2 start ecosystem.config.cjs
pm2 save
```

*(Si PM2 aún no está configurado para arrancar con el servidor, ejecuta `pm2 startup` como root/sudo una sola vez y sigue la instrucción que imprime).*

Verifica que la aplicación responde correctamente:

```bash
curl http://127.0.0.1:4410/api/health
```

Y desde tu navegador abre `https://TU_DOMINIO/api/health`.

---

## 6. Cómo actualizar VisaFácil en el futuro (sin perder datos)

Cada vez que subas cambios a GitHub, ejecuta en el VPS:

```bash
cd /home/TU_USUARIO_SITIO/htdocs/TU_DOMINIO
git pull origin main
npm ci
npx prisma generate
npx prisma db push
npm run build
pm2 restart visafacil
```

Como `visafacil.db` vive en `/home/TU_USUARIO_SITIO/data/` y `.env` está en `.gitignore`, tus datos y variables permanecen intactos.

---

## 7. (Opcional) Empaquetar la Extensión de Chrome para producción

Ejecuta el script oficial indicando tu dominio HTTPS real:

```bash
npm run build:extension -- --origin=https://TU_DOMINIO
```

Esto generará automáticamente:
- `dist/chrome-extension/` — Extensión limpia sin permisos de `localhost`, apuntando únicamente a `https://TU_DOMINIO/*` y `https://ceac.state.gov/*`.
- `dist/visafacil-extension-prod.zip` — Archivo `.zip` listo para subir al **Chrome Web Store Developer Dashboard**.

Para llenar el formulario de revisión de Google (descripción, justificación de permisos y declaración de privacidad), copia directamente las secciones preparadas en [`CHROMEWEBSTORE.md`](../CHROMEWEBSTORE.md).
