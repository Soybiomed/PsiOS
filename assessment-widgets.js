/* ==========================================================================
   PsiOS · Widgets de evaluación puntuables

   Las plantillas permiten registrar respuestas, calcular una puntuación y
   guardar el resultado en la ficha del paciente. Son ayudas de registro:
   no sustituyen los manuales originales ni el juicio profesional.
   ========================================================================== */

const YES_NO = [
  { value: '0', label: 'No' },
  { value: '1', label: 'Sí' }
];

const LSAS_SITUATIONS = [
  'Hablar en público ante una audiencia',
  'Hablar en una reunión o clase pequeña',
  'Conversar con desconocidos',
  'Mantener contacto visual',
  'Conocer a personas nuevas en un evento social',
  'Comer o beber en público',
  'Escribir o firmar mientras otros miran',
  'Participar o hacer una pregunta en una reunión',
  'Leer en voz alta ante otros',
  'Actuar, cantar o tocar un instrumento en público',
  'Asistir a una entrevista',
  'Hacer una llamada en presencia de otras personas',
  'Viajar en transporte público',
  'Ir al supermercado o a una tienda',
  'Comer solo en un restaurante',
  'Iniciar una conversación con alguien del otro sexo',
  'Hablar con una figura de autoridad',
  'Discutir o expresar desacuerdo',
  'Salir con amigos o pareja a un lugar público',
  'Asistir a una boda o celebración',
  'Usar un baño público',
  'Pedir ayuda o probarse ropa con asistencia',
  'Rechazar una invitación o decir «no»',
  'Mostrar enfado o disgusto ante otros'
];

