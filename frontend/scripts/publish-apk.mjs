#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(FRONTEND_ROOT, 'public', 'descargas');
const TARGET_APK_NAME = 'Qasa.apk';

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  let apkPath = null;
  let version = null;
  let versionCodeArg = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--version' || arg === '-v') {
      version = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--version=')) {
      version = arg.split('=')[1];
    } else if (arg === '--version-code') {
      versionCodeArg = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--version-code=')) {
      versionCodeArg = arg.split('=')[1];
    } else if (!arg.startsWith('-') && !apkPath) {
      apkPath = arg;
    }
  }

  return { apkPath, version, versionCodeArg };
}

function computeVersionCode(semver, explicitCode) {
  if (explicitCode !== null && explicitCode !== undefined) {
    const parsed = Number(explicitCode);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      fail('El parámetro --version-code debe ser un entero positivo.');
    }
    return parsed;
  }
  const [major, minor, patch] = semver.split('.').map(Number);
  return major * 10000 + minor * 100 + patch;
}

const { apkPath, version, versionCodeArg } = parseArgs(process.argv.slice(2));

if (!apkPath) {
  fail('Debes indicar la ruta del archivo APK. Ejemplo: npm run publish:apk -- ./ruta/Qasa.apk --version 1.0.0');
}

const resolvedApkPath = path.resolve(process.cwd(), apkPath);
if (!fs.existsSync(resolvedApkPath)) {
  fail(`El archivo APK no existe en: ${resolvedApkPath}`);
}

const stat = fs.statSync(resolvedApkPath);
if (!stat.isFile()) {
  fail(`La ruta indicada no es un archivo válido: ${resolvedApkPath}`);
}

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  fail('Debes indicar --version con formato X.Y.Z (ejemplo: --version 1.0.0).');
}

const fileBuffer = fs.readFileSync(resolvedApkPath);
const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
const versionCode = computeVersionCode(version, versionCodeArg);
const date = new Date().toISOString().slice(0, 10);

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const targetApkPath = path.join(OUTPUT_DIR, TARGET_APK_NAME);
fs.copyFileSync(resolvedApkPath, targetApkPath);

const metadata = {
  version,
  versionCode,
  date,
  sizeBytes: stat.size,
  sha256,
  file: TARGET_APK_NAME
};

const versionJsonPath = path.join(OUTPUT_DIR, 'version.json');
fs.writeFileSync(versionJsonPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

console.log(`APK publicado correctamente en: ${targetApkPath}`);
console.log(`Metadatos escritos en: ${versionJsonPath}`);
console.log(JSON.stringify(metadata, null, 2));
