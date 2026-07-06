/**
 * Genera un .docx mínimo con títulos para verificar la conversión EXT-01.
 * Uso: node scripts/generate-docx-fixture.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, '..', 'fixtures');

const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Guia de productos</w:t></w:r></w:p>
    <w:p><w:r><w:t>Introduccion al catalogo marino de temporada.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Pescado azul</w:t></w:r></w:p>
    <w:p><w:r><w:t>Sardinas, caballa y boquerones frescos cada manana.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Marisco</w:t></w:r></w:p>
    <w:p><w:r><w:t>Gambas, mejillones y pulpo cocido bajo pedido.</w:t></w:r></w:p>
    <w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t>Conservacion</w:t></w:r></w:p>
    <w:p><w:r><w:t>Mantener refrigerado entre 0 y 4 grados.</w:t></w:r></w:p>
  </w:body>
</w:document>`;

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:styleId="Heading1" w:default="0">
    <w:name w:val="Heading 1"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2" w:default="0">
    <w:name w:val="Heading 2"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3" w:default="0">
    <w:name w:val="Heading 3"/>
  </w:style>
</w:styles>`;

const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const documentRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const zip = new JSZip();
zip.file('[Content_Types].xml', contentTypesXml);
zip.folder('_rels')?.file('.rels', relsXml);
zip.folder('word')?.file('document.xml', documentXml);
zip.folder('word')?.file('styles.xml', stylesXml);
zip.folder('word')?.folder('_rels')?.file('document.xml.rels', documentRelsXml);

await fs.promises.mkdir(fixturesDir, { recursive: true });
const buffer = await zip.generateAsync({ type: 'nodebuffer' });
const outputPath = path.join(fixturesDir, 'sample.docx');
await fs.promises.writeFile(outputPath, buffer);
console.log(`Fixture creado: ${outputPath}`);
