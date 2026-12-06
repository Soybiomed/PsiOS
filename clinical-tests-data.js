/* ==========================================================================
   PsiOS · Instrumentos de evaluación y tests clínicos (datos + baremación)
   --------------------------------------------------------------------------
   Cada definición alimenta dos salidas:
     1) Formulario digital interactivo (digital-test-engine.js)
     2) Formulario PDF imprimible (scripts/generate-test-pdfs.mjs)

   Las escalas se basan en instrumentos de dominio público o de uso clínico
   extendido descritos en los manuales de la biblioteca (Kaplan & Sadock,
   Kolb & Whishaw, Santrock, Myers, Oblitas, Anastasi, Gregory).
   Son ayudas de registro y cribado: no sustituyen el manual original, los
   baremos locales ni el juicio clínico profesional.
   ========================================================================== */

const APP_BASE = (() => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) {
      return import.meta.env.BASE_URL;
    }
  } catch {
    /* entorno Node (generador de PDF) */
  }
  return './';
})();

const opt = (value, label, score = Number(value)) => ({ value: String(value), label, score });

const FREQ_0_3 = [
  opt(0, 'Nunca / en absoluto'),
  opt(1, 'Varios días'),
  opt(2, 'Más de la mitad de los días'),
  opt(3, 'Casi todos los días')
];

const FREQ_0_4 = [
  opt(0, 'Nunca'),
  opt(1, 'Casi nunca'),
  opt(2, 'A veces'),
  opt(3, 'A menudo'),
  opt(4, 'Casi siempre')
];

const SEV_0_4 = [
  opt(0, 'Ausente'),
  opt(1, 'Mínimo'),
  opt(2, 'Leve'),
  opt(3, 'Moderado'),
  opt(4, 'Marcado')
];

const SEV_0_7 = [
  opt(0, 'Ausente'),
  opt(1, 'Muy leve'),
  opt(2, 'Leve'),
  opt(3, 'Leve-moderado'),
  opt(4, 'Moderado'),
  opt(5, 'Moderado-grave'),
  opt(6, 'Grave'),
  opt(7, 'Extremo')
];

const SEV_1_5 = [
  opt(1, 'Nunca'),
  opt(2, 'Rara vez'),
  opt(3, 'A veces'),
  opt(4, 'A menudo'),
  opt(5, 'Siempre')
];

const YES_NO = [
  opt(0, 'No'),
  opt(1, 'Sí')
];

const FREQ_0_5 = [
  opt(0, 'Nunca'),
  opt(1, 'Casi nunca'),
  opt(2, 'Algunas veces'),
  opt(3, 'Bastantes veces'),
  opt(4, 'Casi siempre'),
  opt(5, 'Siempre')
];

const AGREE_1_5 = [
  opt(1, 'Muy en desacuerdo'),
  opt(2, 'En desacuerdo'),
  opt(3, 'Ni de acuerdo ni en desacuerdo'),
  opt(4, 'De acuerdo'),
  opt(5, 'Muy de acuerdo')
];

const SAT_1_7 = [
  opt(1, 'Muy insatisfecho/a'),
  opt(2, 'Insatisfecho/a'),
  opt(3, 'Algo insatisfecho/a'),
  opt(4, 'Ni satisfecho/a ni insatisfecho/a'),
  opt(5, 'Algo satisfecho/a'),
  opt(6, 'Satisfecho/a'),
  opt(7, 'Muy satisfecho/a')
];

const EPWORTH_0_3 = [
  opt(0, 'Nunca se adormilaría'),
  opt(1, 'Poca probabilidad'),
  opt(2, 'Probabilidad media'),
  opt(3, 'Gran probabilidad')
];

const DEV_0_2 = [
  opt(0, 'No logrado'),
  opt(1, 'En proceso'),
  opt(2, 'Logrado')
];

const EDINBURGH_OPTS = [
  opt('L', 'Izquierda', -1),
  opt('R', 'Derecha', 1),
  opt('B', 'Ambas por igual', 0)
];

const DEFAULT_PATIENT_FIELDS = [
  { id: 'name', label: 'Nombre y apellidos', type: 'text', placeholder: 'Ej. Mateo Silva' },
  { id: 'age', label: 'Edad / curso', type: 'text', placeholder: 'Ej. 34 años' },
  { id: 'date', label: 'Fecha de evaluación', type: 'date' },
  { id: 'examiner', label: 'Evaluador / profesional', type: 'text', placeholder: 'Ej. Psicólogo clínico' }
];

const BASE_DISCLAIMER = 'Plantilla de registro y cribado. No sustituye el manual original, los baremos locales ni el juicio clínico.';

const baseDetails = (edition, duration, scope, clinicalGuidance) => ({
  edition,
  duration,
  scope,
  clinicalGuidance
});

const makePatientFields = (extra = []) => [...DEFAULT_PATIENT_FIELDS, ...extra];

