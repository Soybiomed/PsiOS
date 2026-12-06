/* ==========================================================================
   PsiOS · Catálogo orientativo de problemas/trastornos clínicos

   Se usa para etiquetar la ficha del paciente. Las etiquetas son auxiliares
   de registro, no diagnósticos: deben revisarse contra DSM-5-TR / CIE-11 y
   el juicio clínico profesional. No sustituyen la evaluación clínica.
   ========================================================================== */

const GROUPS = [
  {
    category: 'Neurodesarrollo',
    prefix: 'NEU',
    entries: [
      ['tdah', 'TDAH · Trastorno por déficit de atención/hiperactividad', 'atencion hiperactividad impulsividad adhd'],
      ['tea', 'TEA · Trastorno del espectro autista', 'autismo asperger espectro autista comunicacion social'],
      ['discapacidad-intelectual', 'Discapacidad intelectual', 'retraso mental deficit intelectual'],
      ['trastorno-comunicacion', 'Trastorno de la comunicación', 'lenguaje habla comunicacion'],
      ['trastorno-desarrollo-motor', 'Trastorno del desarrollo motor', 'coordinacion motora dispraxia'],
      ['tic-tourette', 'Tics y síndrome de Tourette', 'tics tourette movimientos involuntarios'],
      ['trastorno-aprendizaje', 'Trastorno específico del aprendizaje', 'dislexia disgrafia discalculia escolar'],
      ['trastorno-lenguaje', 'Trastorno del desarrollo del lenguaje', 'disfasia lenguaje expresivo comprensivo retraso habla'],
      ['trastorno-fluidez', 'Trastorno de la fluidez (tartamudez)', 'tartamudez disfemia fluidez verbal'],
      ['trastorno-social-comunicacion', 'Trastorno de comunicación social (pragmático)', 'pragmatica comunicacion social lenguaje'],
      ['apraxia-habla', 'Apraxia del habla infantil', 'apraxia verbal dispraxia habla'],
      ['trastorno-coordinacion', 'Trastorno del desarrollo de la coordinación', 'dispraxia coordinacion motora torpeza'],
      ['procesamiento-auditivo', 'Trastorno del procesamiento auditivo', 'auditivo escucha ruido comprension'],
      ['sindrome-down', 'Síndrome de Down', 'trisomia 21 down discapacidad intelectual'],
      ['sindrome-x-fragil', 'Síndrome X frágil', 'x fragil fragil cromosoma'],
      ['sindrome-alcoholico-fetal', 'Trastorno del espectro alcohólico fetal', 'alcohol fetal embarazo'],
      ['prematuridad', 'Prematuridad y riesgo evolutivo', 'prematuro bajo peso neonatal'],
      ['altas-capacidades', 'Altas capacidades intelectuales', 'superdotacion talento altas capacidades']
    ]
  },
  {
    category: 'Esquizofrenia y psicosis',
    prefix: 'PSI',
    entries: [
      ['esquizofrenia', 'Esquizofrenia', 'psicosis alucinaciones delirios desorganizacion'],
      ['trastorno-esquizofreniforme', 'Trastorno esquizofreniforme', 'psicosis aguda esquizofreniforme'],
      ['trastorno-esquizoafectivo', 'Trastorno esquizoafectivo', 'psicosis animo esquizoafectivo'],
      ['trastorno-delusional', 'Trastorno delirante', 'paranoia delirio persistente'],
      ['psicosis-inducida-sustancias', 'Psicosis inducida por sustancias', 'alucinaciones drogas alcohol psicosis toxica'],
      ['psicosis-secundaria', 'Psicosis secundaria a enfermedad médica', 'organicidad cerebral psicosis secundaria'],
      ['catatonia', 'Catatonia', 'inmovilidad rigidez mutismo estupor catatonico'],
      ['alucinosis-persistente', 'Alucinosis persistente', 'alucinaciones auditivas persistentes']
    ]
  },
  {
    category: 'Ánimo',
    prefix: 'ANI',
    entries: [
      ['depresion-mayor', 'Trastorno depresivo mayor', 'depresion bajo animo tristeza anhedonia'],
      ['depresion-persistente', 'Trastorno depresivo persistente (distimia)', 'distimia depresion cronica'],
      ['bipolar-i', 'Trastorno bipolar tipo I', 'manía bipolar euforia'],
      ['bipolar-ii', 'Trastorno bipolar tipo II', 'hipomanía bipolar depresion'],
      ['ciclotimia', 'Ciclotimia', 'bipolar leve oscilaciones animo'],
      ['depresion-perinatal', 'Depresión perinatal / posparto', 'posparto embarazo depresion perinatal'],
      ['trastorno-disforico-premenstrual', 'Trastorno disfórico premenstrual', 'pmdd ciclo menstrual irritabilidad'],
      ['duelo', 'Duelo y pérdida significativa', 'duelo perdida luto fallecimiento']
    ]
  },
  {
    category: 'Ansiedad y fobias',
    prefix: 'ANS',
    entries: [
      ['ansiedad-generalizada', 'Trastorno de ansiedad generalizada', 'ansiedad generalizada preocupacion gads'],
      ['trastorno-panico', 'Trastorno de pánico', 'panico ataques de panico taquicardia'],
      ['agorafobia', 'Agorafobia', 'evitacion espacios publicos panico'],
      ['fobia-social', 'Fobia social · Trastorno de ansiedad social', 'ansiedad social timidez hablar en publico lsas'],
      ['fobias-especificas', 'Fobias específicas', 'fobia miedo intenso'],
      ['ansiedad-separacion', 'Trastorno de ansiedad por separación', 'separacion apego infantil'],
      ['mutismo-selectivo', 'Mutismo selectivo', 'no hablar situaciones especificas'],
      ['estrès-postraumatico', 'Trastorno de estrés postraumático', 'tept ptsd trauma flashbacks'],
      ['trastorno-estres-agudo', 'Trastorno de estrés agudo', 'estres agudo trauma reciente'],
      ['trastorno-adaptacion', 'Trastorno de adaptación', 'estres adaptacion cambio vital'],
      ['ansiedad-sustancias', 'Trastorno de ansiedad inducido por sustancias o enfermedad médica', 'ansiedad secundaria sustancias hipertiroidismo'],
      ['hipocondria', 'Ansiedad por la salud / hipocondría', 'hipocondria preocupacion enfermedad'],
      ['fobia-sangre-inyecciones', 'Fobia a la sangre, inyecciones o heridas', 'fobia sangre agujas inyeccion'],
      ['claustrofobia', 'Claustrofobia', 'fobia espacios cerrados ascensor'],
      ['ansiedad-examen', 'Ansiedad ante exámenes y evaluación', 'examen ansiedad evaluacion academica']
    ]
  },
  {
    category: 'Obsesiones y compulsiones',
    prefix: 'OBS',
    entries: [
      ['toc', 'Trastorno obsesivo-compulsivo', 'tocs obsesiones compulsiones ybocs lavado verificacion'],
      ['trastorno-dismorfico-corporal', 'Trastorno dismórfico corporal', 'dismorfia cuerpo apariencia'],
      ['trastorno-acumulacion', 'Trastorno de acumulación', 'hoarding acumular objetos'],
      ['tricotilomania', 'Tricotilomanía', 'arrancarse cabello'],
      ['trastorno-excoriacion', 'Trastorno de excoriación', 'rascarse piel lesiones']
    ]
  },
  {
    category: 'Somáticos y disociativos',
    prefix: 'SOM',
    entries: [
      ['trastorno-sintomas-somaticos', 'Trastorno de síntomas somáticos', 'somatizacion sintomas fisicos'],
      ['ansiedad-enfermedad', 'Trastorno de ansiedad por enfermedad', 'hipocondria preocupacion enfermedad salud'],
      ['trastorno-conversion', 'Trastorno de conversión', 'conversion sintomas neurologicos funcionales'],
      ['trastorno-dolor', 'Trastorno del dolor', 'dolor cronico somatoforme'],
      ['trastorno-disociativo-identidad', 'Trastorno disociativo de identidad', 'disociacion identidad multiples'],
      ['despersonalizacion-desrealizacion', 'Despersonalización / desrealización', 'irrealidad distanciamiento yo'],
      ['amnesia-disociativa', 'Amnesia disociativa', 'perdida memoria disociativa'],
      ['trastorno-facticio', 'Trastorno facticio', 'simulacion sintomas inducidos']
    ]
  },
  {
    category: 'Conducta alimentaria y eliminación',
    prefix: 'ALI',
    entries: [
      ['anorexia-nerviosa', 'Anorexia nerviosa', 'anorexia peso restriccion alimentaria'],
      ['bulimia-nerviosa', 'Bulimia nerviosa', 'bulimia atracones purga'],
      ['trastorno-atracon-compulsivo', 'Trastorno por atracón', 'bing eating atracones sin purga'],
      ['pica', 'Pica', 'ingerir sustancias no alimentarias'],
      ['trastorno-rumiacion', 'Trastorno de rumiación', 'regurgitacion alimentos'],
      ['trastorno-evitativo-restrictivo', 'Trastorno evitativo/restrictivo de la ingesta', 'alimentos selectivo restriccion'],
      ['enuresis', 'Enuresis', 'miccion involuntaria noche'],
      ['encopresis', 'Encopresis', 'defecacion involuntaria'],
      ['ortorexia', 'Ortorexia / alimentación patológicamente saludable', 'ortorexia comida sana pureza'],
      ['vigorexia', 'Vigorexia / dismorfia muscular', 'vigorexia musculo gimnasio imagen corporal'],
      ['atracon-nocturno', 'Síndrome de ingesta nocturna', 'atracon nocturno comer noche'],
      ['trastorno-alimentario-no-especificado', 'Trastorno alimentario no especificado', 'tane alimentacion atipico']
    ]
  },
  {
    category: 'Sueño',
    prefix: 'SUE',
    entries: [
      ['insomnio', 'Insomnio', 'no dormir conciliación sueño despertares'],
      ['hipersomnia', 'Hipersomnia', 'dormir demasiado somnolencia'],
      ['narcolepsia', 'Narcolepsia', 'cataplejia somnolencia diurna'],
      ['parasomnia', 'Parasomnias', 'sonambulismo terrores nocturnos pesadillas'],
      ['piernas-inquietas', 'Síndrome de piernas inquietas', 'movimientos piernas noche'],
      ['apnea-sueno', 'Apnea del sueño', 'ronquidos apnea respiratoria sueño'],
      ['insomnio-cronico', 'Insomnio crónico', 'insomnio cronico mal dormir'],
      ['trastorno-ritmo-circadiano', 'Trastorno del ritmo circadiano', 'ritmo circadiano turnos jet lag'],
      ['somnolencia-excesiva', 'Somnolencia diurna excesiva', 'somnolencia diurna cansancio'],
      ['bruxismo', 'Bruxismo', 'bruxismo rechinar dientes'],
      ['sindrome-kleine-levin', 'Síndrome de Kleine-Levin', 'kleine levin hipersomnia recurrente']
    ]
  },
  {
    category: 'Sustancias y adicciones',
    prefix: 'SUS',
    entries: [
      ['consumo-alcohol', 'Consumo problemático de alcohol', 'alcohol etanol dependencia alcohólica cage'],
      ['consumo-cannabis', 'Consumo problemático de cannabis', 'cannabis marihuana dependencia'],
      ['consumo-opiaceos', 'Consumo de opiáceos', 'opio morfina heroína fentanilo'],
      ['consumo-cocaina', 'Consumo de cocaína', 'cocaina estimulante'],
      ['consumo-estimulantes', 'Consumo de estimulantes', 'anfetaminas metanfetamina'],
      ['consumo-sedantes', 'Consumo de sedantes / benzodiacepinas', 'benzodiacepinas ansioliticos sedantes'],
      ['consumo-tabaco', 'Consumo de tabaco / nicotina', 'tabaco cigarrillo nicotina'],
      ['juego-patologico', 'Trastorno por juego', 'juego patologico apuestas ludomania'],
      ['adiccion-internet', 'Uso problemático de internet / videojuegos', 'gaming internet redes sociales adiccion'],
      ['policonsumo', 'Policonsumo de sustancias', 'policonsumo mixto varias drogas'],
      ['abstinencia-alcoholica', 'Síndrome de abstinencia alcohólica', 'abstinencia alcohol temblor ciwa'],
      ['delirium-tremens', 'Delirium tremens', 'delirium tremens abstinencia grave'],
      ['intoxicacion-alcoholica', 'Intoxicación alcohólica aguda', 'intoxicacion alcohol borrachera'],
      ['abstinencia-benzodiacepinas', 'Abstinencia de benzodiacepinas', 'abstinencia benzodiacepinas ansioliticos'],
      ['abstinencia-opiaceos', 'Abstinencia de opiáceos', 'abstinencia opiaceos heroina'],
      ['adiccion-pornografia', 'Uso problemático de pornografía', 'pornografia compulsiva sexual'],
      ['vapeo', 'Uso de vapeadores / cigarrillos electrónicos', 'vapeo vape cigarrillo electronico nicotina']
    ]
  },
  {
    category: 'Personalidad y conducta',
    prefix: 'PER',
    entries: [
      ['personalidad-paranoide', 'Trastorno paranoide de la personalidad', 'desconfianza sospecha personalidad'],
      ['personalidad-esquizoide', 'Trastorno esquizoide de la personalidad', 'distanciamiento frialdad personalidad'],
      ['personalidad-esquizotipica', 'Trastorno esquizotípico de la personalidad', 'ideas raras percepciones inusuales'],
      ['personalidad-antissocial', 'Trastorno antisocial de la personalidad', 'conducta antisocial normas derechos'],
      ['personalidad-limitrofe', 'Trastorno límite de la personalidad', 'tlp borderline impulsividad identidad'],
      ['personalidad-histrionica', 'Trastorno histriónico de la personalidad', 'teatralidad atención emocionalidad'],
      ['personalidad-narcisista', 'Trastorno narcisista de la personalidad', 'grandiosidad admiración narcisismo'],
      ['personalidad-evitativa', 'Trastorno evitativo de la personalidad', 'evitación timidez rechazo'],
      ['personalidad-dependiente', 'Trastorno dependiente de la personalidad', 'dependencia decisiones aprobación'],
      ['personalidad-obsesiva-compulsiva', 'Trastorno obsesivo-compulsivo de la personalidad', 'perfeccionismo control orden rigor'],
      ['conducta-disruptiva', 'Trastorno disruptivo del control de impulsos', 'ira explosiones agresividad impulsos'],
      ['conducta-disocial', 'Trastorno de conducta', 'conducta disocial reglas agresión'],
      ['trastorno-negativista-desafiante', 'Trastorno negativista desafiante', 'negativista desafiante oposicion rabietas'],
      ['trastorno-explosivo-intermitente', 'Trastorno explosivo intermitente', 'explosivo intermitente agresion impulsiva'],
      ['rasgos-psicopaticos', 'Rasgos psicopáticos', 'psicopatia frialdad emocional manipulación'],
      ['personalidad-pasivo-agresiva', 'Personalidad pasivo-agresiva', 'pasivo agresivo resistencia'],
      ['personalidad-autodestructiva', 'Personalidad autodestructiva / masoquista', 'autodestructiva masoquista sufrimiento']
    ]
  },
  {
    category: 'Neurocognitivo',
    prefix: 'COG',
    entries: [
      ['delirium', 'Delirium', 'confusion aguda fluctuante atencion cam'],
      ['deterioro-cognitivo-leve', 'Deterioro cognitivo leve', 'mci memoria funciones cognitivas'],
      ['demencia', 'Demencia', 'deterioro cognitivo global memoria'],
      ['alzheimer', 'Enfermedad de Alzheimer', 'alzheimer demencia memoria'],
      ['demencia-vascular', 'Demencia vascular', 'vascular ictus demencia'],
      ['demencia-frontotemporal', 'Demencia frontotemporal', 'frontotemporal conducta lenguaje'],
      ['cuerpos-de-lewy', 'Demencia por cuerpos de Lewy', 'lewy parkinson alucinaciones'],
      ['demencia-parkinson', 'Demencia de la enfermedad de Parkinson', 'parkinson demencia'],
      ['traumatismo-craneoencefalico', 'Traumatismo craneoencefálico', 'tce golpe cabeza glasgow']
    ]
  },
  {
    category: 'Sexualidad y género',
    prefix: 'SEX',
    entries: [
      ['disfuncion-sexual', 'Disfunción sexual', 'deseo excitación orgasmo dolor sexual'],
      ['parafilia', 'Trastorno parafílico', 'parafilia excitación atípica'],
      ['disforia-genero', 'Disforia de género', 'identidad de género incongruencia'],
      ['deseo-hipoactivo', 'Deseo sexual hipoactivo', 'deseo sexual bajo libido'],
      ['disfuncion-erectil', 'Disfunción eréctil', 'ereccion impotencia'],
      ['eyaculacion-precoz', 'Eyaculación precoz', 'eyaculacion precoz rapida'],
      ['vaginismo', 'Vaginismo / dolor en la penetración', 'vaginismo dispareunia penetracion'],
      ['hipersexualidad', 'Hipersexualidad / compulsividad sexual', 'hipersexualidad compulsivo sexual'],
      ['satisfaccion-sexual', 'Problemas de satisfacción sexual', 'satisfaccion sexual pareja']
    ]
  },
  {
    category: 'Riesgo y motivos de consulta',
    prefix: 'RIE',
    entries: [
      ['ideacion-suicida', 'Ideación suicida / conducta suicida', 'suicidio ideacion autolesion riesgo c-ssrs'],
      ['autolesion', 'Autolesión no suicida', 'autolesiones cortes daño deliberado'],
      ['violencia-familiar', 'Violencia familiar / pareja', 'violencia maltrato abuso pareja'],
      ['estres-academico-laboral', 'Estrés académico o laboral', 'estres estudio trabajo burnout examen'],
      ['problemas-interpersonales', 'Dificultades interpersonales / vinculares', 'conflicto pareja familia relaciones'],
      ['baja-autoestima', 'Baja autoestima / autoconcepto negativo', 'autoestima inseguridad autoconcepto'],
      ['duelo-perinatal', 'Duelo perinatal', 'perdida embarazo bebe duelo'],
      ['sin-diagnostico', 'Evaluación / diagnóstico diferencial pendiente', 'sin diagnostico pendiente estudio evaluacion'],
      ['simulacion-disimulacion', 'Simulación / disimulación de síntomas', 'simulacion exageracion disimulacion'],
      ['baja-adherencia', 'Baja adherencia al tratamiento', 'abandono tratamiento adherencia'],
      ['crisis-vital', 'Crisis vital / acontecimiento estresante', 'crisis vital duelo ruptura'],
      ['riesgo-heterolesivo', 'Riesgo heteroagresivo', 'heteroagresion riesgo agredir'],
      ['deterioro-funcional', 'Deterioro funcional significativo', 'deterioro funcional autonomia discapacidad']
    ]
  },
  {
    category: 'Síndromes neuropsicológicos',
    prefix: 'NEURO',
    entries: [
      ['afasia', 'Afasia', 'afasia lenguaje expresivo comprensivo'],
      ['apraxia', 'Apraxia', 'apraxia gesto movimiento aprendido'],
      ['agnosia', 'Agnosia', 'agnosia reconocimiento visual'],
      ['alexia', 'Alexia', 'alexia lectura adquirida'],
      ['agrafia', 'Agrafia', 'agrafia escritura adquirida'],
      ['acalculia', 'Acalculia', 'acalculia calculo numeros'],
      ['amnesia-global', 'Amnesia global', 'amnesia anterograda retrograda'],
      ['sindrome-korsakoff', 'Síndrome de Korsakoff', 'korsakoff memoria alcohol tiamina'],
      ['heminegligencia', 'Heminegligencia espacial', 'negligencia hemicuerpo hemiespacio'],
      ['sindrome-frontal', 'Síndrome frontal / disejecutivo', 'frontal ejecutivo planificacion perseveracion'],
      ['sindrome-balint', 'Síndrome de Balint', 'balint simultanagnosia ataxia optica'],
      ['sindrome-gerstmann', 'Síndrome de Gerstmann', 'gerstmann dedos derecha izquierda calculo'],
      ['sindrome-desconexion', 'Síndrome de desconexión', 'desconexion calloso hemisferios'],
      ['sindrome-talamico', 'Síndrome talámico', 'talamo dolor hemisferio'],
      ['sindrome-cerebeloso', 'Síndrome cerebeloso', 'cerebelo ataxia coordinacion'],
      ['sindrome-parkinsoniano', 'Síndrome parkinsoniano', 'parkinson rigidez bradicinesia temblor'],
      ['temblor-esencial', 'Temblor esencial', 'temblor esencial accion'],
      ['esclerosis-multiple', 'Esclerosis múltiple', 'esclerosis multiple desmielinizante brotes'],
      ['epilepsia', 'Epilepsia', 'crisis epilepticas convulsiones'],
      ['migrana', 'Migraña', 'migrana cefalea aura'],
      ['paralisis-cerebral', 'Parálisis cerebral', 'paralisis cerebral pc infantil'],
      ['hidrocefalia', 'Hidrocefalia', 'hidrocefalia ventriculos'],
      ['tumor-cerebral', 'Tumor cerebral', 'tumor cerebral neoplasia'],
      ['acv', 'Accidente cerebrovascular (ACV)', 'ictus acv infarto hemorragia'],
      ['enfermedad-huntington', 'Enfermedad de Huntington', 'huntington corea genetica'],
      ['demencia-mixta', 'Demencia mixta', 'demencia mixta alzheimer vascular'],
      ['hidrocefalia-normotensiva', 'Hidrocefalia normotensiva', 'hidrocefalia normotensiva marcha incontinencia'],
      ['hematoma-subdural', 'Hematoma subdural', 'subdural hematoma anciano caida'],
      ['sindrome-confusional', 'Síndrome confusional', 'confusion desorientacion fluctuante'],
      ['sindrome-wernicke', 'Encefalopatía de Wernicke', 'wernicke tiamina ataxia oftalmoplejia']
    ]
  },
  {
    category: 'Síndromes psiquiátricos y farmacológicos',
    prefix: 'FAR',
    entries: [
      ['sindrome-serotoninergico', 'Síndrome serotoninérgico', 'serotoninergico serotonina hipertermia'],
      ['sindrome-neuroleptico-maligno', 'Síndrome neuroléptico maligno', 'neuroléptico maligno rigidez fiebre'],
      ['sindrome-extrapiramidal', 'Síndrome extrapiramidal', 'extrapiramidal rigidez temblor'],
      ['acatisia', 'Acatisia', 'acatisia inquietud motora'],
      ['distonia-aguda', 'Distonía aguda', 'distonia aguda torticolis'],
      ['parkinsonismo-farmacologico', 'Parkinsonismo farmacológico', 'parkinsonismo antipsicoticos'],
      ['discinesia-tardia', 'Discinesia tardía', 'discinesia tardia movimientos'],
      ['sindrome-metabolico-antipsicoticos', 'Síndrome metabólico por antipsicóticos', 'metabolico antipsicoticos peso glucosa'],
      ['psicosis-puerperal', 'Psicosis puerperal', 'psicosis puerperal postparto'],
      ['depresion-resistente', 'Depresión resistente al tratamiento', 'depresion resistente refractaria'],
      ['ciclado-rapido', 'Ciclado rápido bipolar', 'ciclado rapido bipolar'],
      ['catatonia-maligna', 'Catatonía maligna', 'catatonia maligna fiebre autonómica'],
      ['sindrome-amotivacional', 'Síndrome amotivacional', 'amotivacional apatia esquizofrenia'],
      ['sindrome-abulia', 'Abulia', 'abulia falta voluntad iniciativa'],
      ['sindrome-apatico', 'Síndrome apático', 'apatia desinteres'],
      ['sindrome-desinhibicion', 'Síndrome de desinhibición', 'desinhibicion impulsividad social'],
      ['sindrome-ansioso-depresivo', 'Síndrome ansioso-depresivo', 'ansioso depresivo mixto'],
      ['sintomas-medicos-funcionales', 'Síntomas médicos funcionales', 'funcional disociativo neurologico'],
      ['abstinencia-antidepresivos', 'Síndrome de retirada de antidepresivos', 'retirada antidepresivos discontinuacion'],
      ['retirada-antipsicoticos', 'Síndrome de retirada de antipsicóticos', 'retirada antipsicoticos'],
      ['hiperprolactinemia', 'Hiperprolactinemia farmacológica', 'prolactina antipsicoticos galactorrea'],
      ['sindrome-qt-largo', 'Prolongación del intervalo QT', 'qt largo farmacos arritmia'],
      ['confusion-farmacologica', 'Confusión inducida por fármacos', 'confusion farmacos polifarmacia'],
      ['sindrome-de-dependencia', 'Dependencia farmacológica', 'dependencia medicamentos']
    ]
  },
  {
    category: 'Trauma, duelo y adversidad',
    prefix: 'TRA',
    entries: [
      ['trauma-complejo', 'Trauma complejo / TEPT complejo', 'trauma complejo tept complejo'],
      ['maltrato-infantil', 'Maltrato infantil', 'maltrato infantil abuso negligencia'],
      ['abuso-sexual', 'Abuso sexual', 'abuso sexual agresion'],
      ['trauma-relacional', 'Trauma relacional', 'trauma relacional vinculo'],
      ['apego-desorganizado', 'Apego desorganizado', 'apego desorganizado infantil'],
      ['trastorno-reactivo-apego', 'Trastorno reactivo del apego', 'apego reactivo institucionalizacion'],
      ['trastorno-implicacion-social', 'Trastorno de implicación social', 'implicacion social desinhibido'],
      ['duelo-complicado', 'Duelo complicado / prolongado', 'duelo complicado prolongado'],
      ['duelo-migratorio', 'Duelo migratorio', 'migracion duelo pais'],
      ['estres-aculturativo', 'Estrés aculturativo', 'aculturacion migrante adaptacion'],
      ['refugiado', 'Experiencia de refugio y asilo', 'refugiado asilo desplazamiento'],
      ['catastrofe', 'Exposición a catástrofe o desastre', 'catastrofe desastre terremoto'],
      ['trauma-vicario', 'Trauma vicario / fatiga por compasión', 'vicario compasion profesionales'],
      ['adversidad-infantil', 'Adversidad en la infancia (ACEs)', 'adversidad infantil aces'],
      ['ruptura-pareja', 'Ruptura de pareja', 'ruptura divorcio separacion'],
      ['separacion-divorcio', 'Separación y divorcio', 'divorcio separacion familia'],
      ['adopcion', 'Adopción y construcción del vínculo', 'adopcion vinculo'],
      ['acogimiento', 'Acogimiento familiar / residencial', 'acogimiento tutela'],
      ['encarcelamiento', 'Encarcelamiento y reinserción', 'carcel prision reincidencia'],
      ['jubilacion', 'Jubilación y transición vital', 'jubilacion retiro'],
      ['nido-vacio', 'Síndrome del nido vacío', 'nido vacio hijos independencia'],
      ['cuidado-cuidador', 'Sobrecarga del cuidador', 'cuidador sobrecarga burnout']
    ]
  },
  {
    category: 'Salud física y psicosomática',
    prefix: 'MED',
    entries: [
      ['fibromialgia', 'Fibromialgia', 'fibromialgia dolor difuso fatiga'],
      ['fatiga-cronica', 'Síndrome de fatiga crónica / EM-SFC', 'fatiga cronica agotamiento'],
      ['dolor-lumbar', 'Dolor lumbar crónico', 'lumbalgia dolor espalda'],
      ['cefalea-tensional', 'Cefalea tensional', 'cefalea tension'],
      ['colon-irritable', 'Síndrome de intestino irritable', 'colon irritable digestivo'],
      ['dispepsia-funcional', 'Dispepsia funcional', 'dispepsia estomago funcional'],
      ['vejiga-dolorosa', 'Síndrome de vejiga dolorosa', 'vejiga dolorosa cistitis intersticial'],
      ['dismenorrea', 'Dismenorrea', 'dismenorrea menstruacion dolor'],
      ['vulvodinia', 'Vulvodinia', 'vulvodinia dolor vulvar'],
      ['dolor-pelvico-cronico', 'Dolor pélvico crónico', 'dolor pelvico cronico'],
      ['sindrome-realimentacion', 'Síndrome de realimentación', 'realimentacion refeeding'],
      ['obesidad', 'Obesidad', 'obesidad peso imc'],
      ['diabetes', 'Diabetes y carga psicológica', 'diabetes glucemia'],
      ['hipertension', 'Hipertensión y factores psicosociales', 'hipertension tension arterial'],
      ['asma', 'Asma y factores emocionales', 'asma bronquial'],
      ['cancer', 'Cáncer y malestar psicológico', 'cancer oncologia'],
      ['cuidados-paliativos', 'Cuidados paliativos y final de vida', 'paliativos final de vida'],
      ['dolor-oncologico', 'Dolor oncológico', 'dolor cancer oncologico'],
      ['covid-persistente', 'COVID persistente', 'covid persistente secuelas'],
      ['enfermedad-cronica', 'Enfermedad crónica y adaptación', 'enfermedad cronica adaptacion'],
      ['adherencia-terapeutica', 'Problemas de adherencia terapéutica', 'adherencia medicacion tratamiento'],
      ['dolor-cronico', 'Dolor crónico', 'dolor cronico persistente'],
      ['prurito-psicogeno', 'Prurito psicógeno', 'picor psicogeno prurito'],
      ['insomnio-medico', 'Insomnio asociado a enfermedad médica', 'insomnio dolor enfermedad']
    ]
  },
  {
    category: 'Perinatal y parentalidad',
    prefix: 'PERI',
    entries: [
      ['ansiedad-perinatal', 'Ansiedad perinatal', 'ansiedad embarazo postparto'],
      ['toc-perinatal', 'TOC perinatal', 'toc embarazo postparto obsesiones'],
      ['miedo-parto', 'Miedo al parto / tocophobia', 'tocofobia miedo parto'],
      ['trauma-parto', 'Trauma del parto', 'trauma parto nacimiento'],
      ['infertilidad', 'Infertilidad', 'infertilidad no embarazo'],
      ['reproduccion-asistida', 'Reproducción asistida', 'fiv reproduccion asistida'],
      ['paternidad', 'Transición a la paternidad', 'paternidad padre'],
      ['lactancia', 'Dificultades con la lactancia', 'lactancia materna'],
      ['crianza', 'Dificultades de crianza', 'crianza hijos educacion'],
      ['agotamiento-parental', 'Agotamiento parental / burnout parental', 'burnout parental agotamiento crianza'],
      ['violencia-obstetrica', 'Violencia obstétrica', 'violencia obstetrica parto'],
      ['interrupcion-embarazo', 'Interrupción voluntaria del embarazo', 'aborto interrupcion embarazo'],
      ['embarazo-adolescente', 'Embarazo adolescente', 'embarazo adolescente'],
      ['puerperio', 'Puerperio y adaptación posparto', 'puerperio posparto'],
      ['parentalidad-neurodivergente', 'Parentalidad en neurodivergencia', 'crianza autismo tdah']
    ]
  },
  {
    category: 'Social, escolar y ocupacional',
    prefix: 'SOC',
    entries: [
      ['acoso-escolar', 'Acoso escolar / bullying', 'bullying acoso escolar ciberacoso'],
      ['acoso-laboral', 'Acoso laboral / mobbing', 'mobbing acoso trabajo'],
      ['fracaso-escolar', 'Fracaso escolar', 'fracaso escolar rendimiento'],
      ['rechazo-escolar', 'Rechazo escolar', 'rechazo escolar negativa colegio'],
      ['absentismo', 'Absentismo escolar', 'absentismo faltar clases'],
      ['problemas-conducta-aula', 'Problemas de conducta en el aula', 'conducta aula disruptivo'],
      ['transicion-universitaria', 'Transición a la universidad', 'universidad transicion estudio'],
      ['desempleo', 'Desempleo', 'desempleo paro trabajo'],
      ['precariedad-laboral', 'Precariedad laboral', 'precariedad trabajo inestabilidad'],
      ['conflictos-laborales', 'Conflictos laborales', 'conflicto trabajo jefe companeros'],
      ['aislamiento-social', 'Aislamiento social', 'aislamiento retiro social'],
      ['soledad', 'Soledad no deseada', 'soledad solo'],
      ['problemas-familia', 'Problemas familiares', 'familia conflictos'],
      ['conflicto-pareja', 'Conflicto de pareja', 'pareja conflicto discusiones'],
      ['pobreza', 'Pobreza y exclusión material', 'pobreza recursos'],
      ['exclusion-social', 'Exclusión social', 'exclusion marginacion'],
      ['discriminacion', 'Discriminación', 'discriminacion racismo sexismo'],
      ['problemas-legales', 'Problemas legales', 'legal juicio denuncia'],
      ['burnout', 'Burnout / desgaste profesional', 'burnout desgaste laboral'],
      ['adaptacion-cultural', 'Adaptación cultural', 'cultural adaptacion migracion']
    ]
  }
];

export const CLINICAL_PROBLEM_OPTIONS = GROUPS.flatMap(group =>
  group.entries.map(([id, label, aliases], index) => ({
    id: `problema-${id}`,
    label,
    category: group.category,
    code: `${group.prefix}-${String(index + 1).padStart(2, '0')}`,
    isClinicalEntity: true,
    aliases: String(aliases || '').split(' ').filter(Boolean)
  }))
);

export const CLINICAL_PROBLEM_DISCLAIMER = 'Estas etiquetas son orientativas (DSM-5-TR / CIE-11) y no constituyen un diagnóstico. El profesional debe confirmarlas con la evaluación clínica.';
