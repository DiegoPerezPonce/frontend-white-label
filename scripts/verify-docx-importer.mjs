/**
 * Verifica la conversión docx → HTML (Task EXT-01).
 * Uso: pnpm run verify:docx
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mammoth from 'mammoth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(__dirname, '..', 'fixtures', 'sample.docx');

if (!fs.existsSync(fixturePath)) {
  console.error('Falta fixtures/sample.docx. Ejecuta: pnpm run fixture:docx');
  process.exit(1);
}

const buffer = fs.readFileSync(fixturePath);
const styleMap = [
  "p[style-name='Heading 1'] => h1:fresh",
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
].join('\n');

const result = await mammoth.convertToHtml(
  { buffer },
  { styleMap, includeDefaultStyleMap: true },
);

const html = result.value;
const checks = [
  ['h1 generado', html.includes('<h1>')],
  ['h2 generado', html.includes('<h2>')],
  ['h3 generado', html.includes('<h3>')],
  ['texto guia', html.includes('Guia de productos')],
  ['texto marisco', html.includes('Gambas, mejillones')],
];

let failed = 0;
for (const [label, ok] of checks) {
  if (!ok) {
    console.error(`✗ ${label}`);
    failed += 1;
  } else {
    console.log(`✓ ${label}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} comprobación(es) fallida(s).`);
  process.exit(1);
}

console.log('\nConversión docx → HTML verificada correctamente.');
