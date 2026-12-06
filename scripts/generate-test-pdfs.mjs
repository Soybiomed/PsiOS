/* ==========================================================================
   PsiOS · Generador de PDFs de tests clínicos
   --------------------------------------------------------------------------
   Crea una hoja imprimible por cada definición de `clinical-tests-data.js`
   y la guarda en `public/recursos/tests/`, ruta servida por la biblioteca.

   Uso:  node scripts/generate-test-pdfs.mjs
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIGITAL_TESTS } from '../clinical-tests-data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'recursos', 'tests');

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 46;
const CONTENT_W = PAGE_W - MARGIN * 2;

const BLUE = '0.145 0.388 0.922';
const DARK = '0.059 0.09 0.165';
const SLATE = '0.294 0.333 0.412';
const MUTED = '0.392 0.455 0.545';
const LIGHT = '0.902 0.925 0.957';
const RED = '0.78 0.125 0.125';

/* ----------------------------- utilidades ------------------------------ */

function normalizeText(value) {
  return String(value == null ? '' : value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2022\u25CF]/g, '-')
    .replace(/[\u2192]/g, '->')
    .replace(/[\u2190]/g, '<-')
    .replace(/[\u2265]/g, '>=')
    .replace(/[\u2264]/g, '<=')
    .replace(/\u00B7/g, '-')
    .replace(/[\u2705\u2714\u2713]/g, '[OK]')
    .replace(/[\u26A0\uFE0F]/g, '!')
    .replace(/[\uD800-\uDFFF]/g, '');
}