const WIDGETS = {
  'evaluacion-riesgo-suicida': {
    title: 'C-SSRS · Cribado de riesgo suicida',
    note: 'Pauta de cribado breve (Columna 1 del C-SSRS). Una respuesta «Sí» exige exploración clínica inmediata; no es una evaluación de riesgo completa.',
    max: 5,
    fields: [
      { id: 'q1', label: '1. ¿Ha deseado estar muerto o piensa que sería mejor morir?', type: 'yesno' },
      { id: 'q2', label: '2. ¿Ha pensado realmente en quitarse la vida?', type: 'yesno' },
      { id: 'q3', label: '3. ¿Ha pensado en cómo podría hacerlo?', type: 'yesno' },
      { id: 'q4', label: '4. ¿Ha tenido intención de actuar sobre esos pensamientos?', type: 'yesno' },
      { id: 'q5', label: '5. ¿Ha comenzado a preparar un plan o ha dado pasos al respecto?', type: 'yesno' }
    ],
    score: values => {
      const yes = WIDGETS['evaluacion-riesgo-suicida'].fields.filter(f => values[f.id] === '1').length;
      if (yes === 0) return { score: 0, text: 'Sin ideación suicida referida en el cribado.' };
      if (yes <= 2) return { score: yes, text: 'Ideación suicida leve: requiere exploración clínica y plan de seguridad.' };
      if (yes <= 4) return { score: yes, text: 'Riesgo moderado-grave: evaluación urgente y supervisión.' };
      return { score: yes, text: 'Riesgo grave: activar protocolo de urgencia y vigilancia continua.' };
    }
  },

  'evaluacion-sintomas-obsesivos-ybocs': {
    title: 'Y-BOCS · Obsesiones y compulsiones',
    note: 'Registro de gravedad de 10 ítems (0-4). Puntuación total 0-40. La versión completa incluye además una lista de contenidos y una entrevista semiestructurada.',
    max: 40,
    fields: [
      { id: 'o1', label: '1. Tiempo ocupado por obsesiones', type: 'scale', max: 4 },
      { id: 'o2', label: '2. Interferencia de las obsesiones', type: 'scale', max: 4 },
      { id: 'o3', label: '3. Malestar por las obsesiones', type: 'scale', max: 4 },
      { id: 'o4', label: '4. Resistencia a las obsesiones', type: 'scale', max: 4 },
      { id: 'o5', label: '5. Control sobre las obsesiones', type: 'scale', max: 4 },
      { id: 'c1', label: '6. Tiempo ocupado por compulsiones', type: 'scale', max: 4 },
      { id: 'c2', label: '7. Interferencia de las compulsiones', type: 'scale', max: 4 },
      { id: 'c3', label: '8. Malestar si se impiden las compulsiones', type: 'scale', max: 4 },
      { id: 'c4', label: '9. Resistencia a las compulsiones', type: 'scale', max: 4 },
      { id: 'c5', label: '10. Control sobre las compulsiones', type: 'scale', max: 4 }
    ],
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const severity = total <= 7 ? 'Subclínico' : total <= 15 ? 'Leve' : total <= 23 ? 'Moderado' : total <= 31 ? 'Grave' : 'Muy grave';
      return { score: total, text: `Gravedad ${severity} (0-7 subclínico, 8-15 leve, 16-23 moderado, 24-31 grave, 32-40 muy grave).` };
    }
  },

  'evaluacion-consumo-alcohol-cage': {
    title: 'CAGE · Cribado de consumo de alcohol',
    note: 'Cuatro preguntas de cribado. Dos o más respuestas afirmativas sugieren posible problema alcohólico y requieren valoración clínica.',
    max: 4,
    fields: [
      { id: 'q1', label: '1. ¿Ha sentido alguna vez que debía recortar su bebida? (Cut down)', type: 'yesno' },
      { id: 'q2', label: '2. ¿Le ha molestado que alguien critiquen su forma de beber? (Annoyed)', type: 'yesno' },
      { id: 'q3', label: '3. ¿Se ha sentido culpable por haber bebido? (Guilty)', type: 'yesno' },
      { id: 'q4', label: '4. ¿Ha bebido por la mañana para calmarse o mejorar una resaca? (Eye-opener)', type: 'yesno' }
    ],
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      return {
        score: total,
        text: total >= 2 ? 'Cribado positivo (≥ 2): indicada valoración más detallada del consumo.' : 'Cribado negativo (< 2). No descarta consumo problemático.'
      };
    }
  },

  'evaluacion-examen-estado-mental-global': {
    title: 'MMSE · Mini-Examen Mental (versión de 30 puntos)',
    note: 'Registro abreviado por dominios. Puntos de corte orientativos: 24-30 normal, 18-23 deterioro leve, 10-17 moderado, 0-9 grave. Ajustar por edad y escolaridad según el manual.',
    max: 30,
    fields: [
      { id: 'orient_t', label: 'Orientación temporal (año, estación, mes, día, fecha) · 0-5', type: 'scale', max: 5 },
      { id: 'orient_e', label: 'Orientación espacial (país, región, ciudad, lugar, piso) · 0-5', type: 'scale', max: 5 },
      { id: 'registro', label: 'Registro inmediato de tres palabras · 0-3', type: 'scale', max: 3 },
      { id: 'atencion', label: 'Atención y cálculo (restar 7 desde 100 o deletrear) · 0-5', type: 'scale', max: 5 },
      { id: 'recuerdo', label: 'Recuerdo diferido de las tres palabras · 0-3', type: 'scale', max: 3 },
      { id: 'nombra', label: 'Denominación de dos objetos · 0-2', type: 'scale', max: 2 },
      { id: 'repite', label: 'Repetición de una frase · 0-1', type: 'scale', max: 1 },
      { id: 'ordena', label: 'Comprensión y ejecución de tres órdenes · 0-3', type: 'scale', max: 3 },
      { id: 'lee', label: 'Lectura y ejecución de una frase escrita · 0-1', type: 'scale', max: 1 },
      { id: 'escribe', label: 'Escritura espontánea de una frase · 0-1', type: 'scale', max: 1 },
      { id: 'copia', label: 'Copia del dibujo de dos pentágonos · 0-1', type: 'scale', max: 1 }
    ],
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const severity = total >= 24 ? 'sin deterioro' : total >= 18 ? 'deterioro leve' : total >= 10 ? 'deterioro moderado' : 'deterioro grave';
      return { score: total, text: `Puntuación ${total}/30: ${severity}. Interpretar según edad, escolaridad y contexto.` };
    }
  },

  'evaluacion-conciencia-glasgow': {
    title: 'Escala de Coma de Glasgow (GCS)',
    note: 'Puntuación 3-15. No aplicable a pacientes sedados o con alteración farmacológica sin el debido ajuste.',
    max: 15,
    fields: [
      { id: 'ocular', label: 'Apertura ocular (1 = ninguna, 2 = al dolor, 3 = a la voz, 4 = espontánea)', type: 'scale', max: 4, min: 1 },
      { id: 'verbal', label: 'Respuesta verbal (1 = ninguna, 2 = sonidos, 3 = palabras, 4 = confusa, 5 = orientada)', type: 'scale', max: 5, min: 1 },
      { id: 'motora', label: 'Respuesta motora (1 = ninguna, 2 = extensión, 3 = flexión anormal, 4 = retirada, 5 = localiza dolor, 6 = obedece órdenes)', type: 'scale', max: 6, min: 1 }
    ],
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const severity = total >= 13 ? 'TCE leve' : total >= 9 ? 'TCE moderado' : 'TCE grave';
      return { score: total, text: `GCS ${total}/15: ${severity}. Registrar también la vía aérea y signos de alarma.` };
    }
  },

  'evaluacion-conciencia-delirium-cam': {
    title: 'CAM · Confusion Assessment Method',
    note: 'Delirium probable cuando están presentes el criterio 1 y el 2, más el 3 o el 4.',
    max: 4,
    fields: [
      { id: 'q1', label: '1. Inicio agudo y curso fluctuante', type: 'yesno' },
      { id: 'q2', label: '2. Alteración de la atención', type: 'yesno' },
      { id: 'q3', label: '3. Pensamiento desorganizado', type: 'yesno' },
      { id: 'q4', label: '4. Alteración del nivel de conciencia', type: 'yesno' }
    ],
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const probable = values.q1 === '1' && values.q2 === '1' && (values.q3 === '1' || values.q4 === '1');
      return { score: total, text: probable ? 'CAM positivo: sugiere delirium. Buscar causa orgánica y derivar según gravedad.' : 'CAM negativo con los criterios registrados; repetir la valoración si hay cambios.' };
    }
  },

  'evaluacion-signos-extrapiramidales': {
    title: 'SAS / BARS · Registro de signos extrapiramidales',
    note: 'SAS (Simpson-Angus): 10 ítems 0-4; valor orientativo: media > 0,5 sugiere signos extrapiramidales. BARS: 4 dominios 0-3 más valoración global 0-5. Contrastar con el manual y el contexto farmacológico.',
    max: 45,
    fields: [
      { id: 's1', label: 'SAS 1. Distensión muscular', type: 'scale', max: 4 },
      { id: 's2', label: 'SAS 2. Rigidez en rueda dentada', type: 'scale', max: 4 },
      { id: 's3', label: 'SAS 3. Rigidez generalizada', type: 'scale', max: 4 },
      { id: 's4', label: 'SAS 4. Temblor', type: 'scale', max: 4 },
      { id: 's5', label: 'SAS 5. Movimientos coreoatetósicos', type: 'scale', max: 4 },
      { id: 's6', label: 'SAS 6. Sacudidas mioclónicas', type: 'scale', max: 4 },
      { id: 's7', label: 'SAS 7. Temblor de manos', type: 'scale', max: 4 },
      { id: 's8', label: 'SAS 8. Temblor de piernas', type: 'scale', max: 4 },
      { id: 's9', label: 'SAS 9. Movimientos de glabela', type: 'scale', max: 4 },
      { id: 's10', label: 'SAS 10. Salivación', type: 'scale', max: 4 },
      { id: 'b1', label: 'BARS 1. Akatasia objetiva', type: 'scale', max: 3 },
      { id: 'b2', label: 'BARS 2. Malestar subjetivo', type: 'scale', max: 3 },
      { id: 'b3', label: 'BARS 3. Malestar relacionado con la inquietud', type: 'scale', max: 3 },
      { id: 'b4', label: 'BARS 4. Impacto funcional', type: 'scale', max: 3 },
      { id: 'bg', label: 'BARS valoración global clínica', type: 'scale', max: 5 }
    ],
    score: values => {
      const sasKeys = ['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10'];
      const barsKeys = ['b1','b2','b3','b4'];
      const sas = sasKeys.reduce((s, k) => s + (Number(values[k]) || 0), 0);
      const bars = barsKeys.reduce((s, k) => s + (Number(values[k]) || 0), 0);
      const global = Number(values.bg) || 0;
      return {
        score: sas,
        text: `SAS ${sas}/40 (media ${(sas / 10).toFixed(1)}), BARS parcial ${bars}/12, global ${global}/5. Revisar dosis y antecedentes de reacción extrapiramidal.`
      };
    }
  },

  'evaluacion-fobias-ansiedad-social': {
    title: 'LSAS · Escala de Ansiedad Social de Liebowitz',
    note: 'Registro abreviado de 24 situaciones con miedo y evitación (0-3 cada una; total 0-144). Contrastar la redacción completa con el manual original.',
    max: 144,
    fields: LSAS_SITUATIONS.flatMap((situation, index) => [
      { id: `f${index + 1}`, label: `${index + 1}. ${situation} — miedo`, type: 'scale', max: 3 },
      { id: `a${index + 1}`, label: `${index + 1}. ${situation} — evitación`, type: 'scale', max: 3 }
    ]),
    score: values => {
      const total = Object.values(values).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const severity = total < 30 ? 'sin fobia social significativa' : total < 50 ? 'ansiedad social leve' : total < 65 ? 'ansiedad social moderada' : total < 80 ? 'ansiedad social marcada' : 'ansiedad social muy severa';
      return { score: total, text: `LSAS ${total}/144: ${severity}. Considerar también el subtipo de ejecución frente al generalizado.` };
    }
  },

  'confiabilidad-error-estandar-medicion': {
    title: 'Calculadora de alfa de Cronbach',
    note: 'Introduce una matriz de datos: una fila por sujeto y columnas separadas por comas o tabuladores, sin cabecera. Requiere al menos 2 sujetos y 2 ítems.',
    type: 'cronbach',
    max: 1
  },

  'protocolo-construccion-tests-tornimbeni': {
    title: 'Calculadora de alfa de Cronbach (Tornimbeni)',
    note: 'Cálculo de consistencia interna para la batería pilotada. Una fila por sujeto, columnas separadas por comas o tabuladores.',
    type: 'cronbach',
    max: 1
  }
};

