/* ==========================================================================
   PsiOS Â· Diccionario clÃ­nico de tÃ©rminos
   --------------------------------------------------------------------------
   Definiciones tipo diccionario para los tÃ©rminos de la biblioteca.
   Se usa en el buscador para mostrar una definiciÃ³n del tÃ©rmino buscado.
   ========================================================================== */

export const CLINICAL_DICTIONARY = [
{
    term: 'DepresiÃ³n',
    aliases: ['depresiÃ³n mayor', 'trastorno depresivo', 'depresivo', 'depresion'],
    definition: 'La depresiÃ³n es un trastorno del estado de Ã¡nimo caracterizado por tristeza persistente, desÃ¡nimo o pÃ©rdida de interÃ©s y placer que interfiere con la vida diaria durante al menos dos semanas.',
    senses: [
      { context: 'Salud mental', text: 'Es un trastorno frecuente que afecta el Ã¡nimo, el pensamiento, el sueÃ±o, el apetito y la energÃ­a. No es solo tener un mal dÃ­a o tristeza pasajera.' },
      { context: 'Otros contextos', text: 'TambiÃ©n puede referirse a un bajÃ³n econÃ³mico (depresiÃ³n econÃ³mica), a una zona hundida del terreno en geografÃ­a o a un descenso en presiÃ³n atmosfÃ©rica o actividad.' }
    ],
    related: ['distimia', 'trastorno bipolar', 'ansiedad', 'anhedonia', 'BDI-II', 'PHQ-9', 'HAM-D']
  },
{
    term: 'Ansiedad',
    aliases: ['ansiedad generalizada', 'trastorno de ansiedad', 'ansioso'],
    definition: 'La ansiedad es una respuesta emocional de anticipaciÃ³n ante una amenaza futura, real o percibida, que se acompaÃ±a de activaciÃ³n fisiolÃ³gica (taquicardia, sudoraciÃ³n, tensiÃ³n muscular) y conductas de evitaciÃ³n.',
    senses: [
      { context: 'Salud mental', text: 'Es una emociÃ³n normal que se vuelve patolÃ³gica cuando es excesiva, persistente e interfiere con el funcionamiento. Incluye trastorno de ansiedad generalizada, pÃ¡nico, fobias y ansiedad social.' },
      { context: 'Otros contextos', text: 'TambiÃ©n puede referirse a una sensaciÃ³n de inquietud o nerviosismo ante situaciones cotidianas (ansiedad situacional) o a la ansiedad como rasgo de personalidad.' }
    ],
    related: ['pÃ¡nico', 'fobia', 'GAD-7', 'BAI', 'HAM-A', 'trastorno de ansiedad generalizada']
  },
{
    term: 'Memoria',
    aliases: ['memoria episÃ³dica', 'memoria semÃ¡ntica', 'memoria de trabajo', 'amnesia'],
    definition: 'La memoria es la capacidad cognitiva de codificar, almacenar y recuperar informaciÃ³n. Incluye mÃºltiples sistemas: episÃ³dica (eventos personales), semÃ¡ntica (hechos y conceptos), procedural (habilidades), de trabajo (manipulaciÃ³n temporal) e implÃ­cita.',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'Se evalÃºa con pruebas como RAVLT, WMS, Figura de Rey, Digit Span. Alteraciones: amnesia anterÃ³grada (no formar nuevos recuerdos), amnesia retrÃ³grada (pÃ©rdida de recuerdos previos), demencias.' },
      { context: 'PsicologÃ­a cognitiva', text: 'La memoria de trabajo (Baddeley) permite mantener y manipular informaciÃ³n temporalmente. La memoria episÃ³dica (Tulving) almacena eventos personales con contexto espacio-temporal.' }
    ],
    related: ['amnesia', 'demencia', 'RAVLT', 'WMS', 'Digit Span', 'memoria de trabajo']
  },
{
    term: 'AtenciÃ³n',
    aliases: ['dÃ©ficit de atenciÃ³n', 'TDAH', 'atenciÃ³n sostenida', 'atenciÃ³n selectiva'],
    definition: 'La atenciÃ³n es la capacidad cognitiva de seleccionar, mantener y procesar estÃ­mulos relevantes del entorno, filtrando la informaciÃ³n irrelevante. Tipos: sostenida, selectiva, dividida y alternante.',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'Alteraciones: dÃ©ficit de atenciÃ³n (TDAH, delirium, demencias), hiperatenciÃ³n (mania, ansiedad), distractibilidad, perseveraciÃ³n. Se evalÃºa con d2, Toulouse-PiÃ©ron, CPT, Trail Making, Stroop.' },
      { context: 'PsicologÃ­a cognitiva', text: 'La atenciÃ³n es un recurso limitado que se distribuye entre estÃ­mulos. La atenciÃ³n selectiva permite enfocarse en un estÃ­mulo ignorando otros; la sostenida permite mantener el foco en el tiempo.' }
    ],
    related: ['TDAH', 'delirium', 'demencia', 'd2 Test', 'Stroop', 'Trail Making']
  },
{
    term: 'Inteligencia',
    aliases: ['cociente intelectual', 'CI', 'IQ', 'inteligencia general'],
    definition: 'La inteligencia es la capacidad cognitiva de razonar, resolver problemas, aprender de la experiencia, comprender conceptos complejos y adaptarse al entorno. Se mide con pruebas estandarizadas (WAIS, WISC, Stanford-Binet, Raven).',
    senses: [
      { context: 'PsicometrÃ­a', text: 'Se expresa como cociente intelectual (CI) con media 100 y desviaciÃ³n estÃ¡ndar 15. CI â¥ 130 = muy superior, 90â109 = normal, â¤ 69 = discapacidad intelectual. Las pruebas miden mÃºltiples factores (verbal, perceptivo, memoria de trabajo, velocidad).' },
      { context: 'TeorÃ­as', text: 'TeorÃ­a de la inteligencia general (g, Spearman), inteligencias mÃºltiples (Gardner), inteligencia triÃ¡rquica (Sternberg), inteligencia emocional (Goleman). Cada teorÃ­a enfatiza diferentes aspectos.' }
    ],
    related: ['WAIS-IV', 'WISC-V', 'Raven', 'discapacidad intelectual', 'cociente intelectual']
  },
{
    term: 'Demencia',
    aliases: ['deterioro cognitivo', 'demencia de Alzheimer', 'demencia vascular'],
    definition: 'La demencia es un sÃ­ndrome caracterizado por el deterioro progresivo de mÃºltiples funciones cognitivas (memoria, lenguaje, atenciÃ³n, funciones ejecutivas, visuoespacial) que interfiere con la autonomÃ­a y las actividades de la vida diaria.',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'Tipos: Alzheimer (mÃ¡s frecuente), vascular, cuerpos de Lewy, frontotemporal, mixta. EstadificaciÃ³n: CDR, GDS (Reisberg), FAST. EvaluaciÃ³n: MMSE, MoCA, neuropsicolÃ³gica completa.' },
      { context: 'ClÃ­nico', text: 'Se diferencia del deterioro cognitivo leve (MCI) por el impacto funcional. La demencia es progresiva e irreversible en la mayorÃ­a de los casos (excepto causas reversibles: hipotiroidismo, dÃ©ficit de B12, etc.).' }
    ],
    related: ['Alzheimer', 'deterioro cognitivo', 'MMSE', 'MoCA', 'CDR', 'GDS', 'Barthel', 'Lawton']
  },
{
    term: 'Esquizofrenia',
    aliases: ['esquizofrenia', 'psicosis', 'trastorno psicÃ³tico'],
    definition: 'La esquizofrenia es un trastorno mental grave caracterizado por sÃ­ntomas positivos (delirios, alucinaciones, desorganizaciÃ³n), sÃ­ntomas negativos (apatÃ­a, alogia, anhedonia) y deterioro cognitivo y funcional.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Los sÃ­ntomas se agrupan en: positivos (delirios, alucinaciones, desorganizaciÃ³n del pensamiento), negativos (embotamiento afectivo, alogia, avoliciÃ³n, anhedonia, asocialidad) y cognitivos (memoria de trabajo, atenciÃ³n, funciones ejecutivas).' },
      { context: 'NeuropsicologÃ­a', text: 'Se asocia a alteraciones en la corteza prefrontal, hipocampo y tÃ¡lamo. El tratamiento incluye antipsicÃ³ticos (tÃ­picos y atÃ­picos) y rehabilitaciÃ³n psicosocial.' }
    ],
    related: ['psicosis', 'delirio', 'alucinaciÃ³n', 'PANSS', 'BPRS', 'sÃ­ntomas negativos']
  },
{
    term: 'Autismo',
    aliases: ['TEA', 'trastorno del espectro autista', 'autismo infantil'],
    definition: 'El trastorno del espectro autista (TEA) es un trastorno del neurodesarrollo caracterizado por dÃ©ficits en comunicaciÃ³n e interacciÃ³n social, y patrones restrictivos y repetitivos de comportamiento, intereses o actividades.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Espectro de gravedad (niveles 1â3). EvaluaciÃ³n: ADOS-2, ADI-R, M-CHAT. IntervenciÃ³n: ABA, TEACCH, PECS, terapia ocupacional, logopedia.' },
      { context: 'ClÃ­nico', text: 'Los sÃ­ntomas se manifiestan en la primera infancia. Incluyen dificultad en la atenciÃ³n conjunta, juego simbÃ³lico, comunicaciÃ³n verbal y no verbal, y rutinas rÃ­gidas.' }
    ],
    related: ['TEA', 'M-CHAT', 'ADOS-2', 'comunicaciÃ³n social', 'atenciÃ³n compartida']
  },
{
    term: 'TDAH',
    aliases: ['trastorno por dÃ©ficit de atenciÃ³n', 'hiperactividad', 'dÃ©ficit de atenciÃ³n'],
    definition: 'El TDAH es un trastorno del neurodesarrollo con inatenciÃ³n, hiperactividad e impulsividad. Tres presentaciones: predominantemente inatento, predominantemente hiperactivo-impulsivo, combinado.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Se manifiesta en la infancia y persiste en la adultez en el 60% de los casos. EvaluaciÃ³n: entrevista clÃ­nica, escalas (Conners, Vanderbilt, ASRS), pruebas neuropsicolÃ³gicas (atenciÃ³n, FE, memoria de trabajo).' },
      { context: 'NeuropsicologÃ­a', text: 'Se asocia a alteraciones en la corteza prefrontal y los circuitos de dopamina/noradrenalina. Tratamiento: psicoestimulantes (metilfenidato, anfetaminas), TCC, terapia conductual.' }
    ],
    related: ['inatenciÃ³n', 'hiperactividad', 'impulsividad', 'ASRS', 'Conners', 'Vanderbilt', 'memoria de trabajo']
  },
{
    term: 'Afasia',
    aliases: ['afasia de Broca', 'afasia de Wernicke', 'afasia global', 'afasia anÃ³mica'],
    definition: 'La afasia es la pÃ©rdida o alteraciÃ³n del lenguaje causada por lesiÃ³n cerebral (generalmente ictus). Tipos: expresiva (Broca â dificultad para producir lenguaje), receptiva (Wernicke â dificultad para comprender), global (ambas), anÃ³mica (dificultad para nombrar).',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'La afasia de Broca afecta la producciÃ³n del lenguaje (habla telegrÃ¡fica) con comprensiÃ³n relativamente conservada. La afasia de Wernicke afecta la comprensiÃ³n con fluidez verbal pero sin sentido. Evaluar con Token Test, Boston Naming Test, fluencia verbal.' },
      { context: 'NeurologÃ­a', text: 'Causada generalmente por ictus en el hemisferio izquierdo. La recuperaciÃ³n depende de la extensiÃ³n de la lesiÃ³n, la edad y la rehabilitaciÃ³n (logopedia, terapia de restricciÃ³n inducida).' }
    ],
    related: ['lenguaje', 'ictus', 'Token Test', 'Boston Naming Test', 'fluencia verbal', 'disartria']
  },
{
    term: 'Apraxia',
    aliases: ['apraxia ideomotora', 'apraxia ideatoria', 'apraxia constructiva'],
    definition: 'La apraxia es la incapacidad de realizar movimientos aprendidos a pesar de tener la capacidad motora y la comprensiÃ³n intactas. Tipos: ideomotora (incapacidad de realizar gestos a la orden), ideatoria (incapacidad de usar objetos), constructiva (incapacidad de dibujar/copiar), del vestido, bucofacial.',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'Frecuente en demencias (Alzheimer) y lesiones parietales. La apraxia ideomotora se evalÃºa con gestos a la orden (saludar, peinarse). La apraxia constructiva con dibujo/copia (reloj, figura de Rey).' },
      { context: 'NeurologÃ­a', text: 'Se asocia a lesiones en el lÃ³bulo parietal (generalmente izquierdo). La apraxia del vestido se asocia a lesiones del hemisferio derecho.' }
    ],
    related: ['demencia', 'Alzheimer', 'praxias', 'dibujo del reloj', 'Figura de Rey']
  },
{
    term: 'Agnosia',
    aliases: ['prosopagnosia', 'agnosia visual', 'agnosia auditiva'],
    definition: 'La agnosia es la incapacidad de reconocer estÃ­mulos sensoriales a pesar de tener la sensaciÃ³n intacta. Tipos: visual (prosopagnosia, agnosia de objetos, agnosia de colores), auditiva (agnosia auditiva, sordera verbal), tÃ¡ctil (astereognosia).',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'La prosopagnosia es la incapacidad de reconocer caras. La agnosia de objetos afecta el reconocimiento de objetos. Se evalÃºa con pruebas de reconocimiento (Boston Naming Test, Hooper Visual Organization Test).' },
      { context: 'NeurologÃ­a', text: 'Causada por lesiones en las Ã¡reas de asociaciÃ³n (temporal, parietal, occipital). Frecuente en demencias y lesiones cerebrales focales.' }
    ],
    related: ['prosopagnosia', 'demencia', 'reconocimiento', 'Boston Naming Test']
  },
{
    term: 'Delirio',
    aliases: ['idea delirante', 'delirio persecutorio', 'delirio de grandeza'],
    definition: 'El delirio es una creencia falsa, fija e inamovible que no se corresponde con la realidad y que no se modifica con la evidencia o el razonamiento. Es un sÃ­ntoma de psicosis.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Tipos: persecutorio (ser perseguido), de grandeza (ser importante), de referencia (que las cosas se refieren a uno), de control (ser controlado por fuerzas externas), nihilista (Cotard: estar muerto), de Capgras (impostores).' },
      { context: 'NeuropsicologÃ­a', text: 'Puede aparecer en demencias, delirium, lesiones cerebrales y trastornos psicÃ³ticos. Diferenciar de ideas sobrevaloradas y obsesiones.' }
    ],
    related: ['psicosis', 'esquizofrenia', 'alucinaciÃ³n', 'delirio de Capgras', 'delirio de Cotard', 'paranoia']
  },
{
    term: 'AlucinaciÃ³n',
    aliases: ['alucinaciones auditivas', 'alucinaciones visuales', 'alucinosis'],
    definition: 'La alucinaciÃ³n es una percepciÃ³n sin estÃ­mulo externo que el paciente vive como real. Puede ser auditiva, visual, tÃ¡ctil, olfatoria o gustativa. Es un sÃ­ntoma de psicosis.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Las alucinaciones auditivas son las mÃ¡s frecuentes en esquizofrenia (voces que comentan o dan Ã³rdenes). Las visuales son mÃ¡s frecuentes en delirium y demencias. Las tÃ¡ctiles en abstinencia alcohÃ³lica.' },
      { context: 'NeurologÃ­a', text: 'Diferenciar de ilusiones (distorsiÃ³n de un estÃ­mulo real) y pseudoalucinaciones (percepciÃ³n sin estÃ­mulo pero reconocida como irreal). Evaluar con la entrevista clÃ­nica.' }
    ],
    related: ['psicosis', 'esquizofrenia', 'delirio', 'delirium', 'ilusiÃ³n']
  },
{
    term: 'Delirium',
    aliases: ['delirium', 'sÃ­ndrome confusional agudo', 'confusiÃ³n'],
    definition: 'El delirium es un sÃ­ndrome neuropsiquiÃ¡trico agudo caracterizado por alteraciÃ³n de la conciencia, atenciÃ³n y cogniciÃ³n, con inicio sÃºbito y curso fluctuante. Es una urgencia mÃ©dica.',
    senses: [
      { context: 'NeuropsicologÃ­a', text: 'Causas: infecciones, medicamentos, alcohol/drogas, alteraciones metabÃ³licas, hipoxia. Se evalÃºa con el algoritmo CAM (Confusion Assessment Method) y la escala de Glasgow. Reversible si se trata la causa.' },
      { context: 'GeriatrÃ­a', text: 'Muy frecuente en adultos mayores hospitalizados. Factores de riesgo: edad avanzada, demencia previa, polifarmacia, privaciÃ³n sensorial. PrevenciÃ³n: orientaciÃ³n, movilizaciÃ³n, hidrataciÃ³n.' }
    ],
    related: ['confusiÃ³n', 'demencia', 'CAM', 'Glasgow', 'urgencia mÃ©dica']
  },
{
    term: 'TEA',
    aliases: ['autismo', 'trastorno del espectro autista', 'autismo infantil'],
    definition: 'El TEA es un trastorno del neurodesarrollo caracterizado por dÃ©ficits en comunicaciÃ³n e interacciÃ³n social, y patrones restrictivos y repetitivos de comportamiento, intereses o actividades.',
    senses: [
      { context: 'Neurodesarrollo', text: 'Espectro de gravedad (niveles 1â3). EvaluaciÃ³n: ADOS-2, ADI-R, M-CHAT. IntervenciÃ³n: ABA, TEACCH, PECS, terapia ocupacional, logopedia.' },
      { context: 'ClÃ­nico', text: 'Los sÃ­ntomas se manifiestan en la primera infancia. Incluyen dificultad en la atenciÃ³n conjunta, juego simbÃ³lico, comunicaciÃ³n verbal y no verbal, y rutinas rÃ­gidas.' }
    ],
    related: ['autismo', 'M-CHAT', 'ADOS-2', 'comunicaciÃ³n social', 'atenciÃ³n compartida']
  },
{
    term: 'Insomnio',
    aliases: ['insomnio crÃ³nico', 'insomnio de conciliaciÃ³n', 'insomnio de mantenimiento'],
    definition: 'El insomnio es la dificultad para iniciar, mantener o consolidar el sueÃ±o, que se acompaÃ±a de malestar diurno y deterioro del funcionamiento. Puede ser agudo (<3 meses) o crÃ³nico (â¥3 meses).',
    senses: [
      { context: 'Salud mental', text: 'El insomnio crÃ³nico afecta a un 10â15% de la poblaciÃ³n. Causas: estrÃ©s, ansiedad, depresiÃ³n, malos hÃ¡bitos de sueÃ±o, medicamentos. Tratamiento de primera lÃ­nea: CBT-I (terapia cognitivo-conductual para el insomnio).' },
      { context: 'Medicina del sueÃ±o', text: 'Se evalÃºa con PSQI, ISI, diario del sueÃ±o. Diferenciar de otras alteraciones del sueÃ±o (apnea, piernas inquietas, parasomnias). La higiene del sueÃ±o es el primer paso.' }
    ],
    related: ['sueÃ±o', 'PSQI', 'ISI', 'CBT-I', 'apnea del sueÃ±o', 'ansiedad']
  },
{
    term: 'Psicosis',
    aliases: ['trastorno psicÃ³tico', 'sÃ­ndrome psicÃ³tico', 'brotes psicÃ³ticos'],
    definition: 'La psicosis es un sÃ­ndrome caracterizado por la pÃ©rdida de contacto con la realidad, manifestada por delirios, alucinaciones, desorganizaciÃ³n del pensamiento y conducta. Puede ser aguda o crÃ³nica.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Causas: esquizofrenia, trastorno bipolar, depresiÃ³n mayor con sÃ­ntomas psicÃ³ticos, delirium, demencias, consumo de sustancias, trastornos mÃ©dicos. El tratamiento incluye antipsicÃ³ticos.' },
      { context: 'NeuropsicologÃ­a', text: 'La psicosis puede aparecer en enfermedades neurolÃ³gicas (epilepsia del lÃ³bulo temporal, tumores, ictus). La evaluaciÃ³n neuropsicolÃ³gica ayuda a diferenciar causas.' }
    ],
    related: ['esquizofrenia', 'delirio', 'alucinaciÃ³n', 'PANSS', 'BPRS', 'antipsicÃ³ticos']
  },
{
    term: 'Trauma',
    aliases: ['TEPT', 'trastorno de estrÃ©s postraumÃ¡tico', 'trauma psicolÃ³gico'],
    definition: 'El trauma psicolÃ³gico es la respuesta emocional y psicolÃ³gica a un evento o serie de eventos que son abrumadores, aterradores o peligrosos. Puede causar TEPT, trastorno de estrÃ©s agudo o alteraciones del apego.',
    senses: [
      { context: 'Salud mental', text: 'El TEPT se caracteriza por intrusiÃ³n (recuerdos, pesadillas, flashbacks), evitaciÃ³n, alteraciones cognitivas y del estado de Ã¡nimo, y alteraciones de la activaciÃ³n y reactividad. Se evalÃºa con PCL-5 y CAPS-5.' },
      { context: 'NeuropsicologÃ­a', text: 'El trauma afecta la amÃ­gdala, el hipocampo y la corteza prefrontal. El tratamiento incluye EMDR, terapia de exposiciÃ³n prolongada, CBT para trauma.' }
    ],
    related: ['TEPT', 'PCL-5', 'CAPS-5', 'EMDR', 'flashback', 'hipervigilancia']
  },
{
    term: 'AdicciÃ³n',
    aliases: ['dependencia', 'abuso de sustancias', 'trastorno por uso de sustancias'],
    definition: 'La adicciÃ³n es un trastorno crÃ³nico del cerebro caracterizado por la bÃºsqueda y el consumo compulsivo de una sustancia o la realizaciÃ³n de una conducta a pesar de las consecuencias negativas. Incluye tolerancia, abstinencia y craving.',
    senses: [
      { context: 'Neurociencia', text: 'Se asocia a alteraciones en el sistema de recompensa (dopamina, nÃºcleo accumbens). Los circuitos de control ejecutivo (corteza prefrontal) se ven comprometidos.' },
      { context: 'ClÃ­nico', text: 'Se evalÃºa con AUDIT (alcohol), DAST (drogas), FagerstrÃ¶m (tabaco), ASSIST (OMS). El tratamiento incluye desintoxicaciÃ³n, terapia de sustituciÃ³n, TCC, entrevista motivacional.' }
    ],
    related: ['tolerancia', 'abstinencia', 'craving', 'AUDIT', 'DAST', 'FagerstrÃ¶m', 'desintoxicaciÃ³n']
  },
{
    term: 'Manía',
    aliases: ['mania', 'episodio maníaco', 'hipomanía', 'hipomaniaco'],
    definition: 'La manía es un estado de ánimo elevado, expansivo o irritable, acompañado de aumento de la energía, la actividad y la verborrea, que dura al menos una semana y causa deterioro funcional significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se caracteriza por autoestima grandiosa, disminución de la necesidad de sueño, verborrea, fuga de ideas, distractibilidad, aumento de la actividad dirigida a objetivos y conductas de riesgo. Es el polo opuesto de la depresión en el trastorno bipolar.' },
      { context: 'Clínico', text: 'La hipomanía es una forma más leve que no causa deterioro funcional grave. Se evalúa con YMRS. El tratamiento incluye estabilizadores del ánimo (litio, valproato) y antipsicóticos.' }
    ],
    related: ['trastorno bipolar', 'hipomanía', 'YMRS', 'litio', 'estabilizadores del ánimo']
  },
{
    term: 'Trastorno bipolar',
    aliases: ['bipolaridad', 'trastorno bipolar I', 'trastorno bipolar II', 'ciclotimia'],
    definition: 'El trastorno bipolar es un trastorno del estado de ánimo caracterizado por la alternancia de episodios maníacos (o hipomaníacos) y depresivos, con períodos de eutimia (estado de ánimo normal) entre ellos.',
    senses: [
      { context: 'Psiquiatría', text: 'Tipo I: al menos un episodio maníaco. Tipo II: al menos un episodio hipomaníaco y uno depresivo mayor. Ciclotimia: fluctuaciones crónicas del ánimo. Se evalúa con MDQ y YMRS.' },
      { context: 'Clínico', text: 'El tratamiento incluye estabilizadores del ánimo (litio, valproato, lamotrigina), antipsicóticos atípicos y psicoterapia (TCC, psicoeducación). El litio es el tratamiento de primera línea.' }
    ],
    related: ['manía', 'hipomanía', 'depresión', 'MDQ', 'YMRS', 'litio', 'estabilizadores del ánimo']
  },
{
    term: 'Trastorno de ansiedad generalizada',
    aliases: ['TAG', 'ansiedad generalizada', 'ansiedad crÃ³nica'],
    definition: 'El trastorno de ansiedad generalizada (TAG) se caracteriza por preocupaciÃ³n excesiva e incontrolable sobre diversos aspectos de la vida (trabajo, salud, familia, finanzas) que persiste durante al menos 6 meses y se acompaÃ±a de sÃ­ntomas somÃ¡ticos (tensiÃ³n muscular, fatiga, irritabilidad, problemas de sueÃ±o).',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Es el trastorno de ansiedad mÃ¡s frecuente. Se evalÃºa con GAD-7. El tratamiento incluye ISRS, IRSN, TCC y tÃ©cnicas de relajaciÃ³n.' },
      { context: 'ClÃ­nico', text: 'Se diferencia de la ansiedad situacional por su cronicidad y generalizaciÃ³n. Frecuente comorbilidad con depresiÃ³n.' }
    ],
    related: ['ansiedad', 'GAD-7', 'preocupaciÃ³n', 'ISRS', 'TCC']
  },
{
    term: 'Trastorno de pÃ¡nico',
    aliases: ['pÃ¡nico', 'ataque de pÃ¡nico', 'crisis de pÃ¡nico', 'trastorno de angustia'],
    definition: 'El trastorno de pÃ¡nico se caracteriza por ataques de pÃ¡nico recurrentes e inesperados: episodios sÃºbitos de miedo intenso con sÃ­ntomas fÃ­sicos (palpitaciones, sudoraciÃ³n, temblor, sensaciÃ³n de ahogo, dolor torÃ¡cico, nÃ¡useas, mareo) que alcanzan su pico en minutos.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'El miedo a tener mÃ¡s ataques (ansiedad anticipatoria) y la evitaciÃ³n de situaciones donde ocurrieron ataques (agorafobia) son comunes. Se evalÃºa con PAS y BAI.' },
      { context: 'ClÃ­nico', text: 'Los ataques de pÃ¡nico tambiÃ©n pueden ocurrir en otros trastornos (depresiÃ³n, TEPT, fobias). El tratamiento incluye ISRS, TCC con exposiciÃ³n interoceptiva.' }
    ],
    related: ['ansiedad', 'agorafobia', 'BAI', 'PAS', 'ISRS', 'exposiciÃ³n']
  },
{
    term: 'Agorafobia',
    aliases: ['agorafobia', 'miedo a espacios abiertos', 'miedo a multitudes'],
    definition: 'La agorafobia es el miedo o la ansiedad intensa en situaciones donde escapar podrÃ­a ser difÃ­cil o la ayuda no estarÃ­a disponible (espacios abiertos, multitudes, transporte pÃºblico, fuera de casa).',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Frecuentemente se desarrolla despuÃ©s de ataques de pÃ¡nico. El paciente evita situaciones temidas, lo que puede llevar a no salir de casa. Se evalÃºa con PAS.' },
      { context: 'ClÃ­nico', text: 'El tratamiento incluye TCC con exposiciÃ³n gradual a las situaciones temidas. Los ISRS son eficaces como tratamiento farmacolÃ³gico.' }
    ],
    related: ['pÃ¡nico', 'ansiedad', 'evitaciÃ³n', 'PAS', 'exposiciÃ³n']
  },
{
    term: 'Fobia especÃ­fica',
    aliases: ['fobia', 'fobia simple', 'miedo irracional'],
    definition: 'La fobia especÃ­fica es el miedo o la ansiedad intensa y persistente ante un objeto o situaciÃ³n especÃ­fica (animales, alturas, sangre, inyecciones, etc.) que provoca evitaciÃ³n y deterioro funcional.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Los subtipos incluyen: animal, entorno natural, sangre-inyecciÃ³n-daÃ±o, situacional y otro. Se evalÃºa con la entrevista clÃ­nica y escalas de miedo. El tratamiento de elecciÃ³n es la exposiciÃ³n gradual.' },
      { context: 'ClÃ­nico', text: 'Las fobias especÃ­ficas son muy frecuentes (prevalencia del 7â9%). La exposiciÃ³n in vivo es el tratamiento mÃ¡s eficaz.' }
    ],
    related: ['ansiedad', 'exposiciÃ³n', 'evitaciÃ³n', 'fobia social']
  },
{
    term: 'Ansiedad social',
    aliases: ['fobia social', 'trastorno de ansiedad social', 'miedo a la evaluaciÃ³n'],
    definition: 'La ansiedad social (fobia social) es el miedo o la ansiedad intensa ante situaciones sociales en las que el individuo puede ser evaluado o escrutado por otros, con temor a ser humillado o rechazado.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Se manifiesta con sÃ­ntomas fÃ­sicos (rubor, temblor, sudoraciÃ³n) y conductas de evitaciÃ³n (no hablar en pÃºblico, evitar reuniones). Se evalÃºa con LSAS. El tratamiento incluye TCC con exposiciÃ³n y ISRS.' },
      { context: 'ClÃ­nico', text: 'Puede ser generalizada (miedo a la mayorÃ­a de situaciones sociales) o especÃ­fica (miedo a una sola situaciÃ³n, como hablar en pÃºblico). Frecuente comorbilidad con depresiÃ³n.' }
    ],
    related: ['ansiedad', 'fobia', 'LSAS', 'exposiciÃ³n', 'ISRS']
  },
{
    term: 'TOC',
    aliases: ['trastorno obsesivo-compulsivo', 'obsesiones', 'compulsiones', 'trastorno obsesivo compulsivo'],
    definition: 'El trastorno obsesivo-compulsivo (TOC) se caracteriza por obsesiones (pensamientos, imÃ¡genes o impulsos recurrentes e intrusivos) y compulsiones (conductas o actos mentales repetitivos que el individuo se siente impulsado a realizar para reducir la ansiedad).',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Las obsesiones mÃ¡s frecuentes: contaminaciÃ³n, dudas, orden/simetrÃ­a, agresivas, sexuales, religiosas. Las compulsiones: lavado, verificaciÃ³n, orden, contar, neutralizaciÃ³n. Se evalÃºa con Y-BOCS y OCI-R.' },
      { context: 'ClÃ­nico', text: 'El tratamiento de primera lÃ­nea es la TCC con exposiciÃ³n y prevenciÃ³n de respuesta (ERP). Los ISRS son eficaces como tratamiento farmacolÃ³gico. El TOC es crÃ³nico y requiere seguimiento a largo plazo.' }
    ],
    related: ['obsesiones', 'compulsiones', 'Y-BOCS', 'OCI-R', 'ERP', 'ISRS']
  },
{
    term: 'TEPT',
    aliases: ['trastorno de estrÃ©s postraumÃ¡tico', 'estrÃ©s postraumÃ¡tico', 'trastorno por estrÃ©s postraumÃ¡tico'],
    definition: 'El TEPT es un trastorno que se desarrolla despuÃ©s de la exposiciÃ³n a un evento traumÃ¡tico (muerte, lesiÃ³n grave, violencia sexual). Se caracteriza por intrusiÃ³n (recuerdos, pesadillas, flashbacks), evitaciÃ³n, alteraciones cognitivas y del estado de Ã¡nimo, y alteraciones de la activaciÃ³n y reactividad.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Los sÃ­ntomas persisten mÃ¡s de 1 mes y causan deterioro funcional. Se evalÃºa con PCL-5 y CAPS-5. El tratamiento incluye TCC para trauma, EMDR, terapia de exposiciÃ³n prolongada.' },
      { context: 'NeuropsicologÃ­a', text: 'El trauma afecta la amÃ­gdala, el hipocampo y la corteza prefrontal. El tratamiento farmacolÃ³gico incluye ISRS (sertralina, paroxetina) y prazosina para pesadillas.' }
    ],
    related: ['trauma', 'PCL-5', 'CAPS-5', 'EMDR', 'flashback', 'hipervigilancia', 'intrusiÃ³n']
  },
{
    term: 'Trastorno de estrÃ©s agudo',
    aliases: ['estrÃ©s agudo', 'TEA', 'trastorno por estrÃ©s agudo'],
    definition: 'El trastorno de estrÃ©s agudo (TEA) es una respuesta a un evento traumÃ¡tico que dura entre 3 dÃ­as y 1 mes. Los sÃ­ntomas son similares al TEPT (intrusiÃ³n, evitaciÃ³n, alteraciones del estado de Ã¡nimo, activaciÃ³n) pero de duraciÃ³n mÃ¡s corta.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Si los sÃ­ntomas persisten mÃ¡s de 1 mes, se reclasifica como TEPT. La intervenciÃ³n temprana (primeros auxilios psicolÃ³gicos, CBT para trauma) puede prevenir la cronificaciÃ³n.' },
      { context: 'ClÃ­nico', text: 'Es una respuesta normal a un evento anormal. No todos los que experimentan un trauma desarrollan TEA o TEPT. Los factores de riesgo incluyen trauma previo, falta de apoyo social y disociaciÃ³n peritraumÃ¡tica.' }
    ],
    related: ['trauma', 'TEPT', 'estrÃ©s', 'primeros auxilios psicolÃ³gicos', 'intervenciÃ³n en crisis']
  },
{
    term: 'Trastorno de adaptaciÃ³n',
    aliases: ['trastorno adaptativo', 'reacciÃ³n de ajuste', 'trastorno de ajuste'],
    definition: 'El trastorno de adaptaciÃ³n es una respuesta emocional o conductual a un estresor identificable (divorcio, pÃ©rdida de trabajo, enfermedad) que causa malestar significativo y deterioro funcional, pero que no cumple criterios para otro trastorno.',
    senses: [
      { context: 'PsiquiatrÃ­a', text: 'Los sÃ­ntomas aparecen dentro de los 3 meses siguientes al estresor y remiten dentro de los 6 meses tras su desapariciÃ³n. Subtipos: con estado de Ã¡nimo deprimido, con ansiedad, mixto, con alteraciÃ³n de la conducta.' },
      { context: 'ClÃ­nico', text: 'Es uno de los diagnÃ³sticos mÃ¡s frecuentes en atenciÃ³n primaria. El tratamiento incluye psicoterapia breve, apoyo social y, en algunos casos, ansiolÃ­ticos a corto plazo.' }
    ],
    related: ['estrÃ©s', 'depresiÃ³n', 'ansiedad', 'duelo', 'psicoterapia breve']
  },
  // ---- Trastornos del estado de ánimo ----
  {
    term: 'Manía',
    aliases: ['mania', 'episodio maníaco', 'hipomanía', 'hipomaniaco'],
    definition: 'La manía es un estado de ánimo elevado, expansivo o irritable, acompañado de aumento de la energía, la actividad y la verborrea, que dura al menos una semana y causa deterioro funcional significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se caracteriza por autoestima grandiosa, disminución de la necesidad de sueño, verborrea, fuga de ideas, distractibilidad, aumento de la actividad dirigida a objetivos y conductas de riesgo. Es el polo opuesto de la depresión en el trastorno bipolar.' },
      { context: 'Clínico', text: 'La hipomanía es una forma más leve que no causa deterioro funcional grave. Se evalúa con YMRS. El tratamiento incluye estabilizadores del ánimo (litio, valproato) y antipsicóticos.' }
    ],
    related: ['trastorno bipolar', 'hipomanía', 'YMRS', 'litio', 'estabilizadores del ánimo']
  },
  {
    term: 'Trastorno bipolar',
    aliases: ['bipolaridad', 'trastorno bipolar I', 'trastorno bipolar II', 'ciclotimia'],
    definition: 'El trastorno bipolar es un trastorno del estado de ánimo caracterizado por la alternancia de episodios maníacos (o hipomaníacos) y depresivos, con períodos de eutimia (estado de ánimo normal) entre ellos.',
    senses: [
      { context: 'Psiquiatría', text: 'Tipo I: al menos un episodio maníaco. Tipo II: al menos un episodio hipomaníaco y uno depresivo mayor. Ciclotimia: fluctuaciones crónicas del ánimo. Se evalúa con MDQ y YMRS.' },
      { context: 'Clínico', text: 'El tratamiento incluye estabilizadores del ánimo (litio, valproato, lamotrigina), antipsicóticos atípicos y psicoterapia (TCC, psicoeducación). El litio es el tratamiento de primera línea.' }
    ],
    related: ['manía', 'hipomanía', 'depresión', 'MDQ', 'YMRS', 'litio', 'estabilizadores del ánimo']
  },
  {
    term: 'Distimia',
    aliases: ['trastorno depresivo persistente', 'distimia', 'depresión crónica'],
    definition: 'La distimia (trastorno depresivo persistente) es una forma crónica de depresión de menor intensidad pero mayor duración (al menos 2 años en adultos, 1 año en niños/adolescentes), con síntomas depresivos presentes la mayoría de los días.',
    senses: [
      { context: 'Psiquiatría', text: 'Se caracteriza por estado de ánimo deprimido, baja autoestima, fatiga, desesperanza, dificultad para concentrarse y problemas de sueño/apetito. Menos grave que la depresión mayor pero más crónica.' },
      { context: 'Clínico', text: 'El tratamiento incluye ISRS, TCC y terapia interpersonal. Frecuente comorbilidad con depresión mayor (doble depresión).' }
    ],
    related: ['depresión', 'depresión mayor', 'trastorno depresivo persistente', 'ISRS', 'TCC']
  },
  {
    term: 'Depresión postparto',
    aliases: ['depresión perinatal', 'depresión puerperal', 'depresión posparto'],
    definition: 'La depresión postparto es un episodio depresivo mayor que ocurre durante el embarazo o en las primeras semanas/meses después del parto. Se caracteriza por tristeza, ansiedad, fatiga, cambios en el sueño y el apetito, y dificultad para vincularse con el bebé.',
    senses: [
      { context: 'Psiquiatría', text: 'Afecta al 10-15% de las mujeres. Se evalúa con la Escala de Depresión Postparto de Edimburgo (EPDS). El tratamiento incluye ISRS, TCC y apoyo social.' },
      { context: 'Clínico', text: 'Diferenciar del "baby blues" (transitorio, 2 semanas) y de la psicosis puerperal (emergencia). El riesgo de suicidio y de daño al bebé requiere evaluación urgente.' }
    ],
    related: ['depresión', 'EPDS', 'psicosis puerperal', 'ISRS', 'TCC']
  },
  {
    term: 'Trastorno de pánico',
    aliases: ['pánico', 'ataque de pánico', 'crisis de pánico', 'trastorno de angustia'],
    definition: 'El trastorno de pánico se caracteriza por ataques de pánico recurrentes e inesperados: episodios súbitos de miedo intenso con síntomas físicos (palpitaciones, sudoración, temblor, sensación de ahogo, dolor torácico, náuseas, mareo) que alcanzan su pico en minutos.',
    senses: [
      { context: 'Psiquiatría', text: 'El miedo a tener más ataques (ansiedad anticipatoria) y la evitación de situaciones donde ocurrieron ataques (agorafobia) son comunes. Se evalúa con PAS y BAI.' },
      { context: 'Clínico', text: 'Los ataques de pánico también pueden ocurrir en otros trastornos (depresión, TEPT, fobias). El tratamiento incluye ISRS, TCC con exposición interoceptiva.' }
    ],
    related: ['ansiedad', 'agorafobia', 'BAI', 'PAS', 'ISRS', 'exposición']
  },
  {
    term: 'Agorafobia',
    aliases: ['agorafobia', 'miedo a espacios abiertos', 'miedo a multitudes'],
    definition: 'La agorafobia es el miedo o la ansiedad intensa en situaciones donde escapar podría ser difícil o la ayuda no estaría disponible (espacios abiertos, multitudes, transporte público, fuera de casa).',
    senses: [
      { context: 'Psiquiatría', text: 'Frecuentemente se desarrolla después de ataques de pánico. El paciente evita situaciones temidas, lo que puede llevar a no salir de casa. Se evalúa con PAS.' },
      { context: 'Clínico', text: 'El tratamiento incluye TCC con exposición gradual a las situaciones temidas. Los ISRS son eficaces como tratamiento farmacológico.' }
    ],
    related: ['pánico', 'ansiedad', 'evitación', 'PAS', 'exposición']
  },
  {
    term: 'Fobia específica',
    aliases: ['fobia', 'fobia simple', 'miedo irracional'],
    definition: 'La fobia específica es el miedo o la ansiedad intensa y persistente ante un objeto o situación específica (animales, alturas, sangre, inyecciones, etc.) que provoca evitación y deterioro funcional.',
    senses: [
      { context: 'Psiquiatría', text: 'Los subtipos incluyen: animal, entorno natural, sangre-inyección-daño, situacional y otro. Se evalúa con la entrevista clínica y escalas de miedo. El tratamiento de elección es la exposición gradual.' },
      { context: 'Clínico', text: 'Las fobias específicas son muy frecuentes (prevalencia del 7–9%). La exposición in vivo es el tratamiento más eficaz.' }
    ],
    related: ['ansiedad', 'exposición', 'evitación', 'fobia social']
  },
  {
    term: 'Ansiedad social',
    aliases: ['fobia social', 'trastorno de ansiedad social', 'miedo a la evaluación'],
    definition: 'La ansiedad social (fobia social) es el miedo o la ansiedad intensa ante situaciones sociales en las que el individuo puede ser evaluado o escrutado por otros, con temor a ser humillado o rechazado.',
    senses: [
      { context: 'Psiquiatría', text: 'Se manifiesta con síntomas físicos (rubor, temblor, sudoración) y conductas de evitación (no hablar en público, evitar reuniones). Se evalúa con LSAS. El tratamiento incluye TCC con exposición y ISRS.' },
      { context: 'Clínico', text: 'Puede ser generalizada (miedo a la mayoría de situaciones sociales) o específica (miedo a una sola situación, como hablar en público). Frecuente comorbilidad con depresión.' }
    ],
    related: ['ansiedad', 'fobia', 'LSAS', 'exposición', 'ISRS']
  },
  {
    term: 'TOC',
    aliases: ['trastorno obsesivo-compulsivo', 'obsesiones', 'compulsiones', 'trastorno obsesivo compulsivo'],
    definition: 'El trastorno obsesivo-compulsivo (TOC) se caracteriza por obsesiones (pensamientos, imágenes o impulsos recurrentes e intrusivos) y compulsiones (conductas o actos mentales repetitivos que el individuo se siente impulsado a realizar para reducir la ansiedad).',
    senses: [
      { context: 'Psiquiatría', text: 'Las obsesiones más frecuentes: contaminación, dudas, orden/simetría, agresivas, sexuales, religiosas. Las compulsiones: lavado, verificación, orden, contar, neutralización. Se evalúa con Y-BOCS y OCI-R.' },
      { context: 'Clínico', text: 'El tratamiento de primera línea es la TCC con exposición y prevención de respuesta (ERP). Los ISRS son eficaces como tratamiento farmacológico. El TOC es crónico y requiere seguimiento a largo plazo.' }
    ],
    related: ['obsesiones', 'compulsiones', 'Y-BOCS', 'OCI-R', 'ERP', 'ISRS']
  },
  {
    term: 'TEPT',
    aliases: ['trastorno de estrés postraumático', 'estrés postraumático', 'trastorno por estrés postraumático'],
    definition: 'El TEPT es un trastorno que se desarrolla después de la exposición a un evento traumático (muerte, lesión grave, violencia sexual). Se caracteriza por intrusión (recuerdos, pesadillas, flashbacks), evitación, alteraciones cognitivas y del estado de ánimo, y alteraciones de la activación y reactividad.',
    senses: [
      { context: 'Psiquiatría', text: 'Los síntomas persisten más de 1 mes y causan deterioro funcional. Se evalúa con PCL-5 y CAPS-5. El tratamiento incluye TCC para trauma, EMDR, terapia de exposición prolongada.' },
      { context: 'Neuropsicología', text: 'El trauma afecta la amígdala, el hipocampo y la corteza prefrontal. El tratamiento farmacológico incluye ISRS (sertralina, paroxetina) y prazosina para pesadillas.' }
    ],
    related: ['trauma', 'PCL-5', 'CAPS-5', 'EMDR', 'flashback', 'hipervigilancia', 'intrusión']
  },
  {
    term: 'Anorexia nerviosa',
    aliases: ['anorexia', 'anorexia nerviosa', 'anorexia mental'],
    definition: 'La anorexia nerviosa es un trastorno alimentario caracterizado por restricción de la ingesta energética, miedo intenso a ganar peso y alteración de la percepción de la imagen corporal. Se divide en subtipo restrictivo y subtipo con atracones/purgas.',
    senses: [
      { context: 'Psiquiatría', text: 'Los criterios diagnósticos incluyen: IMC < 18.5, miedo intenso a ganar peso, alteración de la imagen corporal, amenorrea (en mujeres). Se evalúa con EDE-Q, BITE. Tratamiento: nutrición, TCC, terapia familiar.' },
      { context: 'Clínico', text: 'Es el trastorno mental con mayor mortalidad. Frecuente en adolescentes y mujeres jóvenes. Requiere evaluación médica (electrolitos, ECG) y nutricional.' }
    ],
    related: ['TCA', 'bulimia', 'EDE-Q', 'BITE', 'imagen corporal', 'restricción']
  },
  {
    term: 'Bulimia nerviosa',
    aliases: ['bulimia', 'bulimia nerviosa'],
    definition: 'La bulimia nerviosa se caracteriza por episodios recurrentes de atracones (ingesta de grandes cantidades de comida con sensación de pérdida de control) seguidos de conductas compensatorias inapropiadas (vómitos, laxantes, diuréticos, ejercicio excesivo, ayuno).',
    senses: [
      { context: 'Psiquiatría', text: 'Los atracones y las purgas ocurren al menos 1 vez por semana durante 3 meses. El peso suele ser normal o ligeramente elevado. Se evalúa con EDE-Q y BITE. Tratamiento: TCC, ISRS (fluoxetina).' },
      { context: 'Clínico', text: 'Las complicaciones médicas incluyen erosión dental, hipopotasemia, arritmias, rotura gástrica. La TCC es el tratamiento de primera línea.' }
    ],
    related: ['TCA', 'anorexia', 'atracones', 'purgas', 'EDE-Q', 'BITE', 'fluoxetina']
  },
  {
    term: 'Trastorno por atracón',
    aliases: ['atracones', 'trastorno por atracón', 'binge eating'],
    definition: 'El trastorno por atracón se caracteriza por episodios recurrentes de atracones (ingesta de grandes cantidades de comida con sensación de pérdida de control) sin conductas compensatorias inapropiadas. Causa malestar significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Los atracones ocurren al menos 1 vez por semana durante 3 meses. Se asocia a obesidad. Se evalúa con EDE-Q. Tratamiento: TCC, terapia interpersonal, ISRS.' },
      { context: 'Clínico', text: 'Es el trastorno alimentario más frecuente. Frecuente comorbilidad con depresión y ansiedad. El tratamiento incluye TCC y manejo del peso.' }
    ],
    related: ['TCA', 'atracones', 'EDE-Q', 'obesidad', 'TCC']
  },
  {
    term: 'Trastorno límite de la personalidad',
    aliases: ['borderline', 'TLP', 'trastorno límite', 'trastorno de personalidad límite'],
    definition: 'El trastorno límite de la personalidad (TLP) se caracteriza por inestabilidad en las relaciones interpersonales, la autoimagen y los afectos, e impulsividad marcada. Incluye miedo al abandono, autolesión, vacío crónico e ira intensa.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento de primera línea es la DBT (Terapia Dialéctico-Conductual) de Linehan. También se usan TCC, terapia de esquemas y psicodinámica.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión, TEPT, trastornos de alimentación y abuso de sustancias. El riesgo de suicidio es alto.' }
    ],
    related: ['TLP', 'borderline', 'DBT', 'autolesión', 'inestabilidad emocional', 'MCMI-IV']
  },
  {
    term: 'Trastorno narcisista de la personalidad',
    aliases: ['narcisismo', 'trastorno narcisista', 'personalidad narcisista'],
    definition: 'El trastorno narcisista de la personalidad se caracteriza por un patrón de grandiosidad, necesidad de admiración y falta de empatía. Incluye sentido de importancia exagerada, fantasías de éxito ilimitado, creencia de ser especial/único, explotación interpersonal.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV, NPI (Narcissistic Personality Inventory). El tratamiento es difícil; la terapia de esquemas y la TCC han mostrado resultados.' },
      { context: 'Clínico', text: 'Se distingue el narcisismo grandioso (arrogante, dominante) del vulnerable (hipersensible, vergonzoso). Frecuente comorbilidad con depresión y abuso de sustancias.' }
    ],
    related: ['narcisismo', 'grandiosidad', 'MCMI-IV', 'trastorno de personalidad', 'empatía']
  },
  {
    term: 'Trastorno antisocial de la personalidad',
    aliases: ['antisocial', 'trastorno antisocial', 'psicopatía', 'sociopatía'],
    definition: 'El trastorno antisocial de la personalidad se caracteriza por un patrón de desprecio y violación de los derechos de los demás. Incluye: engaño, impulsividad, irritabilidad/agresividad, irresponsabilidad, falta de remordimiento.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV, PCL-R (psicopatía). El tratamiento es difícil; la terapia conductual y la prevención de recaídas son las principales intervenciones.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con abuso de sustancias, TDAH y trastornos del control de impulsos. Alto riesgo de conducta criminal.' }
    ],
    related: ['psicopatía', 'PCL-R', 'MCMI-IV', 'impulsividad', 'conducta antisocial']
  },
  {
    term: 'Trastorno histriónico de la personalidad',
    aliases: ['histriónico', 'histrionismo', 'personalidad histriónica'],
    definition: 'El trastorno histriónico de la personalidad se caracteriza por un patrón de emocionalidad excesiva y búsqueda de atención. Incluye: incomodidad cuando no es el centro de atención, interacciones seductoras, expresión emocional superficial y teatral, sugestionabilidad.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento incluye TCC y terapia psicodinámica. Frecuente comorbilidad con depresión y trastornos de ansiedad.' },
      { context: 'Clínico', text: 'Las relaciones interpersonales suelen ser superficiales y dramáticas. El paciente puede tener dificultad para mantener relaciones a largo plazo.' }
    ],
    related: ['histriónico', 'MCMI-IV', 'búsqueda de atención', 'emocionalidad excesiva']
  },
  {
    term: 'Trastorno obsesivo-compulsivo de la personalidad',
    aliases: ['TOCP', 'personalidad obsesiva', 'trastorno obsesivo-compulsivo de personalidad'],
    definition: 'El trastorno obsesivo-compulsivo de la personalidad (TOCP) se caracteriza por un patrón de preocupación por el orden, el perfeccionismo y el control mental e interpersonal, a expensas de la flexibilidad y la eficiencia.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. Se diferencia del TOC por la ausencia de obsesiones y compulsiones verdaderas. El tratamiento incluye TCC y terapia psicodinámica.' },
      { context: 'Clínico', text: 'El paciente es rígido, perfeccionista, controlador y tiene dificultad para delegar. Frecuente en profesionales de alto rendimiento.' }
    ],
    related: ['TOCP', 'perfeccionismo', 'control', 'MCMI-IV', 'TOC']
  },
  {
    term: 'Trastorno evitativo de la personalidad',
    aliases: ['evitativo', 'personalidad evitativa', 'trastorno evitativo'],
    definition: 'El trastorno evitativo de la personalidad se caracteriza por un patrón de inhibición social, sentimientos de inadecuación e hipersensibilidad a la evaluación negativa. El paciente evita interacciones sociales por miedo al rechazo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento incluye TCC con exposición gradual y terapia de esquemas. Frecuente comorbilidad con ansiedad social y depresión.' },
      { context: 'Clínico', text: 'Se diferencia de la fobia social por la mayor cronicidad y la presencia de sentimientos de inadecuación. El paciente desea relaciones pero las evita por miedo al rechazo.' }
    ],
    related: ['evitativo', 'ansiedad social', 'inadecuación', 'MCMI-IV', 'exposición']
  },
  {
    term: 'Trastorno dependiente de la personalidad',
    aliases: ['dependiente', 'personalidad dependiente', 'trastorno dependiente'],
    definition: 'El trastorno dependiente de la personalidad se caracteriza por un patrón de necesidad excesiva de ser cuidado, lo que lleva a conductas sumisas y de adhesión, y miedos a la separación.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento incluye TCC, terapia asertiva y terapia de esquemas. Frecuente comorbilidad con depresión y ansiedad.' },
      { context: 'Clínico', text: 'El paciente tiene dificultad para tomar decisiones, necesita que otros asuman responsabilidades, y tiene miedo a la separación. Frecuente en mujeres y en personas con enfermedades crónicas.' }
    ],
    related: ['dependiente', 'sumisión', 'MCMI-IV', 'asertividad', 'TCC']
  },
  {
    term: 'Trastorno esquizotípico de la personalidad',
    aliases: ['esquizotípico', 'personalidad esquizotípica', 'trastorno esquizotípico'],
    definition: 'El trastorno esquizotípico de la personalidad se caracteriza por un patrón de déficits sociales e interpersonales, distorsiones cognitivas y perceptivas, y comportamiento excéntrico. Incluye ideas de referencia, pensamiento mágico, percepciones inusuales, habla extraña.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. Se diferencia de la esquizofrenia por la ausencia de psicosis franca. El tratamiento incluye TCC y, en algunos casos, antipsicóticos atípicos.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión y ansiedad. El paciente suele ser solitario, con pocas relaciones cercanas y comportamiento excéntrico.' }
    ],
    related: ['esquizotípico', 'ideas de referencia', 'pensamiento mágico', 'MCMI-IV', 'esquizofrenia']
  },
  {
    term: 'Trastorno paranoide de la personalidad',
    aliases: ['paranoide', 'personalidad paranoide', 'trastorno paranoide'],
    definition: 'El trastorno paranoide de la personalidad se caracteriza por un patrón de desconfianza y suspicacia generalizada hacia los demás, interpretando sus motivos como maliciosos. Incluye sospecha de engaño, dudas sobre la lealtad, reticencia a confiar, lectura de significados ocultos.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento es difícil; la terapia cognitiva y la alianza terapéutica son fundamentales. Frecuente comorbilidad con depresión y ansiedad.' },
      { context: 'Clínico', text: 'El paciente es hipervigilante, rígido y tiene dificultad para perdonar. No presenta psicosis franca (delirios o alucinaciones). Diferenciar de la esquizofrenia paranoide.' }
    ],
    related: ['paranoide', 'desconfianza', 'sospecha', 'MCMI-IV', 'esquizofrenia paranoide']
  },
  {
    term: 'Trastorno esquizoide de la personalidad',
    aliases: ['esquizoide', 'personalidad esquizoide', 'trastorno esquizoide'],
    definition: 'El trastorno esquizoide de la personalidad se caracteriza por un patrón de desapego de las relaciones sociales y un rango restringido de expresión emocional. El paciente prefiere actividades solitarias, tiene pocos amigos cercanos y es indiferente a las críticas o elogios.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-II, MCMI-IV. El tratamiento es difícil; la terapia de apoyo y la TCC pueden ayudar. Frecuente comorbilidad con depresión.' },
      { context: 'Clínico', text: 'Se diferencia de la esquizofrenia por la ausencia de psicosis. Se diferencia del trastorno esquizotípico por la ausencia de distorsiones cognitivas y perceptivas.' }
    ],
    related: ['esquizoide', 'desapego social', 'MCMI-IV', 'esquizofrenia', 'esquizotípico']
  },
  {
    term: 'Trastorno de identidad disociativo',
    aliases: ['TID', 'trastorno de identidad disociativo', 'personalidad múltiple', 'trastorno de personalidad múltiple'],
    definition: 'El TID se caracteriza por la presencia de dos o más estados de personalidad distintos (alteraciones) que recurrentemente toman el control del comportamiento, acompañado de amnesia extensa. Generalmente asociado a trauma infantil severo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SCID-D (Structured Clinical Interview for Dissociative Disorders). El tratamiento incluye psicoterapia (integración de identidades), EMDR y tratamiento de trauma.' },
      { context: 'Clínico', text: 'Asociado a trauma infantil severo (abuso, negligencia). Frecuente comorbilidad con TEPT, depresión y trastornos de alimentación. Requiere tratamiento a largo plazo.' }
    ],
    related: ['disociación', 'TID', 'trauma', 'EMDR', 'amnesia', 'identidad']
  },
  {
    term: 'Despersonalización',
    aliases: ['despersonalización', 'desrealización', 'trastorno de despersonalización/desrealización'],
    definition: 'La despersonalización es la sensación de estar separado de uno mismo, como si se observara desde fuera (desrealización: el mundo parece irreal). El paciente mantiene el juicio de realidad intacto (sabe que es una sensación, no una realidad).',
    senses: [
      { context: 'Psiquiatría', text: 'Puede ocurrir en trastornos de ansiedad, depresión, TEPT, trastornos disociativos y en condiciones médicas (epilepsia del lóbulo temporal). Se evalúa con la escala CADSS (Clinician-Administered Dissociative States Scale).' },
      { context: 'Clínico', text: 'Las experiencias de despersonalización/desrealización son comunes en la población general (30–50%). Se convierten en trastorno cuando son persistentes y causan malestar significativo.' }
    ],
    related: ['disociación', 'desrealización', 'ansiedad', 'TEPT', 'CADSS']
  },
  {
    term: 'Trastorno negativista desafiante',
    aliases: ['negativista desafiante', 'TND', 'trastorno oposicionista desafiante'],
    definition: 'El trastorno negativista desafiante (TND) se caracteriza por un patrón de enfado/irritabilidad, argumentación/desafío y vindictividad hacia figuras de autoridad que dura al menos 6 meses y es más frecuente de lo esperado para la edad y el nivel de desarrollo.',
    senses: [
      { context: 'Psiquiatría infantil', text: 'Se manifiesta con berrinches, discusiones con adultos, desafío a reglas, molestia deliberada a otros, culpabilización de otros. Frecuente comorbilidad con TDAH y trastornos de ansiedad.' },
      { context: 'Clínico', text: 'El tratamiento incluye terapia conductual, entrenamiento de padres, TCC. La medicación se reserva para comorbilidades (TDAH, ansiedad).' }
    ],
    related: ['TND', 'TDAH', 'trastorno de conducta', 'conducta desafiante', 'terapia conductual']
  },
  {
    term: 'Trastorno de conducta',
    aliases: ['trastorno de conducta', 'conducta disocial', 'trastorno disocial'],
    definition: 'El trastorno de conducta se caracteriza por un patrón repetitivo y persistente de conducta que viola los derechos de los demás o las normas sociales. Incluye: agresión a personas/animales, destrucción de propiedad, engaño/robo, violación grave de reglas.',
    senses: [
      { context: 'Psiquiatría infantil', text: 'Se manifiesta antes de los 18 años. Subtipos: inicio infantil (antes de los 10 años) e inicio adolescente. Frecuente comorbilidad con TDAH, TND y trastornos del estado de ánimo.' },
      { context: 'Clínico', text: 'Es un precursor del trastorno antisocial de la personalidad en adultos. El tratamiento incluye terapia familiar, entrenamiento de padres, terapia multisistémica.' }
    ],
    related: ['TND', 'TDAH', 'trastorno antisocial', 'conducta disocial', 'terapia familiar']
  },
  {
    term: 'Trastorno explosivo intermitente',
    aliases: ['explosivo intermitente', 'ira explosiva', 'trastorno explosivo'],
    definition: 'El trastorno explosivo intermitente se caracteriza por arrebatos recurrentes de impulsos agresivos desproporcionados respecto al estímulo que los provoca, que causan daño a personas o propiedad. Los arrebatos son egodistónicos.',
    senses: [
      { context: 'Psiquiatría', text: 'Los arrebatos son breves (minutos) y van seguidos de remordimiento. Frecuente comorbilidad con TDAH, trastornos del estado de ánimo y abuso de sustancias.' },
      { context: 'Clínico', text: 'El tratamiento incluye TCC (manejo de la ira), ISRS y, en algunos casos, estabilizadores del ánimo o antipsicóticos.' }
    ],
    related: ['ira', 'impulsividad', 'TCC', 'ISRS', 'trastorno de conducta']
  },
  {
    term: 'Trastorno de juego',
    aliases: ['juego patológico', 'ludopatía', 'adicción al juego', 'gambling disorder'],
    definition: 'El trastorno de juego (ludopatía) se caracteriza por un patrón de juego persistente y recurrente que causa deterioro significativo. Incluye: preocupación por el juego, tolerancia, abstinencia, intentos fallidos de control, mentiras, riesgo de relaciones/trabajo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se clasifica como trastorno adictivo (DSM-5). Se evalúa con SOGS (South Oaks Gambling Screen) y PGSI. El tratamiento incluye TCC, grupos de apoyo (Jugadores Anónimos), naltrexona.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión, ansiedad, TDAH y abuso de sustancias. Alto riesgo de suicidio y problemas financieros.' }
    ],
    related: ['adicción', 'ludopatía', 'SOGS', 'TCC', 'naltrexona']
  },
  {
    term: 'Trastorno de acumulación',
    aliases: ['acumulación', 'hoarding', 'trastorno de acumulación', 'síndrome de Diógenes'],
    definition: 'El trastorno de acumulación se caracteriza por dificultad persistente para descartar posesiones, independientemente de su valor, debido a una necesidad percibida de guardarlas y al malestar asociado con descartarlas. Resulta en acumulación que congestiona y compromete el uso de los espacios.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con SI-R (Saving Inventory-Revised) y HRS (Hoarding Rating Scale). El tratamiento incluye TCC específica para acumulación. Frecuente comorbilidad con TOC, depresión y TDAH.' },
      { context: 'Clínico', text: 'El síndrome de Diógenes es una forma extrema de acumulación con aislamiento social y negligencia personal. Requiere intervención multidisciplinaria.' }
    ],
    related: ['TOC', 'acumulación', 'SI-R', 'TCC', 'síndrome de Diógenes']
  },
  {
    term: 'Trastorno de despersonalización/desrealización',
    aliases: ['despersonalización', 'desrealización', 'trastorno disociativo'],
    definition: 'El trastorno de despersonalización/desrealización se caracteriza por episodios recurrentes de despersonalización (sensación de estar separado de uno mismo, como si se observara desde fuera) y/o desrealización (el mundo parece irreal). El juicio de realidad permanece intacto.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala CADSS (Clinician-Administered Dissociative States Scale) y el DES (Dissociative Experiences Scale). El tratamiento incluye TCC, terapia de aceptación y, en algunos casos, ISRS.' },
      { context: 'Clínico', text: 'Las experiencias de despersonalización/desrealización son comunes en la población general (30-50%). Se convierten en trastorno cuando son persistentes y causan malestar significativo.' }
    ],
    related: ['disociación', 'despersonalización', 'desrealización', 'CADSS', 'DES', 'TCC']
  },
  {
    term: 'Tricotilomanía',
    aliases: ['tricotilomanía', 'arrancarse el pelo', 'trastorno de arrancamiento de cabello'],
    definition: 'La tricotilomanía es un trastorno obsesivo-compulsivo relacionado caracterizado por el arrancamiento recurrente del propio cabello, que resulta en pérdida de cabello y malestar significativo. El comportamiento puede ser automático o focalizado.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala MGH-HPS (Massachusetts General Hospital Hairpulling Scale). El tratamiento incluye TCC con prevención de respuesta (HRT - Habit Reversal Training) y, en algunos casos, ISRS o N-acetilcisteína.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con TOC, depresión, ansiedad y trastornos de la alimentación. El HRT es el tratamiento de primera línea.' }
    ],
    related: ['TOC', 'HRT', 'excoriación', 'arrancamiento de cabello']
  },
  {
    term: 'Excoriación',
    aliases: ['excoriación', 'rascado compulsivo', 'trastorno de excoriación'],
    definition: 'La excoriación (trastorno de excoriación) se caracteriza por el rascado recurrente de la piel, que resulta en lesiones cutáneas y malestar significativo. El comportamiento puede ser automático o focalizado.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala SPIS (Skin Picking Impact Scale). El tratamiento incluye TCC con prevención de respuesta (HRT) y, en algunos casos, ISRS.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con TOC, depresión y ansiedad. Las lesiones pueden causar infecciones y cicatrices. El HRT es el tratamiento de primera línea.' }
    ],
    related: ['TOC', 'HRT', 'tricotilomanía', 'rascado compulsivo']
  },
  {
    term: 'Trastorno de la personalidad',
    aliases: ['trastorno de personalidad', 'trastornos de la personalidad', 'personalidad patológica'],
    definition: 'Los trastornos de la personalidad son patrones duraderos e inflexibles de experiencia interna y comportamiento que se desvían marcadamente de las expectativas culturales, son pervasivos y estables en el tiempo, y causan malestar o deterioro funcional.',
    senses: [
      { context: 'Psiquiatría', text: 'El DSM-5 organiza los trastornos de la personalidad en 3 clusters: A (raro/exéntrico: paranoide, esquizoide, esquizotípico), B (dramático/errático: antisocial, límite, histriónico, narcisista) y C (ansioso/tímido: evitativo, dependiente, obsesivo-compulsivo).' },
      { context: 'Clínico', text: 'Se evalúan con SCID-II, MCMI-IV, MMPI-2. El tratamiento es difícil y a largo plazo. Las terapias de esquemas, DBT y TCC han mostrado eficacia.' }
    ],
    related: ['cluster A', 'cluster B', 'cluster C', 'SCID-II', 'MCMI-IV', 'MMPI-2', 'terapia de esquemas']
  },
  {
    term: 'Catatonía',
    aliases: ['catatonia', 'catatónico', 'síndrome catatónico'],
    definition: 'La catatonía es un síndrome caracterizado por alteraciones motoras y de la conducta: estupor, catalepsia, flexibilidad cérea, mutismo, negativismo, posturas, manierismos, estereotipias, agitación y grimacing.',
    senses: [
      { context: 'Psiquiatría', text: 'Puede ocurrir en esquizofrenia, trastorno bipolar, depresión, trastornos médicos y neurológicos. Se evalúa con la escala de Bush-Francis. El tratamiento incluye benzodiacepinas (lorazepam) y ECT.' },
      { context: 'Neurología', text: 'La catatonía maligna es una emergencia médica con fiebre, rigidez y alteración autonómica. Requiere tratamiento inmediato.' }
    ],
    related: ['estupor', 'flexibilidad cérea', 'mutismo', 'negativismo', 'Bush-Francis', 'lorazepam', 'ECT']
  },
  {
    term: 'Estupor',
    aliases: ['estupor', 'estuporoso'],
    definition: 'El estupor es un estado de inmovilidad y mutismo con aparente inconsciencia, pero con preservación de la conciencia. El paciente no responde a estímulos pero puede estar despierto. Puede ocurrir en catatonía, depresión grave y enfermedades neurológicas.',
    senses: [
      { context: 'Psiquiatría', text: 'El estupor catatónico se caracteriza por inmovilidad, mutismo, negativismo y flexibilidad cérea. El estupor depresivo se asocia a depresión grave con inhibición psicomotriz.' },
      { context: 'Neurología', text: 'Diferenciar del coma (sin vigilia) y del estado vegetativo (sin conciencia). El estupor es reversible si se trata la causa.' }
    ],
    related: ['catatonía', 'mutismo', 'coma', 'estado vegetativo', 'depresión grave']
  },
  {
    term: 'Mutismo',
    aliases: ['mutismo', 'mutismo acinético', 'mutismo selectivo'],
    definition: 'El mutismo es la ausencia de habla a pesar de tener la capacidad física y cognitiva para hablar. Puede ser voluntario (mutismo selectivo) o involuntario (mutismo acinético, catatonía).',
    senses: [
      { context: 'Psiquiatría', text: 'El mutismo selectivo es la incapacidad de hablar en situaciones sociales específicas (escuela, trabajo) a pesar de poder hablar en otros contextos. Frecuente en niños. El mutismo acinético se asocia a lesiones frontales.' },
      { context: 'Neurología', text: 'El mutismo acinético se asocia a lesiones en el lóbulo frontal, el cíngulo anterior o el tálamo. El paciente está despierto pero no habla ni se mueve.' }
    ],
    related: ['catatonía', 'mutismo selectivo', 'afasia', 'estupor', 'lóbulo frontal']
  },
  {
    term: 'Ecolalia',
    aliases: ['ecolalia', 'ecolálico'],
    definition: 'La ecolalia es la repetición automática e involuntaria de las palabras o frases dichas por otra persona. Puede ser inmediata (repetición inmediata) o diferida (repetición después de un tiempo).',
    senses: [
      { context: 'Psiquiatría', text: 'Frecuente en autismo, esquizofrenia, síndrome de Tourette y delirium. Puede ser comunicativa (intentar comunicarse) o no comunicativa (automática).' },
      { context: 'Neurología', text: 'La ecolalia puede aparecer en afasias y en lesiones del lóbulo frontal. Diferenciar de la palilalia (repetición de la propia palabra).' }
    ],
    related: ['autismo', 'esquizofrenia', 'delirium', 'palilalia', 'neologismo']
  },
  {
    term: 'Neologismo',
    aliases: ['neologismo', 'neologismos', 'palabra inventada'],
    definition: 'El neologismo es la creación de palabras nuevas que no existen en el idioma, con significado privado para el paciente. Frecuente en esquizofrenia y en afecciones neurológicas.',
    senses: [
      { context: 'Psicopatología', text: 'Los neologismos son un signo de desorganización del pensamiento. Pueden ser palabras completamente nuevas o combinaciones de palabras existentes con significado alterado.' },
      { context: 'Neurología', text: 'La jergafasia (jargon aphasia) es una forma de neologismo en la que el paciente produce un flujo de palabras sin sentido. Frecuente en afasia de Wernicke.' }
    ],
    related: ['esquizofrenia', 'afasia de Wernicke', 'jergafasia', 'parafasia', 'ecolalia']
  },
  {
    term: 'Circunstancialidad',
    aliases: ['circunstancialidad', 'pensamiento circunstancial', 'pensamiento prolijo'],
    definition: 'La circunstancialidad es la tendencia a dar respuestas excesivamente detalladas y con rodeos, incluyendo información innecesaria, pero eventualmente llegando al punto. Diferente de la tangencialidad, donde no se llega al punto.',
    senses: [
      { context: 'Psicopatología', text: 'Frecuente en trastornos de la personalidad (obsesivo-compulsivo), ansiedad y en personas con estilo cognitivo detallista. Puede ser adaptativa en contextos que requieren precisión.' },
      { context: 'Clínico', text: 'Se diferencia de la tangencialidad (no llega al punto) y de la fuga de ideas (saltos por rima o estímulo). Evaluar en la entrevista clínica.' }
    ],
    related: ['tangencialidad', 'fuga de ideas', 'perseveración', 'pensamiento prolijo']
  },
  {
    term: 'Tangencialidad',
    aliases: ['tangencialidad', 'pensamiento tangencial', 'descarrilamiento'],
    definition: 'La tangencialidad es la tendencia a dar respuestas que se desvían del tema principal y no lo abordan directamente. El paciente divaga y no llega al punto, aunque la conexión entre ideas puede ser comprensible.',
    senses: [
      { context: 'Psicopatología', text: 'Frecuente en esquizofrenia, trastornos del pensamiento y en personas con dificultad para organizar el discurso. Se diferencia de la circunstancialidad (eventualmente llega al punto).' },
      { context: 'Clínico', text: 'Evaluar la capacidad del paciente de responder directamente a las preguntas. La tangencialidad afecta la comunicación y la relación terapéutica.' }
    ],
    related: ['circunstancialidad', 'fuga de ideas', 'descarrilamiento', 'incoherencia']
  },
  {
    term: 'Fuga de ideas',
    aliases: ['fuga de ideas', 'pensamiento ideofugaz', 'ideofugia'],
    definition: 'La fuga de ideas es la aceleración del pensamiento con saltos rápidos entre temas, donde las conexiones entre ideas son comprensibles pero superficiales (por rima, asonancia o estímulo ambiental). Frecuente en manía.',
    senses: [
      { context: 'Psiquiatría', text: 'Se caracteriza por taquipsiquia (aceleración del pensar) y saltos asociativos por rima, asonancia o distractibilidad. Es un signo cardinal de la manía.' },
      { context: 'Clínico', text: 'Se diferencia de la taquipsiquia (solo aceleración sin saltos) y de la incoherencia (sin conexión lógica). Evaluar en la entrevista clínica.' }
    ],
    related: ['manía', 'taquipsiquia', 'circunstancialidad', 'incoherencia', 'trastorno bipolar']
  },
  {
    term: 'Taquipsiquia',
    aliases: ['taquipsiquia', 'aceleración del pensamiento', 'pensamiento acelerado'],
    definition: 'La taquipsiquia es la aceleración del ritmo del pensamiento, con aumento de la cantidad y velocidad de las ideas. Frecuente en manía, ansiedad y consumo de estimulantes.',
    senses: [
      { context: 'Psiquiatría', text: 'Se acompaña de verborrea, fuga de ideas y distractibilidad. El paciente siente que las ideas se agolpan y no puede controlarlas.' },
      { context: 'Clínico', text: 'Se diferencia de la fuga de ideas (saltos por rima/estímulo) y de la taquilalia (aceleración del habla sin aceleración del pensamiento).' }
    ],
    related: ['fuga de ideas', 'manía', 'ansiedad', 'bradipsiquia', 'verborrea']
  },
  {
    term: 'Bradipsiquia',
    aliases: ['bradipsiquia', 'enlentecimiento del pensamiento', 'pensamiento lento'],
    definition: 'La bradipsiquia es el enlentecimiento del ritmo del pensamiento, con reducción de la cantidad y velocidad de las ideas. Frecuente en depresión, demencias y enfermedades neurológicas.',
    senses: [
      { context: 'Psiquiatría', text: 'Se acompaña de inhibición del pensamiento (vivencia de esfuerzo y parálisis penosa del pensar). El paciente siente que "le cuesta pensar".' },
      { context: 'Clínico', text: 'Se diferencia de la inhibición (vivencia de esfuerzo) y del bloqueo (detención súbita). Evaluar en la entrevista clínica.' }
    ],
    related: ['depresión', 'demencia', 'inhibición del pensamiento', 'taquipsiquia']
  },
  {
    term: 'Bloqueo del pensamiento',
    aliases: ['bloqueo del pensamiento', 'interceptación del pensamiento', 'detención del pensamiento'],
    definition: 'El bloqueo del pensamiento es la detención súbita e involuntaria del flujo del pensamiento, sin causa externa aparente. El paciente queda "en blanco" y no puede continuar la idea. Frecuente en esquizofrenia.',
    senses: [
      { context: 'Psicopatología', text: 'Se diferencia de la inhibición (vivencia de esfuerzo) y de la bradipsiquia (enlentecimiento gradual). El bloqueo es súbito y el paciente lo experimenta como una interrupción.' },
      { context: 'Clínico', text: 'Evaluar en la entrevista clínica. Preguntar al paciente si ha experimentado "quedarse en blanco" o "perder el hilo".' }
    ],
    related: ['esquizofrenia', 'inhibición del pensamiento', 'bradipsiquia', 'disgregación']
  },
  {
    term: 'Disgregación',
    aliases: ['disgregación', 'pensamiento disgregado', 'disgregación del pensamiento'],
    definition: 'La disgregación es el quiebre de la idea directriz con sintaxis parcialmente conservada. Las ideas se suceden sin conexión lógica, pero el lenguaje mantiene cierta estructura gramatical. Frecuente en esquizofrenia.',
    senses: [
      { context: 'Psicopatología', text: 'Se diferencia de la incoherencia (anarquía gramatical) y del descarrilamiento (derailment). La disgregación conserva la sintaxis pero pierde la coherencia semántica.' },
      { context: 'Clínico', text: 'Evaluar en la entrevista clínica y en el análisis del discurso. Frecuente en esquizofrenia y en estados confusionales.' }
    ],
    related: ['esquizofrenia', 'incoherencia', 'descarrilamiento', 'bloqueo del pensamiento']
  },
  {
    term: 'Incoherencia',
    aliases: ['incoherencia', 'ensalada de palabras', 'word salad'],
    definition: 'La incoherencia es la anarquía gramatical y semántica del discurso, con palabras y frases sin conexión lógica. Es el grado más grave de desorganización del pensamiento. Frecuente en esquizofrenia grave.',
    senses: [
      { context: 'Psicopatología', text: 'Se diferencia de la disgregación (sintaxis parcialmente conservada) y del descarrilamiento (conexiones superficiales). La incoherencia es una "ensalada de palabras" sin sentido.' },
      { context: 'Clínico', text: 'Evaluar en la entrevista clínica. Frecuente en esquizofrenia grave y en estados confusionales. Indica deterioro cognitivo severo.' }
    ],
    related: ['esquizofrenia', 'disgregación', 'descarrilamiento', 'incoherencia']
  },
  {
    term: 'Perseveración',
    aliases: ['perseveración', 'perseveración del pensamiento', 'perseveración verbal'],
    definition: 'La perseveración es la repetición involuntaria de una idea, palabra o acción a pesar de que el contexto ha cambiado. Frecuente en lesiones cerebrales, demencias y esquizofrenia.',
    senses: [
      { context: 'Neuropsicología', text: 'Puede ser verbal (repetición de palabras), ideativa (repetición de ideas) o motora (repetición de movimientos). Se evalúa con pruebas de fluencia y WCST.' },
      { context: 'Psicopatología', text: 'Frecuente en lesiones del lóbulo frontal, demencias y esquizofrenia. Indica rigidez cognitiva y dificultad para cambiar de set.' }
    ],
    related: ['WCST', 'fluencia verbal', 'lóbulo frontal', 'demencia', 'esquizofrenia']
  },
  {
    term: 'Ambivalencia',
    aliases: ['ambivalencia', 'ambivalencia afectiva', 'ambivalencia del pensamiento'],
    definition: 'La ambivalencia es la coexistencia simultánea de sentimientos, ideas o impulsos contradictorios hacia el mismo objeto o persona. Frecuente en esquizofrenia y en trastornos de la personalidad.',
    senses: [
      { context: 'Psicopatología', text: 'La ambivalencia afectiva es la coexistencia de amor y odio. La ambivalencia del pensamiento es la dificultad para tomar decisiones por ideas contradictorias. Frecuente en esquizofrenia.' },
      { context: 'Clínico', text: 'Evaluar en la entrevista clínica. Puede manifestarse como indecisión, vacilación o conductas contradictorias.' }
    ],
    related: ['esquizofrenia', 'trastorno de la personalidad', 'indecisión', 'ambivalencia afectiva']
  },
  {
    term: 'Confabulación',
    aliases: ['confabulación', 'confabular'],
    definition: 'La confabulación es la producción de recuerdos falsos sin intención de engañar, para llenar lagunas de memoria. Frecuente en el síndrome de Korsakoff y en lesiones del lóbulo frontal.',
    senses: [
      { context: 'Neuropsicología', text: 'El paciente confabula para compensar la amnesia. Las confabulaciones pueden ser espontáneas (sin provocación) o provocadas (en respuesta a preguntas). Frecuente en el síndrome de Korsakoff.' },
      { context: 'Clínico', text: 'Diferenciar de la mentira (intención de engañar) y de la paramnesia (ilusión de memoria). Evaluar con pruebas de memoria y entrevista clínica.' }
    ],
    related: ['síndrome de Korsakoff', 'amnesia', 'paramnesia', 'memoria', 'lóbulo frontal']
  },
  {
    term: 'Paramnesia',
    aliases: ['paramnesia', 'ilusión de memoria', 'déjà vu', 'jamais vu'],
    definition: 'La paramnesia es la alteración de la memoria que consiste en la falsa sensación de haber vivido antes una experiencia (déjà vu) o de no haber vivido nunca una experiencia familiar (jamais vu).',
    senses: [
      { context: 'Neuropsicología', text: 'El déjà vu es la sensación de familiaridad con una situación nueva. El jamais vu es la sensación de extrañeza con una situación familiar. Ambos pueden ocurrir en personas sanas o en epilepsia del lóbulo temporal.' },
      { context: 'Clínico', text: 'Evaluar en la entrevista clínica. El déjà vu recurrente puede ser signo de epilepsia del lóbulo temporal.' }
    ],
    related: ['memoria', 'déjà vu', 'jamais vu', 'epilepsia', 'confabulación']
  },
  {
    term: 'Criptomnesia',
    aliases: ['criptomnesia', 'memoria oculta', 'recuerdo inconsciente'],
    definition: 'La criptomnesia es el recuerdo de una información o experiencia que el individuo cree haber creado o descubierto, sin saber que proviene de una fuente previa. Es un tipo de amnesia de la fuente.',
    senses: [
      { context: 'Psicopatología', text: 'Frecuente en la creatividad (ideas "nuevas" que provienen de recuerdos inconscientes) y en la memoria (recordar un hecho pero olvidar su fuente). Evaluar con pruebas de memoria de fuente.' },
      { context: 'Clínico', text: 'Diferenciar de la confabulación (recuerdo falso sin intención de engañar) y de la paramnesia (ilusión de memoria).' }
    ],
    related: ['memoria', 'confabulación', 'paramnesia', 'amnesia de la fuente']
  },
  {
    term: 'Hipocondría',
    aliases: ['hipocondría', 'trastorno de ansiedad por enfermedad', 'preocupación por la salud'],
    definition: 'La hipocondría (trastorno de ansiedad por enfermedad) se caracteriza por la preocupación excesiva y persistente de tener o contraer una enfermedad grave, a pesar de la ausencia de evidencia médica. El paciente interpreta las sensaciones corporales normales como signos de enfermedad.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala WHIIRS (Whiteley Index) y el IAS (Illness Attitude Scales). El tratamiento incluye TCC (reestructuración cognitiva) y, en algunos casos, ISRS.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión y trastornos de ansiedad. El paciente busca repetidamente atención médica y puede tener múltiples consultas. Diferenciar de la somatización (síntomas físicos sin causa médica).' }
    ],
    related: ['ansiedad', 'somatización', 'TCC', 'ISRS', 'preocupación por la salud']
  },
  {
    term: 'Histeria',
    aliases: ['histeria', 'trastorno de conversión', 'trastorno funcional neurológico'],
    definition: 'La histeria (trastorno de conversión o trastorno funcional neurológico) se caracteriza por la presencia de síntomas neurológicos (parálisis, convulsiones, ceguera, sordera) que no se explican por una condición médica. Los síntomas son involuntarios y causan malestar significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la entrevista clínica y pruebas complementarias para descartar causas orgánicas. El tratamiento incluye psicoeducación, TCC y rehabilitación física/ocupacional.' },
      { context: 'Neurología', text: 'Los síntomas funcionales son reales para el paciente (no son fingidos). La neuroimagen y las pruebas neurofisiológicas son normales. El diagnóstico debe ser positivo (signos clínicos de funcionalidad), no de exclusión.' }
    ],
    related: ['conversión', 'trastorno funcional', 'somatización', 'psicoeducación', 'TCC']
  },
  {
    term: 'Melancolía',
    aliases: ['melancolía', 'melancólico', 'depresión melancólica'],
    definition: 'La melancolía es un subtipo de depresión caracterizado por anhedonia (incapacidad de sentir placer), embotamiento afectivo, pérdida de reactividad al entorno, empeoramiento matutino, despertar precoz, pérdida de peso y agitación o retardo psicomotor.',
    senses: [
      { context: 'Psiquiatría', text: 'Se considera un subtipo de depresión mayor con características melancólicas (DSM-5). Tiene mayor respuesta a antidepresivos (especialmente tricíclicos y ECT) que a placebo.' },
      { context: 'Histórico', text: 'En la psiquiatría clásica, la melancolía era uno de los cuatro temperamentos (hipocrático). En la actualidad, se considera un subtipo de depresión mayor.' }
    ],
    related: ['depresión', 'anhedonia', 'embotamiento afectivo', 'tricíclicos', 'ECT']
  },
  {
    term: 'Apego',
    aliases: ['apego', 'apego seguro', 'apego inseguro', 'teoría del apego'],
    definition: 'El apego es el vínculo emocional entre el bebé y el cuidador. Ainsworth identificó 4 estilos: seguro, evitativo, ambivalente/resistente y desorganizado. Los modelos internos de trabajo (internal working models) influyen en las relaciones adultas.',
    senses: [
      { context: 'Psicología del desarrollo', text: 'La "Situación del Extraño" (Ainsworth) es el método de evaluación clásico. El apego seguro se asocia a mejor regulación emocional y relaciones interpersonales en la adultez.' },
      { context: 'Psicoterapia', text: 'La teoría del apego (Bowlby) es la base de la terapia de esquemas y de la terapia focalizada en la emoción (EFT). Los estilos de apego inseguro se asocian a trastornos de personalidad y depresión.' }
    ],
    related: ['Bowlby', 'Ainsworth', 'Situación del Extraño', 'modelos internos de trabajo', 'terapia de esquemas']
  },
  {
    term: 'Resiliencia',
    aliases: ['resiliencia', 'resiliente', 'resistencia psicológica'],
    definition: 'La resiliencia es la capacidad de adaptarse positivamente ante la adversidad, el trauma o el estrés significativo. No es ausencia de sufrimiento, sino recuperación y crecimiento. Factores protectores: apoyo social, autoeficacia, sentido de coherencia, flexibilidad cognitiva, optimismo.',
    senses: [
      { context: 'Psicología positiva', text: 'La resiliencia se puede fomentar con intervenciones: psicoeducación, entrenamiento en habilidades de afrontamiento, fortalecimiento de la red social, desarrollo de la autoeficacia.' },
      { context: 'Desarrollo', text: 'La resiliencia en la infancia se asocia a temperamento fácil, vínculo seguro con el cuidador y apoyo social. En la adultez, a flexibilidad cognitiva y redes de apoyo.' }
    ],
    related: ['trauma', 'afrontamiento', 'autoeficacia', 'apoyo social', 'crecimiento postraumático']
  },
  {
    term: 'Bienestar',
    aliases: ['bienestar', 'bienestar subjetivo', 'bienestar psicológico', 'felicidad'],
    definition: 'El bienestar es un estado de satisfacción con la vida y de funcionamiento óptimo. Incluye bienestar subjetivo (felicidad, satisfacción con la vida) y bienestar psicológico (crecimiento, propósito, autonomía, relaciones positivas).',
    senses: [
      { context: 'Psicología positiva', text: 'Se evalúa con WHO-5, SWLS, SF-36. El bienestar subjetivo (Diener) se compone de afecto positivo, afecto negativo y satisfacción con la vida. El bienestar psicológico (Ryff) incluye 6 dimensiones: autoaceptación, propósito, crecimiento, relaciones, autonomía y dominio del entorno.' },
      { context: 'Clínico', text: 'El bienestar es un objetivo terapéutico en psicoterapia. Las intervenciones basadas en la psicología positiva (gratitud, fortalezas, mindfulness) han mostrado eficacia para mejorar el bienestar.' }
    ],
    related: ['WHO-5', 'SWLS', 'SF-36', 'felicidad', 'satisfacción con la vida', 'psicología positiva']
  },
  {
    term: 'Mindfulness',
    aliases: ['mindfulness', 'atención plena', 'conciencia plena', 'meditación'],
    definition: 'El mindfulness es la atención plena al momento presente, sin juzgar. Es una práctica contemplativa que se ha integrado en la psicoterapia (MBSR, MBCT). Incluye la observación de pensamientos, emociones y sensaciones corporales sin reaccionar.',
    senses: [
      { context: 'Psicoterapia', text: 'El MBSR (Mindfulness-Based Stress Reduction) de Kabat-Zinn es un programa de 8 semanas para reducir el estrés. El MBCT (Mindfulness-Based Cognitive Therapy) previene recaídas en depresión. Se evalúa con MAAS (Mindful Attention Awareness Scale).' },
      { context: 'Neurociencia', text: 'El mindfulness se asocia a cambios en la corteza prefrontal, la amígdala y la ínsula. Estudios de neuroimagen muestran aumento de la densidad de materia gris en el hipocampo y reducción en la amígdala.' }
    ],
    related: ['MBSR', 'MBCT', 'meditación', 'estrés', 'depresión', 'MAAS']
  },
  {
    term: 'Empatía',
    aliases: ['empatía', 'empático', 'empatizar'],
    definition: 'La empatía es la capacidad de comprender y compartir los sentimientos de otra persona. Incluye empatía cognitiva (comprender la perspectiva del otro) y empatía afectiva (compartir las emociones del otro).',
    senses: [
      { context: 'Psicología', text: 'La empatía es fundamental en la relación terapéutica. Se evalúa con el IRI (Interpersonal Reactivity Index) y el EQ (Empathy Quotient). La empatía afectiva se asocia a la corteza cingulada anterior y la ínsula.' },
      { context: 'Neurociencia', text: 'La empatía se asocia a las neuronas espejo y a la corteza cingulada anterior. Alteraciones en la empatía se observan en el TEA, la psicopatía y algunas demencias.' }
    ],
    related: ['TEA', 'psicopatía', 'neuronas espejo', 'relación terapéutica', 'IRI', 'EQ']
  },
  {
    term: 'Autoeficacia',
    aliases: ['autoeficacia', 'auto-efficacy', 'autoeficacia percibida'],
    definition: 'La autoeficacia es la creencia en la capacidad de uno mismo para realizar una tarea o alcanzar un objetivo. Es un concepto central de la teoría social cognitiva de Bandura. Influye en la motivación, el esfuerzo y la persistencia.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con escalas específicas (General Self-Efficacy Scale, GSE). La autoeficacia se desarrolla a través de experiencias de dominio, modelado vicario, persuasión social y estados fisiológicos.' },
      { context: 'Clínico', text: 'La autoeficacia es un factor protector contra la depresión y la ansiedad. Las intervenciones terapéuticas buscan aumentar la autoeficacia del paciente.' }
    ],
    related: ['Bandura', 'motivación', 'autoestima', 'depresión', 'ansiedad', 'GSE']
  },
  {
    term: 'Locus de control',
    aliases: ['locus de control', 'locus interno', 'locus externo'],
    definition: 'El locus de control es la creencia sobre quién o qué controla los eventos de la vida. Locus interno: la persona cree que controla su vida. Locus externo: la persona cree que los eventos están controlados por fuerzas externas (suerte, destino, otros).',
    senses: [
      { context: 'Psicología', text: 'Desarrollado por Rotter (1966). Se evalúa con la escala I-E (Internal-External Locus of Control). El locus interno se asocia a mayor bienestar y salud mental. El locus externo se asocia a depresión y ansiedad.' },
      { context: 'Clínico', text: 'La terapia cognitiva busca modificar el locus de control externo hacia uno más interno, aumentando el sentido de agencia y autoeficacia.' }
    ],
    related: ['autoeficacia', 'autoestima', 'depresión', 'ansiedad', 'Rotter', 'agency']
  },
  {
    term: 'Autoconcepto',
    aliases: ['autoconcepto', 'auto-concepto', 'self-concept'],
    definition: 'El autoconcepto es la imagen que una persona tiene de sí misma, incluyendo sus características, habilidades, valores y roles. Es un constructo multidimensional que incluye el autoconcepto físico, académico, social y emocional.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Self-Concept Questionnaire (SCQ) y el Self-Description Questionnaire (SDQ). El autoconcepto se desarrolla a través de las experiencias y la retroalimentación social.' },
      { context: 'Clínico', text: 'Alteraciones en el autoconcepto se asocian a depresión, ansiedad y trastornos de la personalidad. La TCC busca modificar autoconceptos negativos.' }
    ],
    related: ['autoestima', 'autoimagen', 'autoeficacia', 'identidad', 'TCC']
  },
  {
    term: 'Autoimagen',
    aliases: ['autoimagen', 'imagen de sí mismo', 'self-image'],
    definition: 'La autoimagen es la representación mental que una persona tiene de su apariencia física y su ser. Incluye la percepción del cuerpo, la apariencia y la identidad física. Alteraciones: dismorfia corporal, insatisfacción corporal.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Body Shape Questionnaire (BSQ) y el MBSRQ (Multidimensional Body-Self Relations Questionnaire). La autoimagen se ve influenciada por factores socioculturales, mediáticos y familiares.' },
      { context: 'Clínico', text: 'Alteraciones en la autoimagen son centrales en los trastornos alimentarios (anorexia, bulimia) y en la dismorfia corporal. El tratamiento incluye TCC y terapia de imagen corporal.' }
    ],
    related: ['autoconcepto', 'autoestima', 'dismorfia corporal', 'anorexia', 'bulimia', 'BSQ']
  },
  {
    term: 'Hipocondría',
    aliases: ['hipocondría', 'trastorno de ansiedad por enfermedad', 'preocupación por la salud'],
    definition: 'La hipocondría (trastorno de ansiedad por enfermedad) se caracteriza por la preocupación excesiva y persistente de tener o contraer una enfermedad grave, a pesar de la ausencia de evidencia médica. El paciente interpreta las sensaciones corporales normales como signos de enfermedad.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala WHIIRS (Whiteley Index) y el IAS (Illness Attitude Scales). El tratamiento incluye TCC (reestructuración cognitiva) y, en algunos casos, ISRS.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión y trastornos de ansiedad. El paciente busca repetidamente atención médica y puede tener múltiples consultas. Diferenciar de la somatización (síntomas físicos sin causa médica).' }
    ],
    related: ['ansiedad', 'somatización', 'TCC', 'ISRS', 'preocupación por la salud']
  },
  {
    term: 'Histeria',
    aliases: ['histeria', 'trastorno de conversión', 'trastorno funcional neurológico'],
    definition: 'La histeria (trastorno de conversión o trastorno funcional neurológico) se caracteriza por la presencia de síntomas neurológicos (parálisis, convulsiones, ceguera, sordera) que no se explican por una condición médica. Los síntomas son involuntarios y causan malestar significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la entrevista clínica y pruebas complementarias para descartar causas orgánicas. El tratamiento incluye psicoeducación, TCC y rehabilitación física/ocupacional.' },
      { context: 'Neurología', text: 'Los síntomas funcionales son reales para el paciente (no son fingidos). La neuroimagen y las pruebas neurofisiológicas son normales. El diagnóstico debe ser positivo (signos clínicos de funcionalidad), no de exclusión.' }
    ],
    related: ['conversión', 'trastorno funcional', 'somatización', 'psicoeducación', 'TCC']
  },
  {
    term: 'Melancolía',
    aliases: ['melancolía', 'melancólico', 'depresión melancólica'],
    definition: 'La melancolía es un subtipo de depresión caracterizado por anhedonia (incapacidad de sentir placer), embotamiento afectivo, pérdida de reactividad al entorno, empeoramiento matutino, despertar precoz, pérdida de peso y agitación o retardo psicomotor.',
    senses: [
      { context: 'Psiquiatría', text: 'Se considera un subtipo de depresión mayor con características melancólicas (DSM-5). Tiene mayor respuesta a antidepresivos (especialmente tricíclicos y ECT) que a placebo.' },
      { context: 'Histórico', text: 'En la psiquiatría clásica, la melancolía era uno de los cuatro temperamentos (hipocrático). En la actualidad, se considera un subtipo de depresión mayor.' }
    ],
    related: ['depresión', 'anhedonia', 'embotamiento afectivo', 'tricíclicos', 'ECT']
  },
  {
    term: 'Apego',
    aliases: ['apego', 'apego seguro', 'apego inseguro', 'teoría del apego'],
    definition: 'El apego es el vínculo emocional entre el bebé y el cuidador. Ainsworth identificó 4 estilos: seguro, evitativo, ambivalente/resistente y desorganizado. Los modelos internos de trabajo (internal working models) influyen en las relaciones adultas.',
    senses: [
      { context: 'Psicología del desarrollo', text: 'La "Situación del Extraño" (Ainsworth) es el método de evaluación clásico. El apego seguro se asocia a mejor regulación emocional y relaciones interpersonales en la adultez.' },
      { context: 'Psicoterapia', text: 'La teoría del apego (Bowlby) es la base de la terapia de esquemas y de la terapia focalizada en la emoción (EFT). Los estilos de apego inseguro se asocian a trastornos de personalidad y depresión.' }
    ],
    related: ['Bowlby', 'Ainsworth', 'Situación del Extraño', 'modelos internos de trabajo', 'terapia de esquemas']
  },
  {
    term: 'Resiliencia',
    aliases: ['resiliencia', 'resiliente', 'resistencia psicológica'],
    definition: 'La resiliencia es la capacidad de adaptarse positivamente ante la adversidad, el trauma o el estrés significativo. No es ausencia de sufrimiento, sino recuperación y crecimiento. Factores protectores: apoyo social, autoeficacia, sentido de coherencia, flexibilidad cognitiva, optimismo.',
    senses: [
      { context: 'Psicología positiva', text: 'La resiliencia se puede fomentar con intervenciones: psicoeducación, entrenamiento en habilidades de afrontamiento, fortalecimiento de la red social, desarrollo de la autoeficacia.' },
      { context: 'Desarrollo', text: 'La resiliencia en la infancia se asocia a temperamento fácil, vínculo seguro con el cuidador y apoyo social. En la adultez, a flexibilidad cognitiva y redes de apoyo.' }
    ],
    related: ['trauma', 'afrontamiento', 'autoeficacia', 'apoyo social', 'crecimiento postraumático']
  },
  {
    term: 'Bienestar',
    aliases: ['bienestar', 'bienestar subjetivo', 'bienestar psicológico', 'felicidad'],
    definition: 'El bienestar es un estado de satisfacción con la vida y de funcionamiento óptimo. Incluye bienestar subjetivo (felicidad, satisfacción con la vida) y bienestar psicológico (crecimiento, propósito, autonomía, relaciones positivas).',
    senses: [
      { context: 'Psicología positiva', text: 'Se evalúa con WHO-5, SWLS, SF-36. El bienestar subjetivo (Diener) se compone de afecto positivo, afecto negativo y satisfacción con la vida. El bienestar psicológico (Ryff) incluye 6 dimensiones: autoaceptación, propósito, crecimiento, relaciones, autonomía y dominio del entorno.' },
      { context: 'Clínico', text: 'El bienestar es un objetivo terapéutico en psicoterapia. Las intervenciones basadas en la psicología positiva (gratitud, fortalezas, mindfulness) han mostrado eficacia para mejorar el bienestar.' }
    ],
    related: ['WHO-5', 'SWLS', 'SF-36', 'felicidad', 'satisfacción con la vida', 'psicología positiva']
  },
  {
    term: 'Mindfulness',
    aliases: ['mindfulness', 'atención plena', 'conciencia plena', 'meditación'],
    definition: 'El mindfulness es la atención plena al momento presente, sin juzgar. Es una práctica contemplativa que se ha integrado en la psicoterapia (MBSR, MBCT). Incluye la observación de pensamientos, emociones y sensaciones corporales sin reaccionar.',
    senses: [
      { context: 'Psicoterapia', text: 'El MBSR (Mindfulness-Based Stress Reduction) de Kabat-Zinn es un programa de 8 semanas para reducir el estrés. El MBCT (Mindfulness-Based Cognitive Therapy) previene recaídas en depresión. Se evalúa con MAAS (Mindful Attention Awareness Scale).' },
      { context: 'Neurociencia', text: 'El mindfulness se asocia a cambios en la corteza prefrontal, la amígdala y la ínsula. Estudios de neuroimagen muestran aumento de la densidad de materia gris en el hipocampo y reducción en la amígdala.' }
    ],
    related: ['MBSR', 'MBCT', 'meditación', 'estrés', 'depresión', 'MAAS']
  },
  {
    term: 'Empatía',
    aliases: ['empatía', 'empático', 'empatizar'],
    definition: 'La empatía es la capacidad de comprender y compartir los sentimientos de otra persona. Incluye empatía cognitiva (comprender la perspectiva del otro) y empatía afectiva (compartir las emociones del otro).',
    senses: [
      { context: 'Psicología', text: 'La empatía es fundamental en la relación terapéutica. Se evalúa con el IRI (Interpersonal Reactivity Index) y el EQ (Empathy Quotient). La empatía afectiva se asocia a la corteza cingulada anterior y la ínsula.' },
      { context: 'Neurociencia', text: 'La empatía se asocia a las neuronas espejo y a la corteza cingulada anterior. Alteraciones en la empatía se observan en el TEA, la psicopatía y algunas demencias.' }
    ],
    related: ['TEA', 'psicopatía', 'neuronas espejo', 'relación terapéutica', 'IRI', 'EQ']
  },
  {
    term: 'Autoeficacia',
    aliases: ['autoeficacia', 'auto-efficacy', 'autoeficacia percibida'],
    definition: 'La autoeficacia es la creencia en la capacidad de uno mismo para realizar una tarea o alcanzar un objetivo. Es un concepto central de la teoría social cognitiva de Bandura. Influye en la motivación, el esfuerzo y la persistencia.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con escalas específicas (General Self-Efficacy Scale, GSE). La autoeficacia se desarrolla a través de experiencias de dominio, modelado vicario, persuasión social y estados fisiológicos.' },
      { context: 'Clínico', text: 'La autoeficacia es un factor protector contra la depresión y la ansiedad. Las intervenciones terapéuticas buscan aumentar la autoeficacia del paciente.' }
    ],
    related: ['Bandura', 'motivación', 'autoestima', 'depresión', 'ansiedad', 'GSE']
  },
  {
    term: 'Locus de control',
    aliases: ['locus de control', 'locus interno', 'locus externo'],
    definition: 'El locus de control es la creencia sobre quién o qué controla los eventos de la vida. Locus interno: la persona cree que controla su vida. Locus externo: la persona cree que los eventos están controlados por fuerzas externas (suerte, destino, otros).',
    senses: [
      { context: 'Psicología', text: 'Desarrollado por Rotter (1966). Se evalúa con la escala I-E (Internal-External Locus of Control). El locus interno se asocia a mayor bienestar y salud mental. El locus externo se asocia a depresión y ansiedad.' },
      { context: 'Clínico', text: 'La terapia cognitiva busca modificar el locus de control externo hacia uno más interno, aumentando el sentido de agencia y autoeficacia.' }
    ],
    related: ['autoeficacia', 'autoestima', 'depresión', 'ansiedad', 'Rotter', 'agency']
  },
  {
    term: 'Autoconcepto',
    aliases: ['autoconcepto', 'auto-concepto', 'self-concept'],
    definition: 'El autoconcepto es la imagen que una persona tiene de sí misma, incluyendo sus características, habilidades, valores y roles. Es un constructo multidimensional que incluye el autoconcepto físico, académico, social y emocional.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Self-Concept Questionnaire (SCQ) y el Self-Description Questionnaire (SDQ). El autoconcepto se desarrolla a través de las experiencias y la retroalimentación social.' },
      { context: 'Clínico', text: 'Alteraciones en el autoconcepto se asocian a depresión, ansiedad y trastornos de la personalidad. La TCC busca modificar autoconceptos negativos.' }
    ],
    related: ['autoestima', 'autoimagen', 'autoeficacia', 'identidad', 'TCC']
  },
  {
    term: 'Autoimagen',
    aliases: ['autoimagen', 'imagen de sí mismo', 'self-image'],
    definition: 'La autoimagen es la representación mental que una persona tiene de su apariencia física y su ser. Incluye la percepción del cuerpo, la apariencia y la identidad física. Alteraciones: dismorfia corporal, insatisfacción corporal.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Body Shape Questionnaire (BSQ) y el MBSRQ (Multidimensional Body-Self Relations Questionnaire). La autoimagen se ve influenciada por factores socioculturales, mediáticos y familiares.' },
      { context: 'Clínico', text: 'Alteraciones en la autoimagen son centrales en los trastornos alimentarios (anorexia, bulimia) y en la dismorfia corporal. El tratamiento incluye TCC y terapia de imagen corporal.' }
    ],
    related: ['autoconcepto', 'autoestima', 'dismorfia corporal', 'anorexia', 'bulimia', 'BSQ']
  },
  {
    term: 'Hipocondría',
    aliases: ['hipocondría', 'trastorno de ansiedad por enfermedad', 'preocupación por la salud'],
    definition: 'La hipocondría (trastorno de ansiedad por enfermedad) se caracteriza por la preocupación excesiva y persistente de tener o contraer una enfermedad grave, a pesar de la ausencia de evidencia médica. El paciente interpreta las sensaciones corporales normales como signos de enfermedad.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la escala WHIIRS (Whiteley Index) y el IAS (Illness Attitude Scales). El tratamiento incluye TCC (reestructuración cognitiva) y, en algunos casos, ISRS.' },
      { context: 'Clínico', text: 'Frecuente comorbilidad con depresión y trastornos de ansiedad. El paciente busca repetidamente atención médica y puede tener múltiples consultas. Diferenciar de la somatización (síntomas físicos sin causa médica).' }
    ],
    related: ['ansiedad', 'somatización', 'TCC', 'ISRS', 'preocupación por la salud']
  },
  {
    term: 'Histeria',
    aliases: ['histeria', 'trastorno de conversión', 'trastorno funcional neurológico'],
    definition: 'La histeria (trastorno de conversión o trastorno funcional neurológico) se caracteriza por la presencia de síntomas neurológicos (parálisis, convulsiones, ceguera, sordera) que no se explican por una condición médica. Los síntomas son involuntarios y causan malestar significativo.',
    senses: [
      { context: 'Psiquiatría', text: 'Se evalúa con la entrevista clínica y pruebas complementarias para descartar causas orgánicas. El tratamiento incluye psicoeducación, TCC y rehabilitación física/ocupacional.' },
      { context: 'Neurología', text: 'Los síntomas funcionales son reales para el paciente (no son fingidos). La neuroimagen y las pruebas neurofisiológicas son normales. El diagnóstico debe ser positivo (signos clínicos de funcionalidad), no de exclusión.' }
    ],
    related: ['conversión', 'trastorno funcional', 'somatización', 'psicoeducación', 'TCC']
  },
  {
    term: 'Melancolía',
    aliases: ['melancolía', 'melancólico', 'depresión melancólica'],
    definition: 'La melancolía es un subtipo de depresión caracterizado por anhedonia (incapacidad de sentir placer), embotamiento afectivo, pérdida de reactividad al entorno, empeoramiento matutino, despertar precoz, pérdida de peso y agitación o retardo psicomotor.',
    senses: [
      { context: 'Psiquiatría', text: 'Se considera un subtipo de depresión mayor con características melancólicas (DSM-5). Tiene mayor respuesta a antidepresivos (especialmente tricíclicos y ECT) que a placebo.' },
      { context: 'Histórico', text: 'En la psiquiatría clásica, la melancolía era uno de los cuatro temperamentos (hipocrático). En la actualidad, se considera un subtipo de depresión mayor.' }
    ],
    related: ['depresión', 'anhedonia', 'embotamiento afectivo', 'tricíclicos', 'ECT']
  },
  {
    term: 'Apego',
    aliases: ['apego', 'apego seguro', 'apego inseguro', 'teoría del apego'],
    definition: 'El apego es el vínculo emocional entre el bebé y el cuidador. Ainsworth identificó 4 estilos: seguro, evitativo, ambivalente/resistente y desorganizado. Los modelos internos de trabajo (internal working models) influyen en las relaciones adultas.',
    senses: [
      { context: 'Psicología del desarrollo', text: 'La "Situación del Extraño" (Ainsworth) es el método de evaluación clásico. El apego seguro se asocia a mejor regulación emocional y relaciones interpersonales en la adultez.' },
      { context: 'Psicoterapia', text: 'La teoría del apego (Bowlby) es la base de la terapia de esquemas y de la terapia focalizada en la emoción (EFT). Los estilos de apego inseguro se asocian a trastornos de personalidad y depresión.' }
    ],
    related: ['Bowlby', 'Ainsworth', 'Situación del Extraño', 'modelos internos de trabajo', 'terapia de esquemas']
  },
  {
    term: 'Resiliencia',
    aliases: ['resiliencia', 'resiliente', 'resistencia psicológica'],
    definition: 'La resiliencia es la capacidad de adaptarse positivamente ante la adversidad, el trauma o el estrés significativo. No es ausencia de sufrimiento, sino recuperación y crecimiento. Factores protectores: apoyo social, autoeficacia, sentido de coherencia, flexibilidad cognitiva, optimismo.',
    senses: [
      { context: 'Psicología positiva', text: 'La resiliencia se puede fomentar con intervenciones: psicoeducación, entrenamiento en habilidades de afrontamiento, fortalecimiento de la red social, desarrollo de la autoeficacia.' },
      { context: 'Desarrollo', text: 'La resiliencia en la infancia se asocia a temperamento fácil, vínculo seguro con el cuidador y apoyo social. En la adultez, a flexibilidad cognitiva y redes de apoyo.' }
    ],
    related: ['trauma', 'afrontamiento', 'autoeficacia', 'apoyo social', 'crecimiento postraumático']
  },
  {
    term: 'Bienestar',
    aliases: ['bienestar', 'bienestar subjetivo', 'bienestar psicológico', 'felicidad'],
    definition: 'El bienestar es un estado de satisfacción con la vida y de funcionamiento óptimo. Incluye bienestar subjetivo (felicidad, satisfacción con la vida) y bienestar psicológico (crecimiento, propósito, autonomía, relaciones positivas).',
    senses: [
      { context: 'Psicología positiva', text: 'Se evalúa con WHO-5, SWLS, SF-36. El bienestar subjetivo (Diener) se compone de afecto positivo, afecto negativo y satisfacción con la vida. El bienestar psicológico (Ryff) incluye 6 dimensiones: autoaceptación, propósito, crecimiento, relaciones, autonomía y dominio del entorno.' },
      { context: 'Clínico', text: 'El bienestar es un objetivo terapéutico en psicoterapia. Las intervenciones basadas en la psicología positiva (gratitud, fortalezas, mindfulness) han mostrado eficacia para mejorar el bienestar.' }
    ],
    related: ['WHO-5', 'SWLS', 'SF-36', 'felicidad', 'satisfacción con la vida', 'psicología positiva']
  },
  {
    term: 'Mindfulness',
    aliases: ['mindfulness', 'atención plena', 'conciencia plena', 'meditación'],
    definition: 'El mindfulness es la atención plena al momento presente, sin juzgar. Es una práctica contemplativa que se ha integrado en la psicoterapia (MBSR, MBCT). Incluye la observación de pensamientos, emociones y sensaciones corporales sin reaccionar.',
    senses: [
      { context: 'Psicoterapia', text: 'El MBSR (Mindfulness-Based Stress Reduction) de Kabat-Zinn es un programa de 8 semanas para reducir el estrés. El MBCT (Mindfulness-Based Cognitive Therapy) previene recaídas en depresión. Se evalúa con MAAS (Mindful Attention Awareness Scale).' },
      { context: 'Neurociencia', text: 'El mindfulness se asocia a cambios en la corteza prefrontal, la amígdala y la ínsula. Estudios de neuroimagen muestran aumento de la densidad de materia gris en el hipocampo y reducción en la amígdala.' }
    ],
    related: ['MBSR', 'MBCT', 'meditación', 'estrés', 'depresión', 'MAAS']
  },
  {
    term: 'Empatía',
    aliases: ['empatía', 'empático', 'empatizar'],
    definition: 'La empatía es la capacidad de comprender y compartir los sentimientos de otra persona. Incluye empatía cognitiva (comprender la perspectiva del otro) y empatía afectiva (compartir las emociones del otro).',
    senses: [
      { context: 'Psicología', text: 'La empatía es fundamental en la relación terapéutica. Se evalúa con el IRI (Interpersonal Reactivity Index) y el EQ (Empathy Quotient). La empatía afectiva se asocia a la corteza cingulada anterior y la ínsula.' },
      { context: 'Neurociencia', text: 'La empatía se asocia a las neuronas espejo y a la corteza cingulada anterior. Alteraciones en la empatía se observan en el TEA, la psicopatía y algunas demencias.' }
    ],
    related: ['TEA', 'psicopatía', 'neuronas espejo', 'relación terapéutica', 'IRI', 'EQ']
  },
  {
    term: 'Autoeficacia',
    aliases: ['autoeficacia', 'auto-efficacy', 'autoeficacia percibida'],
    definition: 'La autoeficacia es la creencia en la capacidad de uno mismo para realizar una tarea o alcanzar un objetivo. Es un concepto central de la teoría social cognitiva de Bandura. Influye en la motivación, el esfuerzo y la persistencia.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con escalas específicas (General Self-Efficacy Scale, GSE). La autoeficacia se desarrolla a través de experiencias de dominio, modelado vicario, persuasión social y estados fisiológicos.' },
      { context: 'Clínico', text: 'La autoeficacia es un factor protector contra la depresión y la ansiedad. Las intervenciones terapéuticas buscan aumentar la autoeficacia del paciente.' }
    ],
    related: ['Bandura', 'motivación', 'autoestima', 'depresión', 'ansiedad', 'GSE']
  },
  {
    term: 'Locus de control',
    aliases: ['locus de control', 'locus interno', 'locus externo'],
    definition: 'El locus de control es la creencia sobre quién o qué controla los eventos de la vida. Locus interno: la persona cree que controla su vida. Locus externo: la persona cree que los eventos están controlados por fuerzas externas (suerte, destino, otros).',
    senses: [
      { context: 'Psicología', text: 'Desarrollado por Rotter (1966). Se evalúa con la escala I-E (Internal-External Locus of Control). El locus interno se asocia a mayor bienestar y salud mental. El locus externo se asocia a depresión y ansiedad.' },
      { context: 'Clínico', text: 'La terapia cognitiva busca modificar el locus de control externo hacia uno más interno, aumentando el sentido de agencia y autoeficacia.' }
    ],
    related: ['autoeficacia', 'autoestima', 'depresión', 'ansiedad', 'Rotter', 'agency']
  },
  {
    term: 'Autoconcepto',
    aliases: ['autoconcepto', 'auto-concepto', 'self-concept'],
    definition: 'El autoconcepto es la imagen que una persona tiene de sí misma, incluyendo sus características, habilidades, valores y roles. Es un constructo multidimensional que incluye el autoconcepto físico, académico, social y emocional.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Self-Concept Questionnaire (SCQ) y el Self-Description Questionnaire (SDQ). El autoconcepto se desarrolla a través de las experiencias y la retroalimentación social.' },
      { context: 'Clínico', text: 'Alteraciones en el autoconcepto se asocian a depresión, ansiedad y trastornos de la personalidad. La TCC busca modificar autoconceptos negativos.' }
    ],
    related: ['autoestima', 'autoimagen', 'autoeficacia', 'identidad', 'TCC']
  },
  {
    term: 'Autoimagen',
    aliases: ['autoimagen', 'imagen de sí mismo', 'self-image'],
    definition: 'La autoimagen es la representación mental que una persona tiene de su apariencia física y su ser. Incluye la percepción del cuerpo, la apariencia y la identidad física. Alteraciones: dismorfia corporal, insatisfacción corporal.',
    senses: [
      { context: 'Psicología', text: 'Se evalúa con el Body Shape Questionnaire (BSQ) y el MBSRQ (Multidimensional Body-Self Relations Questionnaire). La autoimagen se ve influenciada por factores socioculturales, mediáticos y familiares.' },
      { context: 'Clínico', text: 'Alteraciones en la autoimagen son centrales en los trastornos alimentarios (anorexia, bulimia) y en la dismorfia corporal. El tratamiento incluye TCC y terapia de imagen corporal.' }
    ],
    related: ['autoconcepto', 'autoestima', 'dismorfia corporal', 'anorexia', 'bulimia', 'BSQ']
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
