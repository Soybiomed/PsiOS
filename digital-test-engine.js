/* ==========================================================================
   PsiOS · Motor de tests digitales
   --------------------------------------------------------------------------
   Convierte cada definición de `clinical-tests-data.js` en:
     1) Un formulario virtual interactivo con cálculo y guardado en ficha.
     2) Una hoja imprimible (Imprimir / Guardar como PDF) idéntica al PDF
        estático servido desde /recursos/tests/.
   ========================================================================== */

import { getClinicalTestDef } from './clinical-tests-data.js';

const ASSET_BASE = (() => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) {
      return import.meta.env.BASE_URL.replace(/\/?$/, '/');
    }
  } catch { /* entorno sin bundler */ }
  return './';
})();

const esc = (value) => String(value == null ? '' : value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function optionInput(type, name, value, label, score, extra = {}) {
  const id = `dt-${name}-${String(value).replace(/[^a-z0-9_-]/gi, '_')}-${Math.random().toString(36).slice(2, 7)}`;
  if (type === 'radio') {
    return `
      <label class="psios-dt-option" for="${id}">
        <input type="radio" id="${id}" name="${esc(name)}" value="${esc(value)}" data-score="${esc(score)}" ${extra.checked ? 'checked' : ''} />
        <span class="psios-dt-option-label">${esc(label)}</span>
      </label>`;
  }
  if (type === 'checkbox') {
    return `
      <label class="psios-dt-option" for="${id}">
        <input type="checkbox" id="${id}" name="${esc(name)}" value="${esc(value)}" data-score="${esc(score)}" />
        <span class="psios-dt-option-label">${esc(label)}</span>
      </label>`;
  }
  return `
    <label class="psios-dt-field" for="${id}">
      <span>${esc(label)}</span>
      <input type="${type}" id="${id}" name="${esc(name)}" data-score="${esc(score)}" ${extra.min != null ? `min="${esc(extra.min)}"` : ''} ${extra.max != null ? `max="${esc(extra.max)}"` : ''} ${extra.step ? `step="${esc(extra.step)}"` : ''} ${extra.placeholder ? `placeholder="${esc(extra.placeholder)}"` : ''} />
      ${extra.unit ? `<small>${esc(extra.unit)}</small>` : ''}
    </label>`;
}

function itemHtml(item) {
  if (item.type === 'number' || item.type === 'text' || item.type === 'date') {
    return `
      <div class="psios-dt-item psios-dt-item--field" data-item-id="${esc(item.id)}">
        <label class="psios-dt-item-label" for="dt-${esc(item.id)}">${esc(item.text)}</label>
        <input class="psios-dt-input" type="${item.type}" id="dt-${esc(item.id)}" name="${esc(item.id)}" data-item-id="${esc(item.id)}" ${item.min != null ? `min="${esc(item.min)}"` : ''} ${item.max != null ? `max="${esc(item.max)}"` : ''} />
        ${item.unit ? `<span class="psios-dt-unit">${esc(item.unit)}</span>` : ''}
      </div>`;
  }

  const options = item.options || [];
  const many = options.length > 6;
  return `
    <div class="psios-dt-item" data-item-id="${esc(item.id)}">
      <p class="psios-dt-item-label">${esc(item.text)}</p>
      <div class="psios-dt-options ${many ? 'psios-dt-options--grid' : ''}" role="radiogroup" aria-label="${esc(item.text)}">
        ${options.map(opt => optionInput('radio', item.id, opt.value, opt.label, opt.score)).join('')}
      </div>
    </div>`;
}

function patientFieldsHtml(def) {
  const fields = def.patientFields || [];
  const all = [
    { id: 'name', label: 'Nombre y apellidos', type: 'text', placeholder: 'Ej. Mateo Silva' },
    { id: 'age', label: 'Edad / curso', type: 'text', placeholder: 'Ej. 34 años' },
    { id: 'date', label: 'Fecha de evaluación', type: 'date' },
    { id: 'examiner', label: 'Evaluador / profesional', type: 'text', placeholder: 'Ej. Psicólogo clínico' },
    ...fields
  ];
  return all.map(f => `
    <label class="psios-dt-patient-field">
      <span>${esc(f.label)}</span>
      <input type="${f.type || 'text'}" data-patient-field="${esc(f.id)}" placeholder="${esc(f.placeholder || '')}" />
    </label>`).join('');
}

function sectionHtml(section) {
  return `
    <fieldset class="psios-dt-section">
      <legend>
        <span class="psios-dt-section-title">${esc(section.title)}</span>
        ${section.instruction ? `<small>${esc(section.instruction)}</small>` : ''}
      </legend>
      ${section.items.map(itemHtml).join('')}
    </fieldset>`;
}

function headerHtml(def) {
  return `
    <div class="psios-dt-hero">
      <div class="psios-dt-hero-main">
        <span class="psios-dt-badge">${esc(def.icon || '🧪')} TEST DIGITAL · ${esc(def.code || '')}</span>
        <h3>${esc(def.title)}</h3>
        <p class="psios-dt-author">${esc(def.author || '')}</p>
        <p class="psios-dt-summary">${esc(def.summary || '')}</p>
        ${def.instructions ? `<p class="psios-dt-instructions"><strong>Consigna:</strong> ${esc(def.instructions)}</p>` : ''}
      </div>
      <div class="psios-dt-hero-meta">
        ${def.details?.duration ? `<div><span>Duración</span><strong>${esc(def.details.duration)}</strong></div>` : ''}
        ${def.details?.edition ? `<div><span>Versión</span><strong>${esc(def.details.edition)}</strong></div>` : ''}
        ${def.scoring?.max != null ? `<div><span>Rango</span><strong>${esc(def.scoring.min ?? 0)}–${esc(def.scoring.max)}</strong></div>` : ''}
      </div>
    </div>`;
}

function collectValues(root) {
  const scores = {};
  const raw = {};
  const numbers = {};
  const texts = {};
  const values = {};

  root.querySelectorAll('[data-item-id]').forEach(item => {
    const itemId = item.dataset.itemId;
    const radio = item.querySelector('input[type="radio"]:checked');
    const input = item.querySelector('input:not([type="radio"]):not([type="checkbox"]), textarea');
    if (radio) {
      values[itemId] = radio.value;
      raw[itemId] = radio.value;
      const score = Number(radio.dataset.score);
      if (Number.isFinite(score)) scores[itemId] = score;
    } else if (input && input.value !== '') {
      values[itemId] = input.value;
      if (input.type === 'number' || input.inputMode === 'numeric') {
        const num = Number(input.value);
        numbers[itemId] = input.value.trim() === '' ? null : num;
        if (Number.isFinite(num)) scores[itemId] = num;
      } else {
        texts[itemId] = input.value;
      }
    }
  });

  return { scores, raw, numbers, texts, values };
}

function countExpected(def) {
  let n = 0;
  (def.sections || []).forEach(section => section.items.forEach(item => {
    if (item.type === 'text') n += 0; // opcionales
    else n += 1;
  }));
  return n;
}

function countAnswered(values) {
  return Object.keys(values).length;
}

function renderResult(def, result) {
  if (!result) return '<div class="psios-dt-result-empty">Sin calcular todavía.</div>';
  if (result.error) return `<div class="psios-dt-result psios-dt-result--error">${esc(result.error)}</div>`;
  const alert = Boolean(result.alert || result.level === 'Grave' || result.level === 'Cribado positivo' || result.level === 'Posible discinesia tardía');
  const total = result.total == null ? '—' : result.total;
  const max = result.max == null ? (def.scoring?.max == null ? '' : `/${def.scoring.max}`) : (result.max ? `/${result.max}` : '');
  const breakdown = result.breakdown
    ? `<div class="psios-dt-breakdown">${Object.entries(result.breakdown).map(([k, v]) => `<span>${esc(k)}: <strong>${esc(v)}</strong></span>`).join('')}</div>`
    : '';
  return `
    <div class="psios-dt-result ${alert ? 'psios-dt-result--alert' : 'psios-dt-result--ok'}">
      <div class="psios-dt-result-score">${esc(total)}<small>${esc(max)}</small></div>
      <div class="psios-dt-result-body">
        <strong>${esc(result.level || 'Resultado calculado')}</strong>
        <p>${esc(result.text || '')}</p>
        ${breakdown}
      </div>
    </div>`;
}

function buildPrintableHtml(def, values, result) {
  const date = values.__date || new Date().toLocaleDateString('es-ES');
  const rows = [];
  (def.sections || []).forEach(section => {
    rows.push(`<h3>${esc(section.title)}</h3>`);
    if (section.instruction) rows.push(`<p class="muted">${esc(section.instruction)}</p>`);
    section.items.forEach(item => {
      const direct = values[item.id];
      if (item.options && item.options.length) {
        rows.push(`<div class="item"><div class="q">${esc(item.text)}</div><div class="opts">${item.options.map(o => `<span class="opt ${direct === o.value ? 'sel' : ''}">${direct === o.value ? '☒' : '☐'} ${esc(o.label)}</span>`).join('')}</div></div>`);
      } else {
        rows.push(`<div class="item"><div class="q">${esc(item.text)}</div><div class="blank">${esc(direct || '')}</div></div>`);
      }
    });
  });
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8" /><title>${esc(def.title)} · PsiOS</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; font-size: 10.5pt; line-height: 1.45; }
  header { border-bottom: 3px solid #2563eb; padding-bottom: 8px; margin-bottom: 12px; }
  .kicker { color: #2563eb; font-weight: 800; letter-spacing: .08em; font-size: 8pt; text-transform: uppercase; }
  h1 { font-size: 17pt; margin: 4px 0; }
  h2 { font-size: 12pt; margin: 4px 0 0; color: #334155; font-weight: 600; }
  h3 { font-size: 11pt; color: #1d4ed8; margin: 14px 0 5px; padding-bottom: 3px; border-bottom: 1px solid #dbeafe; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 3px 16px; margin: 10px 0; font-size: 9.5pt; }
  .meta div { border-bottom: 1px dotted #cbd5e1; padding: 3px 0; }
  .muted { color: #64748b; font-size: 9pt; margin: 2px 0 6px; }
  .item { margin: 5px 0 8px; page-break-inside: avoid; }
  .q { font-weight: 600; margin-bottom: 3px; }
  .opts { display: flex; flex-wrap: wrap; gap: 4px 12px; }
  .opt { font-size: 9.5pt; }
  .opt.sel { font-weight: 700; color: #1d4ed8; }
  .blank { border-bottom: 1px solid #94a3b8; height: 18px; max-width: 240px; }
  .result { margin-top: 12px; border: 1px solid #bfdbfe; background: #eff6ff; border-radius: 8px; padding: 10px; }
  .result.alert { border-color: #fecaca; background: #fef2f2; }
  .result strong { display: block; font-size: 11pt; }
  footer { margin-top: 18px; padding-top: 8px; border-top: 1px solid #e2e8f0; font-size: 7.5pt; color: #64748b; }
</style></head>
<body>
<header>
  <div class="kicker">PsiOS · Instrumento de evaluación clínica</div>
  <h1>${esc(def.title)}</h1>
  <h2>${esc(def.author || '')} · ${esc(def.details?.edition || '')}</h2>
</header>
<div class="meta">
  <div><strong>Nombre:</strong> ${esc(values.__name || '')}</div>
  <div><strong>Edad / curso:</strong> ${esc(values.__age || '')}</div>
  <div><strong>Fecha:</strong> ${esc(date)}</div>
  <div><strong>Evaluador:</strong> ${esc(values.__examiner || '')}</div>
</div>
<p class="muted">${esc(def.instructions || '')}</p>
${rows.join('\n')}
<div class="result ${result?.alert ? 'alert' : ''}">
  <strong>Resultado: ${esc(result?.total ?? '—')}${def.scoring?.max != null ? ' / ' + esc(def.scoring.max) : ''} · ${esc(result?.level || 'Sin calcular')}</strong>
  <div>${esc(result?.text || '')}</div>
</div>
<footer>${esc(def.details?.scope || '')} ${esc(def.details?.clinicalGuidance || '')}<br/>Plantilla PsiOS de registro y cribado. No sustituye el manual original, los baremos locales ni el juicio clínico profesional.</footer>
</body></html>`;
}

export function injectDigitalTest(idOrCatalogId, container, controller = null) {
  const def = getClinicalTestDef(idOrCatalogId);
  if (!def || !container) return null;

  const existing = container.querySelector(`[data-digital-test="${def.id}"]`);
  if (existing) existing.remove();

  const root = document.createElement('section');
  root.className = 'psios-digital-test';
  root.dataset.digitalTest = def.id;
  root.setAttribute('aria-label', def.title);

  root.innerHTML = `
    ${headerHtml(def)}
    <div class="psios-dt-patient">
      <div class="psios-dt-patient-head">
        <span>👤 Datos de la evaluación</span>
        <span class="psios-dt-progress" aria-live="polite">0 / ${countExpected(def)} respondidos</span>
      </div>
      <div class="psios-dt-patient-grid">${patientFieldsHtml(def)}</div>
    </div>
    <form class="psios-dt-form" novalidate>
      ${(def.sections || []).map(sectionHtml).join('')}
    </form>
    <div class="psios-dt-result-wrap">${renderResult(def, null)}</div>
    <div class="psios-dt-actions">
      <button type="button" class="psios-dt-btn psios-dt-print">🖨 Imprimir / PDF</button>
      <a class="psios-dt-btn" href="${esc(`${ASSET_BASE}recursos/tests/${def.pdfFile}`)}" download>⬇ PDF del test</a>
      <button type="button" class="psios-dt-btn psios-dt-clear">Limpiar</button>
      <button type="button" class="psios-dt-btn primary psios-dt-calc">Calcular resultado</button>
    </div>
    <div class="psios-dt-save-row">
      <label>
        <span>Guardar en la ficha del paciente</span>
        <select class="psios-dt-patient-select">
          <option value="">Seleccionar paciente…</option>
        </select>
      </label>
      <button type="button" class="psios-dt-btn psios-dt-save primary">💾 Guardar resultado</button>
    </div>
    <p class="psios-dt-disclaimer">⚠️ ${esc(def.details?.clinicalGuidance || '')} Plantilla de registro y cribado: no sustituye el manual original, los baremos locales ni el juicio clínico profesional.</p>
  `;

  const form = root.querySelector('.psios-dt-form');
  const resultWrap = root.querySelector('.psios-dt-result-wrap');
  const progress = root.querySelector('.psios-dt-progress');
  const patientSelect = root.querySelector('.psios-dt-patient-select');
  let lastResult = null;

  const clinic = (typeof window !== 'undefined' && window.psiosClinic) || controller;
  const patients = (clinic?.patients || []).filter(p => p && p.id && p.name);
  patients.forEach(p => {
    const option = document.createElement('option');
    option.value = p.id;
    option.textContent = p.name;
    patientSelect.appendChild(option);
  });

  const refreshProgress = () => {
    const values = collectValues(form).values;
    const total = countExpected(def);
    const answered = Math.min(countAnswered(values), total);
    progress.textContent = `${answered} / ${total} respondidos`;
    progress.classList.toggle('complete', answered >= total && total > 0);
  };
  form.addEventListener('input', refreshProgress);
  form.addEventListener('change', refreshProgress);
  refreshProgress();

  const getPatientValues = () => {
    const out = {};
    root.querySelectorAll('[data-patient-field]').forEach(input => {
      out[`__${input.dataset.patientField}`] = input.value;
    });
    return out;
  };

  const compute = () => {
    const ctx = collectValues(form);
    const expected = countExpected(def);
    const missing = expected - countAnswered(ctx.values);
    if (missing > 0) {
      lastResult = { error: `Faltan ${missing} respuesta${missing === 1 ? '' : 's'} por completar antes de calcular.` };
    } else {
      try {
        lastResult = def.scoring?.compute ? def.scoring.compute(ctx) : {
          total: Object.values(ctx.scores).reduce((a, b) => a + b, 0),
          level: 'Resultado registrado',
          text: 'Sin baremo automático definido; revise el manual original.'
        };
      } catch (error) {
        lastResult = { error: `No se pudo calcular el resultado: ${error.message}` };
      }
    }
    resultWrap.innerHTML = renderResult(def, lastResult);
    return lastResult;
  };

  root.querySelector('.psios-dt-calc').addEventListener('click', () => {
    compute();
    resultWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  root.querySelector('.psios-dt-clear').addEventListener('click', () => {
    form.reset();
    root.querySelectorAll('[data-patient-field]').forEach(input => { input.value = ''; });
    lastResult = null;
    resultWrap.innerHTML = renderResult(def, null);
    refreshProgress();
  });

  root.querySelector('.psios-dt-print').addEventListener('click', () => {
    if (!lastResult || lastResult.error) compute();
    const values = { ...collectValues(form).values, ...getPatientValues() };
    const html = buildPrintableHtml(def, values, lastResult);
    const win = window.open('', '_blank', 'width=920,height=1200');
    if (!win) {
      resultWrap.innerHTML = '<div class="psios-dt-result psios-dt-result--error">El navegador bloqueó la ventana de impresión. Permita las ventanas emergentes para generar el PDF.</div>';
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { try { win.print(); } catch { /* el usuario puede imprimir manualmente */ } }, 350);
  });

  root.querySelector('.psios-dt-save').addEventListener('click', () => {
    if (!lastResult || lastResult.error) compute();
    if (!lastResult || lastResult.error) return;
    const patientId = patientSelect.value || clinic?.activeSheetPatientId || '';
    if (!patientId) {
      resultWrap.innerHTML = '<div class="psios-dt-result psios-dt-result--error">Selecciona un paciente antes de guardar el resultado.</div>';
      return;
    }
    if (typeof clinic?.savePatientAssessment !== 'function') {
      resultWrap.innerHTML = '<div class="psios-dt-result psios-dt-result--error">El controlador clínico no permite guardar resultados en esta sesión.</div>';
      return;
    }
    const patientValues = getPatientValues();
    const ctx = collectValues(form);
    const payload = {
      title: def.title,
      testId: def.id,
      code: def.code,
      score: lastResult.total,
      max: lastResult.max ?? def.scoring?.max ?? null,
      level: lastResult.level,
      interpretation: lastResult.text,
      answers: ctx.values,
      patient: {
        name: patientValues.__name || '',
        age: patientValues.__age || '',
        date: patientValues.__date || '',
        examiner: patientValues.__examiner || ''
      },
      date: new Date().toISOString()
    };
    const ok = clinic.savePatientAssessment(def.catalogId, payload, patientId);
    resultWrap.innerHTML = renderResult(def, {
      ...lastResult,
      text: ok
        ? `✅ Resultado guardado en ${patientSelect.options[patientSelect.selectedIndex]?.textContent || 'la ficha del paciente'}. ${lastResult.text || ''}`
        : 'No se pudo guardar el resultado en la ficha.'
    });
  });

  container.appendChild(root);
  return root;
}
