import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { DIGITAL_TESTS } from '../clinical-tests-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SCRATCH = path.join(ROOT, 'scratch');
const JSON_PATH = path.join(SCRATCH, 'tests.json');

fs.mkdirSync(SCRATCH, { recursive: true });
fs.writeFileSync(JSON_PATH, JSON.stringify(DIGITAL_TESTS, null, 2), 'utf-8');
console.log('Exportadas ' + DIGITAL_TESTS.length + ' definiciones');

const py = spawnSync('python', [path.join(ROOT, 'scripts', 'generate-test-pdfs.py')], {
  cwd: ROOT,
  stdio: 'inherit',
  encoding: 'utf-8'
});
if (py.status !== 0) {
  console.error('Error al ejecutar el generador Python.');
  process.exit(py.status || 1);
}