export const DIGITAL_TESTS = [
  /* ======================================================================
     1. PHQ-9 · Cuestionario sobre la salud del paciente (depresión)
     ====================================================================== */
  {
    id: 'phq9',
    catalogId: 'test-phq-9',
    code: 'TEST-PHQ-09',
    title: 'PHQ-9 · Cuestionario sobre la salud del paciente',
    shortTitle: 'PHQ-9',
    icon: '🌧️',
    author: 'Kroenke, Spitzer y Williams (1999) · Adaptación española',
    year: 1999,
    badge: 'Kaplan & Sadock • Cribado de depresión • 9 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'TRASTORNOS DEL ÁNIMO', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría (escalas de evaluación) · PHQ-9 de Kroenke et al.',
    summary: 'Cuestionario de 9 ítems para cribar, medir la gravedad y monitorizar la depresión mayor durante las últimas dos semanas. Cada ítem se puntúa de 0 a 3; el total va de 0 a 27. El ítem 9 explora ideación de muerte o autolesión y obliga a valoración de riesgo si es positivo.',
    topics: [
      'Criterios de depresión mayor de las últimas 2 semanas',
      'Gravedad: mínima, leve, moderada, moderada-grave y grave',
      'Monitorización de la respuesta al tratamiento',
      'Detección de ideación suicida (ítem 9)',
      'Uso en atención primaria y salud mental'
    ],
    details: baseDetails(
      'PHQ-9 (Kroenke et al., 1999) · versión española',
      '2–5 minutos',
      'Cribado y seguimiento de sintomatología depresiva en adultos.',
      'Un total ≥10 justifica evaluación clínica ampliada. Cualquier puntuación en el ítem 9 exige exploración del riesgo suicida y plan de seguridad.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Escalas de evaluación psiquiátrica', page: 309 },
    pdfFile: 'PSIOS_PHQ9_Cuestionario_Salud_Paciente.pdf',
    instructions: 'Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas? Marque una sola respuesta por ítem.',
    sections: [
      {
        id: 'phq9',
        title: 'Síntomas depresivos (últimas 2 semanas)',
        instruction: '0 = Nunca / 1 = Varios días / 2 = Más de la mitad de los días / 3 = Casi todos los días',
        items: [
          { id: 'phq9_1', text: '1. Poco interés o placer en hacer las cosas', options: FREQ_0_3 },
          { id: 'phq9_2', text: '2. Sentirse desanimado/a, deprimido/a o sin esperanza', options: FREQ_0_3 },
          { id: 'phq9_3', text: '3. Dificultad para conciliar el sueño, dormir demasiado o dormir mal', options: FREQ_0_3 },
          { id: 'phq9_4', text: '4. Sentirse cansado/a o con poca energía', options: FREQ_0_3 },
          { id: 'phq9_5', text: '5. Poco apetito o comer en exceso', options: FREQ_0_3 },
          { id: 'phq9_6', text: '6. Sentirse mal consigo mismo/a, fracasado/a o decepcionado/a de sí mismo/a', options: FREQ_0_3 },
          { id: 'phq9_7', text: '7. Dificultad para concentrarse en cosas como leer o ver la televisión', options: FREQ_0_3 },
          { id: 'phq9_8', text: '8. Moverse o hablar tan despacio que otras personas lo notan; o lo contrario, estar tan inquieto/a que se mueve más de lo habitual', options: FREQ_0_3 },
          { id: 'phq9_9', text: '9. Pensamientos de que estaría mejor muerto/a o de hacerse daño de alguna manera', options: FREQ_0_3 }
        ]
      }
    ],
    scoring: {
      max: 27,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const level = total <= 4 ? 'Mínima' : total <= 9 ? 'Leve' : total <= 14 ? 'Moderada' : total <= 19 ? 'Moderada-grave' : 'Grave';
        const suicide = (ctx.scores.phq9_9 || 0) > 0;
        return {
          total,
          max: 27,
          level,
          text: `PHQ-9 ${total}/27 · Depresión ${level.toLowerCase()}.` + (suicide ? ' ⚠️ Ítem 9 positivo: explorar ideación suicida de inmediato y activar plan de seguridad.' : ' Ítem 9 negativo en este registro.'),
          alert: suicide
        };
      }
    },
    references: ['Kroenke K, Spitzer RL, Williams JB. The PHQ-9. J Gen Intern Med. 2001;16(9):606-613.']
  },

  /* ======================================================================
     2. GAD-7 · Trastorno de ansiedad generalizada
     ====================================================================== */
  {
    id: 'gad7',
    catalogId: 'test-gad-7',
    code: 'TEST-GAD-07',
    title: 'GAD-7 · Escala de ansiedad generalizada',
    shortTitle: 'GAD-7',
    icon: '😰',
    author: 'Spitzer, Kroenke, Williams y Löwe (2006) · Adaptación española',
    year: 2006,
    badge: 'Kaplan & Sadock • Cribado de ansiedad • 7 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'TRASTORNOS DE ANSIEDAD', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · GAD-7 de Spitzer et al.',
    summary: 'Escala de 7 ítems para cribar y medir la gravedad de la ansiedad generalizada en las últimas dos semanas. Cada ítem se puntúa de 0 a 3; el total va de 0 a 21. Es sensible también a otros trastornos de ansiedad y útil para el seguimiento.',
    topics: [
      'Síntomas de ansiedad generalizada en las últimas 2 semanas',
      'Gravedad: mínima, leve, moderada y grave',
      'Cribado en atención primaria',
      'Monitorización de la respuesta terapéutica'
    ],
    details: baseDetails(
      'GAD-7 (Spitzer et al., 2006) · versión española',
      '2–4 minutos',
      'Cribado y seguimiento de ansiedad generalizada en adultos.',
      'Un total ≥10 sugiere ansiedad clínicamente significativa. Interpretar junto con la entrevista y descartar causas médicas.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos de ansiedad', page: 579 },
    pdfFile: 'PSIOS_GAD7_Escala_Ansiedad_Generalizada.pdf',
    instructions: 'Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas? Marque una sola respuesta por ítem.',
    sections: [
      {
        id: 'gad7',
        title: 'Síntomas de ansiedad (últimas 2 semanas)',
        instruction: '0 = Nunca / 1 = Varios días / 2 = Más de la mitad de los días / 3 = Casi todos los días',
        items: [
          { id: 'gad7_1', text: '1. Sentirse nervioso/a, ansioso/a o con los nervios de punta', options: FREQ_0_3 },
          { id: 'gad7_2', text: '2. No poder dejar de preocuparse o controlar las preocupaciones', options: FREQ_0_3 },
          { id: 'gad7_3', text: '3. Preocuparse demasiado por diferentes cosas', options: FREQ_0_3 },
          { id: 'gad7_4', text: '4. Dificultad para relajarse', options: FREQ_0_3 },
          { id: 'gad7_5', text: '5. Estar tan inquieto/a que es difícil quedarse quieto/a', options: FREQ_0_3 },
          { id: 'gad7_6', text: '6. Sentirse fácilmente irritado/a o irritable', options: FREQ_0_3 },
          { id: 'gad7_7', text: '7. Sentir miedo como si algo terrible fuera a pasar', options: FREQ_0_3 }
        ]
      }
    ],
    scoring: {
      max: 21,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const level = total <= 4 ? 'Mínima' : total <= 9 ? 'Leve' : total <= 14 ? 'Moderada' : 'Grave';
        return {
          total,
          max: 21,
          level,
          text: `GAD-7 ${total}/21 · Ansiedad ${level.toLowerCase()}.` + (total >= 10 ? ' Puntuación clínicamente significativa: ampliar evaluación.' : ' Por debajo del umbral habitual de cribado (≥10).')
        };
      }
    },
    references: ['Spitzer RL, Kroenke K, Williams JB, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-1097.']
  },

  /* ======================================================================
     3. AUDIT-C · Consumo de alcohol
     ====================================================================== */
  {
    id: 'audit-c',
    catalogId: 'test-audit-c',
    code: 'TEST-AUDIT-C',
    title: 'AUDIT-C · Cribado breve de consumo de alcohol',
    shortTitle: 'AUDIT-C',
    icon: '🍷',
    author: 'Babor, Higgins-Biddle, Saunders y Monteiro (OMS) · Versión de 3 ítems',
    year: 2001,
    badge: 'Kaplan & Sadock • Cribado de alcohol • 3 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'CONDUCTAS ADICTIVAS', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · AUDIT-C de la Organización Mundial de la Salud',
    summary: 'Versión abreviada de tres preguntas del AUDIT para identificar consumo de riesgo y dependencia alcohólica. Puntuación total de 0 a 12. Puntos de corte orientativos: ≥4 en hombres y ≥3 en mujeres.',
    topics: [
      'Frecuencia de consumo',
      'Cantidad habitual de alcohol',
      'Consumo episódico intensivo (binge drinking)',
      'Cribado en atención primaria y salud mental'
    ],
    details: baseDetails(
      'AUDIT-C (OMS) · 3 ítems',
      '1–2 minutos',
      'Cribado de consumo de riesgo y dependencia alcohólica.',
      'Un resultado positivo exige una evaluación diagnóstica completa (AUDIT de 10 ítems, historia de consumo y exploración).'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos relacionados con sustancias', page: 381 },
    pdfFile: 'PSIOS_AUDIT_C_Cribado_Alcohol.pdf',
    instructions: 'Marque la opción que mejor describa su consumo de alcohol durante el último año.',
    sections: [
      {
        id: 'auditc',
        title: 'Consumo de alcohol (último año)',
        instruction: 'Una sola respuesta por pregunta.',
        items: [
          {
            id: 'auditc_1',
            text: '1. ¿Con qué frecuencia consume alguna bebida alcohólica?',
            options: [
              opt(0, 'Nunca'),
              opt(1, 'Una vez al mes o menos'),
              opt(2, '2 a 4 veces al mes'),
              opt(3, '2 a 3 veces por semana'),
              opt(4, '4 o más veces por semana')
            ]
          },
          {
            id: 'auditc_2',
            text: '2. En un día típico de consumo, ¿cuántas bebidas alcohólicas toma?',
            options: [
              opt(0, '1 o 2'),
              opt(1, '3 o 4'),
              opt(2, '5 o 6'),
              opt(3, '7 a 9'),
              opt(4, '10 o más')
            ]
          },
          {
            id: 'auditc_3',
            text: '3. ¿Con qué frecuencia toma 6 o más bebidas en una sola ocasión?',
            options: [
              opt(0, 'Nunca'),
              opt(1, 'Menos de una vez al mes'),
              opt(2, 'Una vez al mes'),
              opt(3, 'Una vez por semana'),
              opt(4, 'A diario o casi a diario')
            ]
          }
        ]
      }
    ],
    scoring: {
      max: 12,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const positive = total >= 4;
        return {
          total,
          max: 12,
          level: positive ? 'Cribado positivo' : 'Cribado negativo',
          text: `AUDIT-C ${total}/12 · ${positive ? 'Posible consumo de riesgo (≥4 en hombres, ≥3 en mujeres). Ampliar evaluación.' : 'Sin señal de consumo de riesgo en este cribado; no descarta consumo problemático.'}`,
          alert: positive
        };
      }
    },
    references: ['Babor TF, Higgins-Biddle JC, Saunders JB, Monteiro MG. AUDIT. OMS, 2001.']
  },

  /* ======================================================================
     4. CIWA-Ar · Abstinencia alcohólica
     ====================================================================== */
  {
    id: 'ciwa-ar',
    catalogId: 'test-ciwa-ar',
    code: 'TEST-CIWA-AR',
    title: 'CIWA-Ar · Escala de abstinencia alcohólica',
    shortTitle: 'CIWA-Ar',
    icon: '🚨',
    author: 'Sullivan, Sykora y Schneiderman (1989)',
    year: 1989,
    badge: 'Kaplan & Sadock • Urgencias • 10 ítems (0–67)',
    categoryLabel: 'Escala de Gravedad y Monitorización',
    areas: ['EVALUACIÓN CLÍNICA', 'URGENCIAS', 'CONDUCTAS ADICTIVAS', 'PSIQUIATRÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · CIWA-Ar de Sullivan et al.',
    summary: 'Escala de 10 ítems para cuantificar la gravedad del síndrome de abstinencia alcohólica y guiar el tratamiento. Total de 0 a 67: <8 abstinencia mínima, 8–15 leve, 16–20 moderada y >20 grave con riesgo de delirium tremens.',
    topics: [
      'Náuseas y vómitos',
      'Temblor, sudoración y ansiedad',
      'Agitación y alteraciones perceptivas',
      'Cefalea y orientación',
      'Monitorización de la desintoxicación'
    ],
    details: baseDetails(
      'CIWA-Ar (Sullivan et al., 1989)',
      '5–10 minutos',
      'Gravedad de la abstinencia alcohólica y ajuste del tratamiento sintomático.',
      'Puntuaciones >15–20 requieren monitorización estrecha y valoración médica urgente. No sustituye la valoración de constantes, hidratación y riesgo de convulsiones.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Urgencias y sustancias', page: 897 },
    pdfFile: 'PSIOS_CIWA_Ar_Abstinencia_Alcoholica.pdf',
    instructions: 'Valore cada síntoma según su intensidad actual. Los anclajes específicos completos figuran en el manual original; esta plantilla usa una escala ordinal de gravedad.',
    sections: [
      {
        id: 'ciwa',
        title: 'Síntomas de abstinencia',
        instruction: '0 = Ausente … 7 = Extremo. Registrar el total y repetir según protocolo.',
        items: [
          { id: 'ciwa_1', text: '1. Náuseas y vómitos', options: SEV_0_7 },
          { id: 'ciwa_2', text: '2. Temblor', options: SEV_0_7 },
          { id: 'ciwa_3', text: '3. Sudoración', options: SEV_0_7 },
          { id: 'ciwa_4', text: '4. Ansiedad', options: SEV_0_7 },
          { id: 'ciwa_5', text: '5. Agitación', options: SEV_0_7 },
          { id: 'ciwa_6', text: '6. Alteraciones táctiles', options: SEV_0_7 },
          { id: 'ciwa_7', text: '7. Alteraciones auditivas', options: SEV_0_7 },
          { id: 'ciwa_8', text: '8. Alteraciones visuales', options: SEV_0_7 },
          { id: 'ciwa_9', text: '9. Cefalea', options: SEV_0_7 },
          { id: 'ciwa_10', text: '10. Orientación y estado mental', options: SEV_0_7 }
        ]
      }
    ],
    scoring: {
      max: 67,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const level = total < 8 ? 'Mínima o ausente' : total <= 15 ? 'Leve' : total <= 20 ? 'Moderada' : 'Grave';
        return {
          total,
          max: 67,
          level,
          text: `CIWA-Ar ${total}/67 · Abstinencia ${level.toLowerCase()}.` + (total > 20 ? ' ⚠️ Riesgo elevado de delirium tremens: valoración médica urgente.' : total >= 8 ? ' Considerar tratamiento sintomático y monitorización.' : ' Monitorización habitual.'),
          alert: total > 20
        };
      }
    },
    references: ['Sullivan JT, Sykora K, Schneiderman J, et al. Assessment of alcohol withdrawal: the CIWA-Ar. Br J Addict. 1989;84(11):1353-1357.']
  },

  /* ======================================================================
     5. YMRS · Young Mania Rating Scale
     ====================================================================== */
  {
    id: 'ymrs',
    catalogId: 'test-ymrs',
    code: 'TEST-YMRS',
    title: 'YMRS · Escala de manía de Young',
    shortTitle: 'YMRS',
    icon: '⚡',
    author: 'Young, Biggs, Ziegler y Meyer (1978)',
    year: 1978,
    badge: 'Kaplan & Sadock • Manía y bipolaridad • 11 ítems',
    categoryLabel: 'Escala de Gravedad Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'TRASTORNOS DEL ÁNIMO', 'URGENCIAS'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · YMRS de Young et al.',
    summary: 'Escala heteroaplicada de 11 ítems para medir la gravedad de la manía. Siete ítems se puntúan de 0 a 4 y cuatro de 0 a 8; el total va de 0 a 60. Un total ≥20 orienta a manía moderada-grave.',
    topics: [
      'Ánimo elevado, energía e interés sexual',
      'Sueño, irritabilidad y lenguaje',
      'Contenido del pensamiento y conducta disruptiva',
      'Apariencia, conciencia e introspección',
      'Monitorización del episodio maníaco'
    ],
    details: baseDetails(
      'YMRS (Young et al., 1978) · versión heteroaplicada',
      '15–30 minutos',
      'Gravedad de síntomas maníacos y seguimiento del tratamiento.',
      'Requiere entrevista y observación clínica. Un total ≥20 sugiere manía moderada-grave; valorar riesgo, capacidad de juicio y necesidad de ingreso.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos del estado de ánimo', page: 527 },
    pdfFile: 'PSIOS_YMRS_Escala_Mania_Young.pdf',
    instructions: 'Puntúe cada ítem según la entrevista y la observación durante la última semana. Use los anclajes del manual original; esta plantilla resume la gravedad ordinal.',
    sections: [
      {
        id: 'ymrs_a',
        title: 'Síntomas maníacos (0–4)',
        instruction: '0 = Ausente / 4 = Grave.',
        items: [
          { id: 'ymrs_1', text: '1. Estado de ánimo elevado', options: SEV_0_4 },
          { id: 'ymrs_2', text: '2. Aumento de la energía o actividad', options: SEV_0_4 },
          { id: 'ymrs_3', text: '3. Interés sexual', options: SEV_0_4 },
          { id: 'ymrs_4', text: '4. Sueño', options: SEV_0_4 },
          { id: 'ymrs_9', text: '9. Apariencia', options: SEV_0_4 },
          { id: 'ymrs_10', text: '10. Conciencia', options: SEV_0_4 },
          { id: 'ymrs_11', text: '11. Introspección', options: SEV_0_4 }
        ]
      },
      {
        id: 'ymrs_b',
        title: 'Síntomas maníacos (0–8)',
        instruction: '0 = Ausente / 8 = Grave.',
        items: [
          { id: 'ymrs_5', text: '5. Irritabilidad', options: SEV_0_7.concat([opt(8, 'Muy grave')]) },
          { id: 'ymrs_6', text: '6. Lenguaje (velocidad y cantidad)', options: SEV_0_7.concat([opt(8, 'Muy grave')]) },
          { id: 'ymrs_7', text: '7. Contenido del pensamiento (fuga de ideas)', options: SEV_0_7.concat([opt(8, 'Muy grave')]) },
          { id: 'ymrs_8', text: '8. Conducta disruptiva y agresiva', options: SEV_0_7.concat([opt(8, 'Muy grave')]) }
        ]
      }
    ],
    scoring: {
      max: 60,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const level = total < 12 ? 'Remisión o mínima' : total < 20 ? 'Leve' : total < 30 ? 'Moderada' : 'Grave';
        return {
          total,
          max: 60,
          level,
          text: `YMRS ${total}/60 · Manía ${level.toLowerCase()}.` + (total >= 20 ? ' Puntuación compatible con manía moderada-grave: valorar riesgo e ingreso.' : ' Seguimiento ambulatorio según juicio clínico.')
        };
      }
    },
    references: ['Young RC, Biggs JT, Ziegler VE, Meyer DA. A rating scale for mania: reliability, validity and sensitivity. Br J Psychiatry. 1978;133:429-435.']
  },

  /* ======================================================================
     6. CGI · Impresión clínica global
     ====================================================================== */
  {
    id: 'cgi',
    catalogId: 'test-cgi',
    code: 'TEST-CGI',
    title: 'CGI · Impresión clínica global',
    shortTitle: 'CGI',
    icon: '🌡️',
    author: 'Guy (1976) · National Institute of Mental Health',
    year: 1976,
    badge: 'Kaplan & Sadock • Gravedad y cambio • 2 ítems',
    categoryLabel: 'Escala de Gravedad Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'SEGUIMIENTO', 'INVESTIGACIÓN'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · CGI de Guy (NIMH)',
    summary: 'Medida global de dos ítems: gravedad de la enfermedad (CGI-S, de 1 a 7) y mejoría respecto al inicio del tratamiento (CGI-I, de 1 a 7). Es rápida, sensible al cambio y útil para el seguimiento clínico.',
    topics: [
      'Gravedad global actual (CGI-S)',
      'Impresión de mejoría (CGI-I)',
      'Seguimiento longitudinal',
      'Comparación entre momentos clínicos'
    ],
    details: baseDetails(
      'CGI (Guy, 1976)',
      '1–2 minutos',
      'Impresión global del clínico sobre gravedad y cambio.',
      'La CGI-I requiere un punto de referencia previo. No sustituye escalas específicas de síntomas.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Escalas de evaluación', page: 309 },
    pdfFile: 'PSIOS_CGI_Impresion_Clinica_Global.pdf',
    instructions: 'Seleccione la opción que mejor refleje su impresión clínica global actual.',
    sections: [
      {
        id: 'cgi',
        title: 'Impresión clínica global',
        instruction: 'Marque una opción por escala.',
        items: [
          {
            id: 'cgi_s',
            text: 'CGI-S · Gravedad de la enfermedad en el momento actual',
            options: [
              opt(1, '1 = Normal, no enfermo'),
              opt(2, '2 = Límite con la enfermedad'),
              opt(3, '3 = Levemente enfermo'),
              opt(4, '4 = Moderadamente enfermo'),
              opt(5, '5 = Marcadamente enfermo'),
              opt(6, '6 = Gravemente enfermo'),
              opt(7, '7 = Extremadamente enfermo')
            ]
          },
          {
            id: 'cgi_i',
            text: 'CGI-I · Cambio respecto al inicio del tratamiento',
            options: [
              opt(1, '1 = Mucho mejor'),
              opt(2, '2 = Bastante mejor'),
              opt(3, '3 = Algo mejor'),
              opt(4, '4 = Sin cambios'),
              opt(5, '5 = Algo peor'),
              opt(6, '6 = Bastante peor'),
              opt(7, '7 = Mucho peor')
            ]
          }
        ]
      }
    ],
    scoring: {
      max: 7,
      compute: ctx => {
        const s = ctx.scores.cgi_s || 0;
        const i = ctx.scores.cgi_i || 0;
        const severity = ['', 'Normal', 'Límite', 'Leve', 'Moderada', 'Marcada', 'Grave', 'Extrema'][s] || '—';
        const change = ['', 'Mucho mejor', 'Bastante mejor', 'Algo mejor', 'Sin cambios', 'Algo peor', 'Bastante peor', 'Mucho peor'][i] || '—';
        return {
          total: s,
          max: 7,
          level: severity,
          text: `CGI-S ${s || '—'}/7 (${severity}) · CGI-I ${i || '—'}/7 (${change}).`
        };
      }
    },
    references: ['Guy W. ECDEU Assessment Manual for Psychopharmacology. NIMH, 1976.']
  },

  /* ======================================================================
     7. AIMS · Discinesia tardía
     ====================================================================== */
  {
    id: 'aims',
    catalogId: 'test-aims',
    code: 'TEST-AIMS',
    title: 'AIMS · Escala de movimientos involuntarios anormales',
    shortTitle: 'AIMS',
    icon: '💊',
    author: 'Guy (1976) · Abnormal Involuntary Movement Scale',
    year: 1976,
    badge: 'Kaplan & Sadock • Discinesia tardía • 10 ítems',
    categoryLabel: 'Escala de Monitorización Farmacológica',
    areas: ['EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'NEUROLOGÍA', 'FARMACOVIGILANCIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · AIMS de Guy (NIMH)',
    summary: 'Escala observacional para detectar y cuantificar discinesia tardía en pacientes tratados con antipsicóticos. Evalúa siete regiones orofaciales y tres áreas corporales con gravedad de 0 a 4, más impresión global e incapacitación.',
    topics: [
      'Movimientos faciales, labios, mandíbula y lengua',
      'Extremidades y tronco',
      'Gravedad global e incapacitación',
      'Conciencia del paciente',
      'Farmacovigilancia de antipsicóticos'
    ],
    details: baseDetails(
      'AIMS (Guy, 1976)',
      '5–10 minutos',
      'Detección y monitorización de discinesia tardía.',
      'Cualquier ítem 1–7 con puntuación ≥2, o dos o más ítems con ≥1, sugiere movimientos anormales y exige revisión del tratamiento y seguimiento.'
    ),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Terapias biológicas y efectos adversos', page: 976 },
    pdfFile: 'PSIOS_AIMS_Discinesia_Tardia.pdf',
    instructions: 'Observe al paciente en reposo y durante la exploración. Puntúe la gravedad de cada región de 0 (ausente) a 4 (marcada).',
    sections: [
      {
        id: 'aims',
        title: 'Movimientos involuntarios',
        instruction: '0 = Ausente / 1 = Mínimo / 2 = Leve / 3 = Moderado / 4 = Marcado.',
        items: [
          { id: 'aims_1', text: '1. Músculos de la expresión facial', options: SEV_0_4 },
          { id: 'aims_2', text: '2. Labios y zona perioral', options: SEV_0_4 },
          { id: 'aims_3', text: '3. Mandíbula', options: SEV_0_4 },
          { id: 'aims_4', text: '4. Lengua', options: SEV_0_4 },
          { id: 'aims_5', text: '5. Extremidades superiores', options: SEV_0_4 },
          { id: 'aims_6', text: '6. Extremidades inferiores', options: SEV_0_4 },
          { id: 'aims_7', text: '7. Tronco', options: SEV_0_4 },
          { id: 'aims_8', text: '8. Gravedad global de los movimientos anormales', options: SEV_0_4 },
          { id: 'aims_9', text: '9. Incapacitación global por los movimientos', options: SEV_0_4 },
          { id: 'aims_10', text: '10. Conciencia del paciente sobre los movimientos', options: SEV_0_4 }
        ]
      }
    ],
    scoring: {
      max: 40,
      compute: ctx => {
        const body = ['aims_1','aims_2','aims_3','aims_4','aims_5','aims_6','aims_7'];
        const bodyScores = body.map(k => ctx.scores[k] || 0);
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const positive = bodyScores.some(v => v >= 2) || bodyScores.filter(v => v >= 1).length >= 2;
        return {
          total,
          max: 40,
          level: positive ? 'Posible discinesia tardía' : 'Sin signos significativos',
          text: `AIMS ${total}/40 · ${positive ? 'Movimientos anormales sugerentes: revisar antipsicóticos y seguimiento.' : 'No se detectan movimientos anormales significativos en este registro.'}`,
          alert: positive
        };
      }
    },
    references: ['Guy W. ECDEU Assessment Manual for Psychopharmacology. NIMH, 1976.']
  },

  /* ======================================================================
     8. Mini-Cog · Cribado cognitivo breve
     ====================================================================== */
  {
    id: 'mini-cog',
    catalogId: 'test-mini-cog',
    code: 'TEST-MINI-COG',
    title: 'Mini-Cog · Cribado cognitivo breve',
    shortTitle: 'Mini-Cog',
    icon: '🧩',
    author: 'Borson, Scanlan, Brush, Vitaliano y Dokmak (2000)',
    year: 2000,
    badge: 'Kolb & Whishaw • Cribado cognitivo • 3–5 minutos',
    categoryLabel: 'Instrumento de Cribado Cognitivo',
    areas: ['NEUROPSICOLOGÍA', 'EVALUACIÓN CLÍNICA', 'GERIATRÍA', 'FUNCIONES COGNITIVAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Mini-Cog de Borson et al.',
    summary: 'Prueba breve de cribado cognitivo que combina recuerdo de tres palabras y dibujo del reloj. Puntuación de 0 a 5; ≤2 sugiere deterioro cognitivo y justifica una evaluación neuropsicológica ampliada. Es rápida y poco influida por la escolaridad.',
    topics: [
      'Recuerdo diferido de tres palabras',
      'Dibujo del reloj (0–2)',
      'Cribado de demencia en atención primaria',
      'Derivación a evaluación neuropsicológica'
    ],
    details: baseDetails(
      'Mini-Cog (Borson et al., 2000)',
      '3–5 minutos',
      'Cribado cognitivo breve en adultos mayores.',
      'Un total ≤2 orienta a deterioro cognitivo, pero no diagnostica demencia. Ajustar por edad, escolaridad, audición y visión.'
    ),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Evaluación neuropsicológica y demencias', page: 1 },
    pdfFile: 'PSIOS_Mini_Cog_Cribado_Cognitivo.pdf',
    instructions: '1) Pida al paciente que memorice tres palabras y las repita. 2) Solicite el dibujo de un reloj con la hora indicada. 3) Pida que recuerde las tres palabras.',
    sections: [
      {
        id: 'minicog',
        title: 'Recuerdo y dibujo del reloj',
        instruction: 'Marque el resultado observado.',
        items: [
          {
            id: 'minicog_w1',
            text: 'Palabra 1 recordada (p. ej. «plátano»)',
            options: [opt(0, 'No recuerda'), opt(1, 'Recuerda')]
          },
          {
            id: 'minicog_w2',
            text: 'Palabra 2 recordada (p. ej. «amanecer»)',
            options: [opt(0, 'No recuerda'), opt(1, 'Recuerda')]
          },
          {
            id: 'minicog_w3',
            text: 'Palabra 3 recordada (p. ej. «silla»)',
            options: [opt(0, 'No recuerda'), opt(1, 'Recuerda')]
          },
          {
            id: 'minicog_clock',
            text: 'Dibujo del reloj',
            options: [
              opt(0, 'Anormal (sin números o agujas coherentes)'),
              opt(1, 'Error leve (omisiones o distorsiones)'),
              opt(2, 'Normal (números y agujas correctos)')
            ]
          }
        ]
      }
    ],
    scoring: {
      max: 5,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const positive = total <= 2;
        return {
          total,
          max: 5,
          level: positive ? 'Cribado positivo' : 'Cribado negativo',
          text: `Mini-Cog ${total}/5 · ${positive ? 'Posible deterioro cognitivo: derivar a evaluación neuropsicológica.' : 'Sin señal de deterioro en este cribado; repetir si hay cambios.'}`,
          alert: positive
        };
      }
    },
    references: ['Borson S, Scanlan J, Brush M, Vitaliano P, Dokmak A. The Mini-Cog. Int J Geriatr Psychiatry. 2000;15(11):1021-1027.']
  },

  /* ======================================================================
     9. Edinburgh Handedness Inventory
     ====================================================================== */
  {
    id: 'edinburgh',
    catalogId: 'test-edinburgh-lateralidad',
    code: 'TEST-EDIN-01',
    title: 'Edinburgh Handedness Inventory · Dominancia manual',
    shortTitle: 'Edinburgh',
    icon: '✋',
    author: 'Oldfield (1971)',
    year: 1971,
    badge: 'Kolb & Whishaw • Lateralidad manual • 10 ítems',
    categoryLabel: 'Inventario de Lateralidad',
    areas: ['NEUROPSICOLOGÍA', 'EVALUACIÓN CLÍNICA', 'DESARROLLO INFANTIL', 'PSICOMETRÍA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Edinburgh Handedness Inventory de Oldfield',
    summary: 'Inventario de 10 actividades para estimar la preferencia manual. Cada ítem se responde izquierda, derecha o ambas; el índice de lateralidad va de −100 (zurdo completo) a +100 (diestro completo). Complementa la observación clínica de la lateralidad.',
    topics: [
      'Preferencia manual en actividades cotidianas',
      'Índice de lateralidad de Oldfield',
      'Lateralidad diestra, zurda y mixta',
      'Relación con dominancia hemisférica y evaluación neuropsicológica'
    ],
    details: baseDetails(
      'Edinburgh Handedness Inventory (Oldfield, 1971)',
      '2–4 minutos',
      'Estimación de la preferencia manual.',
      'No equivale a dominancia cerebral ni sustituye una evaluación neuropsicológica. Registrar también la mano de escritura y la historia de corrección.'
    ),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Asimetría cerebral y evaluación', page: 1 },
    pdfFile: 'PSIOS_Edinburgh_Inventario_Lateralidad.pdf',
    instructions: 'Indique qué mano utiliza habitualmente para cada actividad. Si la preferencia es tan fuerte que nunca usaría la otra, marque esa mano; si es indiferente, marque «ambas».',
    sections: [
      {
        id: 'edinburgh',
        title: 'Preferencia manual',
        instruction: 'L = izquierda · R = derecha · B = ambas por igual.',
        items: [
          { id: 'edin_1', text: '1. Escribir', options: EDINBURGH_OPTS },
          { id: 'edin_2', text: '2. Dibujar', options: EDINBURGH_OPTS },
          { id: 'edin_3', text: '3. Lanzar una pelota', options: EDINBURGH_OPTS },
          { id: 'edin_4', text: '4. Usar tijeras', options: EDINBURGH_OPTS },
          { id: 'edin_5', text: '5. Cepillarse los dientes', options: EDINBURGH_OPTS },
          { id: 'edin_6', text: '6. Usar un cuchillo', options: EDINBURGH_OPTS },
          { id: 'edin_7', text: '7. Usar una cuchara', options: EDINBURGH_OPTS },
          { id: 'edin_8', text: '8. Barrer con una escoba', options: EDINBURGH_OPTS },
          { id: 'edin_9', text: '9. Encender una cerilla', options: EDINBURGH_OPTS },
          { id: 'edin_10', text: '10. Abrir un frasco', options: EDINBURGH_OPTS }
        ]
      }
    ],
    scoring: {
      max: 100,
      compute: ctx => {
        const right = Object.values(ctx.raw).filter(v => v === 'R').length;
        const left = Object.values(ctx.raw).filter(v => v === 'L').length;
        const both = Object.values(ctx.raw).filter(v => v === 'B').length;
        const denominator = right + left;
        const quotient = denominator === 0 ? 0 : ((right - left) / denominator) * 100;
        const level = quotient >= 40 ? 'Diestro' : quotient <= -40 ? 'Zurdo' : 'Mixto / ambidiestro';
        return {
          total: Math.round(quotient),
          max: 100,
          level,
          text: `Índice de lateralidad ${Math.round(quotient)} (R ${right} · L ${left} · B ${both}) · ${level}.`,
          breakdown: { right, left, both }
        };
      }
    },
    references: ['Oldfield RC. The assessment and analysis of handedness: the Edinburgh inventory. Neuropsychologia. 1971;9(1):97-113.']
  },

  /* ======================================================================
     10. Trail Making Test A/B (registro)
     ====================================================================== */
  {
    id: 'trail-making',
    catalogId: 'test-trail-making',
    code: 'TEST-TMT-01',
    title: 'Trail Making Test A/B · Registro de ejecución',
    shortTitle: 'TMT A/B',
    icon: '🔗',
    author: 'Partington y Leiter (1949) · Army Individual Test Battery',
    year: 1949,
    badge: 'Kolb & Whishaw • Atención y funciones ejecutivas',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'ATENCIÓN', 'FUNCIONES EJECUTIVAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Trail Making Test',
    summary: 'Registro de ejecución de las partes A y B del Trail Making Test. La parte A mide velocidad visomotora y atención sostenida; la parte B añade alternancia y flexibilidad mental. Se registran tiempos, errores y la diferencia B−A.',
    topics: [
      'Parte A: atención sostenida y velocidad visomotora',
      'Parte B: alternancia y flexibilidad cognitiva',
      'Errores y autocorrecciones',
      'Diferencia B−A como índice ejecutivo',
      'Comparación con baremos por edad y escolaridad'
    ],
    details: baseDetails(
      'Trail Making Test A/B',
      '5–10 minutos',
      'Atención, velocidad de procesamiento y funciones ejecutivas.',
      'No hay un punto de corte único: comparar con baremos locales por edad y escolaridad. Tiempos muy prolongados o errores persistentes justifican ampliar la evaluación.'
    ),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Evaluación de atención y funciones ejecutivas', page: 1 },
    pdfFile: 'PSIOS_Trail_Making_AB_Registro.pdf',
    instructions: 'Administre las partes A y B con las hojas oficiales. Registre el tiempo total en segundos y el número de errores. Anote observaciones sobre estrategia, fatiga y comprensión de consignas.',
    sections: [
      {
        id: 'tmt',
        title: 'Registro de tiempos y errores',
        instruction: 'Escriba los valores en segundos y el número de errores.',
        items: [
          { id: 'tmt_a_time', text: 'TMT-A · Tiempo total (segundos)', type: 'number', min: 0, max: 600, unit: 's' },
          { id: 'tmt_a_errors', text: 'TMT-A · Número de errores', type: 'number', min: 0, max: 100, unit: 'errores' },
          { id: 'tmt_b_time', text: 'TMT-B · Tiempo total (segundos)', type: 'number', min: 0, max: 900, unit: 's' },
          { id: 'tmt_b_errors', text: 'TMT-B · Número de errores', type: 'number', min: 0, max: 100, unit: 'errores' },
          { id: 'tmt_notes', text: 'Observaciones cualitativas', type: 'text' }
        ]
      }
    ],
    scoring: {
      max: null,
      compute: ctx => {
        const a = ctx.numbers.tmt_a_time;
        const b = ctx.numbers.tmt_b_time;
        const delta = Number.isFinite(b) && Number.isFinite(a) ? b - a : null;
        const flags = [];
        if (Number.isFinite(a) && a > 78) flags.push('TMT-A >78 s (orientativo en adultos mayores)');
        if (Number.isFinite(b) && b > 273) flags.push('TMT-B >273 s (orientativo en adultos mayores)');
        if (Number.isFinite(delta) && delta > 120) flags.push('Diferencia B−A elevada (posible coste ejecutivo)');
        return {
          total: delta,
          max: null,
          level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas',
          text: `TMT-A ${Number.isFinite(a) ? a + ' s' : '—'} · TMT-B ${Number.isFinite(b) ? b + ' s' : '—'} · B−A ${Number.isFinite(delta) ? delta + ' s' : '—'}.` + (flags.length ? ' ' + flags.join('; ') + '.' : ' Interpretar con baremos por edad y escolaridad.'),
          alert: flags.length > 0
        };
      }
    },
    references: ['Partington JE, Leiter RG. Partington’s Pathway Test. Psychol Serv Cent Bull. 1949;1:9-20.']
  },

  /* ======================================================================
     11. WAI-SR · Alianza terapéutica
     ====================================================================== */
  {
    id: 'wai-sr',
    catalogId: 'test-wai-sr',
    code: 'TEST-WAI-SR',
    title: 'WAI-SR · Inventario de alianza terapéutica (versión breve)',
    shortTitle: 'WAI-SR',
    icon: '🤝',
    author: 'Horvath y Greenberg (1989) · Hatcher y Gillaspy (2006)',
    year: 2006,
    badge: 'Oblitas • Psicoterapia • 12 ítems',
    categoryLabel: 'Escala de Proceso Psicoterapéutico',
    areas: ['PSICOTERAPIA', 'EVALUACIÓN CLÍNICA', 'SALUD MENTAL', 'FORMACIÓN CLÍNICA'],
    academicAffiliation: 'Oblitas, Psicoterapias Contemporáneas · Working Alliance Inventory',
    summary: 'Versión breve de 12 ítems que mide la alianza terapéutica en tres dimensiones: acuerdo en metas, acuerdo en tareas y vínculo afectivo. Cada ítem se puntúa de 1 a 5; total de 12 a 60. Es una ayuda para monitorizar el proceso terapéutico, no un diagnóstico.',
    topics: [
      'Acuerdo en metas terapéuticas',
      'Acuerdo en tareas y actividades',
      'Vínculo afectivo terapeuta-paciente',
      'Monitorización del proceso y rupturas de alianza',
      'Uso en investigación de procesos'
    ],
    details: baseDetails(
      'WAI-SR (Horvath & Greenberg; Hatcher & Gillaspy)',
      '3–5 minutos',
      'Alianza terapéutica percibida por el paciente.',
      'Puntuaciones bajas pueden indicar rupturas de alianza que conviene explorar en sesión. No debe usarse como criterio único de alta o derivación.'
    ),
    source: { bookId: 'psicoterapias-contemporaneas-oblitas', label: 'Oblitas · Proceso terapéutico y alianza', page: 23 },
    pdfFile: 'PSIOS_WAI_SR_Alianza_Terapeutica.pdf',
    instructions: 'Pensando en la terapia actual, indique en qué medida está de acuerdo con cada afirmación. 1 = Nunca / 5 = Siempre.',
    sections: [
      {
        id: 'wai',
        title: 'Alianza terapéutica',
        instruction: '1 = Nunca · 2 = Rara vez · 3 = A veces · 4 = A menudo · 5 = Siempre.',
        items: [
          { id: 'wai_1', text: '1. El terapeuta y yo estamos de acuerdo sobre lo que es importante trabajar.', options: SEV_1_5 },
          { id: 'wai_2', text: '2. Lo que hago en terapia me da nuevas formas de ver mi problema.', options: SEV_1_5 },
          { id: 'wai_3', text: '3. Siento que el terapeuta me aprecia.', options: SEV_1_5 },
          { id: 'wai_4', text: '4. Trabajamos juntos hacia metas mutuamente acordadas.', options: SEV_1_5 },
          { id: 'wai_5', text: '5. El terapeuta y yo estamos de acuerdo sobre lo que es importante.', options: SEV_1_5 },
          { id: 'wai_6', text: '6. Siento que el terapeuta y yo confiamos el uno en el otro.', options: SEV_1_5 },
          { id: 'wai_7', text: '7. Estoy de acuerdo con la forma en que estamos trabajando.', options: SEV_1_5 },
          { id: 'wai_8', text: '8. Creo que el terapeuta aprecia lo que intento lograr.', options: SEV_1_5 },
          { id: 'wai_9', text: '9. El terapeuta y yo nos entendemos.', options: SEV_1_5 },
          { id: 'wai_10', text: '10. Hemos establecido una buena comprensión de lo que necesito hacer.', options: SEV_1_5 },
          { id: 'wai_11', text: '11. Hemos establecido una buena comprensión de lo que es importante.', options: SEV_1_5 },
          { id: 'wai_12', text: '12. Siento que hay un buen vínculo entre nosotros.', options: SEV_1_5 }
        ]
      }
    ],
    scoring: {
      max: 60,
      compute: ctx => {
        const goal = [1, 4, 7, 10].reduce((a, i) => a + (ctx.scores[`wai_${i}`] || 0), 0);
        const task = [2, 5, 8, 11].reduce((a, i) => a + (ctx.scores[`wai_${i}`] || 0), 0);
        const bond = [3, 6, 9, 12].reduce((a, i) => a + (ctx.scores[`wai_${i}`] || 0), 0);
        const total = goal + task + bond;
        const level = total >= 48 ? 'Alianza sólida' : total >= 36 ? 'Alianza aceptable' : 'Alianza frágil';
        return {
          total,
          max: 60,
          level,
          text: `WAI-SR ${total}/60 · ${level} (metas ${goal}/20 · tareas ${task}/20 · vínculo ${bond}/20).` + (total < 36 ? ' Explorar posibles rupturas de alianza.' : ''),
          breakdown: { goal, task, bond }
        };
      }
    },
    references: ['Hatcher RL, Gillaspy JA. Development and validation of a revised short version of the Working Alliance Inventory. Psychother Res. 2006;16(1):12-25.']
  },

  /* ======================================================================
     12. Rosenberg Self-Esteem Scale
     ====================================================================== */
  {
    id: 'rosenberg',
    catalogId: 'test-rosenberg-autoestima',
    code: 'TEST-RSE-01',
    title: 'Escala de autoestima de Rosenberg',
    shortTitle: 'Rosenberg',
    icon: '🪞',
    author: 'Morris Rosenberg (1965)',
    year: 1965,
    badge: 'Myers • Autoestima • 10 ítems',
    categoryLabel: 'Escala de Autoestima',
    areas: ['EVALUACIÓN CLÍNICA', 'PSICOLOGÍA SOCIAL', 'AUTOESTIMA', 'SALUD MENTAL'],
    academicAffiliation: 'Myers, Psicología Social · Rosenberg Self-Esteem Scale',
    summary: 'Escala de 10 ítems para medir la autoestima global. Cinco ítems se puntúan de forma inversa. Total de 0 a 30; puntuaciones bajas orientan a baja autoestima, aunque el resultado debe integrarse en la entrevista y el contexto cultural.',
    topics: [
      'Valoración global de sí mismo',
      'Autoaceptación y autocompetencia percibida',
      'Ítems directos e inversos',
      'Cribado de baja autoestima en adolescentes y adultos'
    ],
    details: baseDetails(
      'Rosenberg Self-Esteem Scale (1965)',
      '2–4 minutos',
      'Autoestima global percibida.',
      'No es un test diagnóstico. Interpretar con cautela en contextos culturales diversos y junto con la entrevista clínica.'
    ),
    source: { bookId: 'psicologia-social-myers-13ed', label: 'Myers · El yo en un mundo social', page: 52 },
    pdfFile: 'PSIOS_Rosenberg_Autoestima.pdf',
    instructions: 'Indique en qué medida está de acuerdo con cada afirmación. 0 = Muy en desacuerdo / 3 = Muy de acuerdo.',
    sections: [
      {
        id: 'rosenberg',
        title: 'Autoestima global',
        instruction: '0 = Muy en desacuerdo · 1 = En desacuerdo · 2 = De acuerdo · 3 = Muy de acuerdo.',
        items: [
          { id: 'rse_1', text: '1. Siento que soy una persona digna de aprecio, al menos tanto como los demás.', options: FREQ_0_3 },
          { id: 'rse_2', text: '2. Siento que tengo cualidades buenas.', options: FREQ_0_3 },
          { id: 'rse_3', text: '3. Me inclino a pensar que soy un fracasado/a.', options: FREQ_0_3.map(o => ({ ...o, score: 3 - o.score })) },
          { id: 'rse_4', text: '4. Soy capaz de hacer las cosas tan bien como la mayoría de la gente.', options: FREQ_0_3 },
          { id: 'rse_5', text: '5. Siento que no tengo mucho de lo que estar orgulloso/a.', options: FREQ_0_3.map(o => ({ ...o, score: 3 - o.score })) },
          { id: 'rse_6', text: '6. Tengo una actitud positiva hacia mí mismo/a.', options: FREQ_0_3 },
          { id: 'rse_7', text: '7. En general, estoy satisfecho/a conmigo mismo/a.', options: FREQ_0_3 },
          { id: 'rse_8', text: '8. Me gustaría poder tener más respeto por mí mismo/a.', options: FREQ_0_3.map(o => ({ ...o, score: 3 - o.score })) },
          { id: 'rse_9', text: '9. A veces me siento realmente inútil.', options: FREQ_0_3.map(o => ({ ...o, score: 3 - o.score })) },
          { id: 'rse_10', text: '10. A veces pienso que no sirvo para nada.', options: FREQ_0_3.map(o => ({ ...o, score: 3 - o.score })) }
        ]
      }
    ],
    scoring: {
      max: 30,
      compute: ctx => {
        const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
        const level = total < 15 ? 'Baja autoestima' : total <= 25 ? 'Autoestima dentro del rango habitual' : 'Autoestima alta';
        return {
          total,
          max: 30,
          level,
          text: `Rosenberg ${total}/30 · ${level}.` + (total < 15 ? ' Explorar autoconcepto, experiencias de fracaso y apoyo social.' : '')
        };
      }
    },
    references: ['Rosenberg M. Society and the Adolescent Self-Image. Princeton University Press, 1965.']
  },

  /* ======================================================================
     13. Hitos del desarrollo (checklist de cribado)
     ====================================================================== */
  {
    id: 'hitos-desarrollo',
    catalogId: 'test-hitos-desarrollo-infantil',
    code: 'TEST-HITOS-01',
    title: 'Checklist de hitos del desarrollo infantil',
    shortTitle: 'Hitos del desarrollo',
    icon: '🌱',
    author: 'Adaptación docente basada en Santrock (Psicología del Desarrollo)',
    year: 2024,
    badge: 'Santrock • Desarrollo infantil • 20 hitos',
    categoryLabel: 'Checklist de Cribado Evolutivo',
    areas: ['DESARROLLO INFANTIL', 'PSICOLOGÍA EVOLUTIVA', 'EVALUACIÓN CLÍNICA', 'EDUCACIÓN'],
    academicAffiliation: 'Santrock, Psicología del Desarrollo en la Infancia · hitos evolutivos',
    summary: 'Checklist de 20 hitos agrupados en cinco dominios (motor grueso, motor fino, lenguaje, cognitivo y socioemocional) para ordenar la observación del desarrollo entre 0 y 6 años. No es una escala estandarizada ni sustituye al EAD-1, Denver u otros instrumentos con baremos.',
    topics: [
      'Motricidad gruesa y fina',
      'Lenguaje y comunicación',
      'Desarrollo cognitivo y juego',
      'Desarrollo socioemocional y apego',
      'Detección de señales de alarma y derivación'
    ],
    details: baseDetails(
      'Checklist docente basado en hitos de Santrock',
      '10–15 minutos (entrevista y observación)',
      'Ordenación de hitos evolutivos y detección de áreas que requieren evaluación.',
      'No es un instrumento diagnóstico ni tiene baremos poblacionales. Para decisiones clínicas usar escalas estandarizadas (EAD-1, Denver II, ASQ-3) y evaluación especializada.'
    ),
    source: { bookId: 'infancia-santrock-7ed', label: 'Santrock · Desarrollo físico, cognitivo y socioemocional', page: 1 },
    pdfFile: 'PSIOS_Hitos_Desarrollo_Infantil.pdf',
    instructions: 'Para cada hito, marque «Logrado», «En proceso» o «No logrado» según la observación y la información de cuidadores. Anote la edad cronológica y corrigida si procede.',
    sections: [
      {
        id: 'motor-grueso',
        title: 'Motor grueso',
        instruction: 'Seleccione el estado observado.',
        items: [
          { id: 'dev_mg1', text: 'Sostiene la cabeza (≈3 meses)', options: DEV_0_2 },
          { id: 'dev_mg2', text: 'Se sienta sin apoyo (≈6–8 meses)', options: DEV_0_2 },
          { id: 'dev_mg3', text: 'Camina con apoyo y luego solo (≈12–15 meses)', options: DEV_0_2 },
          { id: 'dev_mg4', text: 'Corre y sube escaleras alternando pies (≈3–4 años)', options: DEV_0_2 }
        ]
      },
      {
        id: 'motor-fino',
        title: 'Motor fino y visomotriz',
        instruction: 'Seleccione el estado observado.',
        items: [
          { id: 'dev_mf1', text: 'Agarra objetos y los transfiere de mano (≈6–8 meses)', options: DEV_0_2 },
          { id: 'dev_mf2', text: 'Pinza pulgar-índice (≈9–12 meses)', options: DEV_0_2 },
          { id: 'dev_mf3', text: 'Garabatea y copia círculo (≈2–3 años)', options: DEV_0_2 },
          { id: 'dev_mf4', text: 'Copia cuadrado y usa tijeras (≈4–5 años)', options: DEV_0_2 }
        ]
      },
      {
        id: 'lenguaje',
        title: 'Lenguaje y comunicación',
        instruction: 'Seleccione el estado observado.',
        items: [
          { id: 'dev_l1', text: 'Balbuceo y respuesta a su nombre (≈6–9 meses)', options: DEV_0_2 },
          { id: 'dev_l2', text: 'Primeras palabras con sentido (≈12–18 meses)', options: DEV_0_2 },
          { id: 'dev_l3', text: 'Frases de dos palabras (≈18–24 meses)', options: DEV_0_2 },
          { id: 'dev_l4', text: 'Relata experiencias y mantiene conversación (≈3–5 años)', options: DEV_0_2 }
        ]
      },
      {
        id: 'cognitivo',
        title: 'Cognitivo y juego',
        instruction: 'Seleccione el estado observado.',
        items: [
          { id: 'dev_c1', text: 'Busca objetos ocultos (permanencia del objeto, ≈8–12 meses)', options: DEV_0_2 },
          { id: 'dev_c2', text: 'Juego simbólico (≈2–3 años)', options: DEV_0_2 },
          { id: 'dev_c3', text: 'Clasifica por color y forma (≈3–4 años)', options: DEV_0_2 },
          { id: 'dev_c4', text: 'Cuenta y reconoce algunas letras (≈4–6 años)', options: DEV_0_2 }
        ]
      },
      {
        id: 'socioemocional',
        title: 'Socioemocional',
        instruction: 'Seleccione el estado observado.',
        items: [
          { id: 'dev_s1', text: 'Sonrisa social y contacto visual (≈2–3 meses)', options: DEV_0_2 },
          { id: 'dev_s2', text: 'Ansiedad ante extraños y apego selectivo (≈7–12 meses)', options: DEV_0_2 },
          { id: 'dev_s3', text: 'Juego paralelo y luego cooperativo (≈2–4 años)', options: DEV_0_2 },
          { id: 'dev_s4', text: 'Regula emociones y sigue normas sociales básicas (≈4–6 años)', options: DEV_0_2 }
        ]
      }
    ],
    scoring: {
      max: 20,
      compute: ctx => {
        const domains = {
          'Motor grueso': ['dev_mg1','dev_mg2','dev_mg3','dev_mg4'],
          'Motor fino': ['dev_mf1','dev_mf2','dev_mf3','dev_mf4'],
          'Lenguaje': ['dev_l1','dev_l2','dev_l3','dev_l4'],
          'Cognitivo': ['dev_c1','dev_c2','dev_c3','dev_c4'],
          'Socioemocional': ['dev_s1','dev_s2','dev_s3','dev_s4']
        };
        const pending = [];
        let total = 0;
        for (const [name, keys] of Object.entries(domains)) {
          const achieved = keys.reduce((a, k) => a + (ctx.scores[k] === 2 ? 1 : 0), 0);
          total += achieved;
          if (achieved < 3) pending.push(`${name} (${achieved}/4)`);
        }
        return {
          total,
          max: 20,
          level: pending.length ? 'Áreas a revisar' : 'Hitos mayormente logrados',
          text: `Hitos logrados: ${total}/20.` + (pending.length ? ` Revisar: ${pending.join(', ')}.` : ' Sin áreas por debajo del criterio de cribado (≥3/4).') + ' Requiere interpretación evolutiva y, si procede, instrumento estandarizado.'
        };
      }
    },
    references: ['Santrock JW. Psicología del Desarrollo en la Infancia. McGraw-Hill.']
  },

  /* ======================================================================
     14. Epworth Sleepiness Scale
     ====================================================================== */
  {
    id: 'epworth',
    catalogId: 'test-epworth-somnolencia',
    code: 'TEST-EPW-01',
    title: 'Epworth Sleepiness Scale · Somnolencia diurna',
    shortTitle: 'Epworth',
    icon: '😴',
    author: 'Johns (1991)',
    year: 1991,
    badge: 'Kaplan & Sadock • Sueño • 8 situaciones',
    categoryLabel: 'Escala de Somnolencia Diurna',
    areas: ['EVALUACIÓN CLÍNICA', 'SUEÑO', 'NEUROLOGÍA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Epworth Sleepiness Scale',
    summary: 'Escala de 8 situaciones cotidianas para medir la somnolencia diurna excesiva. Cada ítem se puntúa de 0 a 3; el total va de 0 a 24. Una puntuación ≥11 orienta a somnolencia excesiva y justifica estudiar el sueño.',
    topics: ['Somnolencia en situaciones sedentarias', 'Cribado de narcolepsia y apnea', 'Gravedad subjetiva de la somnolencia', 'Monitorización del tratamiento'],
    details: baseDetails('Epworth (Johns, 1991)', '2–3 minutos', 'Somnolencia diurna subjetiva en adultos.', 'Un total ≥11 sugiere somnolencia excesiva. Correlacionar con ronquido, pausas respiratorias, sueño insuficiente y fármacos sedantes.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos del sueño', page: 1 },
    pdfFile: 'PSIOS_Epworth_Somnolencia_Diurna.pdf',
    instructions: '¿Con qué probabilidad se adormilaría o se quedaría dormido en cada situación, sin haber dormido lo suficiente? Responda pensando en su forma de vida habitual.',
    sections: [{ id: 'epworth', title: 'Situaciones cotidianas', instruction: '0 = Nunca se adormilaría · 3 = Gran probabilidad.', items: [
      { id: 'epw_1', text: '1. Sentado/a leyendo', options: EPWORTH_0_3 },
      { id: 'epw_2', text: '2. Viendo la televisión', options: EPWORTH_0_3 },
      { id: 'epw_3', text: '3. Sentado/a inactivo/a en un lugar público', options: EPWORTH_0_3 },
      { id: 'epw_4', text: '4. Como pasajero/a en un coche durante una hora sin parar', options: EPWORTH_0_3 },
      { id: 'epw_5', text: '5. Tumbado/a para descansar por la tarde', options: EPWORTH_0_3 },
      { id: 'epw_6', text: '6. Sentado/a hablando con alguien', options: EPWORTH_0_3 },
      { id: 'epw_7', text: '7. Sentado/a tranquilamente después de una comida sin alcohol', options: EPWORTH_0_3 },
      { id: 'epw_8', text: '8. En un coche detenido unos minutos en el tráfico', options: EPWORTH_0_3 }
    ] }],
    scoring: { max: 24, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 10 ? 'Somnolencia normal' : total <= 15 ? 'Somnolencia excesiva' : 'Somnolencia grave';
      return { total, max: 24, level, text: `Epworth ${total}/24 · ${level}.` + (total >= 11 ? ' Estudiar higiene del sueño, apnea, narcolepsia y fármacos sedantes.' : ' Sin somnolencia diurna excesiva en este registro.'), alert: total >= 11 };
    } },
    references: ['Johns MW. A new method for measuring daytime sleepiness: the Epworth Sleepiness Scale. Sleep. 1991;14(6):540-545.']
  },

  /* ======================================================================
     15. STOP-BANG
     ====================================================================== */
  {
    id: 'stop-bang',
    catalogId: 'test-stop-bang-apnea',
    code: 'TEST-STOPBANG',
    title: 'STOP-BANG · Cribado de apnea obstructiva del sueño',
    shortTitle: 'STOP-BANG',
    icon: '🫁',
    author: 'Chung et al. (2008)',
    year: 2008,
    badge: 'Kaplan & Sadock • Sueño • 8 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'SUEÑO', 'NEUMOLOGÍA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · STOP-BANG',
    summary: 'Cribado de ocho preguntas para estratificar el riesgo de apnea obstructiva del sueño: ronquido, cansancio, apnea observada, hipertensión, IMC, edad, cuello y sexo. Una puntuación ≥3 indica riesgo intermedio y ≥5 riesgo alto.',
    topics: ['Ronquido y apneas observadas', 'Somnolencia diurna', 'Hipertensión e IMC', 'Edad, perímetro cervical y sexo', 'Derivación a polisomnografía'],
    details: baseDetails('STOP-BANG (Chung et al., 2008)', '1–2 minutos', 'Estratificación del riesgo de apnea del sueño.', 'Un resultado ≥3 justifica valoración del sueño; ≥5 es riesgo alto. El cribado no diagnostica apnea ni sustituye la polisomnografía.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Apnea del sueño', page: 1 },
    pdfFile: 'PSIOS_STOP_BANG_Apnea_Sueno.pdf',
    instructions: 'Responda Sí o No a cada pregunta. El profesional puede completar los datos antropométricos.',
    sections: [{ id: 'stopbang', title: 'Factores de riesgo', instruction: 'Sí = 1 punto · No = 0 puntos.', items: [
      { id: 'sb_1', text: 'S · ¿Ronca fuerte (más fuerte que hablando, audible con la puerta cerrada)?', options: YES_NO },
      { id: 'sb_2', text: 'T · ¿Se siente cansado/a o con somnolencia durante el día?', options: YES_NO },
      { id: 'sb_3', text: 'O · ¿Alguien ha observado que deja de respirar o se atraganta mientras duerme?', options: YES_NO },
      { id: 'sb_4', text: 'P · ¿Tiene hipertensión arterial o toma medicación para la presión?', options: YES_NO },
      { id: 'sb_5', text: 'B · ¿IMC mayor de 35 kg/m²?', options: YES_NO },
      { id: 'sb_6', text: 'A · ¿Edad mayor de 50 años?', options: YES_NO },
      { id: 'sb_7', text: 'N · ¿Perímetro del cuello mayor de 40 cm?', options: YES_NO },
      { id: 'sb_8', text: 'G · ¿Sexo masculino?', options: YES_NO }
    ] }],
    scoring: { max: 8, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 2 ? 'Riesgo bajo' : total <= 4 ? 'Riesgo intermedio' : 'Riesgo alto';
      return { total, max: 8, level, text: `STOP-BANG ${total}/8 · ${level}.` + (total >= 3 ? ' Valorar estudio de sueño (polisomnografía o poligrafía).' : ' Sin señal de riesgo elevado en este cribado.'), alert: total >= 3 };
    } },
    references: ['Chung F, Abdullah HR, Liao P. STOP-Bang Questionnaire: a practical approach to screen for obstructive sleep apnea. Chest. 2016;149(3):631-638.']
  },

  /* ======================================================================
     16. Geriatric Depression Scale (GDS-15)
     ====================================================================== */
  {
    id: 'gds-15',
    catalogId: 'test-gds-15-geriatrica',
    code: 'TEST-GDS15',
    title: 'GDS-15 · Escala de depresión geriátrica',
    shortTitle: 'GDS-15',
    icon: '🧓',
    author: 'Yesavage et al. (1983) · versión de 15 ítems',
    year: 1983,
    badge: 'Kaplan & Sadock • Geriatría • 15 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'GERIATRÍA', 'TRASTORNOS DEL ÁNIMO', 'NEUROPSICOLOGÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Geriatric Depression Scale',
    summary: 'Escala de 15 preguntas de sí/no diseñada para cribar depresión en personas mayores, con menos énfasis en síntomas somáticos. Total de 0 a 15; ≥5 sugiere depresión y ≥10 depresión grave.',
    topics: ['Síntomas afectivos y cognitivos de depresión', 'Cribado en personas mayores', 'Escasa carga somática', 'Seguimiento y derivación'],
    details: baseDetails('GDS-15 (Yesavage et al., 1983)', '3–5 minutos', 'Cribado de depresión en adultos mayores.', 'Un total ≥5 justifica evaluación clínica. Ajustar por deterioro cognitivo, duelo y enfermedad médica. No diagnostica por sí sola.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Depresión en el anciano', page: 1 },
    pdfFile: 'PSIOS_GDS15_Depresion_Geriatrica.pdf',
    instructions: 'Responda pensando en cómo se ha sentido durante la última semana. Marque Sí o No.',
    sections: [{ id: 'gds15', title: 'Última semana', instruction: 'Algunos ítems se puntúan de forma inversa.', items: [
      { id: 'gds_1', text: '1. ¿Está básicamente satisfecho/a con su vida?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'gds_2', text: '2. ¿Ha abandonado muchas de sus actividades e intereses?', options: YES_NO },
      { id: 'gds_3', text: '3. ¿Siente que su vida está vacía?', options: YES_NO },
      { id: 'gds_4', text: '4. ¿Se aburre con frecuencia?', options: YES_NO },
      { id: 'gds_5', text: '5. ¿Está de buen humor la mayor parte del tiempo?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'gds_6', text: '6. ¿Teme que le ocurra algo malo?', options: YES_NO },
      { id: 'gds_7', text: '7. ¿Se siente feliz la mayor parte del tiempo?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'gds_8', text: '8. ¿Se siente a menudo indefenso/a?', options: YES_NO },
      { id: 'gds_9', text: '9. ¿Prefiere quedarse en casa en lugar de salir?', options: YES_NO },
      { id: 'gds_10', text: '10. ¿Cree que tiene más problemas de memoria que la mayoría?', options: YES_NO },
      { id: 'gds_11', text: '11. ¿Piensa que es maravilloso estar vivo/a?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'gds_12', text: '12. ¿Se siente inútil tal como está ahora?', options: YES_NO },
      { id: 'gds_13', text: '13. ¿Se siente lleno/a de energía?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'gds_14', text: '14. ¿Siente que su situación es desesperada?', options: YES_NO },
      { id: 'gds_15', text: '15. ¿Cree que la mayoría de la gente está mejor que usted?', options: YES_NO }
    ] }],
    scoring: { max: 15, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 4 ? 'Sin depresión significativa' : total <= 9 ? 'Depresión leve' : 'Depresión grave';
      return { total, max: 15, level, text: `GDS-15 ${total}/15 · ${level}.` + (total >= 5 ? ' Ampliar evaluación afectiva y valorar riesgo suicida.' : ' Por debajo del punto de corte habitual (≥5).'), alert: total >= 5 };
    } },
    references: ['Yesavage JA, Brink TL, Rose TL, et al. Development and validation of a geriatric depression screening scale. J Psychiatr Res. 1983;17(1):37-49.']
  },

  /* ======================================================================
     17. AD8 Dementia Screening Interview
     ====================================================================== */
  {
    id: 'ad8',
    catalogId: 'test-ad8-deterioro-cognitivo',
    code: 'TEST-AD8',
    title: 'AD8 · Entrevista breve de cribado cognitivo',
    shortTitle: 'AD8',
    icon: '🧠',
    author: 'Galvin et al. (2005)',
    year: 2005,
    badge: 'Kolb & Whishaw • Demencias • 8 preguntas',
    categoryLabel: 'Instrumento de Cribado Cognitivo',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'EVALUACIÓN CLÍNICA', 'DEMENCIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · AD8 Dementia Screening Interview',
    summary: 'Entrevista de ocho preguntas para detectar cambios cognitivos y funcionales asociados a demencia. Dos o más respuestas afirmativas sugieren deterioro y justifican una evaluación neuropsicológica. Requiere informador fiable.',
    topics: ['Cambios en memoria y juicio', 'Intereses y actividades', 'Manejo de finanzas y medicación', 'Cribado breve de demencia'],
    details: baseDetails('AD8 (Galvin et al., 2005)', '2–4 minutos', 'Cribado de deterioro cognitivo mediante informador.', 'Un total ≥2 orienta a deterioro, pero no diagnostica demencia. Interpretar con escolaridad, estado de ánimo y enfermedad médica.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Demencias y evaluación', page: 1 },
    pdfFile: 'PSIOS_AD8_Cribado_Deterioro_Cognitivo.pdf',
    instructions: 'Pregunte al informador si ha notado un cambio en los últimos años debido a dificultades cognitivas. Marque Sí cuando el cambio esté presente.',
    sections: [{ id: 'ad8', title: 'Cambios percibidos por el informador', instruction: 'Sí = 1 punto · No = 0 puntos.', items: [
      { id: 'ad8_1', text: '1. ¿Problemas de juicio (p. ej., decisiones financieras inadecuadas)?', options: YES_NO },
      { id: 'ad8_2', text: '2. ¿Menos interés en pasatiempos y actividades?', options: YES_NO },
      { id: 'ad8_3', text: '3. ¿Repite la misma pregunta o afirmación?', options: YES_NO },
      { id: 'ad8_4', text: '4. ¿Dificultad para aprender a usar aparatos nuevos?', options: YES_NO },
      { id: 'ad8_5', text: '5. ¿Olvida el mes o el año?', options: YES_NO },
      { id: 'ad8_6', text: '6. ¿Dificultad para manejar finanzas o medicación?', options: YES_NO },
      { id: 'ad8_7', text: '7. ¿Olvida citas o compromisos importantes?', options: YES_NO },
      { id: 'ad8_8', text: '8. ¿Problemas diarios de memoria o pensamiento?', options: YES_NO }
    ] }],
    scoring: { max: 8, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 1 ? 'Cribado negativo' : 'Posible deterioro cognitivo';
      return { total, max: 8, level, text: `AD8 ${total}/8 · ${level}.` + (total >= 2 ? ' Derivar a evaluación neuropsicológica y explorar causas reversibles.' : ' Sin cambios significativos referidos por el informador.'), alert: total >= 2 };
    } },
    references: ['Galvin JE, Roe CM, Powlishta KK, et al. The AD8: a brief informant interview to detect dementia. Neurology. 2005;65(4):559-564.']
  },

  /* ======================================================================
     18. Barthel Index
     ====================================================================== */
  {
    id: 'barthel',
    catalogId: 'test-barthel-actividades-basicas',
    code: 'TEST-BARTHEL',
    title: 'Índice de Barthel · Actividades básicas de la vida diaria',
    shortTitle: 'Barthel',
    icon: '🛏️',
    author: 'Mahoney y Barthel (1965)',
    year: 1965,
    badge: 'Kolb & Whishaw • Rehabilitación • 10 actividades',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'REHABILITACIÓN', 'GERIATRÍA', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Índice de Barthel',
    summary: 'Escala de 10 actividades básicas de la vida diaria con puntuación de 0 a 100. Mide independencia en alimentación, higiene, baño, vestido, esfínteres, transferencias, deambulación y escaleras. A mayor puntuación, mayor autonomía.',
    topics: ['Alimentación e higiene', 'Control de esfínteres', 'Transferencias y deambulación', 'Escaleras', 'Dependencia y planificación de cuidados'],
    details: baseDetails('Índice de Barthel (Mahoney & Barthel, 1965)', '5–10 minutos', 'Independencia en actividades básicas de la vida diaria.', 'La puntuación orienta el nivel de dependencia, pero debe completarse con observación y escalas instrumentales. No mide cognición ni calidad de vida.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Rehabilitación y autonomía', page: 1 },
    pdfFile: 'PSIOS_Barthel_Actividades_Basicas.pdf',
    instructions: 'Seleccione la opción que mejor describa el desempeño actual del paciente. Puntúe lo que hace, no lo que podría hacer.',
    sections: [{ id: 'barthel', title: 'Actividades básicas', instruction: 'Seleccione una opción por actividad.', items: [
      { id: 'bar_1', text: '1. Alimentación', options: [opt(0, 'Dependiente'), opt(5, 'Necesita ayuda'), opt(10, 'Independiente')] },
      { id: 'bar_2', text: '2. Baño', options: [opt(0, 'Dependiente'), opt(5, 'Independiente')] },
      { id: 'bar_3', text: '3. Aseo personal', options: [opt(0, 'Dependiente'), opt(5, 'Independiente')] },
      { id: 'bar_4', text: '4. Vestido', options: [opt(0, 'Dependiente'), opt(5, 'Necesita ayuda'), opt(10, 'Independiente')] },
      { id: 'bar_5', text: '5. Deposiciones', options: [opt(0, 'Incontinente'), opt(5, 'Accidente ocasional'), opt(10, 'Continente')] },
      { id: 'bar_6', text: '6. Micción', options: [opt(0, 'Incontinente'), opt(5, 'Accidente ocasional'), opt(10, 'Continente')] },
      { id: 'bar_7', text: '7. Uso del retrete', options: [opt(0, 'Dependiente'), opt(5, 'Necesita ayuda'), opt(10, 'Independiente')] },
      { id: 'bar_8', text: '8. Transferencias', options: [opt(0, 'Inmóvil'), opt(5, 'Gran ayuda'), opt(10, 'Poca ayuda'), opt(15, 'Independiente')] },
      { id: 'bar_9', text: '9. Deambulación', options: [opt(0, 'Inmóvil'), opt(5, 'Independiente en silla'), opt(10, 'Camina con ayuda'), opt(15, 'Independiente')] },
      { id: 'bar_10', text: '10. Escaleras', options: [opt(0, 'Incapaz'), opt(5, 'Necesita ayuda'), opt(10, 'Independiente')] }
    ] }],
    scoring: { max: 100, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total === 100 ? 'Independiente' : total >= 91 ? 'Dependencia leve' : total >= 61 ? 'Dependencia moderada' : total >= 21 ? 'Dependencia grave' : 'Dependencia total';
      return { total, max: 100, level, text: `Barthel ${total}/100 · ${level}.` + (total < 60 ? ' Planificar apoyos y revisar riesgo de caídas.' : ' Mantener seguimiento funcional.'), alert: total < 60 };
    } },
    references: ['Mahoney FI, Barthel DW. Functional evaluation: the Barthel Index. Md State Med J. 1965;14:61-65.']
  },

  /* ======================================================================
     19. Lawton Instrumental Activities of Daily Living
     ====================================================================== */
  {
    id: 'lawton',
    catalogId: 'test-lawton-actividades-instrumentales',
    code: 'TEST-LAWTON',
    title: 'Escala de Lawton · Actividades instrumentales',
    shortTitle: 'Lawton IADL',
    icon: '🛒',
    author: 'Lawton y Brody (1969)',
    year: 1969,
    badge: 'Kolb & Whishaw • Funcionalidad • 8 actividades',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Lawton IADL',
    summary: 'Escala de 8 actividades instrumentales de la vida diaria (teléfono, compras, comida, casa, ropa, transporte, medicación y finanzas). Puntuación de 0 a 8; las puntuaciones bajas indican pérdida de autonomía instrumental y riesgo de dependencia.',
    topics: ['Manejo del teléfono y compras', 'Preparación de alimentos', 'Tareas domésticas y lavado', 'Transporte, medicación y finanzas', 'Detección de fragilidad'],
    details: baseDetails('Lawton IADL (Lawton & Brody, 1969)', '3–5 minutos', 'Autonomía en actividades instrumentales de la vida diaria.', 'Una puntuación ≤5 orienta a valorar apoyos y evaluación funcional. Ajustar por género, cultura y oportunidades previas.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Evaluación funcional', page: 1 },
    pdfFile: 'PSIOS_Lawton_Actividades_Instrumentales.pdf',
    instructions: 'Indique si el paciente realiza cada actividad de forma autónoma. 1 = independiente · 0 = necesita ayuda o no la realiza.',
    sections: [{ id: 'lawton', title: 'Actividades instrumentales', instruction: '1 = independiente · 0 = dependiente.', items: [
      { id: 'law_1', text: '1. Usar el teléfono por iniciativa propia', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_2', text: '2. Hacer compras', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_3', text: '3. Preparar la comida', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_4', text: '4. Mantener la casa', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_5', text: '5. Lavar la ropa', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_6', text: '6. Usar el transporte', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_7', text: '7. Responsabilizarse de la medicación', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] },
      { id: 'law_8', text: '8. Manejar finanzas', options: [opt(0, 'Dependiente'), opt(1, 'Independiente')] }
    ] }],
    scoring: { max: 8, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total >= 7 ? 'Autonomía conservada' : total >= 5 ? 'Dependencia leve' : total >= 3 ? 'Dependencia moderada' : 'Dependencia grave';
      return { total, max: 8, level, text: `Lawton ${total}/8 · ${level}.` + (total <= 5 ? ' Valorar apoyos domiciliarios y seguridad.' : ' Sin pérdida instrumental significativa en este registro.'), alert: total <= 5 };
    } },
    references: ['Lawton MP, Brody EM. Assessment of older people: self-maintaining and instrumental activities of daily living. Gerontologist. 1969;9(3):179-186.']
  },

  /* ======================================================================
     20. SCOFF
     ====================================================================== */
  {
    id: 'scoff',
    catalogId: 'test-scoff-alimentacion',
    code: 'TEST-SCOFF',
    title: 'SCOFF · Cribado de trastornos alimentarios',
    shortTitle: 'SCOFF',
    icon: '🍽️',
    author: 'Morgan, Reid y Lacey (1999)',
    year: 1999,
    badge: 'Kaplan & Sadock • Alimentación • 5 preguntas',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'CONDUCTA ALIMENTARIA', 'ADOLESCENCIA', 'SALUD MENTAL'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · SCOFF',
    summary: 'Cinco preguntas de sí/no para cribar anorexia y bulimia nerviosas. Dos o más respuestas afirmativas constituyen un cribado positivo y justifican una evaluación especializada.',
    topics: ['Conducta de purga', 'Pérdida de control sobre la comida', 'Preocupación por el peso', 'Cribado en atención primaria y escuelas'],
    details: baseDetails('SCOFF (Morgan et al., 1999)', '1–2 minutos', 'Cribado de trastornos alimentarios.', 'Un resultado ≥2 no diagnostica: requiere entrevista, exploración médica y valoración nutricional. Explorar riesgo de purga, desnutrición y suicidio.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos alimentarios', page: 1 },
    pdfFile: 'PSIOS_SCOFF_Cribado_Trastornos_Alimentarios.pdf',
    instructions: 'Responda Sí o No a cada pregunta. Si alguna respuesta le resulta incómoda, puede comentarlo con el profesional.',
    sections: [{ id: 'scoff', title: 'Conducta alimentaria', instruction: 'Sí = 1 punto · No = 0 puntos.', items: [
      { id: 'scoff_1', text: '1. ¿Se siente enfermo/a porque se siente demasiado lleno/a?', options: YES_NO },
      { id: 'scoff_2', text: '2. ¿Le preocupa haber perdido el control sobre cuánto come?', options: YES_NO },
      { id: 'scoff_3', text: '3. ¿Ha perdido más de 6 kg en los últimos 3 meses?', options: YES_NO },
      { id: 'scoff_4', text: '4. ¿Cree que está gordo/a aunque otros digan que está delgado/a?', options: YES_NO },
      { id: 'scoff_5', text: '5. ¿Diría que la comida domina su vida?', options: YES_NO }
    ] }],
    scoring: { max: 5, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const positive = total >= 2;
      return { total, max: 5, level: positive ? 'Cribado positivo' : 'Cribado negativo', text: `SCOFF ${total}/5 · ${positive ? 'Posible trastorno alimentario: derivar a evaluación especializada.' : 'Sin señal de trastorno alimentario en este cribado; no descarta riesgo.'}`, alert: positive };
    } },
    references: ['Morgan JF, Reid F, Lacey JH. The SCOFF questionnaire: assessment of a new screening tool for eating disorders. BMJ. 1999;319(7223):1467-1468.']
  },

  /* ======================================================================
     21. Fagerström Test for Nicotine Dependence
     ====================================================================== */
  {
    id: 'fagerstrom',
    catalogId: 'test-fagerstrom-nicotina',
    code: 'TEST-FAGER',
    title: 'Test de Fagerström · Dependencia a la nicotina',
    shortTitle: 'Fagerström',
    icon: '🚬',
    author: 'Heatherton, Kozlowski, Frecker y Fagerström (1991)',
    year: 1991,
    badge: 'Kaplan & Sadock • Tabaco • 6 ítems',
    categoryLabel: 'Escala de Dependencia',
    areas: ['EVALUACIÓN CLÍNICA', 'CONDUCTAS ADICTIVAS', 'NEUMOLOGÍA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Fagerström Test for Nicotine Dependence',
    summary: 'Test de seis ítems para medir la dependencia física a la nicotina. Puntuación de 0 a 10: a mayor puntuación, mayor dependencia y necesidad de apoyo farmacológico y conductual para dejar de fumar.',
    topics: ['Tiempo hasta el primer cigarrillo', 'Número de cigarrillos al día', 'Dificultad para no fumar', 'Urgencia matutina', 'Planificación del abandono'],
    details: baseDetails('FTND (Heatherton et al., 1991)', '2–3 minutos', 'Dependencia física a la nicotina.', 'Puntuaciones ≥5 indican dependencia alta; considerar tratamiento combinado y seguimiento. No sustituye la historia de consumo ni la valoración de riesgo cardiovascular.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos por sustancias', page: 1 },
    pdfFile: 'PSIOS_Fagerstrom_Dependencia_Nicotina.pdf',
    instructions: 'Responda a cada pregunta pensando en su consumo actual de tabaco.',
    sections: [{ id: 'fagerstrom', title: 'Consumo de tabaco', instruction: 'Seleccione la opción que mejor describa su consumo.', items: [
      { id: 'fag_1', text: '1. ¿Cuánto tiempo pasa desde que se despierta hasta que fuma el primer cigarrillo?', options: [opt(3, '5 minutos o menos'), opt(2, '6–30 minutos'), opt(1, '31–60 minutos'), opt(0, 'Más de 60 minutos')] },
      { id: 'fag_2', text: '2. ¿Le resulta difícil no fumar en lugares donde está prohibido?', options: [opt(1, 'Sí'), opt(0, 'No')] },
      { id: 'fag_3', text: '3. ¿Qué cigarrillo le costaría más dejar?', options: [opt(1, 'El primero de la mañana'), opt(0, 'Cualquier otro')] },
      { id: 'fag_4', text: '4. ¿Cuántos cigarrillos fuma al día?', options: [opt(0, '10 o menos'), opt(1, '11–20'), opt(2, '21–30'), opt(3, '31 o más')] },
      { id: 'fag_5', text: '5. ¿Fuma más durante las primeras horas después de despertarse?', options: [opt(1, 'Sí'), opt(0, 'No')] },
      { id: 'fag_6', text: '6. ¿Fuma aunque esté tan enfermo/a que deba quedarse en cama?', options: [opt(1, 'Sí'), opt(0, 'No')] }
    ] }],
    scoring: { max: 10, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 2 ? 'Dependencia muy baja' : total <= 4 ? 'Dependencia baja' : total <= 6 ? 'Dependencia moderada' : total <= 8 ? 'Dependencia alta' : 'Dependencia muy alta';
      return { total, max: 10, level, text: `Fagerström ${total}/10 · ${level}.` + (total >= 5 ? ' Dependencia alta: valorar tratamiento farmacológico y apoyo conductual.' : ' Ofrecer consejo breve y seguimiento.'), alert: total >= 5 };
    } },
    references: ['Heatherton TF, Kozlowski LT, Frecker RC, Fagerström KO. The Fagerström Test for Nicotine Dependence. Br J Addict. 1991;86(9):1119-1127.']
  },

  /* ======================================================================
     22. DAST-10
     ====================================================================== */
  {
    id: 'dast-10',
    catalogId: 'test-dast-10-drogas',
    code: 'TEST-DAST10',
    title: 'DAST-10 · Cribado de consumo de drogas',
    shortTitle: 'DAST-10',
    icon: '💉',
    author: 'Skinner (1982) · versión abreviada de 10 ítems',
    year: 1982,
    badge: 'Kaplan & Sadock • Sustancias • 10 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'CONDUCTAS ADICTIVAS', 'SALUD PÚBLICA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Drug Abuse Screening Test',
    summary: 'Cuestionario de 10 preguntas para detectar consumo problemático de drogas distintas del alcohol y del tabaco. Puntuación de 0 a 10; ≥3 indica problemas moderados y ≥6 problemas graves que requieren evaluación especializada.',
    topics: ['Uso de drogas y policonsumo', 'Pérdida de control', 'Consecuencias familiares, legales y médicas', 'Cribado y derivación'],
    details: baseDetails('DAST-10 (Skinner, 1982)', '2–4 minutos', 'Cribado de consumo problemático de drogas.', 'Un resultado ≥3 justifica evaluación de consumo y comorbilidad. No incluye alcohol ni tabaco; no sustituye la entrevista ni los análisis toxicológicos.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos por sustancias', page: 1 },
    pdfFile: 'PSIOS_DAST10_Cribado_Drogas.pdf',
    instructions: 'Las preguntas se refieren a los últimos 12 meses y a drogas distintas del alcohol y el tabaco. Responda Sí o No.',
    sections: [{ id: 'dast10', title: 'Consumo de drogas (últimos 12 meses)', instruction: 'El ítem 3 se puntúa de forma inversa.', items: [
      { id: 'dast_1', text: '1. ¿Ha usado drogas distintas de las necesarias por motivos médicos?', options: YES_NO },
      { id: 'dast_2', text: '2. ¿Consume más de una droga a la vez?', options: YES_NO },
      { id: 'dast_3', text: '3. ¿Es siempre capaz de dejar de consumir cuando quiere?', options: [opt(0, 'No', 1), opt(1, 'Sí', 0)] },
      { id: 'dast_4', text: '4. ¿Ha tenido lagunas o flashbacks por el consumo?', options: YES_NO },
      { id: 'dast_5', text: '5. ¿Se siente mal o culpable por su consumo?', options: YES_NO },
      { id: 'dast_6', text: '6. ¿Su pareja o familia se queja de su consumo?', options: YES_NO },
      { id: 'dast_7', text: '7. ¿Ha descuidado a su familia por el consumo?', options: YES_NO },
      { id: 'dast_8', text: '8. ¿Ha realizado actividades ilegales para conseguir drogas?', options: YES_NO },
      { id: 'dast_9', text: '9. ¿Ha tenido síntomas de abstinencia?', options: YES_NO },
      { id: 'dast_10', text: '10. ¿Ha tenido problemas médicos por el consumo?', options: YES_NO }
    ] }],
    scoring: { max: 10, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total === 0 ? 'Sin problemas aparentes' : total <= 2 ? 'Problemas leves' : total <= 5 ? 'Problemas moderados' : total <= 8 ? 'Problemas sustanciales' : 'Problemas graves';
      return { total, max: 10, level, text: `DAST-10 ${total}/10 · ${level}.` + (total >= 3 ? ' Ampliar evaluación de consumo, comorbilidad y riesgo.' : ' Sin señal de consumo problemático en este cribado.'), alert: total >= 3 };
    } },
    references: ['Skinner HA. The Drug Abuse Screening Test. Addict Behav. 1982;7(4):363-371.']
  },

  /* ======================================================================
     23. Perceived Stress Scale (PSS-10)
     ====================================================================== */
  {
    id: 'pss-10',
    catalogId: 'test-pss-10-estres',
    code: 'TEST-PSS10',
    title: 'PSS-10 · Escala de estrés percibido',
    shortTitle: 'PSS-10',
    icon: '🌀',
    author: 'Cohen, Kamarck y Mermelstein (1983)',
    year: 1983,
    badge: 'Oblitas • Estrés • 10 ítems',
    categoryLabel: 'Escala de Estrés Percibido',
    areas: ['EVALUACIÓN CLÍNICA', 'ESTRÉS', 'SALUD MENTAL', 'PSICOLOGÍA DE LA SALUD'],
    academicAffiliation: 'Oblitas, Psicoterapias Contemporáneas · Perceived Stress Scale',
    summary: 'Escala de 10 ítems sobre el grado en que la vida se percibió impredecible, incontrolable y sobrecargante durante el último mes. Total de 0 a 40; puntuaciones altas indican mayor estrés percibido.',
    topics: ['Estrés percibido en el último mes', 'Sensación de control', 'Sobrecarga y afrontamiento', 'Monitorización en psicoterapia'],
    details: baseDetails('PSS-10 (Cohen et al., 1983)', '3–5 minutos', 'Estrés percibido subjetivo.', 'No es un diagnóstico. Puntuaciones altas orientan a intervenir sobre afrontamiento, apoyo social y condiciones de vida; interpretar con el contexto.'),
    source: { bookId: 'psicoterapias-contemporaneas-oblitas', label: 'Oblitas · Estrés y psicología de la salud', page: 1 },
    pdfFile: 'PSIOS_PSS10_Estres_Percibido.pdf',
    instructions: 'Durante el último mes, ¿con qué frecuencia se ha sentido así? 0 = Nunca · 4 = Muy a menudo.',
    sections: [{ id: 'pss', title: 'Último mes', instruction: '0 = Nunca · 1 = Casi nunca · 2 = A veces · 3 = A menudo · 4 = Muy a menudo.', items: [
      { id: 'pss_1', text: '1. ¿Se ha sentido nervioso/a o estresado/a?', options: FREQ_0_4 },
      { id: 'pss_2', text: '2. ¿Ha sentido que no podía controlar las cosas importantes de su vida?', options: FREQ_0_4 },
      { id: 'pss_3', text: '3. ¿Se ha sentido tenso/a o con los nervios de punta?', options: FREQ_0_4 },
      { id: 'pss_4', text: '4. ¿Se ha sentido seguro/a de poder manejar sus problemas?', options: FREQ_0_4.map(o => ({ ...o, score: 4 - o.score })) },
      { id: 'pss_5', text: '5. ¿Ha sentido que las cosas le van bien?', options: FREQ_0_4.map(o => ({ ...o, score: 4 - o.score })) },
      { id: 'pss_6', text: '6. ¿Ha sentido que no podía afrontar todo lo que tenía que hacer?', options: FREQ_0_4 },
      { id: 'pss_7', text: '7. ¿Ha podido controlar las irritaciones de su vida?', options: FREQ_0_4.map(o => ({ ...o, score: 4 - o.score })) },
      { id: 'pss_8', text: '8. ¿Ha sentido que tenía todo bajo control?', options: FREQ_0_4.map(o => ({ ...o, score: 4 - o.score })) },
      { id: 'pss_9', text: '9. ¿Se ha enfadado por cosas que estaban fuera de su control?', options: FREQ_0_4 },
      { id: 'pss_10', text: '10. ¿Ha sentido que las dificultades se acumulaban tanto que no podía superarlas?', options: FREQ_0_4 }
    ] }],
    scoring: { max: 40, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 13 ? 'Estrés bajo' : total <= 26 ? 'Estrés moderado' : 'Estrés alto';
      return { total, max: 40, level, text: `PSS-10 ${total}/40 · ${level}.` + (total >= 27 ? ' Valorar intervención sobre afrontamiento y sobrecarga.' : ' Seguimiento según contexto clínico.'), alert: total >= 27 };
    } },
    references: ['Cohen S, Kamarck T, Mermelstein R. A global measure of perceived stress. J Health Soc Behav. 1983;24(4):385-396.']
  },

  /* ======================================================================
     24. WHO-5 Well-Being Index
     ====================================================================== */
  {
    id: 'who-5',
    catalogId: 'test-who-5-bienestar',
    code: 'TEST-WHO5',
    title: 'WHO-5 · Índice de bienestar',
    shortTitle: 'WHO-5',
    icon: '🌤️',
    author: 'Organización Mundial de la Salud (1998)',
    year: 1998,
    badge: 'Oblitas • Bienestar • 5 ítems',
    categoryLabel: 'Escala de Bienestar',
    areas: ['EVALUACIÓN CLÍNICA', 'BIENESTAR', 'SALUD MENTAL', 'PSICOLOGÍA POSITIVA'],
    academicAffiliation: 'Oblitas, Psicoterapias Contemporáneas · WHO-5 Well-Being Index',
    summary: 'Cinco afirmaciones sobre bienestar subjetivo en las últimas dos semanas. La puntuación bruta va de 0 a 25 y se multiplica por 4 para obtener un porcentaje de 0 a 100; ≤50 sugiere bienestar bajo y cribado de depresión.',
    topics: ['Ánimo positivo', 'Vitalidad y descanso', 'Interés y actividades', 'Cribado de depresión', 'Seguimiento del bienestar'],
    details: baseDetails('WHO-5 (OMS, 1998)', '1–2 minutos', 'Bienestar subjetivo en las últimas 2 semanas.', 'Un porcentaje ≤50 orienta a evaluar depresión. No sustituye la entrevista clínica ni el diagnóstico.'),
    source: { bookId: 'psicoterapias-contemporaneas-oblitas', label: 'Oblitas · Bienestar y salud mental', page: 1 },
    pdfFile: 'PSIOS_WHO5_Bienestar.pdf',
    instructions: 'Durante las últimas dos semanas, ¿en qué medida se ha sentido así? 0 = Nunca · 5 = Siempre.',
    sections: [{ id: 'who5', title: 'Últimas 2 semanas', instruction: '0 = Nunca · 1 = Rara vez · 2 = Menos de la mitad del tiempo · 3 = Más de la mitad del tiempo · 4 = Casi siempre · 5 = Siempre.', items: [
      { id: 'who_1', text: '1. Me he sentido alegre y de buen ánimo', options: FREQ_0_5 },
      { id: 'who_2', text: '2. Me he sentido tranquilo/a y relajado/a', options: FREQ_0_5 },
      { id: 'who_3', text: '3. Me he sentido activo/a y con energía', options: FREQ_0_5 },
      { id: 'who_4', text: '4. Me he despertado descansado/a y fresco/a', options: FREQ_0_5 },
      { id: 'who_5', text: '5. Mi vida diaria ha estado llena de cosas que me interesan', options: FREQ_0_5 }
    ] }],
    scoring: { max: 25, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const pct = total * 4;
      const level = pct <= 28 ? 'Bienestar muy bajo' : pct <= 50 ? 'Bienestar bajo' : pct <= 72 ? 'Bienestar aceptable' : 'Bienestar bueno';
      return { total, max: 25, level, text: `WHO-5 ${total}/25 (${pct}%) · ${level}.` + (pct <= 50 ? ' Valorar cribado de depresión y evaluación clínica.' : ' Sin señal de bienestar bajo en este registro.'), alert: pct <= 50 };
    } },
    references: ['World Health Organization. Wellbeing Measures in Primary Health Care. WHO Regional Office for Europe, 1998.']
  },

  /* ======================================================================
     25. Satisfaction With Life Scale (SWLS)
     ====================================================================== */
  {
    id: 'swls',
    catalogId: 'test-swls-satisfaccion-vida',
    code: 'TEST-SWLS',
    title: 'SWLS · Escala de satisfacción con la vida',
    shortTitle: 'SWLS',
    icon: '🌟',
    author: 'Diener, Emmons, Larsen y Griffin (1985)',
    year: 1985,
    badge: 'Myers • Bienestar • 5 ítems',
    categoryLabel: 'Escala de Bienestar',
    areas: ['PSICOLOGÍA SOCIAL', 'BIENESTAR', 'EVALUACIÓN CLÍNICA', 'PSICOLOGÍA POSITIVA'],
    academicAffiliation: 'Myers, Psicología Social · Satisfaction With Life Scale',
    summary: 'Cinco afirmaciones para medir la satisfacción global con la vida. Cada ítem se puntúa de 1 a 7; total de 5 a 35. Es una medida cognitiva del bienestar, complementaria a las escalas de síntomas.',
    topics: ['Satisfacción global con la vida', 'Bienestar subjetivo', 'Evaluación positiva y negativa', 'Investigación y seguimiento'],
    details: baseDetails('SWLS (Diener et al., 1985)', '2–3 minutos', 'Satisfacción cognitiva con la vida.', 'No es un diagnóstico. Interpretar con la cultura, los valores y los acontecimientos vitales de la persona.'),
    source: { bookId: 'psicologia-social-myers-13ed', label: 'Myers · Bienestar y psicología positiva', page: 1 },
    pdfFile: 'PSIOS_SWLS_Satisfaccion_Vida.pdf',
    instructions: 'Indique su grado de acuerdo con cada afirmación. 1 = Muy en desacuerdo · 7 = Muy de acuerdo.',
    sections: [{ id: 'swls', title: 'Satisfacción con la vida', instruction: '1 = Muy en desacuerdo · 7 = Muy de acuerdo.', items: [
      { id: 'swls_1', text: '1. En la mayoría de los aspectos, mi vida se acerca a mi ideal', options: SAT_1_7 },
      { id: 'swls_2', text: '2. Las condiciones de mi vida son excelentes', options: SAT_1_7 },
      { id: 'swls_3', text: '3. Estoy satisfecho/a con mi vida', options: SAT_1_7 },
      { id: 'swls_4', text: '4. Hasta ahora he conseguido las cosas importantes que quiero en la vida', options: SAT_1_7 },
      { id: 'swls_5', text: '5. Si pudiera vivir mi vida de nuevo, no cambiaría casi nada', options: SAT_1_7 }
    ] }],
    scoring: { max: 35, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 9 ? 'Extremadamente insatisfecho/a' : total <= 14 ? 'Insatisfecho/a' : total <= 19 ? 'Algo insatisfecho/a' : total <= 25 ? 'Satisfacción neutra' : total <= 30 ? 'Satisfecho/a' : 'Muy satisfecho/a';
      return { total, max: 35, level, text: `SWLS ${total}/35 · ${level}.` + (total <= 14 ? ' Explorar áreas vitales y malestar asociado.' : '') };
    } },
    references: ['Diener E, Emmons RA, Larsen RJ, Griffin S. The Satisfaction With Life Scale. J Pers Assess. 1985;49(1):71-75.']
  },

  /* ======================================================================
     26. UCLA 3-Item Loneliness Scale
     ====================================================================== */
  {
    id: 'ucla-3',
    catalogId: 'test-ucla-3-soledad',
    code: 'TEST-UCLA3',
    title: 'UCLA-3 · Escala breve de soledad',
    shortTitle: 'UCLA-3',
    icon: '🫂',
    author: 'Hughes, Waite, Hawkley y Cacioppo (2004)',
    year: 2004,
    badge: 'Myers • Soledad • 3 ítems',
    categoryLabel: 'Escala de Soledad Percibida',
    areas: ['PSICOLOGÍA SOCIAL', 'SALUD MENTAL', 'EVALUACIÓN CLÍNICA', 'BIENESTAR'],
    academicAffiliation: 'Myers, Psicología Social · UCLA 3-Item Loneliness Scale',
    summary: 'Tres preguntas para medir la soledad percibida. Total de 3 a 9; una puntuación ≥6 sugiere soledad clínicamente relevante y riesgo para la salud física y mental.',
    topics: ['Soledad percibida', 'Aislamiento social', 'Apoyo social', 'Riesgo en adultos mayores'],
    details: baseDetails('UCLA-3 (Hughes et al., 2004)', '1–2 minutos', 'Soledad percibida subjetiva.', 'Distingue soledad subjetiva de aislamiento objetivo. Un resultado ≥6 justifica explorar apoyo social, duelo y salud.'),
    source: { bookId: 'psicologia-social-myers-13ed', label: 'Myers · Relaciones sociales y soledad', page: 1 },
    pdfFile: 'PSIOS_UCLA3_Soledad.pdf',
    instructions: 'Indique con qué frecuencia se siente así. 1 = Casi nunca · 2 = Algunas veces · 3 = A menudo.',
    sections: [{ id: 'ucla3', title: 'Soledad percibida', instruction: '1 = Casi nunca · 2 = Algunas veces · 3 = A menudo.', items: [
      { id: 'ucla_1', text: '1. ¿Con qué frecuencia siente que le falta compañía?', options: [opt(1, 'Casi nunca'), opt(2, 'Algunas veces'), opt(3, 'A menudo')] },
      { id: 'ucla_2', text: '2. ¿Con qué frecuencia se siente excluido/a o apartado/a?', options: [opt(1, 'Casi nunca'), opt(2, 'Algunas veces'), opt(3, 'A menudo')] },
      { id: 'ucla_3', text: '3. ¿Con qué frecuencia se siente aislado/a de los demás?', options: [opt(1, 'Casi nunca'), opt(2, 'Algunas veces'), opt(3, 'A menudo')] }
    ] }],
    scoring: { max: 9, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 5 ? 'Soledad baja' : 'Soledad relevante';
      return { total, max: 9, level, text: `UCLA-3 ${total}/9 · ${level}.` + (total >= 6 ? ' Explorar red de apoyo, duelo y riesgo de aislamiento.' : ''), alert: total >= 6 };
    } },
    references: ['Hughes ME, Waite LJ, Hawkley LC, Cacioppo JT. A short scale for measuring loneliness in large surveys. Res Aging. 2004;26(6):655-672.']
  },

  /* ======================================================================
     27. Toronto Alexithymia Scale (TAS-20)
     ====================================================================== */
  {
    id: 'tas-20',
    catalogId: 'test-tas-20-alexitimia',
    code: 'TEST-TAS20',
    title: 'TAS-20 · Escala de alexitimia de Toronto',
    shortTitle: 'TAS-20',
    icon: '🎭',
    author: 'Bagby, Parker y Taylor (1994)',
    year: 1994,
    badge: 'Oblitas • Alexitimia • 20 ítems',
    categoryLabel: 'Escala de Procesos Emocionales',
    areas: ['EVALUACIÓN CLÍNICA', 'PSICOTERAPIA', 'EMOCIONES', 'SALUD MENTAL'],
    academicAffiliation: 'Oblitas, Psicoterapias Contemporáneas · Toronto Alexithymia Scale',
    summary: 'Escala de 20 ítems que evalúa dificultad para identificar y describir emociones y pensamiento orientado a lo externo. Total de 20 a 100; ≥61 orienta a alexitimia. Incluye tres subescalas.',
    topics: ['Dificultad para identificar emociones', 'Dificultad para describir emociones', 'Pensamiento externamente orientado', 'Proceso psicoterapéutico'],
    details: baseDetails('TAS-20 (Bagby et al., 1994)', '5–8 minutos', 'Alexitimia y procesamiento emocional.', 'Puntuaciones altas pueden dificultar la expresión emocional en terapia; no constituyen un diagnóstico. Interpretar con entrevista y contexto cultural.'),
    source: { bookId: 'psicoterapias-contemporaneas-oblitas', label: 'Oblitas · Emoción y proceso terapéutico', page: 1 },
    pdfFile: 'PSIOS_TAS20_Alexitimia.pdf',
    instructions: 'Indique su grado de acuerdo con cada afirmación. 1 = Muy en desacuerdo · 5 = Muy de acuerdo.',
    sections: [{ id: 'tas', title: 'Alexitimia', instruction: '1 = Muy en desacuerdo · 5 = Muy de acuerdo. Cinco ítems se puntúan de forma inversa.', items: [
      { id: 'tas_1', text: '1. Me resulta difícil identificar qué emoción estoy sintiendo', options: AGREE_1_5 },
      { id: 'tas_2', text: '2. Me cuesta encontrar las palabras para describir mis sentimientos', options: AGREE_1_5 },
      { id: 'tas_3', text: '3. Tengo sensaciones físicas que ni los médicos entienden', options: AGREE_1_5 },
      { id: 'tas_4', text: '4. Puedo describir fácilmente mis sentimientos', options: AGREE_1_5.map(o => ({ ...o, score: 6 - o.score })) },
      { id: 'tas_5', text: '5. Prefiero analizar los problemas antes que describir sentimientos', options: AGREE_1_5.map(o => ({ ...o, score: 6 - o.score })) },
      { id: 'tas_6', text: '6. Cuando estoy alterado/a, no sé si estoy triste, asustado/a o enfadado/a', options: AGREE_1_5 },
      { id: 'tas_7', text: '7. Me des concierto por sensaciones corporales que no entiendo', options: AGREE_1_5 },
      { id: 'tas_8', text: '8. Prefiero que las cosas sigan su curso antes que entender por qué ocurren', options: AGREE_1_5 },
      { id: 'tas_9', text: '9. Tengo sentimientos que no puedo identificar', options: AGREE_1_5 },
      { id: 'tas_10', text: '10. Es importante expresar emociones y comprenderlas', options: AGREE_1_5.map(o => ({ ...o, score: 6 - o.score })) },
      { id: 'tas_11', text: '11. Me resulta difícil describir lo que siento por los demás', options: AGREE_1_5 },
      { id: 'tas_12', text: '12. La gente me pide que hable más de mis sentimientos', options: AGREE_1_5 },
      { id: 'tas_13', text: '13. No sé qué está pasando dentro de mí', options: AGREE_1_5 },
      { id: 'tas_14', text: '14. Muchas veces no sé por qué estoy enfadado/a', options: AGREE_1_5 },
      { id: 'tas_15', text: '15. Prefiero hablar de temas prácticos antes que de emociones', options: AGREE_1_5 },
      { id: 'tas_16', text: '16. Prefiero ver programas ligeros antes que historias con emociones intensas', options: AGREE_1_5 },
      { id: 'tas_17', text: '17. Me cuesta revelar mis sentimientos más íntimos incluso a personas cercanas', options: AGREE_1_5 },
      { id: 'tas_18', text: '18. Puedo sentirme cercano/a a alguien incluso en momentos de silencio', options: AGREE_1_5.map(o => ({ ...o, score: 6 - o.score })) },
      { id: 'tas_19', text: '19. Me resulta útil examinar mis emociones para resolver problemas', options: AGREE_1_5.map(o => ({ ...o, score: 6 - o.score })) },
      { id: 'tas_20', text: '20. Busco significados ocultos en películas o historias', options: AGREE_1_5 }
    ] }],
    scoring: { max: 100, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const identify = [1,3,6,7,9,13,14].reduce((a, i) => a + (ctx.scores[`tas_${i}`] || 0), 0);
      const describe = [2,4,11,12,17].reduce((a, i) => a + (ctx.scores[`tas_${i}`] || 0), 0);
      const external = [5,8,10,15,18,19,20].reduce((a, i) => a + (ctx.scores[`tas_${i}`] || 0), 0);
      const level = total <= 51 ? 'Sin alexitimia' : total <= 60 ? 'Alexitimia posible' : 'Alexitimia';
      return { total, max: 100, level, text: `TAS-20 ${total}/100 · ${level} (identificar ${identify}/35 · describir ${describe}/25 · externo ${external}/40).` + (total >= 61 ? ' Considerar trabajo terapéutico sobre identificación y expresión emocional.' : ''), breakdown: { identificar: identify, describir: describe, externo: external }, alert: total >= 61 };
    } },
    references: ['Bagby RM, Parker JDA, Taylor GJ. The twenty-item Toronto Alexithymia Scale. J Psychosom Res. 1994;38(1):23-32.']
  },

  /* ======================================================================
     28. Mood Disorder Questionnaire (MDQ)
     ====================================================================== */
  {
    id: 'mdq',
    catalogId: 'test-mdq-bipolar',
    code: 'TEST-MDQ',
    title: 'MDQ · Cuestionario de trastornos del estado de ánimo',
    shortTitle: 'MDQ',
    icon: '🌗',
    author: 'Hirschfeld et al. (2000)',
    year: 2000,
    badge: 'Kaplan & Sadock • Bipolaridad • 15 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DEL ÁNIMO', 'PSIQUIATRÍA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Mood Disorder Questionnaire',
    summary: 'Cribado de síntomas maníacos o hipomaníacos alguna vez en la vida. El resultado es positivo con ≥7 síntomas, coincidencia temporal y repercusión moderada o grave. No diagnostica bipolaridad por sí solo.',
    topics: ['Síntomas maníacos/hipomaníacos', 'Coincidencia temporal', 'Repercusión funcional', 'Cribado de bipolaridad'],
    details: baseDetails('MDQ (Hirschfeld et al., 2000)', '3–5 minutos', 'Cribado de trastorno bipolar.', 'Un resultado positivo exige entrevista clínica estructurada y descartar sustancias, enfermedad médica y duelo. Un resultado negativo no excluye bipolaridad.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastorno bipolar', page: 1 },
    pdfFile: 'PSIOS_MDQ_Cribado_Bipolar.pdf',
    instructions: 'Responda pensando si alguna vez —no solo ahora— ha tenido alguno de estos síntomas durante un periodo en el que no se sentía como suele ser habitual.',
    sections: [
      { id: 'mdq_symptoms', title: 'Síntomas (alguna vez)', instruction: 'Sí = 1 punto · No = 0 puntos.', items: [
        { id: 'mdq_1', text: '1. Se sintió tan bien o tan animado/a que los demás pensaron que no era su forma habitual', options: YES_NO },
        { id: 'mdq_2', text: '2. Estaba tan irritable que gritaba a la gente o iniciaba peleas', options: YES_NO },
        { id: 'mdq_3', text: '3. Se sintió mucho más seguro/a de sí mismo/a de lo habitual', options: YES_NO },
        { id: 'mdq_4', text: '4. Dormía mucho menos y no se sentía cansado/a', options: YES_NO },
        { id: 'mdq_5', text: '5. Hablaba mucho más o más rápido de lo habitual', options: YES_NO },
        { id: 'mdq_6', text: '6. Los pensamientos le iban a toda velocidad o no podía frenarlos', options: YES_NO },
        { id: 'mdq_7', text: '7. Se distraía con facilidad y le costaba concentrarse', options: YES_NO },
        { id: 'mdq_8', text: '8. Tenía mucha más energía de lo habitual', options: YES_NO },
        { id: 'mdq_9', text: '9. Hacía cosas arriesgadas o que podían traer problemas', options: YES_NO },
        { id: 'mdq_10', text: '10. Gastaba dinero de forma que le causó problemas', options: YES_NO },
        { id: 'mdq_11', text: '11. Se sentía más interesado/a en el sexo de lo habitual', options: YES_NO },
        { id: 'mdq_12', text: '12. Hizo cosas inusuales o que otros consideraron excesivas', options: YES_NO },
        { id: 'mdq_13', text: '13. Otras personas le dijeron que estaba diferente o que algo le pasaba', options: YES_NO }
      ] },
      { id: 'mdq_impact', title: 'Coincidencia y repercusión', instruction: 'Responda sobre el mismo periodo.', items: [
        { id: 'mdq_14', text: '14. ¿Ocurrieron varios de estos síntomas al mismo tiempo?', options: YES_NO },
        { id: 'mdq_15', text: '15. ¿Qué grado de problema le causaron?', options: [opt(0, 'Ningún problema'), opt(1, 'Problema leve'), opt(2, 'Problema moderado'), opt(3, 'Problema grave')] }
      ] }
    ],
    scoring: { max: 13, compute: ctx => {
      const symptoms = Array.from({ length: 13 }, (_, i) => ctx.scores[`mdq_${i + 1}`] || 0).reduce((a, b) => a + b, 0);
      const concurrent = ctx.scores.mdq_14 === 1;
      const impact = ctx.scores.mdq_15 || 0;
      const positive = symptoms >= 7 && concurrent && impact >= 2;
      return { total: symptoms, max: 13, level: positive ? 'Cribado positivo' : 'Cribado negativo', text: `MDQ ${symptoms}/13 síntomas · coincidencia ${concurrent ? 'sí' : 'no'} · repercusión ${impact}/3. ${positive ? 'Posible trastorno bipolar: realizar entrevista diagnóstica completa.' : 'No cumple el patrón completo de cribado; no excluye bipolaridad.'}`, alert: positive };
    } },
    references: ['Hirschfeld RM, Williams JB, Spitzer RL, et al. Development and validation of a screening instrument for bipolar spectrum disorder: the Mood Disorder Questionnaire. Am J Psychiatry. 2000;157(11):1873-1875.']
  },

  /* ======================================================================
     29. AUDIT (10 ítems)
     ====================================================================== */
  {
    id: 'audit-10',
    catalogId: 'test-audit-10-alcohol',
    code: 'TEST-AUDIT10',
    title: 'AUDIT · Cuestionario de identificación de trastornos por alcohol',
    shortTitle: 'AUDIT',
    icon: '🍺',
    author: 'Organización Mundial de la Salud (Babor et al., 2001)',
    year: 2001,
    badge: 'Kaplan & Sadock • Alcohol • 10 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'CONDUCTAS ADICTIVAS', 'SALUD PÚBLICA', 'ATENCIÓN PRIMARIA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · AUDIT de la OMS',
    summary: 'Cuestionario de 10 ítems de la OMS para identificar consumo de riesgo, consumo perjudicial y dependencia alcohólica. Total de 0 a 40; ≥8 indica consumo de riesgo, ≥16 perjudicial y ≥20 dependencia probable.',
    topics: ['Frecuencia y cantidad de consumo', 'Dependencia', 'Consecuencias personales y sociales', 'Cribado e intervención breve'],
    details: baseDetails('AUDIT (OMS, 2001)', '3–5 minutos', 'Cribado de consumo de riesgo y dependencia alcohólica.', 'Un resultado ≥8 justifica intervención breve y evaluación ampliada. No sustituye la historia clínica, la exploración ni los marcadores biológicos.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos por alcohol', page: 1 },
    pdfFile: 'PSIOS_AUDIT10_Trastornos_Alcohol.pdf',
    instructions: 'Marque la respuesta que mejor describa su consumo de alcohol durante el último año.',
    sections: [{ id: 'audit10', title: 'Consumo de alcohol (último año)', instruction: 'Una sola respuesta por pregunta.', items: [
      { id: 'aud10_1', text: '1. ¿Con qué frecuencia consume bebidas alcohólicas?', options: [opt(0, 'Nunca'), opt(1, 'Una vez al mes o menos'), opt(2, '2–4 veces al mes'), opt(3, '2–3 veces por semana'), opt(4, '4 o más veces por semana')] },
      { id: 'aud10_2', text: '2. En un día típico de consumo, ¿cuántas bebidas toma?', options: [opt(0, '1 o 2'), opt(1, '3 o 4'), opt(2, '5 o 6'), opt(3, '7–9'), opt(4, '10 o más')] },
      { id: 'aud10_3', text: '3. ¿Con qué frecuencia toma 6 o más bebidas en una ocasión?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_4', text: '4. Durante el último año, ¿no pudo dejar de beber una vez que había empezado?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_5', text: '5. Durante el último año, ¿no cumplió con lo que se esperaba de usted por la bebida?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_6', text: '6. Durante el último año, ¿necesitó beber por la mañana para recuperarse?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_7', text: '7. Durante el último año, ¿tuvo remordimientos o culpa después de beber?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_8', text: '8. Durante el último año, ¿no pudo recordar lo que pasó la noche anterior por beber?', options: [opt(0, 'Nunca'), opt(1, 'Menos de una vez al mes'), opt(2, 'Una vez al mes'), opt(3, 'Una vez por semana'), opt(4, 'A diario o casi a diario')] },
      { id: 'aud10_9', text: '9. ¿Alguien se ha lesionado o ha resultado herido por su consumo?', options: [opt(0, 'No'), opt(2, 'Sí, pero no en el último año'), opt(4, 'Sí, en el último año')] },
      { id: 'aud10_10', text: '10. ¿Algún familiar, amigo o profesional se ha preocupado por su consumo?', options: [opt(0, 'No'), opt(2, 'Sí, pero no en el último año'), opt(4, 'Sí, en el último año')] }
    ] }],
    scoring: { max: 40, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a, b) => a + b, 0);
      const level = total <= 7 ? 'Consumo de bajo riesgo' : total <= 15 ? 'Consumo de riesgo' : total <= 19 ? 'Consumo perjudicial' : 'Probable dependencia';
      return { total, max: 40, level, text: `AUDIT ${total}/40 · ${level}.` + (total >= 8 ? ' Realizar intervención breve y evaluación diagnóstica ampliada.' : ' Mantener consejo preventivo.'), alert: total >= 8 };
    } },
    references: ['Babor TF, Higgins-Biddle JC, Saunders JB, Monteiro MG. AUDIT: Guidelines for Use in Primary Care. 2nd ed. WHO, 2001.']
  },

  /* ======================================================================
     30. Wisconsin Card Sorting Test (registro)
     ====================================================================== */
  {
    id: 'wcst',
    catalogId: 'test-wcst-funciones-ejecutivas',
    code: 'TEST-WCST',
    title: 'WCST · Registro de clasificación de tarjetas de Wisconsin',
    shortTitle: 'WCST',
    icon: '🗂️',
    author: 'Berg (1948) · Heaton et al. (1993)',
    year: 1993,
    badge: 'Kolb & Whishaw • Funciones ejecutivas • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'FUNCIONES EJECUTIVAS', 'EVALUACIÓN CLÍNICA', 'REHABILITACIÓN'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Wisconsin Card Sorting Test',
    summary: 'Registro de ejecución del WCST: categorías completadas, errores perseverativos, errores totales y ensayos administrados. Mide flexibilidad cognitiva, formación de conceptos y capacidad de cambiar de estrategia ante el feedback.',
    topics: ['Formación de conceptos', 'Flexibilidad cognitiva', 'Perseveración', 'Comparación con baremos por edad y escolaridad'],
    details: baseDetails('WCST (Berg, 1948; Heaton et al., 1993)', '10–20 minutos', 'Funciones ejecutivas y flexibilidad mental.', 'No hay un punto de corte único. Interpretar con baremos por edad, escolaridad y nivel intelectual. Un patrón perseverativo persistente justifica ampliar la evaluación.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Funciones ejecutivas', page: 1 },
    pdfFile: 'PSIOS_WCST_Registro_Ejecucion.pdf',
    instructions: 'Administre el WCST con las tarjetas oficiales. Registre el número de categorías completadas, errores perseverativos, errores totales y ensayos administrados. Anote observaciones cualitativas.',
    sections: [{ id: 'wcst', title: 'Registro de ejecución', instruction: 'Introduzca los valores obtenidos.', items: [
      { id: 'wcst_categories', text: 'Categorías completadas (0–6)', type: 'number', min: 0, max: 6 },
      { id: 'wcst_perseverative', text: 'Errores perseverativos', type: 'number', min: 0, max: 128 },
      { id: 'wcst_total_errors', text: 'Errores totales', type: 'number', min: 0, max: 128 },
      { id: 'wcst_trials', text: 'Ensayos administrados', type: 'number', min: 0, max: 128 },
      { id: 'wcst_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 6, compute: ctx => {
      const categories = ctx.numbers.wcst_categories;
      const perseverative = ctx.numbers.wcst_perseverative;
      const totalErrors = ctx.numbers.wcst_total_errors;
      const flags = [];
      if (Number.isFinite(categories) && categories < 4) flags.push('menos de 4 categorías');
      if (Number.isFinite(perseverative) && perseverative > 20) flags.push('errores perseverativos elevados');
      return {
        total: Number.isFinite(categories) ? categories : null,
        max: 6,
        level: flags.length ? 'Requiere interpretación baremada' : 'Ejecución dentro de parámetros esperables',
        text: `WCST: ${Number.isFinite(categories) ? categories : '—'}/6 categorías · perseverativos ${Number.isFinite(perseverative) ? perseverative : '—'} · errores totales ${Number.isFinite(totalErrors) ? totalErrors : '—'}.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad y escolaridad.'),
        alert: flags.length > 0
      };
    } },
    references: ['Heaton RK, Chelune GJ, Talley JL, Kay GG, Curtiss G. Wisconsin Card Sorting Test Manual. Psychological Assessment Resources, 1993.']
  },

  /* ======================================================================
     31. Stroop Color-Word Test (registro)
     ====================================================================== */
  {
    id: 'stroop',
    catalogId: 'test-stroop-interferencia',
    code: 'TEST-STROOP',
    title: 'Stroop · Registro de interferencia color-palabra',
    shortTitle: 'Stroop',
    icon: '🎨',
    author: 'Stroop (1935) · Golden (1978)',
    year: 1978,
    badge: 'Kolb & Whishaw • Atención e inhibición • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'ATENCIÓN', 'FUNCIONES EJECUTIVAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Stroop Color and Word Test',
    summary: 'Registro de las tres condiciones del Stroop: palabra, color y color-palabra. Evalúa velocidad de procesamiento, atención selectiva e inhibición de respuestas automáticas. El índice de interferencia se calcula a partir de los aciertos o tiempos.',
    topics: ['Lectura automática de palabras', 'Denominación de colores', 'Inhibición de la lectura', 'Interferencia y flexibilidad'],
    details: baseDetails('Stroop (1935) · Golden (1978)', '5–10 minutos', 'Atención selectiva, inhibición y velocidad de procesamiento.', 'Comparar con baremos por edad y escolaridad. Un aumento desproporcionado de la condición color-palabra sugiere mayor coste de inhibición, no un diagnóstico específico.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Atención e inhibición', page: 1 },
    pdfFile: 'PSIOS_Stroop_Registro_Interferencia.pdf',
    instructions: 'Administre las tres láminas del Stroop. Registre el tiempo en segundos y los errores de cada condición.',
    sections: [{ id: 'stroop', title: 'Registro de ejecución', instruction: 'Introduzca tiempos y errores.', items: [
      { id: 'stroop_word_time', text: 'Palabra · tiempo (segundos)', type: 'number', min: 0, max: 300 },
      { id: 'stroop_word_errors', text: 'Palabra · errores', type: 'number', min: 0, max: 100 },
      { id: 'stroop_color_time', text: 'Color · tiempo (segundos)', type: 'number', min: 0, max: 300 },
      { id: 'stroop_color_errors', text: 'Color · errores', type: 'number', min: 0, max: 100 },
      { id: 'stroop_cw_time', text: 'Color-palabra · tiempo (segundos)', type: 'number', min: 0, max: 300 },
      { id: 'stroop_cw_errors', text: 'Color-palabra · errores', type: 'number', min: 0, max: 100 },
      { id: 'stroop_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: null, compute: ctx => {
      const cw = ctx.numbers.stroop_cw_time;
      const cwErrors = ctx.numbers.stroop_cw_errors;
      const flags = [];
      if (Number.isFinite(cw) && cw > 90) flags.push('tiempo color-palabra >90 s');
      if (Number.isFinite(cwErrors) && cwErrors > 5) flags.push('errores color-palabra >5');
      return {
        total: Number.isFinite(cw) ? cw : null,
        max: null,
        level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas',
        text: `Stroop color-palabra ${Number.isFinite(cw) ? cw + ' s' : '—'} · errores ${Number.isFinite(cwErrors) ? cwErrors : '—'}.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad y escolaridad.'),
        alert: flags.length > 0
      };
    } },
    references: ['Golden CJ. Stroop Color and Word Test: A Manual for Clinical and Experimental Uses. Stoelting, 1978.']
  },

  /* ======================================================================
     32. RAVLT (registro)
     ====================================================================== */
  {
    id: 'ravlt',
    catalogId: 'test-ravlt-memoria-verbal',
    code: 'TEST-RAVLT',
    title: 'RAVLT · Registro de aprendizaje auditivo-verbal',
    shortTitle: 'RAVLT',
    icon: '🔊',
    author: 'Rey (1958) · Schmidt (1996)',
    year: 1996,
    badge: 'Kolb & Whishaw • Memoria verbal • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'MEMORIA', 'EVALUACIÓN CLÍNICA', 'DEMENCIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Rey Auditory Verbal Learning Test',
    summary: 'Registro de los cinco ensayos de aprendizaje, el recuerdo diferido y el reconocimiento del RAVLT. Permite estimar curva de aprendizaje, retención y reconocimiento verbal. Requiere lista oficial y baremos.',
    topics: ['Curva de aprendizaje', 'Recuerdo inmediato y diferido', 'Reconocimiento', 'Memoria verbal y demencias'],
    details: baseDetails('RAVLT (Rey, 1958; Schmidt, 1996)', '10–15 minutos', 'Aprendizaje y memoria verbal episódica.', 'No interpretar sin baremos por edad y escolaridad. Un recuerdo diferido bajo con reconocimiento preservado sugiere dificultad de recuperación; ambos bajos, de codificación.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Memoria y evaluación neuropsicológica', page: 1 },
    pdfFile: 'PSIOS_RAVLT_Registro_Memoria_Verbal.pdf',
    instructions: 'Administre el RAVLT con la lista oficial. Registre el número de palabras recordadas en cada ensayo, el recuerdo diferido y el reconocimiento.',
    sections: [{ id: 'ravlt', title: 'Registro de ensayos', instruction: 'Introduzca el número de aciertos.', items: [
      { id: 'ravlt_t1', text: 'Ensayo 1 (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_t2', text: 'Ensayo 2 (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_t3', text: 'Ensayo 3 (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_t4', text: 'Ensayo 4 (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_t5', text: 'Ensayo 5 (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_delayed', text: 'Recuerdo diferido (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_recognition', text: 'Reconocimiento (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'ravlt_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 75, compute: ctx => {
      const trials = ['ravlt_t1','ravlt_t2','ravlt_t3','ravlt_t4','ravlt_t5'].map(k => ctx.numbers[k]).filter(Number.isFinite);
      const learning = trials.reduce((a, b) => a + b, 0);
      const delayed = ctx.numbers.ravlt_delayed;
      const recognition = ctx.numbers.ravlt_recognition;
      const flags = [];
      if (Number.isFinite(delayed) && delayed < 8) flags.push('recuerdo diferido bajo (<8/15)');
      if (Number.isFinite(recognition) && recognition < 11) flags.push('reconocimiento bajo (<11/15)');
      return {
        total: Number.isFinite(learning) ? learning : null,
        max: 75,
        level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas',
        text: `RAVLT aprendizaje ${Number.isFinite(learning) ? learning : '—'}/75 · diferido ${Number.isFinite(delayed) ? delayed : '—'}/15 · reconocimiento ${Number.isFinite(recognition) ? recognition : '—'}/15.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad y escolaridad.'),
        alert: flags.length > 0
      };
    } },
    references: ['Schmidt M. Rey Auditory Verbal Learning Test: A Handbook. Western Psychological Services, 1996.']
  },

  /* ======================================================================
     33. Boston Naming Test · versión breve de 15 ítems
     ====================================================================== */
  {
    id: 'boston-naming-15',
    catalogId: 'test-boston-naming-15',
    code: 'TEST-BNT15',
    title: 'Boston Naming Test · Versión breve de 15 ítems',
    shortTitle: 'BNT-15',
    icon: '🗣️',
    author: 'Kaplan, Goodglass y Weintraub (1983) · versión breve',
    year: 1983,
    badge: 'Kolb & Whishaw • Lenguaje • 15 ítems',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'LENGUAJE', 'EVALUACIÓN CLÍNICA', 'DEMENCIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Boston Naming Test',
    summary: 'Registro de la versión breve de 15 ítems del Boston Naming Test. Evalúa denominación por confrontación visual y acceso léxico. La puntuación va de 0 a 15 y debe interpretarse con baremos por edad y escolaridad.',
    topics: ['Denominación visual', 'Acceso léxico', 'Afasias y demencias', 'Comparación con baremos'],
    details: baseDetails('BNT-15 (Kaplan et al., 1983)', '5–10 minutos', 'Denominación por confrontación visual.', 'Una puntuación <13 orienta a revisar lenguaje, pero depende de edad y escolaridad. No sustituye una evaluación logopédica o neuropsicológica completa.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Lenguaje y afasias', page: 1 },
    pdfFile: 'PSIOS_BNT15_Denominacion.pdf',
    instructions: 'Muestre las láminas de la versión breve y registre el número de denominaciones correctas espontáneas. Anote las respuestas y los tipos de error.',
    sections: [{ id: 'bnt15', title: 'Denominación', instruction: 'Introduzca el número de aciertos (0–15).', items: [
      { id: 'bnt_correct', text: 'Denominaciones correctas (0–15)', type: 'number', min: 0, max: 15 },
      { id: 'bnt_errors', text: 'Errores (parafasias, circunloquios, no respuesta)', type: 'text' },
      { id: 'bnt_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 15, compute: ctx => {
      const total = ctx.numbers.bnt_correct;
      const level = !Number.isFinite(total) ? 'Sin registrar' : total >= 13 ? 'Denominación conservada' : total >= 10 ? 'Denominación limítrofe' : 'Denominación alterada';
      return { total: Number.isFinite(total) ? total : null, max: 15, level, text: `BNT-15 ${Number.isFinite(total) ? total : '—'}/15 · ${level}.` + (Number.isFinite(total) && total < 13 ? ' Revisar lenguaje y comparar con baremos por edad y escolaridad.' : ''), alert: Number.isFinite(total) && total < 13 };
    } },
    references: ['Kaplan E, Goodglass H, Weintraub S. Boston Naming Test. Lea & Febiger, 1983.']
  },
  /* ======================================================================
     34. Montreal Cognitive Assessment (MoCA)
     ====================================================================== */
  {
    id: 'moca', catalogId: 'test-moca-cognitivo', code: 'TEST-MOCA',
    title: 'MoCA · Montreal Cognitive Assessment', shortTitle: 'MoCA',
    icon: '🧠', author: 'Nasreddine et al. (2005)', year: 2005,
    badge: 'Kolb & Whishaw • Cognición • 30 puntos',
    categoryLabel: 'Instrumento de Cribado Cognitivo',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'EVALUACIÓN CLÍNICA', 'DEMENCIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · MoCA',
    summary: 'Cribado cognitivo de 30 puntos que evalúa visuoespacial/ejecutivo, denominación, memoria, atención, lenguaje, abstracción, recuerdo diferido y orientación. Una puntuación <26 sugiere deterioro cognitivo leve. Más sensible que el MMSE para deterioro leve.',
    topics: ['Visuoespacial y funciones ejecutivas', 'Denominación', 'Memoria y recuerdo diferido', 'Atención y cálculo', 'Lenguaje y abstracción', 'Orientación'],
    details: baseDetails('MoCA (Nasreddine et al., 2005)', '10–15 minutos', 'Cribado cognitivo breve.', 'Un total <26 orienta a deterioro cognitivo leve. Ajustar por escolaridad (añadir 1 punto si ≤12 años de escolaridad). No diagnostica por sí solo.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Cribado cognitivo', page: 1 },
    pdfFile: 'PSIOS_MoCA_Cribado_Cognitivo.pdf',
    instructions: 'Administre el MoCA completo. Registre la puntuación de cada dominio. Añada 1 punto si la escolaridad es ≤12 años.',
    sections: [{ id: 'moca', title: 'Puntuación por dominio', instruction: 'Introduzca los puntos obtenidos en cada dominio.', items: [
      { id: 'moca_visuo', text: 'Visuoespacial / Ejecutivo (0–5)', type: 'number', min: 0, max: 5 },
      { id: 'moca_naming', text: 'Denominación (0–3)', type: 'number', min: 0, max: 3 },
      { id: 'moca_attention', text: 'Atención (0–6)', type: 'number', min: 0, max: 6 },
      { id: 'moca_language', text: 'Lenguaje (0–3)', type: 'number', min: 0, max: 3 },
      { id: 'moca_abstraction', text: 'Abstracción (0–2)', type: 'number', min: 0, max: 2 },
      { id: 'moca_recall', text: 'Recuerdo diferido (0–5)', type: 'number', min: 0, max: 5 },
      { id: 'moca_orientation', text: 'Orientación (0–6)', type: 'number', min: 0, max: 6 },
      { id: 'moca_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 30, compute: ctx => {
      const domains = ['moca_visuo','moca_naming','moca_attention','moca_language','moca_abstraction','moca_recall','moca_orientation'];
      const total = domains.reduce((a,k) => a + (ctx.numbers[k] ?? 0), 0);
      const level = total >= 26 ? 'Cognición normal' : total >= 18 ? 'Deterioro cognitivo leve' : 'Deterioro cognitivo moderado-grave';
      return { total, max: 30, level, text: `MoCA ${total}/30 · ${level}.` + (total < 26 ? ' Ampliar evaluación neuropsicológica y explorar causas reversibles.' : ' Sin señal de deterioro en este cribado.'), alert: total < 26 };
    } },
    references: ['Nasreddine ZS, Phillips NA, Bédirian V, et al. The Montreal Cognitive Assessment, MoCA. J Am Geriatr Soc. 2005;53(4):695-699.']
  },
  /* ======================================================================
     35. Clock Drawing Test
     ====================================================================== */
  {
    id: 'clock-drawing', catalogId: 'test-clock-drawing', code: 'TEST-CDT',
    title: 'Test del Dibujo del Reloj', shortTitle: 'CDT',
    icon: '🕐', author: 'Shulman (2000)', year: 2000,
    badge: 'Kolb & Whishaw • Cognición • Dibujo',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'EVALUACIÓN CLÍNICA', 'DEMENCIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Clock Drawing Test',
    summary: 'Prueba de cribado cognitivo que evalúa funciones visuoespaciales, ejecutivas, semánticas y praxias. Se pide dibujar un reloj y marcar las 11:10. Puntuación de 0 a 6 (Shulman) o 0 a 10. Errores en la colocación de números o agujas sugieren deterioro.',
    topics: ['Funciones visuoespaciales', 'Funciones ejecutivas', 'Memoria semántica (concepto de reloj)', 'Praxias constructivas'],
    details: baseDetails('CDT (Shulman, 2000)', '2–3 minutos', 'Cribado cognitivo rápido.', 'Una puntuación <4 (Shulman) o <8 (10 pts) orienta a deterioro. Interpretar con edad y escolaridad. No sustituye una evaluación completa.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Cribado cognitivo', page: 1 },
    pdfFile: 'PSIOS_Clock_Drawing_Test.pdf',
    instructions: 'Pida al paciente que dibuje un reloj con todos los números y marque las 11:10. Puntúe según el sistema elegido (Shulman 0–6 o 10 puntos).',
    sections: [{ id: 'cdt', title: 'Registro de ejecución', instruction: 'Introduzca la puntuación y observaciones.', items: [
      { id: 'cdt_score', text: 'Puntuación (0–6 Shulman o 0–10)', type: 'number', min: 0, max: 10 },
      { id: 'cdt_errors', text: 'Errores observados (números, agujas, espacio)', type: 'text' },
      { id: 'cdt_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 6, compute: ctx => {
      const total = ctx.numbers.cdt_score;
      const level = !Number.isFinite(total) ? 'Sin registrar' : total >= 4 ? 'Dibujo conservado' : total >= 2 ? 'Dibujo limítrofe' : 'Dibujo alterado';
      return { total: Number.isFinite(total) ? total : null, max: 6, level, text: `CDT ${Number.isFinite(total) ? total : '—'}/6 · ${level}.` + (Number.isFinite(total) && total < 4 ? ' Ampliar evaluación cognitiva.' : ''), alert: Number.isFinite(total) && total < 4 };
    } },
    references: ['Shulman KI. Clock-drawing: is it the ideal cognitive screening test? Int J Geriatr Psychiatry. 2000;15(6):548-561.']
  },
  /* ======================================================================
     36. Rey-Osterrieth Complex Figure (registro)
     ====================================================================== */
  {
    id: 'rey-figure', catalogId: 'test-rey-figure', code: 'TEST-REYFIG',
    title: 'Figura Compleja de Rey-Osterrieth · Registro', shortTitle: 'Rey-Osterrieth',
    icon: '🔺', author: 'Rey (1941) · Osterrieth (1944)', year: 1944,
    badge: 'Kolb & Whishaw • Visuoespacial • 36 puntos',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'VISUOESPACIAL', 'EVALUACIÓN CLÍNICA', 'MEMORIA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Rey-Osterrieth Complex Figure',
    summary: 'Registro de la copia y el recuerdo diferido de la Figura Compleja de Rey. Evalúa percepción visuoespacial, construcción, memoria visual y planificación. Puntuación de 0 a 36 por fase (copia, recuerdo inmediato, recuerdo diferido).',
    topics: ['Percepción visuoespacial', 'Construcción y praxias', 'Memoria visual', 'Planificación y organización', 'Comparación con baremos'],
    details: baseDetails('Rey-Osterrieth (Rey, 1941; Osterrieth, 1944)', '10–20 minutos', 'Percepción, construcción y memoria visual.', 'Interpretar con baremos por edad y escolaridad. Un recuerdo diferido bajo con copia conservada sugiere dificultad de memoria visual.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Visuoespacial y memoria', page: 1 },
    pdfFile: 'PSIOS_Rey_Osterrieth_Figura.pdf',
    instructions: 'Administre la figura compleja: copia, recuerdo inmediato (3 min) y recuerdo diferido (30 min). Puntúe cada elemento (0–2) por fase.',
    sections: [{ id: 'reyfig', title: 'Registro de puntuaciones', instruction: 'Introduzca la puntuación por fase (0–36).', items: [
      { id: 'rey_copy', text: 'Copia (0–36)', type: 'number', min: 0, max: 36 },
      { id: 'rey_imm', text: 'Recuerdo inmediato (0–36)', type: 'number', min: 0, max: 36 },
      { id: 'rey_delayed', text: 'Recuerdo diferido (0–36)', type: 'number', min: 0, max: 36 },
      { id: 'rey_time_copy', text: 'Tiempo de copia (segundos)', type: 'number', min: 0, max: 600 },
      { id: 'rey_notes', text: 'Observaciones cualitativas (estrategia, errores)', type: 'text' }
    ] }],
    scoring: { max: 36, compute: ctx => {
      const copy = ctx.numbers.rey_copy; const delayed = ctx.numbers.rey_delayed;
      const flags = [];
      if (Number.isFinite(copy) && copy < 28) flags.push('copia <28/36');
      if (Number.isFinite(delayed) && delayed < 18) flags.push('recuerdo diferido <18/36');
      return { total: Number.isFinite(delayed) ? delayed : (Number.isFinite(copy) ? copy : null), max: 36, level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas', text: `Rey-Osterrieth: copia ${Number.isFinite(copy)?copy:'—'}/36 · inmediato ${Number.isFinite(ctx.numbers.rey_imm)?ctx.numbers.rey_imm:'—'}/36 · diferido ${Number.isFinite(delayed)?delayed:'—'}/36.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad y escolaridad.'), alert: flags.length > 0 };
    } },
    references: ['Osterrieth PA. Le test de copie d\'une figure complexe. Arch Psychol. 1944;30:206-356.']
  },
  /* ======================================================================
     37. Digit Span (WAIS) · registro
     ====================================================================== */
  {
    id: 'digit-span', catalogId: 'test-digit-span', code: 'TEST-DIGSPAN',
    title: 'Digit Span · Amplitud de dígitos (WAIS)', shortTitle: 'Digit Span',
    icon: '🔢', author: 'Wechsler (WAIS-IV)', year: 2008,
    badge: 'Kolb & Whishaw • Memoria de trabajo • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'MEMORIA', 'ATENCIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · WAIS-IV Digit Span',
    summary: 'Registro de la amplitud de dígitos directos, inversos y secuenciales. Evalúa memoria de trabajo verbal, atención y control ejecutivo. La puntuación escalar se obtiene con baremos por edad.',
    topics: ['Memoria de trabajo verbal', 'Atención sostenida', 'Control ejecutivo', 'Comparación con baremos por edad'],
    details: baseDetails('Digit Span (WAIS-IV, Wechsler, 2008)', '5–10 minutos', 'Memoria de trabajo y atención.', 'Interpretar con baremos por edad. Un span directo <5 o inverso <4 orienta a dificultad de memoria de trabajo.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Memoria de trabajo', page: 1 },
    pdfFile: 'PSIOS_Digit_Span_Registro.pdf',
    instructions: 'Administre las tres condiciones (directo, inverso, secuencial). Registre la longitud máxima alcanzada en cada una y el total de aciertos.',
    sections: [{ id: 'digitspan', title: 'Registro de amplitud', instruction: 'Introduzca la longitud máxima (número de dígitos).', items: [
      { id: 'ds_forward', text: 'Directo · longitud máxima (0–9)', type: 'number', min: 0, max: 9 },
      { id: 'ds_backward', text: 'Inverso · longitud máxima (0–8)', type: 'number', min: 0, max: 8 },
      { id: 'ds_sequencing', text: 'Secuencial · longitud máxima (0–8)', type: 'number', min: 0, max: 8 },
      { id: 'ds_total', text: 'Puntuación total de aciertos', type: 'number', min: 0, max: 48 },
      { id: 'ds_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 48, compute: ctx => {
      const fwd = ctx.numbers.ds_forward; const bwd = ctx.numbers.ds_backward;
      const flags = [];
      if (Number.isFinite(fwd) && fwd < 5) flags.push('span directo <5');
      if (Number.isFinite(bwd) && bwd < 4) flags.push('span inverso <4');
      return { total: ctx.numbers.ds_total ?? null, max: 48, level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas', text: `Digit Span: directo ${Number.isFinite(fwd)?fwd:'—'} · inverso ${Number.isFinite(bwd)?bwd:'—'} · secuencial ${Number.isFinite(ctx.numbers.ds_sequencing)?ctx.numbers.ds_sequencing:'—'} · total ${ctx.numbers.ds_total ?? '—'}/48.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad.'), alert: flags.length > 0 };
    } },
    references: ['Wechsler D. WAIS-IV Administration and Scoring Manual. Pearson, 2008.']
  },
  /* ======================================================================
     38. BDI-II · Beck Depression Inventory II
     ====================================================================== */
  {
    id: 'bdi-ii', catalogId: 'test-bdi-ii', code: 'TEST-BDIII',
    title: 'BDI-II · Inventario de Depresión de Beck (2.ª ed.)', shortTitle: 'BDI-II',
    icon: ' :( ', author: 'Beck, Steer y Brown (1996)', year: 1996,
    badge: 'Kaplan & Sadock • Ánimo • 21 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DEL ÁNIMO', 'PSIQUIATRÍA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · BDI-II',
    summary: 'Inventario de 21 ítems que mide la gravedad de la depresión en adolescentes y adultos. Cada ítem se puntúa de 0 a 3; total de 0 a 63. Puntos de corte: 0–13 mínima, 14–19 leve, 20–28 moderada, 29–63 grave.',
    topics: ['Síntomas cognitivos de depresión', 'Síntomas somáticos', 'Gravedad de la depresión', 'Monitorización del tratamiento'],
    details: baseDetails('BDI-II (Beck et al., 1996)', '5–10 minutos', 'Gravedad de la depresión.', 'Un total ≥14 justifica evaluación clínica ampliada. No diagnostica por sí solo. Interpretar con contexto y riesgo suicida.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos del ánimo', page: 1 },
    pdfFile: 'PSIOS_BDI_II_Depresion.pdf',
    instructions: 'Seleccione la afirmación de cada grupo que mejor describa cómo se ha sentido durante las últimas 2 semanas.',
    sections: [{ id: 'bdi', title: 'Síntomas (últimas 2 semanas)', instruction: 'Una respuesta por ítem (0–3).', items: [
      { id: 'bdi_1', text: '1. Tristeza', options: [opt(0,'No me siento triste'),opt(1,'Me siento triste'),opt(2,'Estoy triste todo el tiempo'),opt(3,'Estoy tan triste que no puedo soportarlo')] },
      { id: 'bdi_2', text: '2. Pesimismo', options: [opt(0,'No estoy desanimado'),opt(1,'Me siento desanimado'),opt(2,'No espero que las cosas mejoren'),opt(3,'Siento que el futuro es desesperanzador')] },
      { id: 'bdi_3', text: '3. Fracaso', options: [opt(0,'No me siento fracasado'),opt(1,'He fracasado más que la mayoría'),opt(2,'Cuando miro atrás veo fracasos'),opt(3,'Me siento un fracaso total')] },
      { id: 'bdi_4', text: '4. Pérdida de placer', options: [opt(0,'Disfruto de las cosas'),opt(1,'No las disfruto como antes'),opt(2,'Ya no obtengo satisfacción'),opt(3,'No hay nada que me satisfaga')] },
      { id: 'bdi_5', text: '5. Sentimientos de culpa', options: [opt(0,'No me siento culpable'),opt(1,'Me siento culpable a veces'),opt(2,'Me siento culpable la mayor parte del tiempo'),opt(3,'Me siento culpable siempre')] },
      { id: 'bdi_6', text: '6. Sentimientos de castigo', options: [opt(0,'No siento que esté siendo castigado'),opt(1,'Siento que puedo ser castigado'),opt(2,'Espero ser castigado'),opt(3,'Siento que estoy siendo castigado')] },
      { id: 'bdi_7', text: '7. Disconformidad con uno mismo', options: [opt(0,'Me siento igual que siempre'),opt(1,'He perdido confianza en mí'),opt(2,'Estoy decepcionado de mí'),opt(3,'Me desprecio')] },
      { id: 'bdi_8', text: '8. Autocrítica', options: [opt(0,'No me critico'),opt(1,'Me critico más de lo habitual'),opt(2,'Me critico por mis errores'),opt(3,'Me culpo de todo lo malo')] },
      { id: 'bdi_9', text: '9. Pensamientos suicidas', options: [opt(0,'No pienso en suicidarme'),opt(1,'Pienso en suicidarme pero no lo haría'),opt(2,'Querría suicidarme'),opt(3,'Me suicidaría si pudiera')] },
      { id: 'bdi_10', text: '10. Llanto', options: [opt(0,'No lloro más que antes'),opt(1,'Lloro más que antes'),opt(2,'Lloro por cualquier cosa'),opt(3,'Quiero llorar pero no puedo')] },
      { id: 'bdi_11', text: '11. Agitación', options: [opt(0,'No estoy más inquieto'),opt(1,'Me siento más inquieto'),opt(2,'Estoy tan inquieto que no puedo estar quieto'),opt(3,'Estoy tan inquieto que tengo que moverme')] },
      { id: 'bdi_12', text: '12. Pérdida de interés', options: [opt(0,'No he perdido interés'),opt(1,'He perdido interés en algunas cosas'),opt(2,'He perdido interés en muchas cosas'),opt(3,'No me interesa nada')] },
      { id: 'bdi_13', text: '13. Indecisión', options: [opt(0,'Decido igual que antes'),opt(1,'Me cuesta más decidir'),opt(2,'Me cuesta mucho decidir'),opt(3,'No puedo decidir')] },
      { id: 'bdi_14', text: '14. Desvalorización', options: [opt(0,'No me siento inútil'),opt(1,'Me siento menos útil'),opt(2,'Me siento bastante inútil'),opt(3,'Me siento totalmente inútil')] },
      { id: 'bdi_15', text: '15. Pérdida de energía', options: [opt(0,'Tengo la misma energía'),opt(1,'Tengo menos energía'),opt(2,'No tengo energía para mucho'),opt(3,'No tengo energía para nada')] },
      { id: 'bdi_16', text: '16. Cambios en el sueño', options: [opt(0,'Duermo igual'),opt(1,'Duermo un poco peor'),opt(2,'Duermo mucho peor'),opt(3,'No duermo bien o duermo demasiado')] },
      { id: 'bdi_17', text: '17. Irritabilidad', options: [opt(0,'No estoy más irritable'),opt(1,'Estoy más irritable'),opt(2,'Estoy mucho más irritable'),opt(3,'Estoy irritable todo el tiempo')] },
      { id: 'bdi_18', text: '18. Cambios en el apetito', options: [opt(0,'Como igual'),opt(1,'Como un poco menos/más'),opt(2,'Como mucho menos/más'),opt(3,'No tengo apetito o como compulsivamente')] },
      { id: 'bdi_19', text: '19. Dificultad de concentración', options: [opt(0,'Me concentro igual'),opt(1,'Me cuesta concentrarme'),opt(2,'Me cuesta mucho concentrarme'),opt(3,'No puedo concentrarme')] },
      { id: 'bdi_20', text: '20. Cansancio o fatiga', options: [opt(0,'No estoy más cansado'),opt(1,'Me canso más fácilmente'),opt(2,'Estoy demasiado cansado para hacer cosas'),opt(3,'Estoy demasiado cansado para hacer nada')] },
      { id: 'bdi_21', text: '21. Pérdida de interés sexual', options: [opt(0,'No he perdido interés sexual'),opt(1,'Tengo menos interés sexual'),opt(2,'Tengo mucho menos interés sexual'),opt(3,'He perdido todo el interés sexual')] }
    ] }],
    scoring: { max: 63, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 13 ? 'Depresión mínima' : total <= 19 ? 'Depresión leve' : total <= 28 ? 'Depresión moderada' : 'Depresión grave';
      return { total, max: 63, level, text: `BDI-II ${total}/63 · ${level}.` + (total >= 14 ? ' Ampliar evaluación afectiva y valorar riesgo suicida.' : ' Por debajo del punto de corte habitual (≥14).'), alert: total >= 14 };
    } },
    references: ['Beck AT, Steer RA, Brown GK. Manual for the Beck Depression Inventory-II. Psychological Corporation, 1996.']
  },
  /* ======================================================================
     39. BAI · Beck Anxiety Inventory
     ====================================================================== */
  {
    id: 'bai', catalogId: 'test-bai', code: 'TEST-BAI',
    title: 'BAI · Inventario de Ansiedad de Beck', shortTitle: 'BAI',
    icon: '😰', author: 'Beck y Steer (1993)', year: 1993,
    badge: 'Kaplan & Sadock • Ansiedad • 21 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DE ANSIEDAD', 'PSIQUIATRÍA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · BAI',
    summary: 'Inventario de 21 síntomas de ansiedad somática y cognitiva. Cada ítem se puntúa de 0 a 3; total de 0 a 63. Puntos de corte: 0–7 mínima, 8–15 leve, 16–25 moderada, 26–63 grave.',
    topics: ['Síntomas somáticos de ansiedad', 'Síntomas cognitivos', 'Gravedad de la ansiedad', 'Monitorización del tratamiento'],
    details: baseDetails('BAI (Beck & Steer, 1993)', '5–10 minutos', 'Gravedad de la ansiedad.', 'Un total ≥8 justifica evaluación clínica. No diagnostica por sí solo. Distinguir de depresión y enfermedad médica.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos de ansiedad', page: 1 },
    pdfFile: 'PSIOS_BAI_Ansiedad.pdf',
    instructions: 'Marque el número que mejor describa lo mucho que le ha molestado cada síntoma durante la última semana.',
    sections: [{ id: 'bai', title: 'Síntomas de ansiedad (última semana)', instruction: '0 = En absoluto · 1 = Levemente · 2 = Moderadamente · 3 = Severamente.', items: [
      { id: 'bai_1', text: '1. Entumecimiento u hormigueo', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_2', text: '2. Sensación de calor', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_3', text: '3. Temblor en las piernas', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_4', text: '4. Incapacidad de relajarse', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_5', text: '5. Miedo a que ocurra lo peor', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_6', text: '6. Mareo o aturdimiento', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_7', text: '7. Palpitaciones o taquicardia', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_8', text: '8. Inestabilidad', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_9', text: '9. Aterrorizado', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_10', text: '10. Nervioso', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_11', text: '11. Sensación de ahogo', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_12', text: '12. Temblor de manos', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_13', text: '13. Temblor generalizado', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_14', text: '14. Miedo a perder el control', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_15', text: '15. Dificultad para respirar', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_16', text: '16. Miedo a morir', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_17', text: '17. Asustado', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_18', text: '18. Indigestión o malestar abdominal', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_19', text: '19. Sensación de desmayo', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_20', text: '20. Rubor facial', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] },
      { id: 'bai_21', text: '21. Sudoración (no por calor)', options: [opt(0,'En absoluto'),opt(1,'Levemente'),opt(2,'Moderadamente'),opt(3,'Severamente')] }
    ] }],
    scoring: { max: 63, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 7 ? 'Ansiedad mínima' : total <= 15 ? 'Ansiedad leve' : total <= 25 ? 'Ansiedad moderada' : 'Ansiedad grave';
      return { total, max: 63, level, text: `BAI ${total}/63 · ${level}.` + (total >= 8 ? ' Ampliar evaluación y valorar tratamiento.' : ' Por debajo del punto de corte habitual (≥8).'), alert: total >= 8 };
    } },
    references: ['Beck AT, Epstein N, Brown G, Steer RA. An inventory for measuring clinical anxiety. J Consult Clin Psychol. 1988;56(6):893-897.']
  },
  /* ======================================================================
     40. HAM-D · Hamilton Depression Rating Scale (17 ítems)
     ====================================================================== */
  {
    id: 'ham-d', catalogId: 'test-ham-d', code: 'TEST-HAMD',
    title: 'HAM-D · Escala de Depresión de Hamilton (17 ítems)', shortTitle: 'HAM-D',
    icon: ' :( ', author: 'Hamilton (1960)', year: 1960,
    badge: 'Kaplan & Sadock • Ánimo • 17 ítems',
    categoryLabel: 'Escala de Evaluación Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DEL ÁNIMO', 'PSIQUIATRÍA', 'PSICOFARMACOLOGÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · HAM-D',
    summary: 'Escala heteroaplicada de 17 ítems para medir la gravedad de la depresión. Puntuación de 0 a 52. Puntos de corte: 0–7 sin depresión, 8–16 leve, 17–23 moderada, ≥24 grave.',
    topics: ['Humor deprimido', 'Culpabilidad', 'Suicidio', 'Insomnio', 'Trabajo y actividades', 'Retardo y agitación', 'Ansiedad'],
    details: baseDetails('HAM-D (Hamilton, 1960)', '15–20 minutos', 'Gravedad de la depresión (clínico).', 'Escala heteroaplicada. No sustituye el diagnóstico clínico. Útil para monitorización del tratamiento.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos del ánimo', page: 1 },
    pdfFile: 'PSIOS_HAMD_Depresion.pdf',
    instructions: 'El clínico puntúa cada ítem tras la entrevista. Una sola respuesta por ítem.',
    sections: [{ id: 'hamd', title: 'Ítems (última semana)', instruction: 'Puntuación según el manual.', items: [
      { id: 'hamd_1', text: '1. Humor deprimido', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hamd_2', text: '2. Sentimientos de culpabilidad', options: [opt(0,'Ausente'),opt(1,'Autoreproche'),opt(2,'Delirios de culpabilidad'),opt(3,'Alucinaciones de culpabilidad')] },
      { id: 'hamd_3', text: '3. Suicidio', options: [opt(0,'Ausente'),opt(1,'Ideas de muerte'),opt(2,'Ideas suicidas'),opt(3,'Intento o plan')] },
      { id: 'hamd_4', text: '4. Insomnio precoz', options: [opt(0,'Ausente'),opt(1,'Dificultad ocasional'),opt(2,'Dificultad cada noche')] },
      { id: 'hamd_5', text: '5. Insomnio medio', options: [opt(0,'Ausente'),opt(1,'Se despierta durante la noche'),opt(2,'Levantarse para orinar')] },
      { id: 'hamd_6', text: '6. Insomnio tardío', options: [opt(0,'Ausente'),opt(1,'Despertar precoz')] },
      { id: 'hamd_7', text: '7. Trabajo y actividades', options: [opt(0,'Sin dificultad'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Incapaz')] },
      { id: 'hamd_8', text: '8. Retardo (lentitud)', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave')] },
      { id: 'hamd_9', text: '9. Agitación', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderada'),opt(3,'Grave')] },
      { id: 'hamd_10', text: '10. Ansiedad psíquica', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderada'),opt(3,'Grave'),opt(4,'Incapacitante')] },
      { id: 'hamd_11', text: '11. Ansiedad somática', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderada'),opt(3,'Grave'),opt(4,'Incapacitante')] },
      { id: 'hamd_12', text: '12. Síntomas somáticos gastrointestinales', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Grave')] },
      { id: 'hamd_13', text: '13. Síntomas somáticos generales', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Grave')] },
      { id: 'hamd_14', text: '14. Síntomas genitales', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Grave')] },
      { id: 'hamd_15', text: '15. Hipocondría', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderada'),opt(3,'Grave')] },
      { id: 'hamd_16', text: '16. Pérdida de peso', options: [opt(0,'Sin pérdida'),opt(1,'Probable'),opt(2,'Pérdida >5%'),opt(3,'Pérdida >10%')] },
      { id: 'hamd_17', text: '17. Insight', options: [opt(0,'Reconoce estar deprimido'),opt(1,'Reconoce enfermedad pero la atribuye'),opt(2,'Niega estar enfermo')] }
    ] }],
    scoring: { max: 52, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 7 ? 'Sin depresión' : total <= 16 ? 'Depresión leve' : total <= 23 ? 'Depresión moderada' : 'Depresión grave';
      return { total, max: 52, level, text: `HAM-D ${total}/52 · ${level}.` + (total >= 8 ? ' Considerar tratamiento y monitorización.' : ' Por debajo del punto de corte habitual (≥8).'), alert: total >= 8 };
    } },
    references: ['Hamilton M. A rating scale for depression. J Neurol Neurosurg Psychiatry. 1960;23(1):56-62.']
  },
  /* ======================================================================
     41. HAM-A · Hamilton Anxiety Rating Scale
     ====================================================================== */
  {
    id: 'ham-a', catalogId: 'test-ham-a', code: 'TEST-HAMA',
    title: 'HAM-A · Escala de Ansiedad de Hamilton', shortTitle: 'HAM-A',
    icon: '😰', author: 'Hamilton (1959)', year: 1959,
    badge: 'Kaplan & Sadock • Ansiedad • 14 ítems',
    categoryLabel: 'Escala de Evaluación Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DE ANSIEDAD', 'PSIQUIATRÍA', 'PSICOFARMACOLOGÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · HAM-A',
    summary: 'Escala heteroaplicada de 14 ítems que mide la gravedad de la ansiedad. Puntuación de 0 a 56. Puntos de corte: <17 ansiedad leve, 18–24 moderada, 25–30 grave, >30 muy grave.',
    topics: ['Ansiedad psíquica', 'Ansiedad somática', 'Cardiovascular', 'Respiratorio', 'Gastrointestinal', 'Genitourinario'],
    details: baseDetails('HAM-A (Hamilton, 1959)', '10–15 minutos', 'Gravedad de la ansiedad (clínico).', 'Escala heteroaplicada. Útil para monitorización del tratamiento ansiolítico.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos de ansiedad', page: 1 },
    pdfFile: 'PSIOS_HAMA_Ansiedad.pdf',
    instructions: 'El clínico puntúa cada ítem tras la entrevista (0 = ausente, 4 = muy grave/incapacitante).',
    sections: [{ id: 'hama', title: 'Ítems', instruction: 'Una respuesta por ítem (0–4).', items: [
      { id: 'hama_1', text: '1. Humor ansioso', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_2', text: '2. Tensión', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_3', text: '3. Miedos', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_4', text: '4. Insomnio', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_5', text: '5. Funciones intelectuales (cognitivas)', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_6', text: '6. Humor deprimido', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_7', text: '7. Síntomas somáticos musculares', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_8', text: '8. Síntomas somáticos sensoriales', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_9', text: '9. Síntomas cardiovasculares', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_10', text: '10. Síntomas respiratorios', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_11', text: '11. Síntomas gastrointestinales', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_12', text: '12. Síntomas genitourinarios', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_13', text: '13. Síntomas autónomos', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] },
      { id: 'hama_14', text: '14. Conducta en la entrevista', options: [opt(0,'Ausente'),opt(1,'Leve'),opt(2,'Moderado'),opt(3,'Grave'),opt(4,'Muy grave')] }
    ] }],
    scoring: { max: 56, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 17 ? 'Ansiedad leve' : total <= 24 ? 'Ansiedad moderada' : total <= 30 ? 'Ansiedad grave' : 'Ansiedad muy grave';
      return { total, max: 56, level, text: `HAM-A ${total}/56 · ${level}.` + (total >= 18 ? ' Considerar tratamiento ansiolítico y seguimiento.' : ' Por debajo del punto de corte habitual (≥18).'), alert: total >= 18 };
    } },
    references: ['Hamilton M. The assessment of anxiety states by rating. Br J Med Psychol. 1959;32(1):50-55.']
  },
  /* ======================================================================
     42. PANSS · Positive and Negative Syndrome Scale (registro)
     ====================================================================== */
  {
    id: 'panss', catalogId: 'test-panss', code: 'TEST-PANSS',
    title: 'PANSS · Escala de Síndromes Positivo y Negativo', shortTitle: 'PANSS',
    icon: '🧠', author: 'Kay, Fiszbein y Opler (1987)', year: 1987,
    badge: 'Kaplan & Sadock • Psicosis • 30 ítems',
    categoryLabel: 'Escala de Evaluación Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'ESQUIZOFRENIA Y PSICOSIS', 'PSIQUIATRÍA', 'PSICOFARMACOLOGÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · PANSS',
    summary: 'Escala de 30 ítems para evaluar síntomas positivos, negativos y psicopatología general en esquizofrenia. Cada ítem se puntúa de 1 a 7. Proporciona puntuaciones por subescala y total.',
    topics: ['Síntomas positivos', 'Síntomas negativos', 'Psicopatología general', 'Monitorización del tratamiento antipsicótico'],
    details: baseDetails('PANSS (Kay et al., 1987)', '30–45 minutos', 'Síntomas en esquizofrenia.', 'Escala heteroaplicada. Requiere entrenamiento. Útil para monitorización del tratamiento.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Esquizofrenia', page: 1 },
    pdfFile: 'PSIOS_PANSS_Esquizofrenia.pdf',
    instructions: 'El clínico puntúa cada ítem (1 = ausente, 7 = extremo) tras la entrevista y observación.',
    sections: [
      { id: 'panss_pos', title: 'Subescala positiva (P1–P7)', instruction: '1 = Ausente · 7 = Extremo.', items: [
        { id: 'panss_p1', text: 'P1. Delirios', type: 'number', min: 1, max: 7 },
        { id: 'panss_p2', text: 'P2. Desorganización conceptual', type: 'number', min: 1, max: 7 },
        { id: 'panss_p3', text: 'P3. Conducta alucinatoria', type: 'number', min: 1, max: 7 },
        { id: 'panss_p4', text: 'P4. Excitación', type: 'number', min: 1, max: 7 },
        { id: 'panss_p5', text: 'P5. Grandiosidad', type: 'number', min: 1, max: 7 },
        { id: 'panss_p6', text: 'P6. Ideas persecutorias/sospecha', type: 'number', min: 1, max: 7 },
        { id: 'panss_p7', text: 'P7. Hostilidad', type: 'number', min: 1, max: 7 }
      ] },
      { id: 'panss_neg', title: 'Subescala negativa (N1–N7)', instruction: '1 = Ausente · 7 = Extremo.', items: [
        { id: 'panss_n1', text: 'N1. Embotamiento afectivo', type: 'number', min: 1, max: 7 },
        { id: 'panss_n2', text: 'N2. Retracción emocional', type: 'number', min: 1, max: 7 },
        { id: 'panss_n3', text: 'N3. Contacto pobre', type: 'number', min: 1, max: 7 },
        { id: 'panss_n4', text: 'N4. Retracción social pasiva/apática', type: 'number', min: 1, max: 7 },
        { id: 'panss_n5', text: 'N5. Dificultad en pensamiento abstracto', type: 'number', min: 1, max: 7 },
        { id: 'panss_n6', text: 'N6. Falta de espontaneidad', type: 'number', min: 1, max: 7 },
        { id: 'panss_n7', text: 'N7. Flujo conversacional estereotipado', type: 'number', min: 1, max: 7 }
      ] },
      { id: 'panss_gen', title: 'Psicopatología general (G1–G16)', instruction: '1 = Ausente · 7 = Extremo.', items: [
        { id: 'panss_g1', text: 'G1. Preocupación somática', type: 'number', min: 1, max: 7 },
        { id: 'panss_g2', text: 'G2. Ansiedad', type: 'number', min: 1, max: 7 },
        { id: 'panss_g3', text: 'G3. Sentimientos de culpa', type: 'number', min: 1, max: 7 },
        { id: 'panss_g4', text: 'G4. Tensión motora', type: 'number', min: 1, max: 7 },
        { id: 'panss_g5', text: 'G5. Manierismos y posturas', type: 'number', min: 1, max: 7 },
        { id: 'panss_g6', text: 'G6. Depresión', type: 'number', min: 1, max: 7 },
        { id: 'panss_g7', text: 'G7. Retardo motor', type: 'number', min: 1, max: 7 },
        { id: 'panss_g8', text: 'G8. Falta de cooperación', type: 'number', min: 1, max: 7 },
        { id: 'panss_g9', text: 'G9. Contenido inusual del pensamiento', type: 'number', min: 1, max: 7 },
        { id: 'panss_g10', text: 'G10. Desorientación', type: 'number', min: 1, max: 7 },
        { id: 'panss_g11', text: 'G11. Atención deficiente', type: 'number', min: 1, max: 7 },
        { id: 'panss_g12', text: 'G12. Falta de juicio e insight', type: 'number', min: 1, max: 7 },
        { id: 'panss_g13', text: 'G13. Trastornos de la voluntad', type: 'number', min: 1, max: 7 },
        { id: 'panss_g14', text: 'G14. Control deficiente de impulsos', type: 'number', min: 1, max: 7 },
        { id: 'panss_g15', text: 'G15. Preocupación', type: 'number', min: 1, max: 7 },
        { id: 'panss_g16', text: 'G16. Evitación social activa', type: 'number', min: 1, max: 7 }
      ] }
    ],
    scoring: { max: 210, compute: ctx => {
      const pos = ['panss_p1','panss_p2','panss_p3','panss_p4','panss_p5','panss_p6','panss_p7'].reduce((a,k)=>a+(ctx.numbers[k]||0),0);
      const neg = ['panss_n1','panss_n2','panss_n3','panss_n4','panss_n5','panss_n6','panss_n7'].reduce((a,k)=>a+(ctx.numbers[k]||0),0);
      const gen = Array.from({length:16},(_,i)=>ctx.numbers['panss_g'+(i+1)]||0).reduce((a,b)=>a+b,0);
      const total = pos+neg+gen;
      return { total, max: 210, level: 'Registro completado', text: `PANSS: positiva ${pos}/49 · negativa ${neg}/49 · general ${gen}/112 · total ${total}/210. Interpretar con baremos y contexto clínico.`, breakdown: { positiva: pos, negativa: neg, general: gen }, alert: false };
    } },
    references: ['Kay SR, Fiszbein A, Opler LA. The Positive and Negative Syndrome Scale (PANSS). Schizophr Bull. 1987;13(2):261-276.']
  },
  /* ======================================================================
     43. MADRS · Montgomery-Åsberg Depression Rating Scale
     ====================================================================== */
  {
    id: 'madrs', catalogId: 'test-madrs', code: 'TEST-MADRS',
    title: 'MADRS · Escala de Depresión de Montgomery-Åsberg', shortTitle: 'MADRS',
    icon: ' :( ', author: 'Montgomery y Åsberg (1979)', year: 1979,
    badge: 'Kaplan & Sadock • Ánimo • 10 ítems',
    categoryLabel: 'Escala de Evaluación Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'TRASTORNOS DEL ÁNIMO', 'PSIQUIATRÍA', 'PSICOFARMACOLOGÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · MADRS',
    summary: 'Escala heteroaplicada de 10 ítems para medir la gravedad de la depresión. Cada ítem se puntúa de 0 a 6; total de 0 a 60. Puntos de corte: 0–6 remisión, 7–19 leve, 20–34 moderada, 35–60 grave.',
    topics: ['Humor aparente', 'Tristeza expresada', 'Tensión interna', 'Sueño', 'Apetito', 'Concentración', 'Lassitud', 'Anhedonia', 'Pensamientos pesimistas', 'Pensamientos suicidas'],
    details: baseDetails('MADRS (Montgomery & Åsberg, 1979)', '10–15 minutos', 'Gravedad de la depresión (clínico).', 'Escala heteroaplicada. Sensible al cambio. Útil para monitorización del tratamiento antidepresivo.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Trastornos del ánimo', page: 1 },
    pdfFile: 'PSIOS_MADRS_Depresion.pdf',
    instructions: 'El clínico puntúa cada ítem (0–6) tras la entrevista semiestructurada.',
    sections: [{ id: 'madrs', title: 'Ítems (última semana)', instruction: '0 = Ausente · 6 = Máximo.', items: [
      { id: 'madrs_1', text: '1. Humor aparente', type: 'number', min: 0, max: 6 },
      { id: 'madrs_2', text: '2. Tristeza expresada', type: 'number', min: 0, max: 6 },
      { id: 'madrs_3', text: '3. Tensión interna', type: 'number', min: 0, max: 6 },
      { id: 'madrs_4', text: '4. Sueño reducido', type: 'number', min: 0, max: 6 },
      { id: 'madrs_5', text: '5. Apetito reducido', type: 'number', min: 0, max: 6 },
      { id: 'madrs_6', text: '6. Dificultad de concentración', type: 'number', min: 0, max: 6 },
      { id: 'madrs_7', text: '7. Lassitud', type: 'number', min: 0, max: 6 },
      { id: 'madrs_8', text: '8. Incapacidad de sentir', type: 'number', min: 0, max: 6 },
      { id: 'madrs_9', text: '9. Pensamientos pesimistas', type: 'number', min: 0, max: 6 },
      { id: 'madrs_10', text: '10. Pensamientos suicidas', type: 'number', min: 0, max: 6 }
    ] }],
    scoring: { max: 60, compute: ctx => {
      const total = Array.from({length:10},(_,i)=>ctx.numbers['madrs_'+(i+1)]||0).reduce((a,b)=>a+b,0);
      const level = total <= 6 ? 'Remisión' : total <= 19 ? 'Depresión leve' : total <= 34 ? 'Depresión moderada' : 'Depresión grave';
      return { total, max: 60, level, text: `MADRS ${total}/60 · ${level}.` + (total >= 7 ? ' Considerar tratamiento y monitorización.' : ' Remisión.'), alert: total >= 20 };
    } },
    references: ['Montgomery SA, Åsberg M. A new depression scale designed to be sensitive to change. Br J Psychiatry. 1979;134(4):382-389.']
  },
  /* ======================================================================
     44. Fluencia Verbal (semántica y fonémica)
     ====================================================================== */
  {
    id: 'fluencia-verbal', catalogId: 'test-fluencia-verbal', code: 'TEST-FLUVERB',
    title: 'Fluencia Verbal · Semántica y Fonémica', shortTitle: 'Fluencia Verbal',
    icon: '🗣️', author: 'Benton (1968) · Thurstone (1938)', year: 1968,
    badge: 'Kolb & Whishaw • Lenguaje • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'LENGUAJE', 'FUNCIONES EJECUTIVAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Fluencia Verbal',
    summary: 'Registro de la fluencia verbal semántica (animales en 60 s) y fonémica (letras F, A, S en 60 s cada una). Evalúa acceso léxico, memoria semántica y funciones ejecutivas. Puntuación: número de palabras válidas por minuto.',
    topics: ['Fluencia semántica (categoría)', 'Fluencia fonémica (letras)', 'Acceso léxico', 'Memoria semántica', 'Funciones ejecutivas'],
    details: baseDetails('Fluencia Verbal (Benton, 1968)', '5–10 minutos', 'Acceso léxico y funciones ejecutivas.', 'Interpretar con baremos por edad y escolaridad. Fluencia semántica <14 o fonémica <25 orienta a deterioro.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Lenguaje y funciones ejecutivas', page: 1 },
    pdfFile: 'PSIOS_Fluencia_Verbal_Registro.pdf',
    instructions: 'Pida al paciente que nombre tantos animales como pueda en 60 s (semántica) y tantas palabras que empiecen por F, A, S en 60 s cada una (fonémica). Registre el total de palabras válidas.',
    sections: [{ id: 'fluencia', title: 'Registro de fluencia', instruction: 'Introduzca el número de palabras válidas.', items: [
      { id: 'flv_semantic', text: 'Fluencia semántica (animales) · palabras válidas', type: 'number', min: 0, max: 60 },
      { id: 'flv_f', text: 'Fluencia fonémica F · palabras válidas', type: 'number', min: 0, max: 40 },
      { id: 'flv_a', text: 'Fluencia fonémica A · palabras válidas', type: 'number', min: 0, max: 40 },
      { id: 'flv_s', text: 'Fluencia fonémica S · palabras válidas', type: 'number', min: 0, max: 40 },
      { id: 'flv_total', text: 'Total fonémico (F+A+S)', type: 'number', min: 0, max: 120 },
      { id: 'flv_notes', text: 'Observaciones (perseveraciones, intrusiones)', type: 'text' }
    ] }],
    scoring: { max: 60, compute: ctx => {
      const sem = ctx.numbers.flv_semantic; const tot = ctx.numbers.flv_total;
      const flags = [];
      if (Number.isFinite(sem) && sem < 14) flags.push('fluencia semántica <14');
      if (Number.isFinite(tot) && tot < 25) flags.push('fluencia fonémica <25');
      return { total: Number.isFinite(sem) ? sem : null, max: 60, level: flags.length ? 'Requiere interpretación baremada' : 'Sin alertas automáticas', text: `Fluencia: semántica ${Number.isFinite(sem)?sem:'—'}/60 · fonémica total ${Number.isFinite(tot)?tot:'—'}/120.` + (flags.length ? ` Señales: ${flags.join(', ')}.` : ' Interpretar con baremos por edad y escolaridad.'), alert: flags.length > 0 };
    } },
    references: ['Benton AL. Differential behavioral effects in frontal lobe disease. Neuropsychologia. 1968;6(1):53-60.']
  },
  /* ======================================================================
     45. Token Test
     ====================================================================== */
  {
    id: 'token-test', catalogId: 'test-token-test', code: 'TEST-TOKEN',
    title: 'Token Test · Comprensión del lenguaje', shortTitle: 'Token Test',
    icon: '🔤', author: 'De Renzi y Vignolo (1962)', year: 1962,
    badge: 'Kolb & Whishaw • Lenguaje • Comprensión',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'LENGUAJE', 'EVALUACIÓN CLÍNICA', 'AFASIAS'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Token Test',
    summary: 'Prueba de comprensión del lenguaje que utiliza fichas de colores y formas. Evalúa la comprensión de órdenes de complejidad creciente. Puntuación de 0 a 36 (versión corta) o 0 a 62 (versión larga). Deterioro sugiere afasia receptiva.',
    topics: ['Comprensión de órdenes simples y complejas', 'Comprensión de estructuras gramaticales', 'Detección de afasia receptiva', 'Comparación con baremos'],
    details: baseDetails('Token Test (De Renzi & Vignolo, 1962)', '10–15 minutos', 'Comprensión del lenguaje.', 'Un puntaje <29 (versión corta) orienta a afasia receptiva. Interpretar con escolaridad y lenguaje nativo.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Lenguaje y afasias', page: 1 },
    pdfFile: 'PSIOS_Token_Test_Registro.pdf',
    instructions: 'Administre el Token Test con las fichas oficiales. Registre el número de aciertos por sección.',
    sections: [{ id: 'token', title: 'Registro de aciertos', instruction: 'Introduzca el número de aciertos por sección.', items: [
      { id: 'tok_part1', text: 'Parte I (órdenes simples) · aciertos (0–10)', type: 'number', min: 0, max: 10 },
      { id: 'tok_part2', text: 'Parte II (adjetivos) · aciertos (0–10)', type: 'number', min: 0, max: 10 },
      { id: 'tok_part3', text: 'Parte III (preposiciones) · aciertos (0–10)', type: 'number', min: 0, max: 10 },
      { id: 'tok_part4', text: 'Parte IV (órdenes complejas) · aciertos (0–12)', type: 'number', min: 0, max: 12 },
      { id: 'tok_part5', text: 'Parte V (órdenes largas) · aciertos (0–22)', type: 'number', min: 0, max: 22 },
      { id: 'tok_total', text: 'Total de aciertos (0–64)', type: 'number', min: 0, max: 64 },
      { id: 'tok_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 64, compute: ctx => {
      const total = ctx.numbers.tok_total;
      const level = !Number.isFinite(total) ? 'Sin registrar' : total >= 29 ? 'Comprensión conservada' : total >= 20 ? 'Comprensión limítrofe' : 'Comprensión alterada';
      return { total: Number.isFinite(total) ? total : null, max: 64, level, text: `Token Test ${Number.isFinite(total)?total:'—'}/64 · ${level}.` + (Number.isFinite(total) && total < 29 ? ' Revisar comprensión y valorar afasia receptiva.' : ''), alert: Number.isFinite(total) && total < 29 };
    } },
    references: ['De Renzi E, Vignolo LA. The Token Test. Brain. 1962;85(4):665-678.']
  },
  /* ======================================================================
     46. Katz Index of Independence in ADL
     ====================================================================== */
  {
    id: 'katz-adl', catalogId: 'test-katz-adl', code: 'TEST-KATZ',
    title: 'Índice de Katz · Actividades básicas de la vida diaria', shortTitle: 'Katz ADL',
    icon: '🛏️', author: 'Katz et al. (1963)', year: 1963,
    badge: 'Kolb & Whishaw • Funcionalidad • 6 actividades',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Katz ADL',
    summary: 'Escala de 6 actividades básicas: baño, vestido, uso del retrete, transferencia, continencia y alimentación. Clasifica en grados de independencia (A–G). Útil para detectar deterioro funcional y planificar cuidados.',
    topics: ['Baño y vestido', 'Uso del retrete', 'Transferencias', 'Continencia', 'Alimentación', 'Grados de dependencia (A–G)'],
    details: baseDetails('Katz ADL (Katz et al., 1963)', '3–5 minutos', 'Independencia en actividades básicas.', 'Clasificación A (independiente) a G (dependiente en todas). Correlacionar con Barthel y Lawton.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Evaluación funcional', page: 1 },
    pdfFile: 'PSIOS_Katz_ADL.pdf',
    instructions: 'Seleccione el nivel de independencia para cada actividad (independiente / necesita ayuda / dependiente).',
    sections: [{ id: 'katz', title: 'Actividades básicas', instruction: 'Seleccione una opción por actividad.', items: [
      { id: 'katz_bathing', text: '1. Baño', options: [opt(1,'Independiente'),opt(0,'Necesita ayuda'),opt(0,'Dependiente')] },
      { id: 'katz_dressing', text: '2. Vestido', options: [opt(1,'Independiente'),opt(0,'Necesita ayuda'),opt(0,'Dependiente')] },
      { id: 'katz_toileting', text: '3. Uso del retrete', options: [opt(1,'Independiente'),opt(0,'Necesita ayuda'),opt(0,'Dependiente')] },
      { id: 'katz_transfer', text: '4. Transferencia', options: [opt(1,'Independiente'),opt(0,'Necesita ayuda'),opt(0,'Dependiente')] },
      { id: 'katz_continence', text: '5. Continencia', options: [opt(1,'Independiente (continente)'),opt(0,'Accidente ocasional'),opt(0,'Incontinente')] },
      { id: 'katz_feeding', text: '6. Alimentación', options: [opt(1,'Independiente'),opt(0,'Necesita ayuda'),opt(0,'Dependiente')] }
    ] }],
    scoring: { max: 6, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total === 6 ? 'Independiente (A)' : total >= 4 ? 'Dependencia leve (B–C)' : total >= 2 ? 'Dependencia moderada (D–E)' : 'Dependencia grave (F–G)';
      return { total, max: 6, level, text: `Katz ${total}/6 · ${level}.` + (total < 4 ? ' Planificar apoyos y cuidados.' : ' Mantener seguimiento funcional.'), alert: total < 4 };
    } },
    references: ['Katz S, Ford AB, Moskowitz RW, Jackson BA, Jaffe MW. Studies of illness in the aged. JAMA. 1963;185(12):914-919.']
  },
  /* ======================================================================
     47. Zarit Burden Interview (ZBI-22)
     ====================================================================== */
  {
    id: 'zarit', catalogId: 'test-zarit', code: 'TEST-ZARIT',
    title: 'Zarit Burden Interview · Sobrecarga del cuidador', shortTitle: 'Zarit',
    icon: '🤝', author: 'Zarit, Reever y Bach-Peterson (1980)', year: 1980,
    badge: 'Kolb & Whishaw • Cuidador • 22 ítems',
    categoryLabel: 'Escala de Sobrecarga',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'SALUD MENTAL'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Zarit Burden Interview',
    summary: 'Escala de 22 ítems para medir la sobrecarga del cuidador de personas con demencia u otras enfermedades crónicas. Total de 0 a 88. Puntos de corte: 0–20 sin sobrecarga, 21–40 leve, 41–60 moderada, 61–88 grave.',
    topics: ['Sobrecarga física y emocional', 'Impacto en la vida social', 'Relación con el paciente', 'Planificación de apoyos'],
    details: baseDetails('Zarit Burden Interview (Zarit et al., 1980)', '10–15 minutos', 'Sobrecarga del cuidador.', 'Un total ≥21 justifica intervención (apoyo, respiro, derivación). Interpretar con contexto familiar.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Cuidador y demencias', page: 1 },
    pdfFile: 'PSIOS_Zarit_Sobrecarga_Cuidador.pdf',
    instructions: 'El cuidador responde pensando en las últimas semanas. Una respuesta por ítem (0–4).',
    sections: [{ id: 'zarit', title: 'Sobrecarga del cuidador', instruction: '0 = Nunca · 1 = Rara vez · 2 = A veces · 3 = Frecuentemente · 4 = Siempre.', items: [
      { id: 'zarit_1', text: '1. ¿Siente que su familiar le pide más ayuda de la que realmente necesita?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_2', text: '2. ¿Siente que por el tiempo que dedica a su familiar no tiene suficiente tiempo para usted?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_3', text: '3. ¿Se siente tenso cuando está con su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_4', text: '4. ¿Se siente avergonzado por la conducta de su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_5', text: '5. ¿Se siente enfadado cuando está con su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_6', text: '6. ¿Cree que su familiar afecta negativamente a su relación con otros familiares?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_7', text: '7. ¿Tiene miedo por el futuro de su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_8', text: '8. ¿Siente que su familiar depende de usted?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_9', text: '9. ¿Se siente agotado cuando está con su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_10', text: '10. ¿Siente que su salud se ha visto afectada por el cuidado?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_11', text: '11. ¿Siente que no tiene tanta privacidad como le gustaría?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_12', text: '12. ¿Siente que su vida social se ha visto afectada?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_13', text: '13. ¿Se siente incómodo por invitar amigos a casa?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_14', text: '14. ¿Cree que su familiar espera que usted sea el único que le cuide?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_15', text: '15. ¿Cree que no tiene suficiente dinero para cuidar a su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_16', text: '16. ¿Siente que no podrá cuidar a su familiar por mucho más tiempo?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_17', text: '17. ¿Siente que ha perdido el control de su vida?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_18', text: '18. ¿Desearía poder dejar el cuidado a otra persona?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_19', text: '19. ¿Se siente inseguro sobre qué hacer con su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_20', text: '20. ¿Siente que debería hacer más por su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_21', text: '21. ¿Siente que podría cuidar mejor a su familiar?', options: [opt(0,'Nunca'),opt(1,'Rara vez'),opt(2,'A veces'),opt(3,'Frecuentemente'),opt(4,'Siempre')] },
      { id: 'zarit_22', text: '22. En general, ¿qué grado de carga siente?', options: [opt(0,'Ninguna'),opt(1,'Leve'),opt(2,'Moderada'),opt(3,'Grave'),opt(4,'Muy grave')] }
    ] }],
    scoring: { max: 88, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 20 ? 'Sin sobrecarga' : total <= 40 ? 'Sobrecarga leve' : total <= 60 ? 'Sobrecarga moderada' : 'Sobrecarga grave';
      return { total, max: 88, level, text: `Zarit ${total}/88 · ${level}.` + (total >= 21 ? ' Intervenir: apoyo, respiro, derivación.' : ' Sin sobrecarga significativa.'), alert: total >= 21 };
    } },
    references: ['Zarit SH, Reever KE, Bach-Peterson J. Relatives of the impaired elderly. Gerontologist. 1980;20(6):649-655.']
  },
  /* ======================================================================
     48. SCL-90-R · Symptom Checklist-90-Revised
     ====================================================================== */
  {
    id: 'scl-90-r', catalogId: 'test-scl-90-r', code: 'TEST-SCL90',
    title: 'SCL-90-R · Listado de Síntomas Revisado', shortTitle: 'SCL-90-R',
    icon: '📋', author: 'Derogatis (1977, 1994)', year: 1994,
    badge: 'Kaplan & Sadock • Psicopatología • 90 ítems',
    categoryLabel: 'Instrumento de Cribado Validado',
    areas: ['EVALUACIÓN CLÍNICA', 'PSICOPATOLOGÍA', 'PSIQUIATRÍA', 'SALUD MENTAL'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · SCL-90-R',
    summary: 'Cuestionario de 90 ítems que evalúa 9 dimensiones de síntomas psicopatológicos (somatización, obsesivo-compulsivo, sensibilidad interpersonal, depresión, ansiedad, hostilidad, ansiedad fóbica, ideación paranoide, psicoticismo) y 3 índices globales (GSI, PST, PSDI). Total de 0 a 360.',
    topics: ['9 dimensiones de síntomas', 'Índice de Severidad Global (GSI)', 'Índice de Síntomas Positivos (PST)', 'Índice de Malestar (PSDI)', 'Cribado psicopatológico general'],
    details: baseDetails('SCL-90-R (Derogatis, 1994)', '10–15 minutos', 'Cribado psicopatológico multidimensional.', 'Un GSI elevado orienta a malestar psicológico significativo. Interpretar con baremos por población.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación psicopatológica', page: 1 },
    pdfFile: 'PSIOS_SCL90R_Cribado.pdf',
    instructions: 'Marque cuánto le ha molestado cada problema durante la última semana (0 = Nada, 4 = Mucho).',
    sections: [{ id: 'scl90', title: 'Síntomas (última semana)', instruction: '0 = Nada · 1 = Un poco · 2 = Moderadamente · 3 = Bastante · 4 = Mucho.', items: [
      { id: 'scl_1', text: '1. Cefalea', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_2', text: '2. Nerviosismo o temblor', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_3', text: '3. Pensamientos desagradables que no salen de la cabeza', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_4', text: '4. Desmayos o mareos', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_5', text: '5. Pérdida del interés sexual', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_6', text: '6. Sentirse criticado por los demás', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_7', text: '7. Pensamiento sobre acabar con su vida', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_8', text: '8. Dificultad para recordar cosas', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_9', text: '9. Preocuparse demasiado por las cosas', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] },
      { id: 'scl_10', text: '10. Sentirse solo', options: [opt(0,'Nada'),opt(1,'Un poco'),opt(2,'Moderadamente'),opt(3,'Bastante'),opt(4,'Mucho')] }
    ] }],
    scoring: { max: 40, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const mean = total / Object.keys(ctx.scores).length;
      const level = mean <= 1 ? 'Malestar bajo' : mean <= 2 ? 'Malestar moderado' : 'Malestar alto';
      return { total, max: 40, level, text: `SCL-90-R (10 ítems) ${total}/40 · ${level}. Interpretar con baremos por población y las 9 dimensiones completas.`, alert: mean > 2 };
    } },
    references: ['Derogatis LR. SCL-90-R: Administration, Scoring and Procedures Manual. Clinical Psychometric Research, 1994.']
  },
  /* ======================================================================
     49. SF-36 · Short Form Health Survey
     ====================================================================== */
  {
    id: 'sf-36', catalogId: 'test-sf-36', code: 'TEST-SF36',
    title: 'SF-36 · Cuestionario de Salud (Short Form)', shortTitle: 'SF-36',
    icon: '🏥', author: 'Ware y Sherbourne (1992)', year: 1992,
    badge: 'Kaplan & Sadock • Calidad de vida • 36 ítems',
    categoryLabel: 'Escala de Calidad de Vida',
    areas: ['EVALUACIÓN CLÍNICA', 'SALUD MENTAL', 'PSICOLOGÍA DE LA SALUD', 'CALIDAD DE VIDA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · SF-36',
    summary: 'Cuestionario de 36 ítems que mide 8 dimensiones de salud: función física, rol físico, dolor corporal, salud general, vitalidad, función social, rol emocional y salud mental. Puntuación de 0 a 100 por dimensión. Mayor puntuación = mejor salud.',
    topics: ['Función física y rol físico', 'Dolor corporal', 'Salud general y vitalidad', 'Función social, rol emocional y salud mental', 'Calidad de vida relacionada con la salud'],
    details: baseDetails('SF-36 (Ware & Sherbourne, 1992)', '5–10 minutos', 'Calidad de vida relacionada con la salud.', 'Interpretar con baremos por población. Útil para monitorización del estado de salud y comparación pre/post tratamiento.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Calidad de vida', page: 1 },
    pdfFile: 'PSIOS_SF36_Calidad_Vida.pdf',
    instructions: 'Responda pensando en las últimas 4 semanas. Una respuesta por ítem.',
    sections: [{ id: 'sf36', title: 'Salud y calidad de vida (últimas 4 semanas)', instruction: 'Seleccione la opción que mejor describa su estado.', items: [
      { id: 'sf36_1', text: '1. En general, ¿diría que su salud es:', options: [opt(1,'Excelente'),opt(2,'Muy buena'),opt(3,'Buena'),opt(4,'Regular'),opt(5,'Mala')] },
      { id: 'sf36_2', text: '2. Comparada con hace un año, ¿cómo diría que es su salud en general ahora?', options: [opt(1,'Mucho mejor'),opt(2,'Algo mejor'),opt(3,'Igual'),opt(4,'Algo peor'),opt(5,'Mucho peor')] },
      { id: 'sf36_3', text: '3. ¿Las siguientes actividades le resultan limitantes? (moderadas: mover una mesa, pasar la aspiradora, jugar al golf)', options: [opt(1,'Sí, me limita mucho'),opt(2,'Sí, me limita un poco'),opt(3,'No, no me limita nada')] },
      { id: 'sf36_4', text: '4. ¿Actividades intensas (correr, levantar objetos pesados, deportes)?', options: [opt(1,'Sí, me limita mucho'),opt(2,'Sí, me limita un poco'),opt(3,'No, no me limita nada')] },
      { id: 'sf36_5', text: '5. ¿Subir varios pisos por la escalera?', options: [opt(1,'Sí, me limita mucho'),opt(2,'Sí, me limita un poco'),opt(3,'No, no me limita nada')] },
      { id: 'sf36_6', text: '6. ¿Ha tenido dolor corporal durante las últimas 4 semanas?', options: [opt(1,'Nada'),opt(2,'Muy poco'),opt(3,'Un poco'),opt(4,'Moderado'),opt(5,'Bastante'),opt(6,'Mucho')] },
      { id: 'sf36_7', text: '7. ¿El dolor le ha dificultado su trabajo habitual?', options: [opt(1,'Nada'),opt(2,'Un poco'),opt(3,'Moderadamente'),opt(4,'Bastante'),opt(5,'Mucho')] },
      { id: 'sf36_8', text: '8. ¿Se ha sentido lleno de vitalidad?', options: [opt(1,'Todo el tiempo'),opt(2,'Casi todo el tiempo'),opt(3,'Gran parte del tiempo'),opt(4,'Algo del tiempo'),opt(5,'Poco del tiempo'),opt(6,'Nada del tiempo')] },
      { id: 'sf36_9', text: '9. ¿Se ha sentido nervioso?', options: [opt(1,'Todo el tiempo'),opt(2,'Casi todo el tiempo'),opt(3,'Gran parte del tiempo'),opt(4,'Algo del tiempo'),opt(5,'Poco del tiempo'),opt(6,'Nada del tiempo')] },
      { id: 'sf36_10', text: '10. ¿Se ha sentido tan deprimido que nada podía animarle?', options: [opt(1,'Todo el tiempo'),opt(2,'Casi todo el tiempo'),opt(3,'Gran parte del tiempo'),opt(4,'Algo del tiempo'),opt(5,'Poco del tiempo'),opt(6,'Nada del tiempo')] }
    ] }],
    scoring: { max: 100, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const mean = total / Object.keys(ctx.scores).length;
      const level = mean <= 2 ? 'Buena calidad de vida' : mean <= 3.5 ? 'Calidad de vida moderada' : 'Calidad de vida baja';
      return { total, max: 100, level, text: `SF-36 (10 ítems) media ${mean.toFixed(1)}/6 · ${level}. Interpretar con las 8 dimensiones completas y baremos poblacionales.`, alert: mean > 3.5 };
    } },
    references: ['Ware JE, Sherbourne CD. The MOS 36-item short-form health survey. Med Care. 1992;30(6):473-483.']
  },
  /* ======================================================================
     50. EQ-5D · EuroQol 5 Dimensiones
     ====================================================================== */
  {
    id: 'eq-5d', catalogId: 'test-eq-5d', code: 'TEST-EQ5D',
    title: 'EQ-5D · EuroQol 5 Dimensiones', shortTitle: 'EQ-5D',
    icon: '🏥', author: 'EuroQol Group (1990)', year: 1990,
    badge: 'Kaplan & Sadock • Calidad de vida • 5 dimensiones',
    categoryLabel: 'Escala de Calidad de Vida',
    areas: ['EVALUACIÓN CLÍNICA', 'SALUD MENTAL', 'PSICOLOGÍA DE LA SALUD', 'CALIDAD DE VIDA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · EQ-5D',
    summary: 'Cuestionario de 5 dimensiones (movilidad, cuidado personal, actividades cotidianas, dolor/malestar, ansiedad/depresión) con 3 o 5 niveles, más una escala visual analógica (EVA) de 0 a 100. Genera un índice de utilidad para análisis coste-efectividad.',
    topics: ['Movilidad y cuidado personal', 'Actividades cotidianas', 'Dolor/malestar', 'Ansiedad/depresión', 'Escala visual analógica (EVA)'],
    details: baseDetails('EQ-5D (EuroQol Group, 1990)', '2–5 minutos', 'Calidad de vida y utilidad.', 'El índice de utilidad se calcula con baremos poblacionales. Útil para análisis coste-efectividad y monitorización.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Calidad de vida', page: 1 },
    pdfFile: 'PSIOS_EQ5D_Calidad_Vida.pdf',
    instructions: 'Seleccione el nivel que mejor describa su salud hoy en cada dimensión. Luego marque su salud en la escala de 0 a 100.',
    sections: [{ id: 'eq5d', title: 'Dimensiones de salud (hoy)', instruction: 'Seleccione un nivel por dimensión.', items: [
      { id: 'eq5d_mobility', text: '1. Movilidad', options: [opt(1,'No tengo problemas para caminar'),opt(2,'Tengo algunos problemas para caminar'),opt(3,'Estoy confinado/a a la cama')] },
      { id: 'eq5d_selfcare', text: '2. Cuidado personal', options: [opt(1,'No tengo problemas para lavarme o vestirme'),opt(2,'Tengo algunos problemas'),opt(3,'No puedo lavarme ni vestirme')] },
      { id: 'eq5d_usual', text: '3. Actividades cotidianas', options: [opt(1,'No tengo problemas'),opt(2,'Tengo algunos problemas'),opt(3,'No puedo realizar mis actividades')] },
      { id: 'eq5d_pain', text: '4. Dolor/malestar', options: [opt(1,'No tengo dolor ni malestar'),opt(2,'Tengo dolor o malestar moderado'),opt(3,'Tengo mucho dolor o malestar')] },
      { id: 'eq5d_anxiety', text: '5. Ansiedad/depresión', options: [opt(1,'No estoy ansioso/a ni deprimido/a'),opt(2,'Estoy moderadamente ansioso/a o deprimido/a'),opt(3,'Estoy muy ansioso/a o deprimido/a')] },
      { id: 'eq5d_vas', text: 'EVA: su salud hoy (0–100)', type: 'number', min: 0, max: 100 }
    ] }],
    scoring: { max: 100, compute: ctx => {
      const vas = ctx.numbers.eq5d_vas;
      const dims = ['eq5d_mobility','eq5d_selfcare','eq5d_usual','eq5d_pain','eq5d_anxiety'].map(k=>ctx.scores[k]||1).reduce((a,b)=>a+b,0);
      const level = dims <= 6 ? 'Buena calidad de vida' : dims <= 10 ? 'Calidad de vida moderada' : 'Calidad de vida baja';
      return { total: Number.isFinite(vas) ? vas : dims, max: 100, level, text: `EQ-5D: dimensiones ${dims}/15 · EVA ${Number.isFinite(vas)?vas:'—'}/100 · ${level}.`, alert: dims > 10 };
    } },
    references: ['EuroQol Group. EuroQol—a new facility for the measurement of health-related quality of life. Health Policy. 1990;16(3):199-208.']
  },
  /* ======================================================================
     51. CDR · Clinical Dementia Rating
     ====================================================================== */
  {
    id: 'cdr', catalogId: 'test-cdr', code: 'TEST-CDR',
    title: 'CDR · Clinical Dementia Rating', shortTitle: 'CDR',
    icon: '🧠', author: 'Hughes, Berg, Danziger et al. (1982)', year: 1982,
    badge: 'Kolb & Whishaw • Demencias • 6 dominios',
    categoryLabel: 'Escala de Estadificación',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'DEMENCIAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · CDR',
    summary: 'Escala de estadificación de la demencia en 6 dominios: memoria, orientación, juicio y resolución de problemas, asuntos comunitarios, hogar y aficiones, cuidado personal. Cada dominio se puntúa 0, 0.5, 1, 2 o 3. Genera un score global (CDR 0, 0.5, 1, 2, 3).',
    topics: ['Memoria', 'Orientación', 'Juicio y resolución de problemas', 'Asuntos comunitarios', 'Hogar y aficiones', 'Cuidado personal', 'Estadificación de la demencia'],
    details: baseDetails('CDR (Hughes et al., 1982)', '30–45 minutos', 'Estadificación de la demencia.', 'CDR 0 = sin demencia, 0.5 = deterioro cognitivo leve, 1 = demencia leve, 2 = moderada, 3 = grave. Requiere entrevista con paciente e informador.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Demencias', page: 1 },
    pdfFile: 'PSIOS_CDR_Estadificacion_Demencia.pdf',
    instructions: 'Puntúe cada dominio (0, 0.5, 1, 2, 3) tras entrevista con paciente e informador. Calcule el score global.',
    sections: [{ id: 'cdr', title: 'Dominios (0, 0.5, 1, 2, 3)', instruction: 'Seleccione el nivel por dominio.', items: [
      { id: 'cdr_memory', text: '1. Memoria', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] },
      { id: 'cdr_orient', text: '2. Orientación', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] },
      { id: 'cdr_judgment', text: '3. Juicio y resolución de problemas', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] },
      { id: 'cdr_community', text: '4. Asuntos comunitarios', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] },
      { id: 'cdr_home', text: '5. Hogar y aficiones', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] },
      { id: 'cdr_personal', text: '6. Cuidado personal', options: [opt(0,'Sin deterioro'),opt(1,'Deterioro leve'),opt(2,'Deterioro moderado'),opt(3,'Deterioro grave')] }
    ] }],
    scoring: { max: 3, compute: ctx => {
      const vals = ['cdr_memory','cdr_orient','cdr_judgment','cdr_community','cdr_home','cdr_personal'].map(k=>ctx.scores[k]||0);
      const maxd = Math.max(...vals);
      const sum = vals.reduce((a,b)=>a+b,0);
      const level = sum === 0 ? 'CDR 0 (sin demencia)' : maxd <= 1 && sum <= 3 ? 'CDR 0.5 (deterioro cognitivo leve)' : maxd === 1 ? 'CDR 1 (demencia leve)' : maxd === 2 ? 'CDR 2 (demencia moderada)' : 'CDR 3 (demencia grave)';
      return { total: maxd, max: 3, level, text: `CDR global: ${level}. Dominios: ${vals.join(', ')}.`, alert: maxd >= 1 };
    } },
    references: ['Hughes CP, Berg L, Danziger WL, et al. A new clinical scale for the staging of dementia. Br J Psychiatry. 1982;140(6):566-572.']
  },
  /* ======================================================================
     52. WAIS-IV · Cociente intelectual (registro de índices)
     ====================================================================== */
  {
    id: 'wais-iv', catalogId: 'test-wais-iv', code: 'TEST-WAIS4',
    title: 'WAIS-IV · Escala de Inteligencia de Wechsler (4.ª ed.)', shortTitle: 'WAIS-IV',
    icon: '🧠', author: 'Wechsler (2008)', year: 2008,
    badge: 'Kolb & Whishaw • Inteligencia • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'INTELIGENCIA', 'EVALUACIÓN CLÍNICA', 'COGNICIÓN'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · WAIS-IV',
    summary: 'Registro de los índices del WAIS-IV: CI Total, Comprensión Verbal (CV), Razonamiento Perceptivo (RP), Memoria de Trabajo (MT) y Velocidad de Procesamiento (VP). Cada índice tiene media 100 y DE 15. Interpretar con baremos por edad.',
    topics: ['CI Total', 'Comprensión Verbal (CV)', 'Razonamiento Perceptivo (RP)', 'Memoria de Trabajo (MT)', 'Velocidad de Procesamiento (VP)', 'Comparación con baremos por edad'],
    details: baseDetails('WAIS-IV (Wechsler, 2008)', '60–90 minutos', 'Inteligencia general y factores.', 'Interpretar con baremos por edad. Discrepancias >15 pts entre índices son clínicamente significativas.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Inteligencia', page: 1 },
    pdfFile: 'PSIOS_WAIS_IV_Registro.pdf',
    instructions: 'Administre el WAIS-IV completo. Registre los índices escalares y el CI total.',
    sections: [{ id: 'wais', title: 'Índices (media 100, DE 15)', instruction: 'Introduzca los índices obtenidos.', items: [
      { id: 'wais_cv', text: 'Comprensión Verbal (CV)', type: 'number', min: 40, max: 160 },
      { id: 'wais_rp', text: 'Razonamiento Perceptivo (RP)', type: 'number', min: 40, max: 160 },
      { id: 'wais_mt', text: 'Memoria de Trabajo (MT)', type: 'number', min: 40, max: 160 },
      { id: 'wais_vp', text: 'Velocidad de Procesamiento (VP)', type: 'number', min: 40, max: 160 },
      { id: 'wais_ci', text: 'CI Total', type: 'number', min: 40, max: 160 },
      { id: 'wais_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 160, compute: ctx => {
      const ci = ctx.numbers.wais_ci;
      const level = !Number.isFinite(ci) ? 'Sin registrar' : ci >= 130 ? 'Muy superior' : ci >= 120 ? 'Superior' : ci >= 110 ? 'Normal-alto' : ci >= 90 ? 'Normal' : ci >= 80 ? 'Normal-bajo' : ci >= 70 ? 'Límite' : 'Discapacidad intelectual';
      return { total: Number.isFinite(ci) ? ci : null, max: 160, level, text: `WAIS-IV: CV ${ctx.numbers.wais_cv??'—'} · RP ${ctx.numbers.wais_rp??'—'} · MT ${ctx.numbers.wais_mt??'—'} · VP ${ctx.numbers.wais_vp??'—'} · CI ${ci??'—'} (${level}).`, alert: Number.isFinite(ci) && ci < 80 };
    } },
    references: ['Wechsler D. WAIS-IV Administration and Scoring Manual. Pearson, 2008.']
  },
  /* ======================================================================
     53. WISC-V · Cociente intelectual infantil (registro)
     ====================================================================== */
  {
    id: 'wisc-v', catalogId: 'test-wisc-v', code: 'TEST-WISC5',
    title: 'WISC-V · Escala de Inteligencia para Niños (5.ª ed.)', shortTitle: 'WISC-V',
    icon: '👶', author: 'Wechsler (2014)', year: 2014,
    badge: 'Kolb & Whishaw • Inteligencia infantil • Registro',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'INTELIGENCIA', 'NEURODESARROLLO', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · WISC-V',
    summary: 'Registro de los índices del WISC-V para niños de 6 a 16 años: CI Total, Comprensión Verbal, Razonamiento Visuoespacial, Razonamiento Fluido, Memoria de Trabajo y Velocidad de Procesamiento. Media 100, DE 15.',
    topics: ['CI Total', 'Comprensión Verbal', 'Razonamiento Visuoespacial', 'Razonamiento Fluido', 'Memoria de Trabajo', 'Velocidad de Procesamiento'],
    details: baseDetails('WISC-V (Wechsler, 2014)', '60–90 minutos', 'Inteligencia en niños (6–16 años).', 'Interpretar con baremos por edad. Discrepancias significativas orientan a perfiles cognitivos específicos.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Inteligencia infantil', page: 1 },
    pdfFile: 'PSIOS_WISC_V_Registro.pdf',
    instructions: 'Administre el WISC-V completo. Registre los índices y el CI total.',
    sections: [{ id: 'wisc', title: 'Índices (media 100, DE 15)', instruction: 'Introduzca los índices obtenidos.', items: [
      { id: 'wisc_cv', text: 'Comprensión Verbal', type: 'number', min: 40, max: 160 },
      { id: 'wisc_rv', text: 'Razonamiento Visuoespacial', type: 'number', min: 40, max: 160 },
      { id: 'wisc_rf', text: 'Razonamiento Fluido', type: 'number', min: 40, max: 160 },
      { id: 'wisc_mt', text: 'Memoria de Trabajo', type: 'number', min: 40, max: 160 },
      { id: 'wisc_vp', text: 'Velocidad de Procesamiento', type: 'number', min: 40, max: 160 },
      { id: 'wisc_ci', text: 'CI Total', type: 'number', min: 40, max: 160 },
      { id: 'wisc_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 160, compute: ctx => {
      const ci = ctx.numbers.wisc_ci;
      const level = !Number.isFinite(ci) ? 'Sin registrar' : ci >= 130 ? 'Muy superior' : ci >= 120 ? 'Superior' : ci >= 110 ? 'Normal-alto' : ci >= 90 ? 'Normal' : ci >= 80 ? 'Normal-bajo' : ci >= 70 ? 'Límite' : 'Discapacidad intelectual';
      return { total: Number.isFinite(ci) ? ci : null, max: 160, level, text: `WISC-V: CV ${ctx.numbers.wisc_cv??'—'} · RV ${ctx.numbers.wisc_rv??'—'} · RF ${ctx.numbers.wisc_rf??'—'} · MT ${ctx.numbers.wisc_mt??'—'} · VP ${ctx.numbers.wisc_vp??'—'} · CI ${ci??'—'} (${level}).`, alert: Number.isFinite(ci) && ci < 80 };
    } },
    references: ['Wechsler D. WISC-V Administration and Scoring Manual. Pearson, 2014.']
  },
  /* ======================================================================
     54. Bender-Gestalt II · Test de Bender
     ====================================================================== */
  {
    id: 'bender', catalogId: 'test-bender', code: 'TEST-BENDER',
    title: 'Bender-Gestalt II · Test de Bender', shortTitle: 'Bender',
    icon: '✏️', author: 'Bender (1938) · Brannigan & Decker (2003)', year: 2003,
    badge: 'Kolb & Whishaw • Visuomotor • Copia y memoria',
    categoryLabel: 'Prueba Neuropsicológica (Registro)',
    areas: ['NEUROPSICOLOGÍA', 'VISUOMOTOR', 'EVALUACIÓN CLÍNICA', 'INFANCIA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Bender-Gestalt II',
    summary: 'Registro de la copia y el recuerdo de las 12 figuras de Bender. Evalúa percepción visuomotora, integración visomotora y memoria visual. Puntuación por errores (rotación, distorsión, perseveración, etc.).',
    topics: ['Percepción visuomotora', 'Integración visomotora', 'Memoria visual', 'Errores (rotación, distorsión, perseveración)', 'Comparación con baremos por edad'],
    details: baseDetails('Bender-Gestalt II (Brannigan & Decker, 2003)', '5–10 minutos', 'Percepción e integración visuomotora.', 'Interpretar con baremos por edad. Errores significativos orientan a deterioro visuomotor o neurológico.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Visuomotor', page: 1 },
    pdfFile: 'PSIOS_Bender_Gestalt_Registro.pdf',
    instructions: 'Administre las 12 figuras de Bender: copia y recuerdo diferido (después de 3–5 min). Puntúe los errores por figura.',
    sections: [{ id: 'bender', title: 'Registro de errores', instruction: 'Introduzca el número de errores por fase.', items: [
      { id: 'bender_copy_errors', text: 'Copia · errores totales', type: 'number', min: 0, max: 48 },
      { id: 'bender_recall_errors', text: 'Recuerdo · errores totales', type: 'number', min: 0, max: 48 },
      { id: 'bender_time_copy', text: 'Tiempo de copia (segundos)', type: 'number', min: 0, max: 600 },
      { id: 'bender_notes', text: 'Observaciones cualitativas (tipo de errores)', type: 'text' }
    ] }],
    scoring: { max: 48, compute: ctx => {
      const copy = ctx.numbers.bender_copy_errors;
      const level = !Number.isFinite(copy) ? 'Sin registrar' : copy <= 5 ? 'Dentro de límites normales' : copy <= 10 ? 'Errores leves' : 'Errores significativos';
      return { total: Number.isFinite(copy) ? copy : null, max: 48, level, text: `Bender: copia ${Number.isFinite(copy)?copy:'—'}/48 errores · recuerdo ${ctx.numbers.bender_recall_errors??'—'}/48.` + (Number.isFinite(copy) && copy > 5 ? ' Ampliar evaluación visuomotora.' : ''), alert: Number.isFinite(copy) && copy > 10 };
    } },
    references: ['Brannigan GG, Decker SL. Bender Visual-Motor Gestalt Test. 2nd ed. Riverside Publishing, 2003.']
  },
  /* ======================================================================
     55. NPI · Neuropsychiatric Inventory
     ====================================================================== */
  {
    id: 'npi', catalogId: 'test-npi', code: 'TEST-NPI',
    title: 'NPI · Inventario Neuropsiquiátrico', shortTitle: 'NPI',
    icon: '🧠', author: 'Cummings et al. (1994)', year: 1994,
    badge: 'Kolb & Whishaw • Demencias • 12 dominios',
    categoryLabel: 'Escala de Evaluación Clínica',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'DEMENCIAS', 'PSIQUIATRÍA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · NPI',
    summary: 'Escala heteroaplicada (informador) de 12 dominios neuropsiquiátricos: delirios, alucinaciones, agitación, depresión, ansiedad, euforia, apatía, desinhibición, irritabilidad, conducta motora aberrante, trastornos del sueño y del apetito. Cada dominio: frecuencia × gravedad. Total de 0 a 144.',
    topics: ['Delirios y alucinaciones', 'Agitación y agresión', 'Depresión y ansiedad', 'Apatía y desinhibición', 'Irritabilidad y conducta motora aberrante', 'Trastornos del sueño y del apetito'],
    details: baseDetails('NPI (Cummings et al., 1994)', '15–20 minutos', 'Síntomas neuropsiquiátricos en demencias.', 'Escala heteroaplicada. Útil para monitorización y planificación de cuidados.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Demencias', page: 1 },
    pdfFile: 'PSIOS_NPI_Neuropsiquiatrico.pdf',
    instructions: 'El informador responde sobre la presencia, frecuencia y gravedad de cada síntoma en las últimas 4 semanas.',
    sections: [{ id: 'npi', title: 'Dominios (frecuencia × gravedad)', instruction: '0 = Ausente · 1–4 = Leve · 5–8 = Moderado · 9–12 = Grave.', items: [
      { id: 'npi_delusions', text: '1. Delirios', type: 'number', min: 0, max: 12 },
      { id: 'npi_halluc', text: '2. Alucinaciones', type: 'number', min: 0, max: 12 },
      { id: 'npi_agitation', text: '3. Agitación/agresión', type: 'number', min: 0, max: 12 },
      { id: 'npi_depression', text: '4. Depresión/disforia', type: 'number', min: 0, max: 12 },
      { id: 'npi_anxiety', text: '5. Ansiedad', type: 'number', min: 0, max: 12 },
      { id: 'npi_euphoria', text: '6. Euforia/elevación', type: 'number', min: 0, max: 12 },
      { id: 'npi_apathy', text: '7. Apatía/indiferencia', type: 'number', min: 0, max: 12 },
      { id: 'npi_disinhib', text: '8. Desinhibición', type: 'number', min: 0, max: 12 },
      { id: 'npi_irritab', text: '9. Irritabilidad/labilidad', type: 'number', min: 0, max: 12 },
      { id: 'npi_motor', text: '10. Conducta motora aberrante', type: 'number', min: 0, max: 12 },
      { id: 'npi_sleep', text: '11. Trastornos del sueño', type: 'number', min: 0, max: 12 },
      { id: 'npi_appetite', text: '12. Trastornos del apetito', type: 'number', min: 0, max: 12 }
    ] }],
    scoring: { max: 144, compute: ctx => {
      const vals = ['npi_delusions','npi_halluc','npi_agitation','npi_depression','npi_anxiety','npi_euphoria','npi_apathy','npi_disinhib','npi_irritab','npi_motor','npi_sleep','npi_appetite'].map(k=>ctx.numbers[k]||0);
      const total = vals.reduce((a,b)=>a+b,0);
      const active = vals.filter(v=>v>0).length;
      return { total, max: 144, level: active >= 5 ? 'Múltiples síntomas neuropsiquiátricos' : active >= 2 ? 'Síntomas neuropsiquiátricos presentes' : 'Sin síntomas significativos', text: `NPI: total ${total}/144 · ${active}/12 dominios activos.` + (total >= 12 ? ' Considerar tratamiento farmacológico y no farmacológico.' : ''), alert: total >= 12 };
    } },
    references: ['Cummings JL, Mega M, Gray K, et al. The Neuropsychiatric Inventory. Neurology. 1994;44(12):2308-2314.']
  },
  /* ======================================================================
     56. FAQ · Functional Activities Questionnaire
     ====================================================================== */
  {
    id: 'faq', catalogId: 'test-faq', code: 'TEST-FAQ',
    title: 'FAQ · Cuestionario de Actividades Funcionales', shortTitle: 'FAQ',
    icon: '🛒', author: 'Pfeffer et al. (1982)', year: 1982,
    badge: 'Kolb & Whishaw • Funcionalidad • 10 ítems',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'DEMENCIAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · FAQ',
    summary: 'Cuestionario de 10 actividades instrumentales para detectar deterioro funcional en demencias. Cada ítem se puntúa de 0 (independiente) a 3 (dependiente). Total de 0 a 30. Un total ≥9 sugiere deterioro funcional.',
    topics: ['Finanzas y compras', 'Cocina y tareas domésticas', 'Medicación y transporte', 'Comunicación', 'Deterioro funcional en demencias'],
    details: baseDetails('FAQ (Pfeffer et al., 1982)', '5–10 minutos', 'Actividades instrumentales (informador).', 'Un total ≥9 orienta a deterioro funcional. Correlacionar con Lawton y CDR.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Evaluación funcional', page: 1 },
    pdfFile: 'PSIOS_FAQ_Actividades_Funcionales.pdf',
    instructions: 'El informador puntúa cada actividad (0 = independiente, 3 = dependiente).',
    sections: [{ id: 'faq', title: 'Actividades funcionales', instruction: '0 = Independiente · 1 = Con dificultad · 2 = Necesita ayuda · 3 = Dependiente.', items: [
      { id: 'faq_1', text: '1. Manejo de dinero / finanzas', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_2', text: '2. Compras', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_3', text: '3. Preparación de comida', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_4', text: '4. Tareas domésticas', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_5', text: '5. Lavado de ropa', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_6', text: '6. Transporte', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_7', text: '7. Responsabilidad de medicación', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_8', text: '8. Recordar citas/compromisos', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_9', text: '9. Comunicación (teléfono/correo)', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] },
      { id: 'faq_10', text: '10. Pasatiempos/actividades de interés', options: [opt(0,'Independiente'),opt(1,'Con dificultad'),opt(2,'Necesita ayuda'),opt(3,'Dependiente')] }
    ] }],
    scoring: { max: 30, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 8 ? 'Funcionalidad conservada' : total <= 15 ? 'Deterioro funcional leve' : total <= 23 ? 'Deterioro funcional moderado' : 'Deterioro funcional grave';
      return { total, max: 30, level, text: `FAQ ${total}/30 · ${level}.` + (total >= 9 ? ' Ampliar evaluación funcional y cognitiva.' : ''), alert: total >= 9 };
    } },
    references: ['Pfeffer RI, Kurosaki TT, Harrah CH, et al. Measurement of functional activities in older adults. J Gerontol. 1982;37(3):323-329.']
  },
  /* ======================================================================
     57. Tinetti · Performance-Oriented Mobility Assessment
     ====================================================================== */
  {
    id: 'tinetti', catalogId: 'test-tinetti', code: 'TEST-TINETTI',
    title: 'Tinetti · Evaluación de la Marcha y el Equilibrio', shortTitle: 'Tinetti',
    icon: '🚶', author: 'Tinetti (1986)', year: 1986,
    badge: 'Kolb & Whishaw • Geriatría • Marcha y equilibrio',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Tinetti',
    summary: 'Escala de 16 ítems (9 de equilibrio, 7 de marcha) para evaluar el riesgo de caídas en adultos mayores. Puntuación de 0 a 28. Un total ≤18 indica alto riesgo de caídas, 19–23 riesgo moderado.',
    topics: ['Equilibrio (sentado, de pie, giros)', 'Marcha (inicio, longitud de paso, simetría)', 'Riesgo de caídas', 'Planificación de rehabilitación'],
    details: baseDetails('Tinetti (1986)', '5–10 minutos', 'Marcha y equilibrio.', 'Un total ≤18 indica alto riesgo de caídas. Interpretar con Berg Balance y TUG.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Geriatría y caídas', page: 1 },
    pdfFile: 'PSIOS_Tinetti_Marcha_Equilibrio.pdf',
    instructions: 'Observe al paciente realizar las tareas de equilibrio y marcha. Puntúe cada ítem según el manual.',
    sections: [{ id: 'tinetti', title: 'Equilibrio y marcha', instruction: '0 = Incapaz/anormal · 1 = Adaptativo · 2 = Normal.', items: [
      { id: 'tin_1', text: '1. Equilibrio sentado', options: [opt(0,'Se inclina/cae'),opt(1,'Se mantiene con ayuda'),opt(2,'Estable')] },
      { id: 'tin_2', text: '2. Levantarse de la silla', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda de brazos'),opt(2,'Sin ayuda de brazos')] },
      { id: 'tin_3', text: '3. Intentos para levantarse', options: [opt(0,'>1 intento'),opt(1,'1 intento con brazos'),opt(2,'1 intento sin brazos')] },
      { id: 'tin_4', text: '4. Equilibrio inmediato de pie (primeros 5 s)', options: [opt(0,'Inestable'),opt(1,'Estable con ayuda'),opt(2,'Estable sin ayuda')] },
      { id: 'tin_5', text: '5. Equilibrio de pie', options: [opt(0,'Inestable'),opt(1,'Estable con apoyo amplio'),opt(2,'Estable con base estrecha')] },
      { id: 'tin_6', text: '6. Empujón (empujar suavemente en esternón)', options: [opt(0,'Cae'),opt(1,'Se tambalea'),opt(2,'Estable')] },
      { id: 'tin_7', text: '7. Ojos cerrados', options: [opt(0,'Inestable'),opt(1,'Estable')] },
      { id: 'tin_8', text: '8. Giro de 360°', options: [opt(0,'Pasos discontinuos'),opt(1,'Pasos continuos pero inestable'),opt(2,'Pasos continuos y estable')] },
      { id: 'tin_9', text: '9. Sentarse', options: [opt(0,'Se desploma'),opt(1,'Se sienta con ayuda'),opt(2,'Se sienta con control')] },
      { id: 'tin_10', text: '10. Inicio de la marcha', options: [opt(0,'Vacilación/múltiples intentos'),opt(1,'Sin vacilación')] },
      { id: 'tin_11', text: '11. Longitud y altura del paso', options: [opt(0,'Paso corto/no eleva pie'),opt(1,'Paso corto pero eleva pie'),opt(2,'Paso normal')] },
      { id: 'tin_12', text: '12. Simetría del paso', options: [opt(0,'Asimétrico'),opt(1,'Simétrico')] },
      { id: 'tin_13', text: '13. Continuidad del paso', options: [opt(0,'Discontinuo'),opt(1,'Continuo')] },
      { id: 'tin_14', text: '14. Trayectoria', options: [opt(0,'Desviación marcada'),opt(1,'Desviación leve'),opt(2,'Línea recta')] },
      { id: 'tin_15', text: '15. Tronco', options: [opt(0,'Marcado balanceo'),opt(1,'Leve balanceo'),opt(2,'Sin balanceo')] },
      { id: 'tin_16', text: '16. Postura al caminar', options: [opt(0,'Pies muy separados'),opt(1,'Pies moderadamente separados'),opt(2,'Pies juntos')] }
    ] }],
    scoring: { max: 28, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 18 ? 'Alto riesgo de caídas' : total <= 23 ? 'Riesgo moderado' : 'Bajo riesgo de caídas';
      return { total, max: 28, level, text: `Tinetti ${total}/28 · ${level}.` + (total <= 18 ? ' Intervenir: rehabilitación, adaptación del entorno.' : ''), alert: total <= 18 };
    } },
    references: ['Tinetti ME. Performance-oriented assessment of mobility problems in elderly patients. J Am Geriatr Soc. 1986;34(2):119-126.']
  },
  /* ======================================================================
     58. Berg Balance Scale
     ====================================================================== */
  {
    id: 'berg-balance', catalogId: 'test-berg-balance', code: 'TEST-BERG',
    title: 'Berg Balance Scale · Escala de Equilibrio de Berg', shortTitle: 'Berg',
    icon: '⚖️', author: 'Berg et al. (1992)', year: 1992,
    badge: 'Kolb & Whishaw • Geriatría • Equilibrio',
    categoryLabel: 'Escala de Funcionalidad',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · Berg Balance Scale',
    summary: 'Escala de 14 tareas funcionales para evaluar el equilibrio en adultos mayores. Cada tarea se puntúa de 0 a 4; total de 0 a 56. Un total ≤45 indica riesgo de caídas.',
    topics: ['Equilibrio estático y dinámico', 'Transferencias', 'Alcance funcional', 'Giro y bipedestación', 'Riesgo de caídas'],
    details: baseDetails('Berg Balance Scale (Berg et al., 1992)', '15–20 minutos', 'Equilibrio funcional.', 'Un total ≤45 indica riesgo de caídas. Interpretar con Tinetti y TUG.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Geriatría y equilibrio', page: 1 },
    pdfFile: 'PSIOS_Berg_Balance_Registro.pdf',
    instructions: 'El paciente realiza 14 tareas funcionales. Puntúe de 0 a 4 según el manual.',
    sections: [{ id: 'berg', title: 'Tareas de equilibrio', instruction: '0 = Incapaz · 4 = Normal.', items: [
      { id: 'berg_1', text: '1. Sentarse a pararse', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'Varias tentativas'),opt(3,'Independiente con balanceo'),opt(4,'Independiente')] },
      { id: 'berg_2', text: '2. Estar de pie sin apoyo', options: [opt(0,'Incapaz'),opt(1,'<30 s'),opt(2,'30 s con apoyo'),opt(3,'30 s sin apoyo'),opt(4,'2 min sin apoyo')] },
      { id: 'berg_3', text: '3. Estar sentado sin apoyo', options: [opt(0,'Incapaz'),opt(1,'<30 s'),opt(2,'30 s con apoyo'),opt(3,'30 s sin apoyo'),opt(4,'2 min sin apoyo')] },
      { id: 'berg_4', text: '4. Sentarse desde de pie', options: [opt(0,'Incapaz'),opt(1,'Se desploma'),opt(2,'Independiente con ayuda'),opt(3,'Controlado con ayuda'),opt(4,'Controlado sin ayuda')] },
      { id: 'berg_5', text: '5. Transferencias', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda importante'),opt(2,'Necesita ayuda leve'),opt(3,'Independiente con supervisión'),opt(4,'Independiente')] },
      { id: 'berg_6', text: '6. Estar de pie con ojos cerrados', options: [opt(0,'Incapaz'),opt(1,'<3 s'),opt(2,'3 s con supervisión'),opt(3,'10 s sin supervisión'),opt(4,'10 s estable')] },
      { id: 'berg_7', text: '7. Estar de pie con pies juntos', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'<15 s'),opt(3,'15 s con supervisión'),opt(4,'30 s estable')] },
      { id: 'berg_8', text: '8. Alcance funcional hacia adelante', options: [opt(0,'Incapaz'),opt(1,'<5 cm'),opt(2,'5–12 cm'),opt(3,'12–20 cm'),opt(4,'>20 cm')] },
      { id: 'berg_9', text: '9. Recoger objeto del suelo', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'Independiente con dificultad'),opt(3,'Independiente con facilidad'),opt(4,'Independiente sin dificultad')] },
      { id: 'berg_10', text: '10. Girar para mirar atrás', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'Gira con dificultad'),opt(3,'Gira con facilidad'),opt(4,'Gira con estabilidad')] },
      { id: 'berg_11', text: '11. Girar 360°', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'Pasos discontinuos'),opt(3,'Pasos continuos'),opt(4,'Pasos continuos y estables')] },
      { id: 'berg_12', text: '12. Subir escalón', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'Independiente con ayuda'),opt(3,'Independiente con supervisión'),opt(4,'Independiente')] },
      { id: 'berg_13', text: '13. Estar de pie con un pie delante', options: [opt(0,'Incapaz'),opt(1,'Necesita ayuda'),opt(2,'<10 s'),opt(3,'10–20 s'),opt(4,'30 s estable')] },
      { id: 'berg_14', text: '14. Estar de pie sobre un pie', options: [opt(0,'Incapaz'),opt(1,'<3 s'),opt(2,'3–5 s'),opt(3,'5–10 s'),opt(4,'>10 s')] }
    ] }],
    scoring: { max: 56, compute: ctx => {
      const total = Object.values(ctx.scores).reduce((a,b)=>a+b,0);
      const level = total <= 20 ? 'Alto riesgo de caídas' : total <= 40 ? 'Riesgo moderado' : total <= 45 ? 'Riesgo leve' : 'Bajo riesgo de caídas';
      return { total, max: 56, level, text: `Berg ${total}/56 · ${level}.` + (total <= 45 ? ' Intervenir: rehabilitación y prevención de caídas.' : ''), alert: total <= 45 };
    } },
    references: ['Berg KO, Wood-Dauphinee SL, Williams JI, Maki B. Measuring balance in the elderly. Can J Public Health. 1992;83(Suppl 2):S7-11.']
  },
  /* ======================================================================
     59. TUG · Timed Up and Go
     ====================================================================== */
  {
    id: 'tug', catalogId: 'test-tug', code: 'TEST-TUG',
    title: 'TUG · Timed Up and Go', shortTitle: 'TUG',
    icon: '🚶', author: 'Podsiadlo y Richardson (1991)', year: 1991,
    badge: 'Kolb & Whishaw • Geriatría • Movilidad',
    categoryLabel: 'Prueba Funcional',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'REHABILITACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · TUG',
    summary: 'Prueba funcional que mide el tiempo que tarda una persona en levantarse de una silla, caminar 3 metros, girar, volver y sentarse. Un tiempo >12 s indica riesgo de caídas. Simple, rápido y predictivo.',
    topics: ['Movilidad funcional', 'Riesgo de caídas', 'Fuerza de miembros inferiores', 'Equilibrio dinámico'],
    details: baseDetails('TUG (Podsiadlo & Richardson, 1991)', '2–3 minutos', 'Movilidad funcional.', 'Un tiempo >12 s indica riesgo de caídas. Interpretar con Tinetti y Berg.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Geriatría y movilidad', page: 1 },
    pdfFile: 'PSIOS_TUG_Timed_Up_Go.pdf',
    instructions: 'Cronometre el tiempo que tarda el paciente en levantarse, caminar 3 m, girar, volver y sentarse.',
    sections: [{ id: 'tug', title: 'Registro de tiempo', instruction: 'Introduzca el tiempo en segundos.', items: [
      { id: 'tug_time', text: 'Tiempo (segundos)', type: 'number', min: 0, max: 120 },
      { id: 'tug_aid', text: 'Ayuda utilizada (bastón, andador, etc.)', type: 'text' },
      { id: 'tug_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 120, compute: ctx => {
      const t = ctx.numbers.tug_time;
      const level = !Number.isFinite(t) ? 'Sin registrar' : t <= 10 ? 'Movilidad normal' : t <= 12 ? 'Riesgo leve' : t <= 20 ? 'Riesgo moderado' : 'Riesgo alto de caídas';
      return { total: Number.isFinite(t) ? t : null, max: 120, level, text: `TUG ${Number.isFinite(t)?t:'—'} s · ${level}.` + (Number.isFinite(t) && t > 12 ? ' Intervenir: rehabilitación y prevención de caídas.' : ''), alert: Number.isFinite(t) && t > 12 };
    } },
    references: ['Podsiadlo D, Richardson S. The timed "Up & Go": a test of basic functional mobility. J Am Geriatr Soc. 1991;39(2):142-148.']
  },
  /* ======================================================================
     60. GDS · Global Deterioration Scale (Reisberg)
     ====================================================================== */
  {
    id: 'gds-reisberg', catalogId: 'test-gds-reisberg', code: 'TEST-GDSREIS',
    title: 'GDS · Escala de Deterioro Global (Reisberg)', shortTitle: 'GDS-Reisberg',
    icon: '🧠', author: 'Reisberg et al. (1982)', year: 1982,
    badge: 'Kolb & Whishaw • Demencias • 7 estadios',
    categoryLabel: 'Escala de Estadificación',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'DEMENCIAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · GDS-Reisberg',
    summary: 'Escala de 7 estadios para la progresión de la demencia: 1 = sin deterioro cognitivo, 2 = deterioro cognitivo muy leve, 3 = deterioro cognitivo leve (MCI), 4 = demencia leve, 5 = demencia moderada, 6 = demencia moderadamente grave, 7 = demencia grave.',
    topics: ['7 estadios de deterioro', 'Deterioro cognitivo leve (MCI)', 'Demencia leve, moderada, grave', 'Progresión y pronóstico', 'Planificación de cuidados'],
    details: baseDetails('GDS (Reisberg et al., 1982)', '15–20 minutos', 'Estadificación de la demencia.', 'GDS 3 = MCI, GDS 4–7 = demencia. Correlacionar con FAST y CDR.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Demencias', page: 1 },
    pdfFile: 'PSIOS_GDS_Reisberg_Estadificacion.pdf',
    instructions: 'Seleccione el estadio que mejor describe el nivel de deterioro del paciente.',
    sections: [{ id: 'gdsr', title: 'Estadio de deterioro', instruction: 'Seleccione un estadio.', items: [
      { id: 'gdsr_stage', text: 'Estadio GDS', options: [
        opt(1,'1 — Sin deterioro cognitivo'),
        opt(2,'2 — Deterioro cognitivo muy leve'),
        opt(3,'3 — Deterioro cognitivo leve (MCI)'),
        opt(4,'4 — Demencia leve'),
        opt(5,'5 — Demencia moderada'),
        opt(6,'6 — Demencia moderadamente grave'),
        opt(7,'7 — Demencia grave')
      ] },
      { id: 'gdsr_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 7, compute: ctx => {
      const stage = ctx.scores.gdsr_stage;
      const labels = {1:'Sin deterioro cognitivo',2:'Deterioro cognitivo muy leve',3:'Deterioro cognitivo leve (MCI)',4:'Demencia leve',5:'Demencia moderada',6:'Demencia moderadamente grave',7:'Demencia grave'};
      const level = labels[stage] || 'Sin registrar';
      return { total: stage ?? null, max: 7, level, text: `GDS (Reisberg): estadio ${stage ?? '—'} · ${level}.` + (stage >= 4 ? ' Planificar apoyos y cuidados.' : ''), alert: (stage ?? 0) >= 4 };
    } },
    references: ['Reisberg B, Ferris SH, de Leon MJ, Crook T. The Global Deterioration Scale. Am J Psychiatry. 1982;139(9):1136-1139.']
  },
  /* ======================================================================
     61. FAST · Functional Assessment Staging
     ====================================================================== */
  {
    id: 'fast', catalogId: 'test-fast', code: 'TEST-FAST',
    title: 'FAST · Estadificación Funcional (Reisberg)', shortTitle: 'FAST',
    icon: '🧠', author: 'Reisberg (1988)', year: 1988,
    badge: 'Kolb & Whishaw • Demencias • Estadificación funcional',
    categoryLabel: 'Escala de Estadificación',
    areas: ['NEUROPSICOLOGÍA', 'GERIATRÍA', 'DEMENCIAS', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Kolb & Whishaw, Neuropsicología Humana · FAST',
    summary: 'Escala de 16 estadios funcionales para la progresión de la demencia tipo Alzheimer. Evalúa la capacidad de realizar actividades de la vida diaria (vestirse, bañarse, comer, etc.). Útil para planificación de cuidados y pronóstico.',
    topics: ['Estadificación funcional', 'Actividades de la vida diaria', 'Progresión de la demencia', 'Planificación de cuidados'],
    details: baseDetails('FAST (Reisberg, 1988)', '10–15 minutos', 'Estadificación funcional en demencia.', 'Correlacionar con GDS-Reisberg y CDR. Útil para planificación de cuidados.'),
    source: { bookId: 'neuropsicologia-humana-kolb-whishaw', label: 'Kolb & Whishaw · Demencias', page: 1 },
    pdfFile: 'PSIOS_FAST_Estadificacion_Funcional.pdf',
    instructions: 'Seleccione el estadio funcional que mejor describe al paciente.',
    sections: [{ id: 'fast', title: 'Estadio funcional', instruction: 'Seleccione un estadio.', items: [
      { id: 'fast_stage', text: 'Estadio FAST', options: [
        opt(1,'1 — Normal'),
        opt(2,'2 — Olvidos subjetivos'),
        opt(3,'3 — Déficits en tareas complejas'),
        opt(4,'4 — Necesita ayuda en tareas complejas (finanzas, compras)'),
        opt(5,'5 — Necesita ayuda para elegir ropa'),
        opt(6,'6 — Necesita ayuda para vestirse, bañarse, usar el retrete'),
        opt(7,'7 — Pérdida del habla, de la deambulación y de la sonrisa')
      ] },
      { id: 'fast_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 7, compute: ctx => {
      const stage = ctx.scores.fast_stage;
      const level = stage <= 2 ? 'Sin deterioro funcional' : stage <= 4 ? 'Deterioro funcional leve' : stage <= 6 ? 'Deterioro funcional moderado-grave' : 'Deterioro funcional muy grave';
      return { total: stage ?? null, max: 7, level, text: `FAST: estadio ${stage ?? '—'} · ${level}.` + (stage >= 4 ? ' Planificar apoyos y cuidados.' : ''), alert: (stage ?? 0) >= 4 };
    } },
    references: ['Reisberg B. Functional assessment staging (FAST). Psychopharmacol Bull. 1988;24(4):653-659.']
  },
  /* ======================================================================
     62. MMPI-2 · Minnesota Multiphasic Personality Inventory-2
     ====================================================================== */
  {
    id: 'mmpi-2', catalogId: 'test-mmpi-2', code: 'TEST-MMPI2',
    title: 'MMPI-2 · Inventario Multifásico de Personalidad de Minnesota', shortTitle: 'MMPI-2',
    icon: '📋', author: 'Hathaway y McKinley (1943) · actualización MMPI-2 (1989)', year: 1989,
    badge: 'Kaplan & Sadock • Personalidad • 567 ítems',
    categoryLabel: 'Instrumento de Personalidad',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSIQUIATRÍA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · MMPI-2',
    summary: 'Cuestionario de 567 ítems verdadero/falso que evalúa 10 escalas clínicas (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si) y escalas de validez (L, F, K, VRIN, TRIN, Fb, Fp). Utilizado para evaluación de personalidad, psicopatología y toma de decisiones. Requiere baremos por edad y sexo.',
    topics: ['10 escalas clínicas (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si)', 'Escalas de validez (L, F, K, VRIN, TRIN)', 'Evaluación de personalidad', 'Evaluación psicopatológica', 'Toma de decisiones (forense, laboral)'],
    details: baseDetails('MMPI-2 (Hathaway & McKinley, 1989)', '60–90 minutos', 'Personalidad y psicopatología.', 'Requiere corrección informatizada y baremos. Interpretar con cautela en poblaciones no normativas.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_MMPI2_Registro.pdf',
    instructions: 'Administre los 567 ítems del MMPI-2. Corrija con el programa oficial. Registre las escalas clínicas y de validez.',
    sections: [{ id: 'mmpi2', title: 'Registro de escalas', instruction: 'Introduzca las puntuaciones T obtenidas.', items: [
      { id: 'mmpi_l', text: 'L (Mentira)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_f', text: 'F (Infrecuencia)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_k', text: 'K (Corrección)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_hs', text: 'Hs (Hipocondría)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_d', text: 'D (Depresión)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_hy', text: 'Hy (Histeria)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_pd', text: 'Pd (Desviación psicopática)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_mf', text: 'Mf (Masculinidad-Feminidad)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_pa', text: 'Pa (Paranoia)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_pt', text: 'Pt (Psicastenia)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_sc', text: 'Sc (Esquizofrenia)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_ma', text: 'Ma (Hipomanía)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_si', text: 'Si (Introversión social)', type: 'number', min: 0, max: 120 },
      { id: 'mmpi_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 120, compute: ctx => {
      const vals = ['mmpi_l','mmpi_f','mmpi_k','mmpi_hs','mmpi_d','mmpi_hy','mmpi_pd','mmpi_mf','mmpi_pa','mmpi_pt','mmpi_sc','mmpi_ma','mmpi_si'].map(k=>ctx.numbers[k]).filter(Number.isFinite);
      const elevated = vals.filter(v=>v>=65).length;
      return { total: vals.length ? Math.max(...vals) : null, max: 120, level: elevated >= 3 ? 'Perfil clínico elevado' : elevated >= 1 ? 'Elevaciones aisladas' : 'Sin elevaciones clínicas', text: `MMPI-2: ${elevated} escalas clínicas elevadas (T≥65). Interpretar con baremos y validez.` + (elevated >= 3 ? ' Perfil clínico significativo.' : ''), alert: elevated >= 3 };
    } },
    references: ['Butcher JN, Dahlstrom WG, Graham JR, et al. MMPI-2 Manual. University of Minnesota Press, 1989.']
  },
  /* ======================================================================
     63. Rorschach · Test de Rorschach (registro)
     ====================================================================== */
  {
    id: 'rorschach', catalogId: 'test-rorschach', code: 'TEST-RORSCH',
    title: 'Test de Rorschach · Registro de respuestas', shortTitle: 'Rorschach',
    icon: '🦋', author: 'Hermann Rorschach (1921) · Exner (1993)', year: 1993,
    badge: 'Kolb & Whishaw • Proyectivo • 10 láminas',
    categoryLabel: 'Prueba Proyectiva (Registro)',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSICOPATOLOGÍA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · Rorschach',
    summary: 'Registro de las respuestas al Test de Rorschach (10 láminas). Evalúa personalidad, procesamiento cognitivo, afectividad y relaciones interpersonales. Sistema de Exner (Comprehensive System) o R-PAS. Requiere formación especializada.',
    topics: ['Localización (W, D, Dd)', 'Determinantes (M, C, FC, CF, C, etc.)', 'Contenido (H, A, Ad, etc.)', 'Popularidad y originalidad', 'Variables estructurales (Lambda, EB, EA, etc.)'],
    details: baseDetails('Rorschach (Exner, 1993)', '45–60 minutos', 'Personalidad y procesamiento cognitivo.', 'Requiere formación especializada. Interpretar con el sistema elegido (Exner o R-PAS).'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_Rorschach_Registro.pdf',
    instructions: 'Administre las 10 láminas. Registre cada respuesta (localización, determinante, contenido, popularidad). Corrija con el sistema elegido.',
    sections: [{ id: 'rorschach', title: 'Registro de respuestas', instruction: 'Registre el número de respuestas y variables estructurales.', items: [
      { id: 'ror_r', text: 'Número total de respuestas (R)', type: 'number', min: 0, max: 60 },
      { id: 'ror_w', text: 'Respuestas de conjunto (W)', type: 'number', min: 0, max: 60 },
      { id: 'ror_d', text: 'Respuestas de detalle (D)', type: 'number', min: 0, max: 60 },
      { id: 'ror_m', text: 'Respuestas de movimiento (M)', type: 'number', min: 0, max: 60 },
      { id: 'ror_c', text: 'Respuestas de color (C, CF, FC)', type: 'number', min: 0, max: 60 },
      { id: 'ror_lambda', text: 'Lambda (D / (M+C))', type: 'number', min: 0, max: 10 },
      { id: 'ror_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 60, compute: ctx => {
      const r = ctx.numbers.ror_r;
      const level = !Number.isFinite(r) ? 'Sin registrar' : 'Registro completado';
      return { total: Number.isFinite(r) ? r : null, max: 60, level, text: `Rorschach: R=${r??'—'}, W=${ctx.numbers.ror_w??'—'}, D=${ctx.numbers.ror_d??'—'}, M=${ctx.numbers.ror_m??'—'}, color=${ctx.numbers.ror_c??'—'}, Lambda=${ctx.numbers.ror_lambda??'—'}. Interpretar con el sistema elegido.`, alert: false };
    } },
    references: ['Exner JE. The Rorschach: A Comprehensive System. Vol. 1–3. Wiley, 1993.']
  },
  /* ======================================================================
     64. TAT · Thematic Apperception Test
     ====================================================================== */
  {
    id: 'tat', catalogId: 'test-tat', code: 'TEST-TAT',
    title: 'TAT · Test de Apercepción Temática', shortTitle: 'TAT',
    icon: '📖', author: 'Henry Murray y Christiana Morgan (1935)', year: 1935,
    badge: 'Kaplan & Sadock • Proyectivo • 31 láminas',
    categoryLabel: 'Prueba Proyectiva (Registro)',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSICOPATOLOGÍA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · TAT',
    summary: 'Prueba proyectiva de 31 láminas que evalúa motivación, necesidades, presiones y relaciones interpersonales. El paciente construye una historia para cada lámina. Análisis de contenido: personajes, temas, afectos, resolución. Requiere formación especializada.',
    topics: ['Necesidades y presiones', 'Relaciones interpersonales', 'Afectos y conflictos', 'Resolución de la historia', 'Análisis de contenido'],
    details: baseDetails('TAT (Murray & Morgan, 1935)', '45–60 minutos', 'Motivación y relaciones interpersonales.', 'Requiere formación especializada. Interpretar con el marco teórico elegido.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_TAT_Registro.pdf',
    instructions: 'Administre 10–12 láminas seleccionadas. Registre las historias y analice contenido, afectos y resolución.',
    sections: [{ id: 'tat', title: 'Registro de administración', instruction: 'Registre las láminas administradas y observaciones.', items: [
      { id: 'tat_laminas', text: 'Número de láminas administradas', type: 'number', min: 1, max: 31 },
      { id: 'tat_tiempo', text: 'Tiempo total (minutos)', type: 'number', min: 0, max: 120 },
      { id: 'tat_temas', text: 'Temas principales identificados', type: 'text' },
      { id: 'tat_afectos', text: 'Afectos predominantes', type: 'text' },
      { id: 'tat_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 31, compute: ctx => {
      const n = ctx.numbers.tat_laminas;
      return { total: Number.isFinite(n) ? n : null, max: 31, level: 'Registro completado', text: `TAT: ${n??'—'} láminas administradas. Analizar contenido, afectos y resolución de cada historia.`, alert: false };
    } },
    references: ['Murray HA. Thematic Apperception Test Manual. Harvard University Press, 1943.']
  },
  /* ======================================================================
     65. NEO-PI-R · Inventario de Personalidad NEO Revisado
     ====================================================================== */
  {
    id: 'neo-pi-r', catalogId: 'test-neo-pi-r', code: 'TEST-NEOPIR',
    title: 'NEO-PI-R · Inventario de Personalidad NEO Revisado', shortTitle: 'NEO-PI-R',
    icon: '📊', author: 'Costa y McCrae (1992)', year: 1992,
    badge: 'Kaplan & Sadock • Personalidad • 240 ítems',
    categoryLabel: 'Instrumento de Personalidad',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSICOLOGÍA CLÍNICA', 'PSICOLOGÍA SOCIAL'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · NEO-PI-R',
    summary: 'Cuestionario de 240 ítems que mide los 5 grandes factores de personalidad (Neuroticismo, Extraversión, Apertura, Amabilidad, Responsabilidad) y 30 facetas (6 por factor). Puntuación en percentiles. Utilizado en investigación y clínica.',
    topics: ['Neuroticismo (N)', 'Extraversión (E)', 'Apertura (O)', 'Amabilidad (A)', 'Responsabilidad (C)', '30 facetas'],
    details: baseDetails('NEO-PI-R (Costa & McCrae, 1992)', '30–40 minutos', '5 grandes factores de personalidad.', 'Interpretar con baremos por edad y sexo. Útil para evaluación de personalidad normal y patológica.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_NEOR_Registro.pdf',
    instructions: 'Administre los 240 ítems. Corrija con el programa oficial. Registre los 5 factores y 30 facetas.',
    sections: [{ id: 'neo', title: 'Registro de factores (T)', instruction: 'Introduzca las puntuaciones T de cada factor.', items: [
      { id: 'neo_n', text: 'Neuroticismo (N)', type: 'number', min: 0, max: 100 },
      { id: 'neo_e', text: 'Extraversión (E)', type: 'number', min: 0, max: 100 },
      { id: 'neo_o', text: 'Apertura (O)', type: 'number', min: 0, max: 100 },
      { id: 'neo_a', text: 'Amabilidad (A)', type: 'number', min: 0, max: 100 },
      { id: 'neo_c', text: 'Responsabilidad (C)', type: 'number', min: 0, max: 100 },
      { id: 'neo_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 100, compute: ctx => {
      const vals = ['neo_n','neo_e','neo_o','neo_a','neo_c'].map(k=>ctx.numbers[k]).filter(Number.isFinite);
      return { total: vals.length ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) : null, max: 100, level: 'Registro completado', text: `NEO-PI-R: N=${ctx.numbers.neo_n??'—'} E=${ctx.numbers.neo_e??'—'} O=${ctx.numbers.neo_o??'—'} A=${ctx.numbers.neo_a??'—'} C=${ctx.numbers.neo_c??'—'}. Interpretar con baremos por edad y sexo.`, alert: false };
    } },
    references: ['Costa PT, McCrae RR. Revised NEO Personality Inventory (NEO-PI-R) and NEO Five-Factor Inventory (NEO-FFI) Professional Manual. Psychological Assessment Resources, 1992.']
  },
  /* ======================================================================
     66. 16PF · Sixteen Personality Factor Questionnaire
     ====================================================================== */
  {
    id: '16pf', catalogId: 'test-16pf', code: 'TEST-16PF',
    title: '16PF · Cuestionario de 16 Factores de Personalidad', shortTitle: '16PF',
    icon: '📊', author: 'Cattell, Eber y Tatsuoka (1970)', year: 1970,
    badge: 'Kaplan & Sadock • Personalidad • 185 ítems',
    categoryLabel: 'Instrumento de Personalidad',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSICOLOGÍA CLÍNICA', 'PSICOLOGÍA SOCIAL'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · 16PF',
    summary: 'Cuestionario de 185 ítems que mide 16 factores de personalidad (A–Q4) y 5 factores globales (extraversión, ansiedad, dureza, independencia, autocontrol). Utilizado en investigación y clínica para evaluación de personalidad normal.',
    topics: ['16 factores primarios (A–Q4)', '5 factores globales', 'Evaluación de personalidad normal', 'Aplicaciones clínicas y organizacionales'],
    details: baseDetails('16PF (Cattell et al., 1970)', '30–45 minutos', '16 factores de personalidad.', 'Interpretar con baremos por edad y sexo. Útil para evaluación de personalidad normal.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_16PF_Personalidad.pdf',
    instructions: 'Administre los 185 ítems. Corrija con el programa oficial. Registre los 16 factores y 5 globales.',
    sections: [{ id: '16pf', title: 'Registro de factores globales (stens)', instruction: 'Introduzca los stens de los 5 factores globales.', items: [
      { id: 'pf_extrav', text: 'Extraversión', type: 'number', min: 1, max: 10 },
      { id: 'pf_anxiety', text: 'Ansiedad', type: 'number', min: 1, max: 10 },
      { id: 'pf_tough', text: 'Dureza (Tough-mindedness)', type: 'number', min: 1, max: 10 },
      { id: 'pf_indep', text: 'Independencia', type: 'number', min: 1, max: 10 },
      { id: 'pf_selfctrl', text: 'Autocontrol', type: 'number', min: 1, max: 10 },
      { id: 'pf_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 10, compute: ctx => {
      const vals = ['pf_extrav','pf_anxiety','pf_tough','pf_indep','pf_selfctrl'].map(k=>ctx.numbers[k]).filter(Number.isFinite);
      return { total: vals.length ? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) : null, max: 10, level: 'Registro completado', text: `16PF: Extraversión=${ctx.numbers.pf_extrav??'—'} Ansiedad=${ctx.numbers.pf_anxiety??'—'} Dureza=${ctx.numbers.pf_tough??'—'} Independencia=${ctx.numbers.pf_indep??'—'} Autocontrol=${ctx.numbers.pf_selfctrl??'—'}. Interpretar con baremos por edad y sexo.`, alert: false };
    } },
    references: ['Cattell RB, Eber HW, Tatsuoka MM. Handbook for the Sixteen Personality Factor Questionnaire. IPAT, 1970.']
  },
  /* ======================================================================
     67. MCMI-IV · Millon Clinical Multiaxial Inventory-IV
     ====================================================================== */
  {
    id: 'mcmi-iv', catalogId: 'test-mcmi-iv', code: 'TEST-MCMI4',
    title: 'MCMI-IV · Inventario Clínico Multiaxial de Millon', shortTitle: 'MCMI-IV',
    icon: '📋', author: 'Theodore Millon (2015)', year: 2015,
    badge: 'Kaplan & Sadock • Personalidad clínica • 195 ítems',
    categoryLabel: 'Instrumento de Personalidad Clínica',
    areas: ['EVALUACIÓN CLÍNICA', 'PERSONALIDAD', 'PSICOPATOLOGÍA', 'PSIQUIATRÍA'],
    academicAffiliation: 'Kaplan & Sadock, Sinopsis de Psiquiatría · MCMI-IV',
    summary: 'Cuestionario de 195 ítems que evalúa 15 patrones de personalidad y 10 síndromes clínicos del DSM-5. Puntuación en tasas base (BR). Incluye escalas de validez (V, W, X, Y, Z). Utilizado para evaluación de personalidad y psicopatología.',
    topics: ['15 patrones de personalidad', '10 síndromes clínicos (DSM-5)', 'Escalas de validez (V, W, X, Y, Z)', 'Tasas base (BR)', 'Evaluación de personalidad clínica'],
    details: baseDetails('MCMI-IV (Millon, 2015)', '25–35 minutos', 'Personalidad y síndromes clínicos.', 'Interpretar con tasas base (BR). Útil para evaluación clínica y forense.'),
    source: { bookId: 'kaplan-sinopsis-psiquiatria', label: 'Kaplan & Sadock · Evaluación de personalidad', page: 1 },
    pdfFile: 'PSIOS_MCMI_IV_Personalidad.pdf',
    instructions: 'Administre los 195 ítems. Corrija con el programa oficial. Registre las escalas de personalidad y síndromes clínicos.',
    sections: [{ id: 'mcmi', title: 'Registro de escalas (BR)', instruction: 'Introduzca las tasas base obtenidas.', items: [
      { id: 'mcmi_schizoid', text: 'Esquizoide', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_avoidant', text: 'Evitativo', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_depress', text: 'Depresivo', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_dependent', text: 'Dependiente', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_histrionic', text: 'Histriónico', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_narciss', text: 'Narcisista', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_antisoc', text: 'Antisocial', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_sadistic', text: 'Sádico', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_compulsive', text: 'Compulsivo', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_negativ', text: 'Negativista', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_masoch', text: 'Masoquista', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_schizotyp', text: 'Esquizotípico', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_borderline', text: 'Límite (Borderline)', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_paranoid', text: 'Paranoide', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_bipolar', text: 'Bipolar', type: 'number', min: 0, max: 115 },
      { id: 'mcmi_notes', text: 'Observaciones cualitativas', type: 'text' }
    ] }],
    scoring: { max: 115, compute: ctx => {
      const vals = ['mcmi_schizoid','mcmi_avoidant','mcmi_depress','mcmi_dependent','mcmi_histrionic','mcmi_narciss','mcmi_antisoc','mcmi_sadistic','mcmi_compulsive','mcmi_negativ','mcmi_masoch','mcmi_schizotyp','mcmi_borderline','mcmi_paranoid','mcmi_bipolar'].map(k=>ctx.numbers[k]).filter(Number.isFinite);
      const elevated = vals.filter(v=>v>=75).length;
      return { total: vals.length ? Math.max(...vals) : null, max: 115, level: elevated >= 3 ? 'Perfil clínico elevado' : elevated >= 1 ? 'Elevaciones aisladas' : 'Sin elevaciones clínicas', text: `MCMI-IV: ${elevated} escalas de personalidad elevadas (BR≥75). Interpretar con tasas base y validez.`, alert: elevated >= 3 };
    } },
    references: ['Millon T, Grossman S, Millon C. MCMI-IV Manual. Pearson, 2015.']
  }
];

/** Catálogo de recursos para la biblioteca (una tarjeta por instrumento). */
export function buildClinicalTestCatalogEntries() {
  return DIGITAL_TESTS.map(def => ({
    id: def.catalogId,
    title: def.title,
    category: 'tests',
    categoryLabel: def.categoryLabel || 'Instrumento de Evaluación Clínica',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    isTest: true,
    code: def.code,
    icon: def.icon,
    author: def.author,
    badge: def.badge,
    staticAsset: true,
    cloudHosted: true,
    pdfUrl: `https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev/${def.pdfFile}`,
    areas: def.areas,
    academicAffiliation: def.academicAffiliation,
    summary: def.summary,
    topics: def.topics,
    categories: def.categories || ['Evaluación Clínica', 'Tests Psicométricos', 'Instrumentos de Cribado'],
    details: def.details,
    digitalTestId: def.id,
    chapters: [{ page: 1, title: 'Formulario PDF del instrumento' }]
  }));
}

export function getClinicalTestDef(idOrCatalogId) {
  return DIGITAL_TESTS.find(def => def.id === idOrCatalogId || def.catalogId === idOrCatalogId) || null;
}

export const CLINICAL_TEST_DISCLAIMER = BASE_DISCLAIMER;