const escapeHtml = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

function scaleOptions(field) {
  const min = field.min ?? 0;
  const options = [];
  for (let i = min; i <= field.max; i += 1) {
    options.push(`<option value="${i}">${i}</option>`);
  }
  return options.join('');
}

function fieldHtml(field) {
  const id = `psios-assess-${field.id}`;
  if (field.type === 'yesno') {
    return `
      <label class="psios-assess-field" for="${id}">
        <span>${escapeHtml(field.label)}</span>
        <select id="${id}" data-assess-id="${field.id}">
          <option value="">—</option>
          ${YES_NO.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}
        </select>
      </label>`;
  }
  return `
    <label class="psios-assess-field" for="${id}">
      <span>${escapeHtml(field.label)}</span>
      <select id="${id}" data-assess-id="${field.id}">
        <option value="">—</option>
        ${scaleOptions(field)}
      </select>
    </label>`;
}

function cronbach(matrix) {
  const rows = matrix.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => line.split(/[\t,;]+/).map(v => v.trim()).filter(v => v !== ''));
  if (rows.length < 2) return { error: 'Se requieren al menos 2 filas de datos.' };
  const k = rows[0].length;
  if (k < 2) return { error: 'Se requieren al menos 2 columnas (ítems).' };
  if (rows.some(row => row.length !== k)) return { error: 'Todas las filas deben tener el mismo número de valores.' };
  const numbers = rows.map(row => row.map(Number));
  if (numbers.some(row => row.some(v => !Number.isFinite(v)))) return { error: 'Hay valores no numéricos en la matriz.' };

  const variance = values => {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1);
  };
  const columnVariance = Array.from({ length: k }, (_, i) => variance(numbers.map(row => row[i])));
  const totals = numbers.map(row => row.reduce((a, b) => a + b, 0));
  const totalVariance = variance(totals);
  if (totalVariance === 0) return { error: 'La varianza total es cero; no se puede estimar la consistencia interna.' };
  const alpha = (k / (k - 1)) * (1 - columnVariance.reduce((a, b) => a + b, 0) / totalVariance);
  const interpretation = alpha < 0 ? 'Consistencia inaceptable: revisar la dirección de los ítems.' :
    alpha < 0.5 ? 'Consistencia baja.' : alpha < 0.7 ? 'Consistencia aceptable en exploración.' :
    alpha < 0.9 ? 'Consistencia buena.' : 'Consistencia excelente; revisar redundancia de ítems.';
  return { score: Number(alpha.toFixed(3)), text: `α = ${alpha.toFixed(3)} · n = ${rows.length} · k = ${k}. ${interpretation}` };
}

