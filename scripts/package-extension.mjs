import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const rootDir = process.cwd();
const srcExtDir = path.join(rootDir, 'chrome-extension');
const outExtDir = path.join(rootDir, 'dist', 'chrome-extension');
const outZipPath = path.join(rootDir, 'dist', 'visafacil-extension-prod.zip');

const originArg = process.argv.find((arg) => arg.startsWith('--origin='));
const rawOrigin =
  (originArg ? originArg.slice('--origin='.length) : process.env.VISAFACIL_PROD_ORIGIN) ||
  'https://app.visafacil.com';
const prodOrigin = rawOrigin.replace(/\/+$/, '');

if (!prodOrigin.startsWith('https://')) {
  console.error(
    `[build:extension] Error: el dominio de producción debe usar HTTPS (recibido: ${prodOrigin}).`
  );
  process.exit(1);
}

// 1. Limpiar salida previa
fs.rmSync(outExtDir, { recursive: true, force: true });
fs.rmSync(outZipPath, { force: true });
fs.mkdirSync(outExtDir, { recursive: true });

// 2. Copiar solo los archivos de la extensión (excluyendo archivos ocultos o temporales)
function copyExtensionFiles(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name.endsWith('.map')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyExtensionFiles(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyExtensionFiles(srcExtDir, outExtDir);

// 3. Generar manifest.json de producción sin localhost ni permisos excesivos
const manifestPath = path.join(outExtDir, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

manifest.name = 'VisaFácil — Asistente de Transferencia DS-160';
manifest.description =
  'Transfiere tus datos preparados en VisaFácil al formulario oficial DS-160 (CEAC) con vista previa y confirmación explícita.';
manifest.host_permissions = ['https://ceac.state.gov/*', `${prodOrigin}/*`];
manifest.content_scripts = [
  {
    matches: [`${prodOrigin}/*`],
    js: ['content-visafacil.js'],
    run_at: 'document_idle',
  },
  {
    matches: ['https://ceac.state.gov/*'],
    js: ['content-ceac.js'],
    run_at: 'document_idle',
  },
];

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

// 4. Sustituir URL local por el origen HTTPS de producción en los scripts empaquetados
for (const relFile of ['service-worker.js', path.join('popup', 'popup.js')]) {
  const fullPath = path.join(outExtDir, relFile);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const updated = content.replace(/http:\/\/localhost:(5185|5173|4410|4000)/g, prodOrigin);
    fs.writeFileSync(fullPath, updated, 'utf8');
  }
}

// 5. Empaquetar ZIP listo para Chrome Web Store
if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${path.join(outExtDir, '*')}' -DestinationPath '${outZipPath}' -Force`,
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync('zip', ['-r', outZipPath, '.'], { cwd: outExtDir, stdio: 'inherit' });
}

console.log(`[build:extension] Extensión de producción generada para: ${prodOrigin}`);
console.log(`[build:extension] Carpeta: ${outExtDir}`);
console.log(`[build:extension] Paquete ZIP Chrome Web Store: ${outZipPath}`);
