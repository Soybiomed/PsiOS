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
      ['trastorno-aprendizaje', 'Trastorno específico del aprendizaje', 'dislexia disgrafia discalculia escolar']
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
      ['trastorno-adaptacion', 'Trastorno de adaptación', 'estres adaptacion cambio vital']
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
      ['encopresis', 'Encopresis', 'defecacion involuntaria']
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
      ['apnea-sueno', 'Apnea del sueño', 'ronquidos apnea respiratoria sueño']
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
      ['adiccion-internet', 'Uso problemático de internet / videojuegos', 'gaming internet redes sociales adiccion']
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
      ['conducta-disocial', 'Trastorno de conducta', 'conducta disocial reglas agresión']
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
      ['disforia-genero', 'Disforia de género', 'identidad de género incongruencia']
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
      ['sin-diagnostico', 'Evaluación / diagnóstico diferencial pendiente', 'sin diagnostico pendiente estudio evaluacion']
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