function pdfEscape(str) {
  return normalizeText(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function charWidth(ch) {
  if ('iljtfr.,:;\'!|'.includes(ch)) return 0.28;
  if ('mwMW'.includes(ch)) return 0.84;
  if ('ABCDEFGHKNOPQRSUVXYZ'.includes(ch)) return 0.66;
  if ('0123456789'.includes(ch)) return 0.55;
  if (ch === ' ') return 0.28;
  if ('-+/=()[]'.includes(ch)) return 0.35;
  return 0.51;
}

function textWidth(str, size, bold = false) {
  let units = 0;
  for (const ch of normalizeText(str)) units += charWidth(ch);
  return units * size * (bold ? 1.035 : 1);
}

function wrapText(str, size, maxWidth, bold = false) {
  const paragraphs = normalizeText(str).split(/\n/);
  const lines = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (textWidth(candidate, size, bold) <= maxWidth) {
        line = candidate;
      } else {
        if (line) lines.push(line);
        if (textWidth(word, size, bold) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (textWidth(chunk + ch, size, bold) > maxWidth) { lines.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          line = chunk;
        } else {
          line = word;
        }
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [''];
}

/* --------------------------- documento PDF ----------------------------- */

class PdfDocument {
  constructor() {
    this.pages = [];
    this.newPage();
  }

  newPage() {
    this.content = [];
    this.y = PAGE_H - MARGIN;
    this.pages.push(this.content);
    this.pageNumber = this.pages.length;
  }

  ensure(space) {
    if (this.y - space < MARGIN + 26) this.newPage();
  }

  raw(command) { this.content.push(command); }

  text(str, { size = 10, bold = false, color = DARK, x = MARGIN, gap = 1.35, width = CONTENT_W, after = 0 } = {}) {
    const font = bold ? 'F2' : 'F1';
    const lines = wrapText(str, size, width, bold);
    for (const line of lines) {
      const lineHeight = size * gap;
      this.ensure(lineHeight);
      this.y -= lineHeight;
      this.raw(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${this.y.toFixed(2)} Tm (${pdfEscape(line)}) Tj ET`);
    }
    this.y -= after;
    return this;
  }

  rule({ color = LIGHT, width = 0.8, after = 4 } = {}) {
    this.ensure(after + 4);
    this.raw(`${color} RG ${width} w ${MARGIN} ${this.y.toFixed(2)} m ${(MARGIN + CONTENT_W).toFixed(2)} ${this.y.toFixed(2)} l S`);
    this.y -= after;
  }

  space(amount) { this.y -= amount; }

  box(lines, { fill = '0.937 0.965 1', border = '0.745 0.855 1', textColor = DARK } = {}) {
    const size = 9.5;
    const wrapped = lines.flatMap(([label, value, style]) => {
      const content = label ? `${label}: ${value || ''}` : (value || '');
      return wrapText(content, style?.size || size, CONTENT_W - 18, style?.bold).map(text => ({ text, style }));
    });
    const height = wrapped.reduce((acc, l) => acc + (l.style?.size || size) * 1.35, 12);
    this.ensure(height + 10);
    const top = this.y;
    this.raw(`${fill} rg ${MARGIN} ${(top - height - 6).toFixed(2)} ${CONTENT_W.toFixed(2)} ${(height + 6).toFixed(2)} re f`);
    this.raw(`${border} RG 0.8 w ${MARGIN} ${(top - height - 6).toFixed(2)} ${CONTENT_W.toFixed(2)} ${(height + 6).toFixed(2)} re S`);
    this.y = top - 6;
    wrapped.forEach(line => {
      const s = line.style?.size || size;
      this.y -= s * 1.35;
      this.raw(`BT /${line.style?.bold ? 'F2' : 'F1'} ${s} Tf ${line.style?.color || textColor} rg 1 0 0 1 ${(MARGIN + 9).toFixed(2)} ${this.y.toFixed(2)} Tm (${pdfEscape(line.text)}) Tj ET`);
    });
    this.y -= 8;
  }

  toBuffer() {
    const objects = [];
    const add = (body) => { objects.push(body); return objects.length; };

    const fontRegular = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pageIds = [];
    const contentIds = [];
    for (const page of this.pages) {
      const stream = page.join('\n');
      const contentId = add(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`);
      contentIds.push(contentId);
      pageIds.push(null);
    }

    const pagesId = add('PAGES_PLACEHOLDER');
    for (let i = 0; i < this.pages.length; i += 1) {
      const id = add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${contentIds[i]} 0 R >>`);
      pageIds[i] = id;
    }
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];
    objects.forEach((body, index) => {
      offsets.push(Buffer.byteLength(pdf, 'latin1'));
      pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xrefOffset = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    return Buffer.from(pdf, 'latin1');
  }
}

/* ---------------------------- composición ------------------------------ */

function composeTest(def) {
  const doc = new PdfDocument();

  // Encabezado
  doc.text(`PSIOS - INSTRUMENTO DE EVALUACION CLINICA`, { size: 7.5, bold: true, color: BLUE, gap: 1.6 });
  doc.text(def.title, { size: 16, bold: true, color: DARK, gap: 1.2 });
  doc.text(`${def.author || ''}${def.details?.edition ? ' - ' + def.details.edition : ''}`, { size: 8.8, color: SLATE, gap: 1.35 });
  doc.rule({ color: BLUE, width: 1.4, after: 6 });

  // Ficha del paciente
  doc.space(4);
  const patientFields = [
    'Nombre y apellidos: ________________________________________________',
    'Edad / curso: ______________________     Fecha: ____________________',
    'Evaluador / profesional: ____________________________________________'
  ];
  patientFields.forEach(line => {
    doc.text(line, { size: 9.2, color: DARK, gap: 1.5 });
  });
  doc.space(4);

  // Resumen y consigna
  if (def.summary) doc.text(def.summary, { size: 9, color: SLATE, gap: 1.42, after: 4 });
  if (def.instructions) {
    doc.text(`Consigna: ${def.instructions}`, { size: 8.6, color: MUTED, gap: 1.4, after: 4 });
  }

  // Secciones e ítems
  (def.sections || []).forEach(section => {
    doc.ensure(40);
    doc.space(6);
    doc.text(section.title, { size: 10.5, bold: true, color: BLUE, gap: 1.25, after: 2 });
    if (section.instruction) doc.text(section.instruction, { size: 7.8, color: MUTED, gap: 1.3, after: 2 });
    doc.rule({ color: '0.86 0.9 0.95', width: 0.6, after: 3 });

    section.items.forEach(item => {
      if (item.options && item.options.length) {
        const questionLines = wrapText(item.text, 9, CONTENT_W, false);
        doc.ensure(questionLines.length * 12 + 10);
        questionLines.forEach(line => doc.text(line, { size: 9, color: DARK, gap: 1.3 }));
        const optionText = item.options.map(o => `[ ] ${o.label}`).join('    ');
        const optionLines = wrapText(optionText, 8.4, CONTENT_W - 14, false);
        optionLines.forEach(line => doc.text(line, { size: 8.4, color: SLATE, x: MARGIN + 12, gap: 1.32 }));
        doc.space(3);
      } else {
        doc.text(item.text, { size: 9, color: DARK, gap: 1.3 });
        doc.text(`${item.unit ? `(${item.unit})` : ''} ____________________________________________`, { size: 8.6, color: SLATE, x: MARGIN + 12, gap: 1.5, after: 2 });
      }
    });
  });

  // Resultado / interpretación
  doc.space(6);
  doc.ensure(80);
  doc.text('Resultado e interpretación', { size: 10.5, bold: true, color: BLUE, gap: 1.25, after: 3 });
  const max = def.scoring?.max;
  doc.box([
    ['Puntuación total', max != null ? `________ / ${max}` : '________________'],
    ['Nivel / interpretación', '________________________________________________'],
    ['Observaciones', '____________________________________________________________']
  ], { fill: '0.937 0.965 1', border: '0.745 0.855 1' });

  if (def.details?.clinicalGuidance) {
    doc.text(`Orientación clínica: ${def.details.clinicalGuidance}`, { size: 8.2, color: SLATE, gap: 1.4, after: 2 });
  }

  // Referencias
  if (def.references?.length) {
    doc.space(3);
    doc.text('Referencias', { size: 8.6, bold: true, color: SLATE, gap: 1.3, after: 1 });
    def.references.forEach(ref => doc.text(ref, { size: 7.4, color: MUTED, gap: 1.32 }));
  }

  // Pie
  const footer = doc.pages.length;
  doc.pages.forEach((_, index) => {
    doc.content = doc.pages[index];
    const savedY = doc.y;
    doc.y = MARGIN + 10;
    doc.raw(`BT /F1 7 Tf ${MUTED} rg 1 0 0 1 ${MARGIN} ${MARGIN - 18} Tm (PsiOS - Plantilla de registro y cribado. No sustituye el manual original, los baremos locales ni el juicio clinico profesional.) Tj ET`);
    doc.raw(`BT /F1 7 Tf ${MUTED} rg 1 0 0 1 ${(PAGE_W - MARGIN - 40).toFixed(2)} ${MARGIN - 18} Tm (Pag. ${index + 1}/${footer}) Tj ET`);
    doc.y = savedY;
  });

  return doc.toBuffer();
}

/* ------------------------------- main ---------------------------------- */

function safeFileName(name) {
  return name.replace(/[\\/:*?"<>|]/g, '_');
}

fs.mkdirSync(OUT_DIR, { recursive: true });
let count = 0;
for (const def of DIGITAL_TESTS) {
  const buffer = composeTest(def);
  const fileName = safeFileName(def.pdfFile || `PSIOS_${def.id}.pdf`);
  fs.writeFileSync(path.join(OUT_DIR, fileName), buffer);
  count += 1;
  console.log(`  ${fileName}  (${(buffer.length / 1024).toFixed(1)} KB)`);
}
console.log(`\n${count} PDFs generados en ${path.relative(ROOT, OUT_DIR)}`);
