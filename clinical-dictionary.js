/* ==========================================================================
   PsiOS · Diccionario clínico de términos
   --------------------------------------------------------------------------
   Definiciones tipo diccionario para los términos de la biblioteca.
   Se usa en el buscador para mostrar una definición del término buscado.
   ========================================================================== */

export const CLINICAL_DICTIONARY = [
  {
    term: 'Depresión',
    aliases: ['depresión mayor', 'trastorno depresivo', 'depresivo', 'depresion'],
    definition: 'La depresión es un trastorno del estado de ánimo caracterizado por tristeza persistente, desánimo o pérdida de interés y placer que interfiere con la vida diaria durante al menos dos semanas.',
    senses: [
      { context: 'Salud mental', text: 'Es un trastorno frecuente que afecta el ánimo, el pensamiento, el sueño, el apetito y la energía. No es solo tener un mal día o tristeza pasajera.' },
      { context: 'Otros contextos', text: 'También puede referirse a un bajón económico (depresión económica), a una zona hundida del terreno en geografía o a un descenso en presión atmosférica o actividad.' }
    ],
    related: ['distimia', 'trastorno bipolar', 'ansiedad', 'anhedonia', 'BDI-II', 'PHQ-9', 'HAM-D']
  },
  {
    term: 'Ansiedad',
    aliases: ['ansiedad generalizada', 'trastorno de ansiedad', 'ansioso'],
    definition: 'La ansiedad es una respuesta emocional de anticipación ante una amenaza futura, real o percibida, que se acompaña de activación fisiológica (taquicardia, sudoración, tensión muscular) y conductas de evitación.',
    senses: [
      { context: 'Salud mental', text: 'Es una emoción normal que se vuelve patológica cuando es excesiva, persistente e interfiere con el funcionamiento. Incluye trastorno de ansiedad generalizada, pánico, fobias y ansiedad social.' },
      { context: 'Otros contextos', text: 'También puede referirse a una sensación de inquietud o nerviosismo ante situaciones cotidianas (ansiedad situacional) o a la ansiedad como rasgo de personalidad.' }
    ],
    related: ['pánico', 'fobia', 'GAD-7', 'BAI', 'HAM-A', 'trastorno de ansiedad generalizada']
  },
  {
    term: 'Memoria',
    aliases: ['memoria episódica', 'memoria semántica', 'memoria de trabajo', 'amnesia'],
    definition: 'La memoria es la capacidad cognitiva de codificar, almacenar y recuperar información. Incluye múltiples sistemas: episódica (eventos personales), semántica (hechos y conceptos), procedural (habilidades), de trabajo (manipulación temporal) e implícita.',
    senses: [
      { context: 'Neuropsicología', text: 'Se evalúa con pruebas como RAVLT, WMS, Figura de Rey, Digit Span. Alteraciones: amnesia anterógrada (no formar nuevos recuerdos), amnesia retrógrada (pérdida de recuerdos previos), demencias.' },
      { context: 'Psicología cognitiva', text: 'La memoria de trabajo (Baddeley) permite mantener y manipular información temporalmente. La memoria episódica (Tulving) almacena eventos personales con contexto espacio-temporal.' }
    ],
    related: ['amnesia', 'demencia', 'RAVLT', 'WMS', 'Digit Span', 'memoria de trabajo']
  },
  {
    term: 'Atención',
    aliases: ['déficit de atención', 'TDAH', 'atención sostenida', 'atención selectiva'],
    definition: 'La atención es la capacidad cognitiva de seleccionar, mantener y procesar estímulos relevantes del entorno, filtrando la información irrelevante. Tipos: sostenida, selectiva, dividida y alternante.',
    senses: [
      { context: 'Neuropsicología', text: 'Alteraciones: déficit de atención (TDAH, delirium, demencias), hiperatención (mania, ansiedad), distractibilidad, perseveración. Se evalúa con d2, Toulouse-Piéron, CPT, Trail Making, Stroop.' },
      { context: 'Psicología cognitiva', text: 'La atención es un recurso limitado que se distribuye entre estímulos. La atención selectiva permite enfocarse en un estímulo ignorando otros; la sostenida permite mantener el foco en el tiempo.' }
    ],
    related: ['TDAH', 'delirium', 'demencia', 'd2 Test', 'Stroop', 'Trail Making']
  },
  {
    term: 'Inteligencia',
    aliases: ['cociente intelectual', 'CI', 'IQ', 'inteligencia general'],
    definition: 'La inteligencia es la capacidad cognitiva de razonar, resolver problemas, aprender de la experiencia, comprender conceptos complejos y adaptarse al entorno. Se mide con pruebas estandarizadas (WAIS, WISC, Stanford-Binet, Raven).',
    senses: [
      { context: 'Psicometría', text: 'Se expresa como cociente intelectual (CI) con media 100 y desviación estándar 15. CI ≥ 130 = muy superior, 90–109 = normal, ≤ 69 = discapacidad intelectual. Las pruebas miden múltiples factores (verbal, perceptivo, memoria de trabajo, velocidad).' },
      { context: 'Teorías', text: 'Teoría de la inteligencia general (g, Spearman), inteligencias múltiples (Gardner), inteligencia triárquica (Sternberg), inteligencia emocional (Goleman). Cada teoría enfatiza diferentes aspectos.' }
    ],
    related: ['WAIS-IV', 'WISC-V', 'Raven', 'discapacidad intelectual', 'cociente intelectual']
  },
  {
    term: 'Demencia',
    aliases: ['deterioro cognitivo', 'demencia de Alzheimer', 'demencia vascular'],
    definition: 'La demencia es un síndrome caracterizado por el deterioro progresivo de múltiples funciones cognitivas (memoria, lenguaje, atención, funciones ejecutivas, visuoespacial) que interfiere con la autonomía y las actividades de la vida diaria.',
    senses: [
      { context: 'Neuropsicología', text: 'Tipos: Alzheimer (más frecuente), vascular, cuerpos de Lewy, frontotemporal, mixta. Estadificación: CDR, GDS (Reisberg), FAST. Evaluación: MMSE, MoCA, neuropsicológica completa.' },
      { context: 'Clínico', text: 'Se diferencia del deterioro cognitivo leve (MCI) por el impacto funcional. La demencia es progresiva e irreversible en la mayoría de los casos (excepto causas reversibles: hipotiroidismo, déficit de B12, etc.).' }
    ],
    related: ['Alzheimer', 'deterioro cognitivo', 'MMSE', 'MoCA', 'CDR', 'GDS', 'Barthel', 'Lawton']
  },
  {
    term: 'Esquizofrenia',
    aliases: ['esquizofrenia', 'psicosis', 'trastorno psicótico'],
    definition: 'La esquizofrenia es un trastorno mental grave caracterizado por síntomas positivos (delirios, alucinaciones, desorganización), síntomas negativos (apatía, alogia, anhedonia) y deterioro cognitivo y funcional.',
    senses: [
      { context: 'Psiquiatría', text: 'Los síntomas se agrupan en: positivos (delirios, alucinaciones, desorganización del pensamiento), negativos (embotamiento afectivo, alogia, avolición, anhedonia, asocialidad) y cognitivos (memoria de trabajo, atención, funciones ejecutivas).' },
      { context: 'Neuropsicología', text: 'Se asocia a alteraciones en la corteza prefrontal, hipocampo y tálamo. El tratamiento incluye antipsicóticos (típicos y atípicos) y rehabilitación psicosocial.' }
    ],
    related: ['psicosis', 'delirio', 'alucinación', 'PANSS', 'BPRS', 'síntomas negativos']
  },
  {
    term: 'Autismo',
    aliases: ['TEA', 'trastorno del espectro autista', 'autismo infantil'],
    definition: 'El trastorno del espectro autista (TEA) es un trastorno del neurodesarrollo caracterizado por déficits en comunicación e interacción social, y patrones restrictivos y repetitivos de comportamiento, intereses o actividades.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Espectro de gravedad (niveles 1–3). Evaluación: ADOS-2, ADI-R, M-CHAT. Intervención: ABA, TEACCH, PECS, terapia ocupacional, logopedia.' },
      { context: 'Clínico', text: 'Los síntomas se manifiestan en la primera infancia. Incluyen dificultad en la atención conjunta, juego simbólico, comunicación verbal y no verbal, y rutinas rígidas.' }
    ],
    related: ['TEA', 'M-CHAT', 'ADOS-2', 'comunicación social', 'atención compartida']
  },
  {
    term: 'TDAH',
    aliases: ['trastorno por déficit de atención', 'hiperactividad', 'déficit de atención'],
    definition: 'El TDAH es un trastorno del neurodesarrollo con inatención, hiperactividad e impulsividad. Tres presentaciones: predominantemente inatento, predominantemente hiperactivo-impulsivo, combinado.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Se manifiesta en la infancia y persiste en la adultez en el 60% de los casos. Evaluación: entrevista clínica, escalas (Conners, Vanderbilt, ASRS), pruebas neuropsicológicas (atención, FE, memoria de trabajo).' },
      { context: 'Neuropsicología', text: 'Se asocia a alteraciones en la corteza prefrontal y los circuitos de dopamina/noradrenalina. Tratamiento: psicoestimulantes (metilfenidato, anfetaminas), TCC, terapia conductual.' }
    ],
    related: ['inatención', 'hiperactividad', 'impulsividad', 'ASRS', 'Conners', 'Vanderbilt', 'memoria de trabajo']
  },
  {
    term: 'Afasia',
    aliases: ['afasia de Broca', 'afasia de Wernicke', 'afasia global', 'afasia anómica'],
    definition: 'La afasia es la pérdida o alteración del lenguaje causada por lesión cerebral (generalmente ictus). Tipos: expresiva (Broca — dificultad para producir lenguaje), receptiva (Wernicke — dificultad para comprender), global (ambas), anómica (dificultad para nombrar).',
    senses: [
      { context: 'Neuropsicología', text: 'La afasia de Broca afecta la producción del lenguaje (habla telegráfica) con comprensión relativamente conservada. La afasia de Wernicke afecta la comprensión con fluidez verbal pero sin sentido. Evaluar con Token Test, Boston Naming Test, fluencia verbal.' },
      { context: 'Neurología', text: 'Causada generalmente por ictus en el hemisferio izquierdo. La recuperación depende de la extensión de la lesión, la edad y la rehabilitación (logopedia, terapia de restricción inducida).' }
    ],
    related: ['lenguaje', 'ictus', 'Token Test', 'Boston Naming Test', 'fluencia verbal', 'disartria']
  },
  {
    term: 'Apraxia',
    aliases: ['apraxia ideomotora', 'apraxia ideatoria', 'apraxia constructiva'],
    definition: 'La apraxia es la incapacidad de realizar movimientos aprendidos a pesar de tener la capacidad motora y la comprensión intactas. Tipos: ideomotora (incapacidad de realizar gestos a la orden), ideatoria (incapacidad de usar objetos), constructiva (incapacidad de dibujar/copiar), del vestido, bucofacial.',
    senses: [
      { context: 'Neuropsicología', text: 'Frecuente en demencias (Alzheimer) y lesiones parietales. La apraxia ideomotora se evalúa con gestos a la orden (saludar, peinarse). La apraxia constructiva con dibujo/copia (reloj, figura de Rey).' },
      { context: 'Neurología', text: 'Se asocia a lesiones en el lóbulo parietal (generalmente izquierdo). La apraxia del vestido se asocia a lesiones del hemisferio derecho.' }
    ],
    related: ['demencia', 'Alzheimer', 'praxias', 'dibujo del reloj', 'Figura de Rey']
  },
  {
    term: 'Agnosia',
    aliases: ['prosopagnosia', 'agnosia visual', 'agnosia auditiva'],
    definition: 'La agnosia es la incapacidad de reconocer estímulos sensoriales a pesar de tener la sensación intacta. Tipos: visual (prosopagnosia, agnosia de objetos, agnosia de colores), auditiva (agnosia auditiva, sordera verbal), táctil (astereognosia).',
    senses: [
      { context: 'Neuropsicología', text: 'La prosopagnosia es la incapacidad de reconocer caras. La agnosia de objetos afecta el reconocimiento de objetos. Se evalúa con pruebas de reconocimiento (Boston Naming Test, Hooper Visual Organization Test).' },
      { context: 'Neurología', text: 'Causada por lesiones en las áreas de asociación (temporal, parietal, occipital). Frecuente en demencias y lesiones cerebrales focales.' }
    ],
    related: ['prosopagnosia', 'demencia', 'reconocimiento', 'Boston Naming Test']
  },
  {
    term: 'Delirio',
    aliases: ['idea delirante', 'delirio persecutorio', 'delirio de grandeza'],
    definition: 'El delirio es una creencia falsa, fija e inamovible que no se corresponde con la realidad y que no se modifica con la evidencia o el razonamiento. Es un síntoma de psicosis.',
    senses: [
      { context: 'Psiquiatría', text: 'Tipos: persecutorio (ser perseguido), de grandeza (ser importante), de referencia (que las cosas se refieren a uno), de control (ser controlado por fuerzas externas), nihilista (Cotard: estar muerto), de Capgras (impostores).' },
      { context: 'Neuropsicología', text: 'Puede aparecer en demencias, delirium, lesiones cerebrales y trastornos psicóticos. Diferenciar de ideas sobrevaloradas y obsesiones.' }
    ],
    related: ['psicosis', 'esquizofrenia', 'alucinación', 'delirio de Capgras', 'delirio de Cotard', 'paranoia']
  },
  {
    term: 'Alucinación',
    aliases: ['alucinaciones auditivas', 'alucinaciones visuales', 'alucinosis'],
    definition: 'La alucinación es una percepción sin estímulo externo que el paciente vive como real. Puede ser auditiva, visual, táctil, olfatoria o gustativa. Es un síntoma de psicosis.',
    senses: [
      { context: 'Psiquiatría', text: 'Las alucinaciones auditivas son las más frecuentes en esquizofrenia (voces que comentan o dan órdenes). Las visuales son más frecuentes en delirium y demencias. Las táctiles en abstinencia alcohólica.' },
      { context: 'Neurología', text: 'Diferenciar de ilusiones (distorsión de un estímulo real) y pseudoalucinaciones (percepción sin estímulo pero reconocida como irreal). Evaluar con la entrevista clínica.' }
    ],
    related: ['psicosis', 'esquizofrenia', 'delirio', 'delirium', 'ilusión']
  },
  {
    term: 'Delirium',
    aliases: ['delirium', 'síndrome confusional agudo', 'confusión'],
    definition: 'El delirium es un síndrome neuropsiquiátrico agudo caracterizado por alteración de la conciencia, atención y cognición, con inicio súbito y curso fluctuante. Es una urgencia médica.',
    senses: [
      { context: 'Neuropsicología', text: 'Causas: infecciones, medicamentos, alcohol/drogas, alteraciones metabólicas, hipoxia. Se evalúa con el algoritmo CAM (Confusion Assessment Method) y la escala de Glasgow. Reversible si se trata la causa.' },
      { context: 'Geriatría', text: 'Muy frecuente en adultos mayores hospitalizados. Factores de riesgo: edad avanzada, demencia previa, polifarmacia, privación sensorial. Prevención: orientación, movilización, hidratación.' }
    ],
    related: ['confusión', 'demencia', 'CAM', 'Glasgow', 'urgencia médica']
  },
  {
    term: 'TEA',
    aliases: ['autismo', 'trastorno del espectro autista', 'autismo infantil'],
    definition: 'El TEA es un trastorno del neurodesarrollo caracterizado por déficits en comunicación e interacción social, y patrones restrictivos y repetitivos de comportamiento, intereses o actividades.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Espectro de gravedad (niveles 1–3). Evaluación: ADOS-2, ADI-R, M-CHAT. Intervención: ABA, TEACCH, PECS, terapia ocupacional, logopedia.' },
      { context: 'Clínico', text: 'Los síntomas se manifiestan en la primera infancia. Incluyen dificultad en la atención conjunta, juego simbólico, comunicación verbal y no verbal, y rutinas rígidas.' }
    ],
    related: ['autismo', 'M-CHAT', 'ADOS-2', 'comunicación social', 'atención compartida']
  },
  {
    term: 'TDAH',
    aliases: ['trastorno por déficit de atención', 'hiperactividad', 'déficit de atención'],
    definition: 'El TDAH es un trastorno del neurodesarrollo con inatención, hiperactividad e impulsividad. Tres presentaciones: predominantemente inatento, predominantemente hiperactivo-impulsivo, combinado.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Se manifiesta en la infancia y persiste en la adultez en el 60% de los casos. Evaluación: entrevista clínica, escalas (Conners, Vanderbilt, ASRS), pruebas neuropsicológicas (atención, FE, memoria de trabajo).' },
      { context: 'Neuropsicología', text: 'Se asocia a alteraciones en la corteza prefrontal y los circuitos de dopamina/noradrenalina. Tratamiento: psicoestimulantes (metilfenidato, anfetaminas), TCC, terapia conductual.' }
    ],
    related: ['inatención', 'hiperactividad', 'impulsividad', 'ASRS', 'Conners', 'Vanderbilt', 'memoria de trabajo']
  },
  {
    term: 'Insomnio',
    aliases: ['insomnio crónico', 'insomnio de conciliación', 'insomnio de mantenimiento'],
    definition: 'El insomnio es la dificultad para iniciar, mantener o consolidar el sueño, que se acompaña de malestar diurno y deterioro del funcionamiento. Puede ser agudo (<3 meses) o crónico (≥3 meses).',
    senses: [
      { context: 'Salud mental', text: 'El insomnio crónico afecta a un 10–15% de la población. Causas: estrés, ansiedad, depresión, malos hábitos de sueño, medicamentos. Tratamiento de primera línea: CBT-I (terapia cognitivo-conductual para el insomnio).' },
      { context: 'Medicina del sueño', text: 'Se evalúa con PSQI, ISI, diario del sueño. Diferenciar de otras alteraciones del sueño (apnea, piernas inquietas, parasomnias). La higiene del sueño es el primer paso.' }
    ],
    related: ['sueño', 'PSQI', 'ISI', 'CBT-I', 'apnea del sueño', 'ansiedad']
  },
  {
    term: 'Psicosis',
    aliases: ['trastorno psicótico', 'síndrome psicótico', 'brotes psicóticos'],
    definition: 'La psicosis es un síndrome caracterizado por la pérdida de contacto con la realidad, manifestada por delirios, alucinaciones, desorganización del pensamiento y conducta. Puede ser aguda o crónica.',
    senses: [
      { context: 'Psiquiatría', text: 'Causas: esquizofrenia, trastorno bipolar, depresión mayor con síntomas psicóticos, delirium, demencias, consumo de sustancias, trastornos médicos. El tratamiento incluye antipsicóticos.' },
      { context: 'Neuropsicología', text: 'La psicosis puede aparecer en enfermedades neurológicas (epilepsia del lóbulo temporal, tumores, ictus). La evaluación neuropsicológica ayuda a diferenciar causas.' }
    ],
    related: ['esquizofrenia', 'delirio', 'alucinación', 'PANSS', 'BPRS', 'antipsicóticos']
  },
  {
    term: 'Ansiedad',
    aliases: ['ansiedad generalizada', 'trastorno de ansiedad', 'ansioso'],
    definition: 'La ansiedad es una respuesta emocional de anticipación ante una amenaza futura, real o percibida, que se acompaña de activación fisiológica (taquicardia, sudoración, tensión muscular) y conductas de evitación.',
    senses: [
      { context: 'Salud mental', text: 'Es una emoción normal que se vuelve patológica cuando es excesiva, persistente e interfiere con el funcionamiento. Incluye trastorno de ansiedad generalizada, pánico, fobias y ansiedad social.' },
      { context: 'Otros contextos', text: 'También puede referirse a una sensación de inquietud o nerviosismo ante situaciones cotidianas (ansiedad situacional) o a la ansiedad como rasgo de personalidad.' }
    ],
    related: ['pánico', 'fobia', 'GAD-7', 'BAI', 'HAM-A', 'trastorno de ansiedad generalizada']
  },
  {
    term: 'Trauma',
    aliases: ['TEPT', 'trastorno de estrés postraumático', 'trauma psicológico'],
    definition: 'El trauma psicológico es la respuesta emocional y psicológica a un evento o serie de eventos que son abrumadores, aterradores o peligrosos. Puede causar TEPT, trastorno de estrés agudo o alteraciones del apego.',
    senses: [
      { context: 'Salud mental', text: 'El TEPT se caracteriza por intrusión (recuerdos, pesadillas, flashbacks), evitación, alteraciones cognitivas y del estado de ánimo, y alteraciones de la activación y reactividad. Se evalúa con PCL-5 y CAPS-5.' },
      { context: 'Neuropsicología', text: 'El trauma afecta la amígdala, el hipocampo y la corteza prefrontal. El tratamiento incluye EMDR, terapia de exposición prolongada, CBT para trauma.' }
    ],
    related: ['TEPT', 'PCL-5', 'CAPS-5', 'EMDR', 'flashback', 'hipervigilancia']
  },
  {
    term: 'Adicción',
    aliases: ['dependencia', 'abuso de sustancias', 'trastorno por uso de sustancias'],
    definition: 'La adicción es un trastorno crónico del cerebro caracterizado por la búsqueda y el consumo compulsivo de una sustancia o la realización de una conducta a pesar de las consecuencias negativas. Incluye tolerancia, abstinencia y craving.',
    senses: [
      { context: 'Neurociencia', text: 'Se asocia a alteraciones en el sistema de recompensa (dopamina, núcleo accumbens). Los circuitos de control ejecutivo (corteza prefrontal) se ven comprometidos.' },
      { context: 'Clínico', text: 'Se evalúa con AUDIT (alcohol), DAST (drogas), Fagerström (tabaco), ASSIST (OMS). El tratamiento incluye desintoxicación, terapia de sustitución, TCC, entrevista motivacional.' }
    ],
    related: ['tolerancia', 'abstinencia', 'craving', 'AUDIT', 'DAST', 'Fagerström', 'desintoxicación']
  }
];

export function getDictionaryDefinition(term) {
  if (!term) return null;
  const norm = term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  // Exact match on term or aliases
  for (const entry of CLINICAL_DICTIONARY) {
    const entryNorm = entry.term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (entryNorm === norm) return entry;
    for (const alias of (entry.aliases || [])) {
      const aliasNorm = alias.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (aliasNorm === norm) return entry;
    }
  }
  // Partial match: term contains or is contained in an entry term
  for (const entry of CLINICAL_DICTIONARY) {
    const entryNorm = entry.term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (entryNorm.includes(norm) || norm.includes(entryNorm)) return entry;
  }
  // Alias partial match
  for (const entry of CLINICAL_DICTIONARY) {
    for (const alias of (entry.aliases || [])) {
      const aliasNorm = alias.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (aliasNorm.includes(norm) || norm.includes(aliasNorm)) return entry;
    }
  }
  return null;
}