/**
 * Inserta el widget correspondiente a un recurso del catálogo.
 * `controller` debe exponer `patients`, `getCurrentDoctor()` y
 * `savePatientAssessment(assessmentId, result, patientId)`.
 */
export function injectAssessmentWidget(itemId, container, controller) {
  const def = WIDGETS[itemId];
  if (!def || !container) return null;

  const widget = document.createElement('section');
  widget.className = 'psios-assessment-widget';
  widget.dataset.assessmentId = itemId;

  const isCronbach = def.type === 'cronbach';
  const fieldsHtml = isCronbach
    ? `<label class="psios-assess-field" for="psios-assess-matrix"><span>Matriz de respuestas (filas = sujetos, columnas = ítems)</span><textarea id="psios-assess-matrix" class="psios-assess-matrix" rows="6" placeholder="1,2,3,4\n2,3,2,4\n3,3,2,5"></textarea></label>`
    : def.fields.map(fieldHtml).join('');

  const clinic = (typeof window !== 'undefined' && window.psiosClinic) || controller;
  const patients = (clinic?.patients || []).filter(p => p && p.id && p.name);
  widget.innerHTML = `
    <div class="psios-assess-header">
      <span class="psios-assess-badge">🧮 REGISTRO CUANTIFICABLE</span>
      <h3>${escapeHtml(def.title)}</h3>
      <p>${escapeHtml(def.note)}</p>
    </div>
    <div class="psios-assess-fields">${fieldsHtml}</div>
    <div class="psios-assess-result" aria-live="polite">Sin calcular.</div>
    <div class="psios-assess-actions">
      <label class="psios-assess-patient">
        <span>Guardar en paciente</span>
        <select class="psios-assess-patient-select">
          <option value="">Seleccionar paciente…</option>
          ${patients.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join('')}
        </select>
      </label>
      <button type="button" class="psios-assess-btn psios-assess-clear">Limpiar</button>
      <button type="button" class="psios-assess-btn psios-assess-calc">Calcular</button>
      <button type="button" class="psios-assess-btn primary psios-assess-save">💾 Guardar resultado</button>
    </div>
    <p class="psios-assess-disclaimer">⚠️ Plantilla de registro no validada como instrumento autónomo. Debe cotejarse con el manual original y con la entrevista clínica.</p>
  `;

  container.appendChild(widget);

  let lastResult = null;
  const resultEl = widget.querySelector('.psios-assess-result');
  const patientSelect = widget.querySelector('.psios-assess-patient-select');

  widget.querySelector('.psios-assess-clear').addEventListener('click', () => {
    widget.querySelectorAll('select').forEach(select => { select.value = ''; });
    const matrix = widget.querySelector('.psios-assess-matrix');
    if (matrix) matrix.value = '';
    lastResult = null;
    resultEl.textContent = 'Sin calcular.';
    resultEl.classList.remove('positive', 'warning');
  });

  widget.querySelector('.psios-assess-calc').addEventListener('click', () => {
    if (isCronbach) {
      lastResult = cronbach(widget.querySelector('.psios-assess-matrix').value || '');
    } else {
      const values = {};
      widget.querySelectorAll('[data-assess-id]').forEach(select => {
        if (select.value !== '') values[select.dataset.assessId] = select.value;
      });
      if (Object.keys(values).length < def.fields.length) {
        lastResult = { error: `Faltan ${def.fields.length - Object.keys(values).length} respuestas por completar.` };
      } else {
        lastResult = def.score(values);
      }
    }
    if (lastResult?.error) {
      resultEl.textContent = lastResult.error;
      resultEl.classList.add('warning');
      resultEl.classList.remove('positive');
      return;
    }
    resultEl.classList.remove('warning');
    resultEl.classList.add('positive');
    resultEl.innerHTML = `<strong>${escapeHtml(lastResult.score)}${isCronbach ? '' : ` / ${def.max}`}</strong> · ${escapeHtml(lastResult.text)}`;
  });

  widget.querySelector('.psios-assess-save').addEventListener('click', () => {
    if (!lastResult || lastResult.error) {
      resultEl.textContent = 'Primero calcula un resultado válido.';
      resultEl.classList.add('warning');
      return;
    }
    const patientId = patientSelect.value || controller?.activeSheetPatientId || '';
    if (!patientId) {
      resultEl.textContent = 'Selecciona un paciente antes de guardar.';
      resultEl.classList.add('warning');
      return;
    }
    const clinic = (typeof window !== 'undefined' && window.psiosClinic) || controller;
    if (typeof clinic?.savePatientAssessment !== 'function') {
      resultEl.textContent = 'El controlador clínico no permite guardar resultados.';
      resultEl.classList.add('warning');
      return;
    }
    const ok = clinic.savePatientAssessment(itemId, {
      title: def.title,
      score: lastResult.score,
      max: def.max,
      interpretation: lastResult.text,
      date: new Date().toISOString()
    }, patientId);
    resultEl.textContent = ok ? `✅ Resultado guardado en ${patientSelect.options[patientSelect.selectedIndex]?.textContent || 'la ficha'}.` : 'No se pudo guardar el resultado.';
    resultEl.classList.toggle('positive', Boolean(ok));
    resultEl.classList.toggle('warning', !ok);
  });

  return widget;
}

export const ASSESSMENT_WIDGET_IDS = Object.keys(WIDGETS);
