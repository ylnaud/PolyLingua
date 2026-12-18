import type { LanguageId } from './languages';
import type { LevelId } from './levels';

export interface MatrixWord {
  word: string;
  es: string;
  forms?: string[];
  esForms?: string[];
}

export type MatrixColumnRole = 'subject' | 'modal' | 'action' | 'object' | 'adjective';

export interface MatrixColumn {
  label: string;
  labelTarget: string;
  role: MatrixColumnRole;
  items: MatrixWord[];
  /**
   * Qué columna elige el índice para resolver `forms`/`esForms` de esta
   * columna. Por defecto 'subject' (comportamiento de siempre, no rompe
   * nada existente). En la matriz pasiva, el participio concuerda en
   * género con el sujeto-sustantivo vía agreesWith: 'subject' (default).
   */
  agreesWith?: MatrixColumnRole;
}

export interface PhraseMatrix {
  id: string;
  name: string;
  /** Nota pedagógica corta: se renderiza en la UI debajo de la pestaña de nivel. */
  description: string;
  level: LevelId;
  columns: MatrixColumn[];
  /** Label corto de pestaña. Sin esto, cae a level.toUpperCase(). Necesario
   *  cuando un nivel tiene más de una matriz (B2 pasiva + subjuntivo). */
  tabLabel?: string;
}

export type PhraseAssembler = (words: string[]) => string;

// Los 5 idiomas comparten el mismo esqueleto de vocabulario para las
// columnas 'action'/'object' (mismo orden, mismos glosses en español), así
// que estos dos sets — usados para filtrar combinaciones acción×objeto sin
// sentido semántico en generador-frases.astro — cubren los 5 a la vez sin
// duplicar nada por idioma. Ej.: "aprender alemán" tiene sentido, "viajar
// alemán"/"comprar el francés" no (esos verbos no toman un idioma como
// objeto directo).
export const LANGUAGE_OBJECT_GLOSSES = new Set(['alemán', 'inglés', 'francés', 'español']);
export const INCOMPATIBLE_ACTION_GLOSSES = new Set(['viajar', 'comprar', 'trabajar', 'vivir']);

/** Filtro de sentido semántico usado al armar el producto cartesiano acción×objeto. */
export function isActionObjectCompatible(actionEs: string, objectEs: string): boolean {
  return !(LANGUAGE_OBJECT_GLOSSES.has(objectEs) && INCOMPATIBLE_ACTION_GLOSSES.has(actionEs));
}

export interface LanguageMatrixConfig {
  matrices: PhraseMatrix[];
  assemble: PhraseAssembler;
}

// Conjugaciones al español compartidas entre idiomas: cada string ya incluye
// el sujeto ("Yo quiero", no solo "quiero") para poder resolver de forma
// pareja construcciones irregulares como "gustar" (pronombre + "gusta", no
// conjugación por sujeto) sin reglas especiales por verbo.
const ES_QUERER = [
  'Yo quiero',
  'Tú quieres',
  'Él quiere',
  'Ella quiere',
  'Nosotros queremos',
  'Vosotros queréis',
];
const ES_DEBER = [
  'Yo debo',
  'Tú debes',
  'Él debe',
  'Ella debe',
  'Nosotros debemos',
  'Vosotros debéis',
];
const ES_PODER = [
  'Yo puedo',
  'Tú puedes',
  'Él puede',
  'Ella puede',
  'Nosotros podemos',
  'Vosotros podéis',
];
const ES_DEBERIA = [
  'Yo debería',
  'Tú deberías',
  'Él debería',
  'Ella debería',
  'Nosotros deberíamos',
  'Vosotros deberíais',
];
const ES_NECESITAR = [
  'Yo necesito',
  'Tú necesitas',
  'Él necesita',
  'Ella necesita',
  'Nosotros necesitamos',
  'Vosotros necesitáis',
];
const ES_TENER_QUE = [
  'Yo tengo que',
  'Tú tienes que',
  'Él tiene que',
  'Ella tiene que',
  'Nosotros tenemos que',
  'Vosotros tenéis que',
];
const ES_GUSTAR = [
  'A mí me gusta',
  'A ti te gusta',
  'A él le gusta',
  'A ella le gusta',
  'A nosotros nos gusta',
  'A vosotros os gusta',
];
const ES_PREFERIR = [
  'Yo prefiero',
  'Tú prefieres',
  'Él prefiere',
  'Ella prefiere',
  'Nosotros preferimos',
  'Vosotros preferís',
];
// Nuevo modal compartido A1-B1: "saber (hacer algo)" en fr/it/pt, y su
// equivalente de permiso "poder/tener permiso de" en de/en.
const ES_SABER = [
  'Yo sé',
  'Tú sabes',
  'Él sabe',
  'Ella sabe',
  'Nosotros sabemos',
  'Vosotros sabéis',
];
const ES_TENGO_PERMISO = [
  'Yo tengo permiso de',
  'Tú tienes permiso de',
  'Él tiene permiso de',
  'Ella tiene permiso de',
  'Nosotros tenemos permiso de',
  'Vosotros tenéis permiso de',
];

// Mismos verbos, ahora en pretérito imperfecto (para la matriz de A2 "pasado").
const ES_QUERIA = [
  'Yo quería',
  'Tú querías',
  'Él quería',
  'Ella quería',
  'Nosotros queríamos',
  'Vosotros queríais',
];
const ES_DEBIA = [
  'Yo debía',
  'Tú debías',
  'Él debía',
  'Ella debía',
  'Nosotros debíamos',
  'Vosotros debíais',
];
const ES_PODIA = [
  'Yo podía',
  'Tú podías',
  'Él podía',
  'Ella podía',
  'Nosotros podíamos',
  'Vosotros podíais',
];
const ES_NECESITABA = [
  'Yo necesitaba',
  'Tú necesitabas',
  'Él necesitaba',
  'Ella necesitaba',
  'Nosotros necesitábamos',
  'Vosotros necesitabais',
];
const ES_TENIA_QUE = [
  'Yo tenía que',
  'Tú tenías que',
  'Él tenía que',
  'Ella tenía que',
  'Nosotros teníamos que',
  'Vosotros teníais que',
];
const ES_GUSTABA = [
  'A mí me gustaba',
  'A ti te gustaba',
  'A él le gustaba',
  'A ella le gustaba',
  'A nosotros nos gustaba',
  'A vosotros os gustaba',
];
const ES_PREFERIA = [
  'Yo prefería',
  'Tú preferías',
  'Él prefería',
  'Ella prefería',
  'Nosotros preferíamos',
  'Vosotros preferíais',
];
const ES_SABIA = [
  'Yo sabía',
  'Tú sabías',
  'Él sabía',
  'Ella sabía',
  'Nosotros sabíamos',
  'Vosotros sabíais',
];
const ES_TENIA_PERMISO = [
  'Yo tenía permiso de',
  'Tú tenías permiso de',
  'Él tenía permiso de',
  'Ella tenía permiso de',
  'Nosotros teníamos permiso de',
  'Vosotros teníais permiso de',
];

// Mismos verbos, ahora en condicional (para la matriz de B1 "cortesía/hipótesis").
const ES_QUISIERA = [
  'Yo quisiera',
  'Tú quisieras',
  'Él quisiera',
  'Ella quisiera',
  'Nosotros quisiéramos',
  'Vosotros quisierais',
];
const ES_PODRIA = [
  'Yo podría',
  'Tú podrías',
  'Él podría',
  'Ella podría',
  'Nosotros podríamos',
  'Vosotros podríais',
];
const ES_NECESITARIA = [
  'Yo necesitaría',
  'Tú necesitarías',
  'Él necesitaría',
  'Ella necesitaría',
  'Nosotros necesitaríamos',
  'Vosotros necesitaríais',
];
const ES_TENDRIA_QUE = [
  'Yo tendría que',
  'Tú tendrías que',
  'Él tendría que',
  'Ella tendría que',
  'Nosotros tendríamos que',
  'Vosotros tendríais que',
];
const ES_GUSTARIA = [
  'A mí me gustaría',
  'A ti te gustaría',
  'A él le gustaría',
  'A ella le gustaría',
  'A nosotros nos gustaría',
  'A vosotros os gustaría',
];
const ES_PREFERIRIA = [
  'Yo preferiría',
  'Tú preferirías',
  'Él preferiría',
  'Ella preferiría',
  'Nosotros preferiríamos',
  'Vosotros preferiríais',
];
const ES_SABRIA = [
  'Yo sabría',
  'Tú sabrías',
  'Él sabría',
  'Ella sabría',
  'Nosotros sabríamos',
  'Vosotros sabríais',
];
const ES_TENDRIA_PERMISO = [
  'Yo tendría permiso de',
  'Tú tendrías permiso de',
  'Él tendría permiso de',
  'Ella tendría permiso de',
  'Nosotros tendríamos permiso de',
  'Vosotros tendríais permiso de',
];

// Glosas compartidas para las matrices nuevas de B2. ES_HABLA/ES_LEE/ES_VIAJA
// van en indicativo — correctas solo para discurso indirecto (alemán "Sie
// sagt, dass..." → "Ella dice que..."), que en español no exige subjuntivo.
// ES_HABLE/ES_LEA/ES_VIAJE van en subjuntivo presente — para el disparador
// impersonal de subjuntivo (francés "Il faut que...", inglés "It's essential
// that...", italiano "Bisogna che...", portugués "É importante que..."), que
// en español SÍ exige subjuntivo ("Es necesario que hable", no "que hablo").
// En ambos casos, sin pronombre: en la matriz de subjuntivo el sujeto ya se
// emite por separado (ver assembleSpanishSentence), así que acá el pronombre
// se duplicaría ("Ella dice que yo Yo hablo...").
const ES_HABLA = ['hablo', 'hablas', 'habla', 'habla', 'hablamos', 'habláis'];
const ES_LEE = ['leo', 'lees', 'lee', 'lee', 'leemos', 'leéis'];
const ES_VIAJA = ['viajo', 'viajas', 'viaja', 'viaja', 'viajamos', 'viajáis'];
const ES_HABLE = ['hable', 'hables', 'hable', 'hable', 'hablemos', 'habléis'];
const ES_LEA = ['lea', 'leas', 'lea', 'lea', 'leamos', 'leáis'];
const ES_VIAJE = ['viaje', 'viajes', 'viaje', 'viaje', 'viajemos', 'viajéis'];

// Glosas compartidas para C1 "Condicional hipotético" (si + subjuntivo
// imperfecto + condicional). El sujeto va SIEMPRE separado en español
// ("Si yo fuera..."), así que estas glosas van sin pronombre repetido salvo
// en ES_SI_SUBJECT, que es justamente el disparador+sujeto.
const ES_SI_SUBJECT = ['Si yo', 'Si tú', 'Si él', 'Si ella', 'Si nosotros', 'Si vosotros'];
// índice 3 = "ella" (femenino real); 4/5 = plural. El resto usa masculino
// por defecto — no hay forma de saber el género real de "yo/tú" a partir
// de datos fijos, así que se sigue la convención de género no marcado.
const ES_FUERA_RICO = [
  'fuera rico,',
  'fueras rico,',
  'fuera rico,',
  'fuera rica,',
  'fuéramos ricos,',
  'fuerais ricos,',
];
const ES_FUERA_LIBRE = [
  'fuera libre,',
  'fueras libre,',
  'fuera libre,',
  'fuera libre,',
  'fuéramos libres,',
  'fuerais libres,',
];
const ES_FUERA_FELIZ = [
  'fuera feliz,',
  'fueras feliz,',
  'fuera feliz,',
  'fuera feliz,',
  'fuéramos felices,',
  'fuerais felices,',
];
const ES_FUERA_AVENTURERO = [
  'fuera aventurero,',
  'fueras aventurero,',
  'fuera aventurero,',
  'fuera aventurera,',
  'fuéramos aventureros,',
  'fuerais aventureros,',
];
const ES_FUERA_FUERTE = [
  'fuera fuerte,',
  'fueras fuerte,',
  'fuera fuerte,',
  'fuera fuerte,',
  'fuéramos fuertes,',
  'fuerais fuertes,',
];
const ES_FUERA_INTELIGENTE = [
  'fuera inteligente,',
  'fueras inteligente,',
  'fuera inteligente,',
  'fuera inteligente,',
  'fuéramos inteligentes,',
  'fuerais inteligentes,',
];
const ES_VIAJARIA_MAS = [
  'viajaría más',
  'viajarías más',
  'viajaría más',
  'viajaría más',
  'viajaríamos más',
  'viajaríais más',
];

// Glosas compartidas para C2 "Discurso indirecto en pasado" (backshift:
// "Dijo que había hablado..."). Sin pronombre propio: en este generador el
// disparador ya es un sujeto fijo en 3ra persona ("Él dijo que..."), y el
// sujeto de la cláusula reportada se emite por separado en su propia
// columna — así que acá alcanza con la forma verbal.
const ES_DIJO_QUE = 'Él dijo que';
const ES_HABIA_HABLADO = [
  'había hablado',
  'habías hablado',
  'había hablado',
  'había hablado',
  'habíamos hablado',
  'habíais hablado',
];

const GERMAN_SUBJECTS: MatrixWord[] = [
  { word: 'Ich', es: 'yo' },
  { word: 'Du', es: 'tú' },
  { word: 'Er', es: 'él' },
  { word: 'Sie', es: 'ella' },
  { word: 'Wir', es: 'nosotros' },
  { word: 'Ihr', es: 'vosotros' },
];

const GERMAN_MODALS: MatrixWord[] = [
  {
    word: 'wollen',
    es: 'querer',
    forms: ['will', 'willst', 'will', 'will', 'wollen', 'wollt'],
    esForms: ES_QUERER,
  },
  {
    word: 'müssen',
    es: 'deber',
    forms: ['muss', 'musst', 'muss', 'muss', 'müssen', 'müsst'],
    esForms: ES_DEBER,
  },
  {
    word: 'können',
    es: 'poder',
    forms: ['kann', 'kannst', 'kann', 'kann', 'können', 'könnt'],
    esForms: ES_PODER,
  },
  {
    word: 'sollen',
    es: 'debería',
    forms: ['soll', 'sollst', 'soll', 'soll', 'sollen', 'sollt'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'dürfen',
    es: 'tener permiso de',
    forms: ['darf', 'darfst', 'darf', 'darf', 'dürfen', 'dürft'],
    esForms: ES_TENGO_PERMISO,
  },
];

const GERMAN_MODALS_PAST: MatrixWord[] = [
  {
    word: 'wollen',
    es: 'querer',
    forms: ['wollte', 'wolltest', 'wollte', 'wollte', 'wollten', 'wolltet'],
    esForms: ES_QUERIA,
  },
  {
    word: 'müssen',
    es: 'deber',
    forms: ['musste', 'musstest', 'musste', 'musste', 'mussten', 'musstet'],
    esForms: ES_DEBIA,
  },
  {
    word: 'können',
    es: 'poder',
    forms: ['konnte', 'konntest', 'konnte', 'konnte', 'konnten', 'konntet'],
    esForms: ES_PODIA,
  },
  {
    word: 'sollen',
    es: 'debía',
    forms: ['sollte', 'solltest', 'sollte', 'sollte', 'sollten', 'solltet'],
    esForms: ES_DEBIA,
  },
  {
    word: 'dürfen',
    es: 'tenía permiso de',
    forms: ['durfte', 'durftest', 'durfte', 'durfte', 'durften', 'durftet'],
    esForms: ES_TENIA_PERMISO,
  },
];

// wollen no usa condicional regular en alemán: la forma natural y cortés es
// "möchte" (de mögen), no "würde wollen" — así lo enseñan las lecciones del
// sitio. müssen/können/sollen/dürfen sí usan su propio Konjunktiv II.
const GERMAN_MODALS_COND: MatrixWord[] = [
  {
    word: 'möchten',
    es: 'querer',
    forms: ['möchte', 'möchtest', 'möchte', 'möchte', 'möchten', 'möchtet'],
    esForms: ES_QUISIERA,
  },
  {
    word: 'müssen',
    es: 'deber',
    forms: ['müsste', 'müsstest', 'müsste', 'müsste', 'müssten', 'müsstet'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'können',
    es: 'poder',
    forms: ['könnte', 'könntest', 'könnte', 'könnte', 'könnten', 'könntet'],
    esForms: ES_PODRIA,
  },
  {
    word: 'sollen',
    es: 'debería',
    forms: ['sollte', 'solltest', 'sollte', 'sollte', 'sollten', 'solltet'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'dürfen',
    es: 'tendría permiso de',
    forms: ['dürfte', 'dürftest', 'dürfte', 'dürfte', 'dürften', 'dürftet'],
    esForms: ES_TENDRIA_PERMISO,
  },
];

const GERMAN_OBJECTS: MatrixWord[] = [
  { word: 'Deutsch', es: 'alemán' },
  { word: 'Englisch', es: 'inglés' },
  { word: 'Französisch', es: 'francés' },
  { word: 'Spanisch', es: 'español' },
];

// Bancos A1/A2/B1 propios (uno por nivel, ya no comparten vocabulario): los
// verbos son siempre "genéricamente compatibles" (tener/necesitar/comprar-
// estilo) para que TODA combinación verbo×objeto tenga sentido sin filtro
// adicional — el mismo principio que evita el bug de "viajar el alemán".
const GERMAN_A1_VERBS: MatrixWord[] = [
  { word: 'haben', es: 'tener' },
  { word: 'brauchen', es: 'necesitar' },
  { word: 'probieren', es: 'probar' },
  { word: 'kaufen', es: 'comprar' },
  { word: 'bestellen', es: 'pedir' },
];
// essen-trinken.md
const GERMAN_A1_OBJECTS: MatrixWord[] = [
  { word: 'Brot', es: 'pan' },
  { word: 'Käse', es: 'queso' },
  { word: 'Suppe', es: 'sopa' },
  { word: 'Kaffee', es: 'café' },
];

const GERMAN_A2_VERBS: MatrixWord[] = [
  { word: 'haben', es: 'tener' },
  { word: 'brauchen', es: 'necesitar' },
  { word: 'suchen', es: 'buscar' },
];
// geld.md — Bargeld/Miete son masivos/abstractos, quedan sin artículo (mismo
// patrón que el resto del sitio); Geldautomat/Konto son contables y suenan
// raros sin artículo, así que llevan el indefinido horneado en la palabra
// ("Geldautomat" es de declinación débil: Akkusativ = "einen Geldautomaten").
const GERMAN_A2_OBJECTS: MatrixWord[] = [
  { word: 'Bargeld', es: 'efectivo' },
  { word: 'einen Geldautomaten', es: 'un cajero automático' },
  { word: 'Miete', es: 'alquiler' },
  { word: 'ein Konto', es: 'una cuenta' },
];

// A2 · Wechselpräpositionen: solo el sentido acusativo/movimiento ("¿adónde?")
// — verbos de movimiento son compatibles con cualquier frase direccional, así
// que no hace falta filtrar combinaciones. El sentido dativo/estado
// ("¿dónde?") queda fuera: exigiría que cada objeto cargue dos declinaciones
// de caso distintas según el verbo elegido, algo que el motor de una sola
// columna `agreesWith` no resuelve.
const GERMAN_MOTION_VERBS: MatrixWord[] = [
  { word: 'gehen', es: 'ir' },
  { word: 'fahren', es: 'ir (en vehículo)' },
  { word: 'springen', es: 'saltar' },
  { word: 'laufen', es: 'caminar' },
];
// wechselpraepositionen.md
const GERMAN_DIRECTIONAL_OBJECTS: MatrixWord[] = [
  { word: 'in die Küche', es: 'a la cocina' },
  { word: 'auf den Tisch', es: 'a la mesa' },
  { word: 'unter die Brücke', es: 'debajo del puente' },
  { word: 'hinter das Haus', es: 'detrás de la casa' },
];

const GERMAN_B1_VERBS: MatrixWord[] = [
  { word: 'haben', es: 'tener' },
  { word: 'brauchen', es: 'necesitar' },
];
// arbeit.md — sin "Vertrag": ya se usa en GERMAN_PASSIVE_NOUNS (B2)
const GERMAN_B1_OBJECTS: MatrixWord[] = [
  { word: 'Lebenslauf', es: 'currículum' }, // der (masc.)
  { word: 'Bewerbung', es: 'solicitud' }, // die (fem.)
  { word: 'Gehalt', es: 'sueldo' }, // das (neutro)
  { word: 'Besprechung', es: 'reunión' }, // die (fem.)
];
// adjektivdeklination.md: sin artículo → declinación fuerte; con artículo
// indefinido → mixta (coincide con la fuerte en Akkusativ). El artículo
// indefinido va horneado en la MISMA forma que la terminación (no en el
// objeto) para que el orden salga "einen guten Lebenslauf" y no
// "guten einen Lebenslauf". agreesWith:'object' hace que la forma se elija
// según qué objeto se sorteó, no según el sujeto — declinación real, no una
// forma fija.
const GERMAN_B1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'gut',
    es: 'bueno/a',
    forms: ['einen guten', 'eine gute', 'ein gutes', 'eine gute'],
    esForms: ['un buen', 'una buena', 'un buen', 'una buena'],
  },
  {
    word: 'aktuell',
    es: 'actual',
    forms: ['einen aktuellen', 'eine aktuelle', 'ein aktuelles', 'eine aktuelle'],
    esForms: ['un actual', 'una actual', 'un actual', 'una actual'],
  },
];

// B2 · Pasiva: sustantivos-paciente + auxiliar invariable (wird) + participio
// invariable (el alemán no concuerda el participio con el sujeto).
const GERMAN_PASSIVE_NOUNS: MatrixWord[] = [
  { word: 'Der Bericht', es: 'el informe' },
  { word: 'Der Vertrag', es: 'el contrato' },
  { word: 'Das Projekt', es: 'el proyecto' },
  { word: 'Der Brief', es: 'la carta' },
  { word: 'Der Vorschlag', es: 'la propuesta' },
  { word: 'Die Entscheidung', es: 'la decisión' },
];
const GERMAN_PASSIVE_AUX: MatrixWord[] = [{ word: 'wird', es: 'es' }];
// El participio alemán es invariable, pero la glosa en español sí concuerda
// con el género del sustantivo español (informe/contrato/proyecto = m,
// carta/propuesta/decisión = f), por eso lleva esForms aunque `forms` no.
const GERMAN_PASSIVE_PARTICIPLE: MatrixWord[] = [
  {
    word: 'geschrieben',
    es: 'escrito',
    esForms: ['escrito', 'escrito', 'escrito', 'escrita', 'escrita', 'escrita'],
  },
  {
    word: 'geschickt',
    es: 'enviado',
    esForms: ['enviado', 'enviado', 'enviado', 'enviada', 'enviada', 'enviada'],
  },
];

// B2 · Subjuntivo (Konjunktiv I, discurso indirecto): "Sie sagt, dass..." es
// el disparador natural en alemán — no hay subjuntivo tras expresiones
// impersonales como en francés/italiano/portugués.
const GERMAN_REPORT_TRIGGER: MatrixWord[] = [{ word: 'Sie sagt, dass', es: 'Ella dice que' }];
const GERMAN_SUBJUNCTIVE_VERBS: MatrixWord[] = [
  {
    word: 'sprechen',
    es: 'hablar',
    forms: ['spreche', 'sprechest', 'spreche', 'spreche', 'sprechen', 'sprechet'],
    esForms: ES_HABLA,
  },
  {
    word: 'lesen',
    es: 'leer',
    forms: ['lese', 'lesest', 'lese', 'lese', 'lesen', 'leset'],
    esForms: ES_LEE,
  },
  {
    word: 'reisen',
    es: 'viajar',
    forms: ['reise', 'reisest', 'reise', 'reise', 'reisen', 'reiset'],
    esForms: ES_VIAJA,
  },
];

// C1 · Condicional hipotético: "Wenn ich reich wäre, würde ich mehr
// reisen." El sujeto (Ich/Du/...) va MUDO (word: '') porque ya viene
// horneado dentro del disparador ("Wenn ich"); si no, se repetiría.
const GERMAN_C1_SILENT_SUBJECTS: MatrixWord[] = GERMAN_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const GERMAN_C1_TRIGGER: MatrixWord[] = [
  {
    word: 'Wenn',
    es: 'Si',
    forms: ['Wenn ich', 'Wenn du', 'Wenn er', 'Wenn sie', 'Wenn wir', 'Wenn ihr'],
  },
];
// El adjetivo va ANTES del verbo (orden verbo-final del alemán en
// subordinadas), con la coma horneada al final de cada forma.
const GERMAN_C1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'reich',
    es: 'rico/a',
    forms: [
      'reich wäre,',
      'reich wärst,',
      'reich wäre,',
      'reich wäre,',
      'reich wären,',
      'reich wärt,',
    ],
    esForms: ES_FUERA_RICO,
  },
  {
    word: 'frei',
    es: 'libre',
    forms: ['frei wäre,', 'frei wärst,', 'frei wäre,', 'frei wäre,', 'frei wären,', 'frei wärt,'],
    esForms: ES_FUERA_LIBRE,
  },
  {
    word: 'glücklich',
    es: 'feliz',
    forms: [
      'glücklich wäre,',
      'glücklich wärst,',
      'glücklich wäre,',
      'glücklich wäre,',
      'glücklich wären,',
      'glücklich wärt,',
    ],
    esForms: ES_FUERA_FELIZ,
  },
  {
    word: 'abenteuerlustig',
    es: 'aventurero/a',
    forms: [
      'abenteuerlustig wäre,',
      'abenteuerlustig wärst,',
      'abenteuerlustig wäre,',
      'abenteuerlustig wäre,',
      'abenteuerlustig wären,',
      'abenteuerlustig wärt,',
    ],
    esForms: ES_FUERA_AVENTURERO,
  },
  {
    word: 'stark',
    es: 'fuerte',
    forms: [
      'stark wäre,',
      'stark wärst,',
      'stark wäre,',
      'stark wäre,',
      'stark wären,',
      'stark wärt,',
    ],
    esForms: ES_FUERA_FUERTE,
  },
  {
    word: 'intelligent',
    es: 'inteligente',
    forms: [
      'intelligent wäre,',
      'intelligent wärst,',
      'intelligent wäre,',
      'intelligent wäre,',
      'intelligent wären,',
      'intelligent wärt,',
    ],
    esForms: ES_FUERA_INTELIGENTE,
  },
];
const GERMAN_C1_APODOSIS: MatrixWord[] = [
  {
    word: 'würde',
    es: 'viajaría',
    forms: [
      'würde ich mehr reisen',
      'würdest du mehr reisen',
      'würde er mehr reisen',
      'würde sie mehr reisen',
      'würden wir mehr reisen',
      'würdet ihr mehr reisen',
    ],
    esForms: ES_VIAJARIA_MAS,
  },
];

// C2 · Discurso indirecto en pasado: "Er sagte, dass ich Deutsch
// gesprochen habe." Konjunktiv-I-Perfekt ("habe gesprochen") es la forma
// real de discurso indirecto en pasado en alemán — se reusa el objeto
// "idioma" (GERMAN_OBJECTS) en vez de un sustantivo con caso acusativo,
// para no necesitar declinación (der Bericht → den Bericht) acá.
const GERMAN_PAST_TRIGGER: MatrixWord[] = [{ word: 'Er sagte, dass', es: ES_DIJO_QUE }];
// dass-Sätze van con el verbo al final, y el pronombre no va mayúscula
// salvo al inicio de la oración — por eso una variante en minúscula.
const GERMAN_SUBJECTS_LOWER: MatrixWord[] = GERMAN_SUBJECTS.map((s) => ({
  word: s.word.toLowerCase(),
  es: s.es,
}));
// "ich"/"wir" pasan a Konjunktiv II (hätte/hätten) porque ahí el
// Konjunktiv I de haben coincide con el indicativo (ich habe, wir haben)
// y no suena a discurso indirecto para un hablante nativo. du/er/sie/ihr
// sí usan Konjunktiv I real (habest/habe/habet), distinto del indicativo.
const GERMAN_PLUPERFECT_SPRECHEN: MatrixWord[] = [
  {
    word: 'gesprochen',
    es: 'hablado',
    forms: [
      'gesprochen hätte',
      'gesprochen habest',
      'gesprochen habe',
      'gesprochen habe',
      'gesprochen hätten',
      'gesprochen habet',
    ],
    esForms: ES_HABIA_HABLADO,
  },
];

const ENGLISH_SUBJECTS: MatrixWord[] = [
  { word: 'I', es: 'yo' },
  { word: 'You', es: 'tú' },
  { word: 'He', es: 'él' },
  { word: 'She', es: 'ella' },
  { word: 'We', es: 'nosotros' },
  { word: 'They', es: 'ellos' },
];

const ENGLISH_MODALS: MatrixWord[] = [
  {
    word: 'want to',
    es: 'querer',
    forms: ['want to', 'want to', 'wants to', 'wants to', 'want to', 'want to'],
    esForms: ES_QUERER,
  },
  {
    word: 'need to',
    es: 'necesitar',
    forms: ['need to', 'need to', 'needs to', 'needs to', 'need to', 'need to'],
    esForms: ES_NECESITAR,
  },
  {
    word: 'have to',
    es: 'tener que',
    forms: ['have to', 'have to', 'has to', 'has to', 'have to', 'have to'],
    esForms: ES_TENER_QUE,
  },
  {
    word: 'like to',
    es: 'gustar',
    forms: ['like to', 'like to', 'likes to', 'likes to', 'like to', 'like to'],
    esForms: ES_GUSTAR,
  },
  {
    word: 'are allowed to',
    es: 'tener permiso de',
    forms: [
      'am allowed to',
      'are allowed to',
      'is allowed to',
      'is allowed to',
      'are allowed to',
      'are allowed to',
    ],
    esForms: ES_TENGO_PERMISO,
  },
];

const ENGLISH_MODALS_PAST: MatrixWord[] = [
  {
    word: 'wanted to',
    es: 'querer',
    forms: ['wanted to', 'wanted to', 'wanted to', 'wanted to', 'wanted to', 'wanted to'],
    esForms: ES_QUERIA,
  },
  {
    word: 'needed to',
    es: 'necesitar',
    forms: ['needed to', 'needed to', 'needed to', 'needed to', 'needed to', 'needed to'],
    esForms: ES_NECESITABA,
  },
  {
    word: 'had to',
    es: 'tener que',
    forms: ['had to', 'had to', 'had to', 'had to', 'had to', 'had to'],
    esForms: ES_TENIA_QUE,
  },
  {
    word: 'liked to',
    es: 'gustar',
    forms: ['liked to', 'liked to', 'liked to', 'liked to', 'liked to', 'liked to'],
    esForms: ES_GUSTABA,
  },
  {
    word: 'were allowed to',
    es: 'tener permiso de',
    forms: [
      'was allowed to',
      'were allowed to',
      'was allowed to',
      'was allowed to',
      'were allowed to',
      'were allowed to',
    ],
    esForms: ES_TENIA_PERMISO,
  },
];

const ENGLISH_MODALS_COND: MatrixWord[] = [
  {
    word: 'would like to',
    es: 'querer',
    forms: [
      'would like to',
      'would like to',
      'would like to',
      'would like to',
      'would like to',
      'would like to',
    ],
    esForms: ES_QUISIERA,
  },
  {
    word: 'would need to',
    es: 'necesitar',
    forms: [
      'would need to',
      'would need to',
      'would need to',
      'would need to',
      'would need to',
      'would need to',
    ],
    esForms: ES_NECESITARIA,
  },
  {
    word: 'would have to',
    es: 'tener que',
    forms: [
      'would have to',
      'would have to',
      'would have to',
      'would have to',
      'would have to',
      'would have to',
    ],
    esForms: ES_TENDRIA_QUE,
  },
  {
    word: 'would love to',
    es: 'gustar',
    forms: [
      'would love to',
      'would love to',
      'would love to',
      'would love to',
      'would love to',
      'would love to',
    ],
    esForms: ES_GUSTARIA,
  },
  {
    word: 'would be allowed to',
    es: 'tener permiso de',
    forms: [
      'would be allowed to',
      'would be allowed to',
      'would be allowed to',
      'would be allowed to',
      'would be allowed to',
      'would be allowed to',
    ],
    esForms: ES_TENDRIA_PERMISO,
  },
];

// Bancos A1/A2/B1 propios (uno por nivel, ya no comparten vocabulario): los
// verbos son siempre "genéricamente compatibles" para que TODA combinación
// verbo×objeto tenga sentido sin filtro adicional — mismo principio que
// evita el bug de "viajar el alemán". Los modales en inglés ya llevan
// "to"/"would" horneado (ENGLISH_MODALS/_PAST/_COND), así que las acciones
// acá son siempre infinitivo pelado y nunca "want/need/have/like/allowed"
// (esos ya son el modal).
const ENGLISH_A1_VERBS: MatrixWord[] = [
  { word: 'order', es: 'pedir' },
  { word: 'try', es: 'probar' },
  { word: 'bring', es: 'traer' },
];
// at-the-restaurant.md
const ENGLISH_A1_OBJECTS: MatrixWord[] = [
  { word: 'an appetizer', es: 'una entrada' },
  { word: 'the main course', es: 'el plato principal' },
  { word: 'a dessert', es: 'un postre' },
  { word: 'some sparkling water', es: 'agua con gas' },
];

const ENGLISH_A2_VERBS: MatrixWord[] = [
  { word: 'use', es: 'usar' },
  { word: 'look for', es: 'buscar' },
  { word: 'find', es: 'encontrar' },
];
// money.md
const ENGLISH_A2_OBJECTS: MatrixWord[] = [
  { word: 'cash', es: 'efectivo' },
  { word: 'an ATM', es: 'un cajero automático' },
  { word: 'a card', es: 'una tarjeta' },
];

// A2 · destino con verbo de movimiento (transport-directions.md). El inglés
// no declina la preposición como los otros 4 idiomas (sin contracciones),
// así que "to" queda horneado en el OBJETO, no en la acción — la acción
// tiene que quedar pelada para no duplicar el "to" que ya trae el modal:
// "wanted to" + "get" + "to the station" = "wanted to get to the station".
const ENGLISH_MOTION_VERBS: MatrixWord[] = [
  { word: 'go', es: 'ir' },
  { word: 'get', es: 'llegar' },
  { word: 'walk', es: 'caminar' },
];
const ENGLISH_DIRECTIONAL_OBJECTS: MatrixWord[] = [
  { word: 'to the station', es: 'a la estación' },
  { word: 'to the bank', es: 'al banco' },
  { word: 'to the market', es: 'al mercado' },
  { word: 'to school', es: 'a la escuela' },
];

const ENGLISH_B1_VERBS: MatrixWord[] = [
  { word: 'schedule', es: 'agendar' },
  { word: 'attend', es: 'asistir a' },
];
// work-travel.md
const ENGLISH_B1_OBJECTS: MatrixWord[] = [
  { word: 'meeting', es: 'reunión' },
  { word: 'job interview', es: 'entrevista de trabajo' },
];
// El inglés no declina adjetivos por género/caso (a diferencia de los otros
// 4 idiomas) — el desafío real y análogo es el comparativo
// (comparatives-superlatives.md), cuya FORMA depende del propio adjetivo
// elegido (regular -er / "more" / irregular), no del objeto — por eso no
// lleva agreesWith. El artículo "a/an" va horneado en el adjetivo (no en el
// objeto, que queda pelado) para que "a better"/"an easier" concuerden con
// el sonido inicial del propio adjetivo.
const ENGLISH_B1_ADJECTIVES: MatrixWord[] = [
  { word: 'a better', es: 'una mejor' },
  { word: 'a worse', es: 'una peor' },
  { word: 'a more difficult', es: 'una más difícil' },
  { word: 'an easier', es: 'una más fácil' },
];

const ENGLISH_OBJECTS: MatrixWord[] = [
  { word: 'German', es: 'alemán' },
  { word: 'English', es: 'inglés' },
  { word: 'French', es: 'francés' },
  { word: 'Spanish', es: 'español' },
];

const ENGLISH_PASSIVE_NOUNS: MatrixWord[] = [
  { word: 'The report', es: 'el informe' },
  { word: 'The contract', es: 'el contrato' },
  { word: 'The project', es: 'el proyecto' },
  { word: 'The letter', es: 'la carta' },
  { word: 'The proposal', es: 'la propuesta' },
  { word: 'The decision', es: 'la decisión' },
];
const ENGLISH_PASSIVE_AUX: MatrixWord[] = [{ word: 'is', es: 'es' }];
// El participio inglés es invariable, pero la glosa en español sí concuerda
// con el género del sustantivo español (mismo orden que ENGLISH_PASSIVE_NOUNS).
const ENGLISH_PASSIVE_PARTICIPLE: MatrixWord[] = [
  {
    word: 'written',
    es: 'escrito',
    esForms: ['escrito', 'escrito', 'escrito', 'escrita', 'escrita', 'escrita'],
  },
  {
    word: 'sent',
    es: 'enviado',
    esForms: ['enviado', 'enviado', 'enviado', 'enviada', 'enviada', 'enviada'],
  },
];

const ENGLISH_MANDATIVE_TRIGGER: MatrixWord[] = [
  { word: "It's essential that", es: 'Es esencial que' },
];
const ENGLISH_SUBJUNCTIVE_VERBS: MatrixWord[] = [
  {
    word: 'speak',
    es: 'hablar',
    forms: ['speak', 'speak', 'speak', 'speak', 'speak', 'speak'],
    esForms: ES_HABLE,
  },
  {
    word: 'read',
    es: 'leer',
    forms: ['read', 'read', 'read', 'read', 'read', 'read'],
    esForms: ES_LEA,
  },
  {
    word: 'travel',
    es: 'viajar',
    forms: ['travel', 'travel', 'travel', 'travel', 'travel', 'travel'],
    esForms: ES_VIAJE,
  },
];

// C1 · Hypothetical conditional: "If I were rich, I would travel more."
const ENGLISH_C1_SILENT_SUBJECTS: MatrixWord[] = ENGLISH_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const ENGLISH_C1_TRIGGER: MatrixWord[] = [
  {
    word: 'If',
    es: 'Si',
    forms: ['If I', 'If you', 'If he', 'If she', 'If we', 'If they'],
  },
];
const ENGLISH_C1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'rich',
    es: 'rico/a',
    forms: ['were rich,', 'were rich,', 'were rich,', 'were rich,', 'were rich,', 'were rich,'],
    esForms: ES_FUERA_RICO,
  },
  {
    word: 'free',
    es: 'libre',
    forms: ['were free,', 'were free,', 'were free,', 'were free,', 'were free,', 'were free,'],
    esForms: ES_FUERA_LIBRE,
  },
  {
    word: 'happy',
    es: 'feliz',
    forms: [
      'were happy,',
      'were happy,',
      'were happy,',
      'were happy,',
      'were happy,',
      'were happy,',
    ],
    esForms: ES_FUERA_FELIZ,
  },
  {
    word: 'adventurous',
    es: 'aventurero/a',
    forms: [
      'were adventurous,',
      'were adventurous,',
      'were adventurous,',
      'were adventurous,',
      'were adventurous,',
      'were adventurous,',
    ],
    esForms: ES_FUERA_AVENTURERO,
  },
  {
    word: 'strong',
    es: 'fuerte',
    forms: [
      'were strong,',
      'were strong,',
      'were strong,',
      'were strong,',
      'were strong,',
      'were strong,',
    ],
    esForms: ES_FUERA_FUERTE,
  },
  {
    word: 'intelligent',
    es: 'inteligente',
    forms: [
      'were intelligent,',
      'were intelligent,',
      'were intelligent,',
      'were intelligent,',
      'were intelligent,',
      'were intelligent,',
    ],
    esForms: ES_FUERA_INTELIGENTE,
  },
];
const ENGLISH_C1_APODOSIS: MatrixWord[] = [
  {
    word: 'would',
    es: 'viajaría',
    forms: [
      'I would travel more',
      'you would travel more',
      'he would travel more',
      'she would travel more',
      'we would travel more',
      'they would travel more',
    ],
    esForms: ES_VIAJARIA_MAS,
  },
];

// C2 · Reported speech with tense backshift: "He said that I had spoken
// German." English pluperfect ("had spoken") doesn't conjugate by person.
const ENGLISH_PAST_TRIGGER: MatrixWord[] = [{ word: 'He said that', es: ES_DIJO_QUE }];
const ENGLISH_PLUPERFECT_SPOKEN: MatrixWord[] = [
  {
    word: 'spoken',
    es: 'hablado',
    forms: ['had spoken', 'had spoken', 'had spoken', 'had spoken', 'had spoken', 'had spoken'],
    esForms: ES_HABIA_HABLADO,
  },
];

const FRENCH_SUBJECTS: MatrixWord[] = [
  { word: 'Je', es: 'yo' },
  { word: 'Tu', es: 'tú' },
  { word: 'Il', es: 'él' },
  { word: 'Elle', es: 'ella' },
  { word: 'Nous', es: 'nosotros' },
  { word: 'Vous', es: 'vosotros' },
];

const FRENCH_MODALS: MatrixWord[] = [
  {
    word: 'vouloir',
    es: 'querer',
    forms: ['veux', 'veux', 'veut', 'veut', 'voulons', 'voulez'],
    esForms: ES_QUERER,
  },
  {
    word: 'devoir',
    es: 'deber',
    forms: ['dois', 'dois', 'doit', 'doit', 'devons', 'devez'],
    esForms: ES_DEBER,
  },
  {
    word: 'pouvoir',
    es: 'poder',
    forms: ['peux', 'peux', 'peut', 'peut', 'pouvons', 'pouvez'],
    esForms: ES_PODER,
  },
  {
    word: 'aimer',
    es: 'gustar',
    forms: ['aime', 'aimes', 'aime', 'aime', 'aimons', 'aimez'],
    esForms: ES_GUSTAR,
  },
  {
    word: 'savoir',
    es: 'saber',
    forms: ['sais', 'sais', 'sait', 'sait', 'savons', 'savez'],
    esForms: ES_SABER,
  },
];

const FRENCH_MODALS_PAST: MatrixWord[] = [
  {
    word: 'vouloir',
    es: 'querer',
    forms: ['voulais', 'voulais', 'voulait', 'voulait', 'voulions', 'vouliez'],
    esForms: ES_QUERIA,
  },
  {
    word: 'devoir',
    es: 'deber',
    forms: ['devais', 'devais', 'devait', 'devait', 'devions', 'deviez'],
    esForms: ES_DEBIA,
  },
  {
    word: 'pouvoir',
    es: 'poder',
    forms: ['pouvais', 'pouvais', 'pouvait', 'pouvait', 'pouvions', 'pouviez'],
    esForms: ES_PODIA,
  },
  {
    word: 'aimer',
    es: 'gustar',
    forms: ['aimais', 'aimais', 'aimait', 'aimait', 'aimions', 'aimiez'],
    esForms: ES_GUSTABA,
  },
  {
    word: 'savoir',
    es: 'saber',
    forms: ['savais', 'savais', 'savait', 'savait', 'savions', 'saviez'],
    esForms: ES_SABIA,
  },
];

const FRENCH_MODALS_COND: MatrixWord[] = [
  {
    word: 'vouloir',
    es: 'querer',
    forms: ['voudrais', 'voudrais', 'voudrait', 'voudrait', 'voudrions', 'voudriez'],
    esForms: ES_QUISIERA,
  },
  {
    word: 'devoir',
    es: 'deber',
    forms: ['devrais', 'devrais', 'devrait', 'devrait', 'devrions', 'devriez'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'pouvoir',
    es: 'poder',
    forms: ['pourrais', 'pourrais', 'pourrait', 'pourrait', 'pourrions', 'pourriez'],
    esForms: ES_PODRIA,
  },
  {
    word: 'aimer',
    es: 'gustar',
    forms: ['aimerais', 'aimerais', 'aimerait', 'aimerait', 'aimerions', 'aimeriez'],
    esForms: ES_GUSTARIA,
  },
  {
    word: 'savoir',
    es: 'saber',
    forms: ['saurais', 'saurais', 'saurait', 'saurait', 'saurions', 'sauriez'],
    esForms: ES_SABRIA,
  },
];

// Bancos A1/A2/B1 propios (uno por nivel, ya no comparten vocabulario): los
// verbos son siempre "genéricamente compatibles" (tener/comprar/buscar-
// estilo) para que TODA combinación verbo×objeto tenga sentido sin filtro
// adicional — mismo principio que evita el bug de "viajar el alemán".
const FRENCH_A1_VERBS: MatrixWord[] = [
  { word: 'avoir', es: 'tener' },
  { word: 'acheter', es: 'comprar' },
  { word: 'chercher', es: 'buscar' },
];
// articles-genre.md (primera lección real de fr, unit 1)
const FRENCH_A1_OBJECTS: MatrixWord[] = [
  { word: 'un livre', es: 'un libro' },
  { word: 'du lait', es: 'leche' },
  { word: 'une table', es: 'una mesa' },
  { word: 'une voiture', es: 'un auto' },
];

const FRENCH_A2_VERBS: MatrixWord[] = [
  { word: 'avoir', es: 'tener' },
  { word: 'acheter', es: 'comprar' },
  { word: 'goûter', es: 'probar' },
];
// nourriture.md
const FRENCH_A2_OBJECTS: MatrixWord[] = [
  { word: 'du pain', es: 'pan' },
  { word: 'du fromage', es: 'queso' },
  { word: 'une pomme', es: 'una manzana' },
  { word: 'de la soupe', es: 'sopa' },
];

// A2 · destino con verbo de movimiento (transports-directions.md). Verbos de
// movimiento son compatibles con cualquier frase direccional, así que no
// hace falta filtro de combinaciones. Las 4 preposiciones cubren las 3
// contracciones reales del francés: au (à+le), à la (femenino, sin
// contraer), à l' (elisión ante vocal), à la (otra vez femenino).
const FRENCH_MOTION_VERBS: MatrixWord[] = [
  { word: 'aller', es: 'ir' },
  { word: 'arriver', es: 'llegar' },
  { word: 'retourner', es: 'volver' },
];
const FRENCH_DIRECTIONAL_OBJECTS: MatrixWord[] = [
  { word: 'au marché', es: 'al mercado' },
  { word: 'à la gare', es: 'a la estación' },
  { word: "à l'école", es: 'a la escuela' },
  { word: 'à la banque', es: 'al banco' },
];

const FRENCH_B1_VERBS: MatrixWord[] = [
  { word: 'avoir', es: 'tener' },
  { word: 'chercher', es: 'buscar' },
];
// travail.md — sin "contrat": ya se usa en FRENCH_PASSIVE_NOUNS (B2)
const FRENCH_B1_OBJECTS: MatrixWord[] = [
  { word: 'salaire', es: 'salario' }, // le (masc.)
  { word: 'bureau', es: 'oficina' }, // le (masc.) — ojo: "oficina" es fem. en español
  { word: 'candidature', es: 'solicitud' }, // la (fem.)
  { word: 'réunion', es: 'reunión' }, // la (fem.)
];
// place-adjectifs.md: adjetivo antes del sustantivo, con el artículo
// horneado en la MISMA forma ("un bon" no "bon un") — agreesWith:'object'
// elige la forma según qué objeto se sorteó, declinación real por género.
const FRENCH_B1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'bon',
    es: 'bueno/a',
    forms: ['un bon', 'un bon', 'une bonne', 'une bonne'],
    esForms: ['un buen', 'una buena', 'una buena', 'una buena'],
  },
];

const FRENCH_OBJECTS: MatrixWord[] = [
  { word: "l'allemand", es: 'alemán' },
  { word: "l'anglais", es: 'inglés' },
  { word: 'le français', es: 'francés' },
  { word: "l'espagnol", es: 'español' },
];

// B2 · Pasiva: 3 sustantivos masculinos + 3 femeninos (orden: m,f,m,f,m,f)
// para practicar la concordancia del participio con "être".
const FRENCH_PASSIVE_NOUNS: MatrixWord[] = [
  { word: 'Le rapport', es: 'el informe' },
  { word: 'La lettre', es: 'la carta' },
  { word: 'Le contrat', es: 'el contrato' },
  { word: 'La proposition', es: 'la propuesta' },
  { word: 'Le projet', es: 'el proyecto' },
  { word: 'La décision', es: 'la decisión' },
];
const FRENCH_PASSIVE_AUX: MatrixWord[] = [{ word: 'est', es: 'es' }];
const FRENCH_PASSIVE_PARTICIPLE: MatrixWord[] = [
  {
    word: 'écrit',
    es: 'escrito/a',
    forms: ['écrit', 'écrite', 'écrit', 'écrite', 'écrit', 'écrite'],
    esForms: ['escrito', 'escrita', 'escrito', 'escrita', 'escrito', 'escrita'],
  },
  {
    word: 'envoyé',
    es: 'enviado/a',
    forms: ['envoyé', 'envoyée', 'envoyé', 'envoyée', 'envoyé', 'envoyée'],
    esForms: ['enviado', 'enviada', 'enviado', 'enviada', 'enviado', 'enviada'],
  },
];

// B2 · Subjuntivo: "il faut que" exige elisión con il/elle ("qu'il"/"qu'elle")
// y el sujeto no vuelve a aparecer suelto — se hornea sujeto+trigger juntos
// por persona, y la columna "subject" solo aporta el gloss en español (su
// `word` queda vacío y se filtra al armar la frase en francés).
const FRENCH_SUBJUNCTIVE_SUBJECTS_SILENT: MatrixWord[] = FRENCH_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const FRENCH_SUBJUNCTIVE_TRIGGER: MatrixWord[] = [
  {
    word: 'Il faut que',
    es: 'Es necesario que',
    forms: [
      'Il faut que je',
      'Il faut que tu',
      "Il faut qu'il",
      "Il faut qu'elle",
      'Il faut que nous',
      'Il faut que vous',
    ],
  },
];
// parler/lire: ninguna forma empieza con vocal, así se evita necesitar otra
// elisión ("j'apprenne") además de la ya resuelta en el disparador.
const FRENCH_SUBJUNCTIVE_VERBS: MatrixWord[] = [
  {
    word: 'parler',
    es: 'hablar',
    forms: ['parle', 'parles', 'parle', 'parle', 'parlions', 'parliez'],
    esForms: ES_HABLE,
  },
  {
    word: 'lire',
    es: 'leer',
    forms: ['lise', 'lises', 'lise', 'lise', 'lisions', 'lisiez'],
    esForms: ES_LEA,
  },
  {
    word: 'voyager',
    es: 'viajar',
    forms: ['voyage', 'voyages', 'voyage', 'voyage', 'voyagions', 'voyagiez'],
    esForms: ES_VIAJE,
  },
];

// C1 · Conditionnel hypothétique: "Si j'étais riche, je voyagerais plus."
// El francés necesita elisión ("j'étais", "s'il était") que no se puede
// resolver con un simple join de columnas separadas — por eso acá TODO
// (disparador+sujeto+verbo+adjetivo+coma) va horneado a mano en un solo
// item por adjetivo. subject/modal quedan mudos (word: ''), solo aportan
// el gloss en español vía `es`.
const FRENCH_C1_SILENT_SUBJECTS: MatrixWord[] = FRENCH_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const FRENCH_C1_TRIGGER_PLACEHOLDER: MatrixWord[] = [{ word: '', es: 'Si' }];
const FRENCH_C1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'riche',
    es: 'rico/a',
    forms: [
      "Si j'étais riche,",
      'Si tu étais riche,',
      "S'il était riche,",
      'Si elle était riche,',
      'Si nous étions riches,',
      'Si vous étiez riches,',
    ],
    esForms: ES_FUERA_RICO,
  },
  {
    word: 'libre',
    es: 'libre',
    forms: [
      "Si j'étais libre,",
      'Si tu étais libre,',
      "S'il était libre,",
      'Si elle était libre,',
      'Si nous étions libres,',
      'Si vous étiez libres,',
    ],
    esForms: ES_FUERA_LIBRE,
  },
  {
    word: 'heureux',
    es: 'feliz',
    forms: [
      "Si j'étais heureux,",
      'Si tu étais heureux,',
      "S'il était heureux,",
      'Si elle était heureuse,',
      'Si nous étions heureux,',
      'Si vous étiez heureux,',
    ],
    esForms: ES_FUERA_FELIZ,
  },
  {
    word: 'aventureux',
    es: 'aventurero/a',
    forms: [
      "Si j'étais aventureux,",
      'Si tu étais aventureux,',
      "S'il était aventureux,",
      'Si elle était aventureuse,',
      'Si nous étions aventureux,',
      'Si vous étiez aventureux,',
    ],
    esForms: ES_FUERA_AVENTURERO,
  },
  {
    word: 'fort',
    es: 'fuerte',
    forms: [
      "Si j'étais fort,",
      'Si tu étais fort,',
      "S'il était fort,",
      'Si elle était forte,',
      'Si nous étions forts,',
      'Si vous étiez forts,',
    ],
    esForms: ES_FUERA_FUERTE,
  },
  {
    word: 'intelligent',
    es: 'inteligente',
    forms: [
      "Si j'étais intelligent,",
      'Si tu étais intelligent,',
      "S'il était intelligent,",
      'Si elle était intelligente,',
      'Si nous étions intelligents,',
      'Si vous étiez intelligents,',
    ],
    esForms: ES_FUERA_INTELIGENTE,
  },
];
const FRENCH_C1_APODOSIS: MatrixWord[] = [
  {
    word: 'voyagerais',
    es: 'viajaría',
    forms: [
      'je voyagerais plus',
      'tu voyagerais plus',
      'il voyagerait plus',
      'elle voyagerait plus',
      'nous voyagerions plus',
      'vous voyageriez plus',
    ],
    esForms: ES_VIAJARIA_MAS,
  },
];

// C2 · Discours indirect avec recul du temps: "Il a dit qu'il avait parlé
// allemand." Reusa el mismo patrón de disparador horneado que el
// subjuntivo de B2 (FRENCH_SUBJUNCTIVE_SUBJECTS_SILENT), ahora en passé
// composé.
// El verbo que sigue (avais/avait...) siempre empieza con vocal, así que
// "je" queda pre-elidido con apóstrofo final ("j'") — frenchAssemble lo
// funde con la siguiente palabra sin espacio ("j'avais").
const FRENCH_PAST_TRIGGER: MatrixWord[] = [
  {
    word: 'Il a dit que',
    es: ES_DIJO_QUE,
    forms: [
      "Il a dit que j'",
      'Il a dit que tu',
      "Il a dit qu'il",
      "Il a dit qu'elle",
      'Il a dit que nous',
      'Il a dit que vous',
    ],
  },
];
const FRENCH_PLUPERFECT_PARLE: MatrixWord[] = [
  {
    word: 'parlé',
    es: 'hablado',
    forms: [
      'avais parlé',
      'avais parlé',
      'avait parlé',
      'avait parlé',
      'avions parlé',
      'aviez parlé',
    ],
    esForms: ES_HABIA_HABLADO,
  },
];

const ITALIAN_SUBJECTS: MatrixWord[] = [
  { word: 'Io', es: 'yo' },
  { word: 'Tu', es: 'tú' },
  { word: 'Lui', es: 'él' },
  { word: 'Lei', es: 'ella' },
  { word: 'Noi', es: 'nosotros' },
  { word: 'Voi', es: 'vosotros' },
];

const ITALIAN_MODALS: MatrixWord[] = [
  {
    word: 'volere',
    es: 'querer',
    forms: ['voglio', 'vuoi', 'vuole', 'vuole', 'vogliamo', 'volete'],
    esForms: ES_QUERER,
  },
  {
    word: 'dovere',
    es: 'deber',
    forms: ['devo', 'devi', 'deve', 'deve', 'dobbiamo', 'dovete'],
    esForms: ES_DEBER,
  },
  {
    word: 'potere',
    es: 'poder',
    forms: ['posso', 'puoi', 'può', 'può', 'possiamo', 'potete'],
    esForms: ES_PODER,
  },
  {
    word: 'preferire',
    es: 'preferir',
    forms: ['preferisco', 'preferisci', 'preferisce', 'preferisce', 'preferiamo', 'preferite'],
    esForms: ES_PREFERIR,
  },
  {
    word: 'sapere',
    es: 'saber',
    forms: ['so', 'sai', 'sa', 'sa', 'sappiamo', 'sapete'],
    esForms: ES_SABER,
  },
];

const ITALIAN_MODALS_PAST: MatrixWord[] = [
  {
    word: 'volere',
    es: 'querer',
    forms: ['volevo', 'volevi', 'voleva', 'voleva', 'volevamo', 'volevate'],
    esForms: ES_QUERIA,
  },
  {
    word: 'dovere',
    es: 'deber',
    forms: ['dovevo', 'dovevi', 'doveva', 'doveva', 'dovevamo', 'dovevate'],
    esForms: ES_DEBIA,
  },
  {
    word: 'potere',
    es: 'poder',
    forms: ['potevo', 'potevi', 'poteva', 'poteva', 'potevamo', 'potevate'],
    esForms: ES_PODIA,
  },
  {
    word: 'preferire',
    es: 'preferir',
    forms: ['preferivo', 'preferivi', 'preferiva', 'preferiva', 'preferivamo', 'preferivate'],
    esForms: ES_PREFERIA,
  },
  {
    word: 'sapere',
    es: 'saber',
    forms: ['sapevo', 'sapevi', 'sapeva', 'sapeva', 'sapevamo', 'sapevate'],
    esForms: ES_SABIA,
  },
];

const ITALIAN_MODALS_COND: MatrixWord[] = [
  {
    word: 'volere',
    es: 'querer',
    forms: ['vorrei', 'vorresti', 'vorrebbe', 'vorrebbe', 'vorremmo', 'vorreste'],
    esForms: ES_QUISIERA,
  },
  {
    word: 'dovere',
    es: 'deber',
    forms: ['dovrei', 'dovresti', 'dovrebbe', 'dovrebbe', 'dovremmo', 'dovreste'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'potere',
    es: 'poder',
    forms: ['potrei', 'potresti', 'potrebbe', 'potrebbe', 'potremmo', 'potreste'],
    esForms: ES_PODRIA,
  },
  {
    word: 'preferire',
    es: 'preferir',
    forms: [
      'preferirei',
      'preferiresti',
      'preferirebbe',
      'preferirebbe',
      'preferiremmo',
      'preferireste',
    ],
    esForms: ES_PREFERIRIA,
  },
  {
    word: 'sapere',
    es: 'saber',
    forms: ['saprei', 'sapresti', 'saprebbe', 'saprebbe', 'sapremmo', 'sapreste'],
    esForms: ES_SABRIA,
  },
];

// Bancos A1/A2/B1 propios (uno por nivel, ya no comparten vocabulario): los
// verbos son siempre "genéricamente compatibles" (tener/comprar/buscar-
// estilo) para que TODA combinación verbo×objeto tenga sentido sin filtro
// adicional — mismo principio que evita el bug de "viajar el alemán".
const ITALIAN_A1_VERBS: MatrixWord[] = [
  { word: 'avere', es: 'tener' },
  { word: 'comprare', es: 'comprar' },
  { word: 'cercare', es: 'buscar' },
];
// articoli-genere.md (primera lección real de it, unit 1)
const ITALIAN_A1_OBJECTS: MatrixWord[] = [
  { word: 'un libro', es: 'un libro' },
  { word: 'uno zaino', es: 'una mochila' },
  { word: 'una casa', es: 'una casa' },
  { word: 'una penna', es: 'una lapicera' },
];

const ITALIAN_A2_VERBS: MatrixWord[] = [
  { word: 'avere', es: 'tener' },
  { word: 'comprare', es: 'comprar' },
  { word: 'assaggiare', es: 'probar' },
];
// cibo.md
const ITALIAN_A2_OBJECTS: MatrixWord[] = [
  { word: 'del pane', es: 'pan' },
  { word: 'del formaggio', es: 'queso' },
  { word: 'una mela', es: 'una manzana' },
  { word: 'della zuppa', es: 'sopa' },
];

// A2 · destino con verbo de movimiento (trasporti-indicazioni.md). Verbos de
// movimiento son compatibles con cualquier frase direccional, así que no
// hace falta filtro de combinaciones. Las 4 preposiciones cubren las 3
// contracciones reales del italiano: al (a+il), alla (a+la, dos veces),
// all' (a+l', elisión ante vocal).
const ITALIAN_MOTION_VERBS: MatrixWord[] = [
  { word: 'andare', es: 'ir' },
  { word: 'arrivare', es: 'llegar' },
  { word: 'tornare', es: 'volver' },
];
const ITALIAN_DIRECTIONAL_OBJECTS: MatrixWord[] = [
  { word: 'al mercato', es: 'al mercado' },
  { word: 'alla stazione', es: 'a la estación' },
  { word: "all'aeroporto", es: 'al aeropuerto' },
  { word: 'alla banca', es: 'al banco' },
];

const ITALIAN_B1_VERBS: MatrixWord[] = [
  { word: 'avere', es: 'tener' },
  { word: 'cercare', es: 'buscar' },
];
// lavoro.md — sin "contratto": ya se usa en ITALIAN_PASSIVE_NOUNS (B2)
const ITALIAN_B1_OBJECTS: MatrixWord[] = [
  { word: 'stipendio', es: 'salario' }, // lo (masc., s+consonante)
  { word: 'ufficio', es: 'oficina' }, // l' (masc.) — ojo: "oficina" es fem. en español
  { word: 'candidatura', es: 'solicitud' }, // la (fem.)
  { word: 'riunione', es: 'reunión' }, // la (fem.)
];
// posizione-aggettivi.md: adjetivo antes del sustantivo. Se usa "ottimo" en
// vez de "buono" a propósito — "buono" tiene una elisión irregular ante
// s+consonante/z/gn/ps/x (como el artículo "uno") que puede dar una forma
// incorrecta si no se verifica con cuidado letra por letra; "ottimo/ottima"
// es -o/-a regular y solo interactúa con la elisión estándar de "un/una" →
// "un'" ante vocal, así que la forma escrita a mano es segura.
// agreesWith:'object' elige la forma según qué objeto se sorteó.
const ITALIAN_B1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'ottimo',
    es: 'excelente',
    forms: ['un ottimo', 'un ottimo', "un'ottima", "un'ottima"],
    esForms: ['un excelente', 'una excelente', 'una excelente', 'una excelente'],
  },
];

const ITALIAN_OBJECTS: MatrixWord[] = [
  { word: 'il tedesco', es: 'alemán' },
  { word: "l'inglese", es: 'inglés' },
  { word: 'il francese', es: 'francés' },
  { word: 'lo spagnolo', es: 'español' },
];

const ITALIAN_PASSIVE_NOUNS: MatrixWord[] = [
  { word: 'Il rapporto', es: 'el informe' },
  { word: 'La lettera', es: 'la carta' },
  { word: 'Il contratto', es: 'el contrato' },
  { word: 'La proposta', es: 'la propuesta' },
  { word: 'Il progetto', es: 'el proyecto' },
  { word: 'La decisione', es: 'la decisión' },
];
const ITALIAN_PASSIVE_AUX: MatrixWord[] = [{ word: 'è', es: 'es' }];
const ITALIAN_PASSIVE_PARTICIPLE: MatrixWord[] = [
  {
    word: 'scritto',
    es: 'escrito/a',
    forms: ['scritto', 'scritta', 'scritto', 'scritta', 'scritto', 'scritta'],
    esForms: ['escrito', 'escrita', 'escrito', 'escrita', 'escrito', 'escrita'],
  },
  {
    word: 'inviato',
    es: 'enviado/a',
    forms: ['inviato', 'inviata', 'inviato', 'inviata', 'inviato', 'inviata'],
    esForms: ['enviado', 'enviada', 'enviado', 'enviada', 'enviado', 'enviada'],
  },
];

const ITALIAN_SUBJUNCTIVE_TRIGGER: MatrixWord[] = [{ word: 'Bisogna che', es: 'Es necesario que' }];
const ITALIAN_SUBJUNCTIVE_VERBS: MatrixWord[] = [
  {
    word: 'parlare',
    es: 'hablar',
    forms: ['parli', 'parli', 'parli', 'parli', 'parliamo', 'parliate'],
    esForms: ES_HABLE,
  },
  {
    word: 'leggere',
    es: 'leer',
    forms: ['legga', 'legga', 'legga', 'legga', 'leggiamo', 'leggiate'],
    esForms: ES_LEA,
  },
  {
    word: 'viaggiare',
    es: 'viajar',
    forms: ['viaggi', 'viaggi', 'viaggi', 'viaggi', 'viaggiamo', 'viaggiate'],
    esForms: ES_VIAJE,
  },
];

// C1 · Condizionale ipotetico: "Se fossi ricco, viaggerei di più." El
// italiano no tiene problemas de elisión acá, así que sujeto/disparador
// van separados como en cualquier otra matriz.
const ITALIAN_C1_SILENT_SUBJECTS: MatrixWord[] = ITALIAN_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const ITALIAN_C1_TRIGGER: MatrixWord[] = [
  {
    word: 'Se',
    es: 'Si',
    forms: ['Se io', 'Se tu', 'Se lui', 'Se lei', 'Se noi', 'Se voi'],
  },
];
const ITALIAN_C1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'ricco',
    es: 'rico/a',
    forms: [
      'fossi ricco,',
      'fossi ricco,',
      'fosse ricco,',
      'fosse ricca,',
      'fossimo ricchi,',
      'foste ricchi,',
    ],
    esForms: ES_FUERA_RICO,
  },
  {
    word: 'libero',
    es: 'libre',
    forms: [
      'fossi libero,',
      'fossi libero,',
      'fosse libero,',
      'fosse libera,',
      'fossimo liberi,',
      'foste liberi,',
    ],
    esForms: ES_FUERA_LIBRE,
  },
  {
    word: 'felice',
    es: 'feliz',
    forms: [
      'fossi felice,',
      'fossi felice,',
      'fosse felice,',
      'fosse felice,',
      'fossimo felici,',
      'foste felici,',
    ],
    esForms: ES_FUERA_FELIZ,
  },
  {
    word: 'avventuroso',
    es: 'aventurero/a',
    forms: [
      'fossi avventuroso,',
      'fossi avventuroso,',
      'fosse avventuroso,',
      'fosse avventurosa,',
      'fossimo avventurosi,',
      'foste avventurosi,',
    ],
    esForms: ES_FUERA_AVENTURERO,
  },
  {
    word: 'forte',
    es: 'fuerte',
    forms: [
      'fossi forte,',
      'fossi forte,',
      'fosse forte,',
      'fosse forte,',
      'fossimo forti,',
      'foste forti,',
    ],
    esForms: ES_FUERA_FUERTE,
  },
  {
    word: 'intelligente',
    es: 'inteligente',
    forms: [
      'fossi intelligente,',
      'fossi intelligente,',
      'fosse intelligente,',
      'fosse intelligente,',
      'fossimo intelligenti,',
      'foste intelligenti,',
    ],
    esForms: ES_FUERA_INTELIGENTE,
  },
];
// El italiano es pro-drop: no repite el pronombre en la apódosis.
const ITALIAN_C1_APODOSIS: MatrixWord[] = [
  {
    word: 'viaggerei',
    es: 'viajaría',
    forms: [
      'viaggerei di più',
      'viaggeresti di più',
      'viaggerebbe di più',
      'viaggerebbe di più',
      'viaggeremmo di più',
      'viaggereste di più',
    ],
    esForms: ES_VIAJARIA_MAS,
  },
];

// C2 · Discorso indiretto al passato: "Ha detto che io avevo parlato
// tedesco." El pronombre no va mayúscula fuera del inicio de la oración.
const ITALIAN_SUBJECTS_LOWER: MatrixWord[] = ITALIAN_SUBJECTS.map((s) => ({
  word: s.word.toLowerCase(),
  es: s.es,
}));
const ITALIAN_PAST_TRIGGER: MatrixWord[] = [{ word: 'Ha detto che', es: ES_DIJO_QUE }];
const ITALIAN_PLUPERFECT_PARLATO: MatrixWord[] = [
  {
    word: 'parlato',
    es: 'hablado',
    forms: [
      'avevo parlato',
      'avevi parlato',
      'aveva parlato',
      'aveva parlato',
      'avevamo parlato',
      'avevate parlato',
    ],
    esForms: ES_HABIA_HABLADO,
  },
];

const PORTUGUESE_SUBJECTS: MatrixWord[] = [
  { word: 'Eu', es: 'yo' },
  { word: 'Tu', es: 'tú' },
  { word: 'Ele', es: 'él' },
  { word: 'Ela', es: 'ella' },
  { word: 'Nós', es: 'nosotros' },
  { word: 'Vocês', es: 'vosotros' },
];

const PORTUGUESE_MODALS: MatrixWord[] = [
  {
    word: 'querer',
    es: 'querer',
    forms: ['quero', 'queres', 'quer', 'quer', 'queremos', 'querem'],
    esForms: ES_QUERER,
  },
  {
    word: 'precisar',
    es: 'necesitar',
    forms: ['preciso', 'precisas', 'precisa', 'precisa', 'precisamos', 'precisam'],
    esForms: ES_NECESITAR,
  },
  {
    word: 'poder',
    es: 'poder',
    forms: ['posso', 'podes', 'pode', 'pode', 'podemos', 'podem'],
    esForms: ES_PODER,
  },
  {
    word: 'dever',
    es: 'deber',
    forms: ['devo', 'deves', 'deve', 'deve', 'devemos', 'devem'],
    esForms: ES_DEBER,
  },
  {
    word: 'saber',
    es: 'saber',
    forms: ['sei', 'sabes', 'sabe', 'sabe', 'sabemos', 'sabem'],
    esForms: ES_SABER,
  },
];

const PORTUGUESE_MODALS_PAST: MatrixWord[] = [
  {
    word: 'querer',
    es: 'querer',
    forms: ['queria', 'querias', 'queria', 'queria', 'queríamos', 'queriam'],
    esForms: ES_QUERIA,
  },
  {
    word: 'precisar',
    es: 'necesitar',
    forms: ['precisava', 'precisavas', 'precisava', 'precisava', 'precisávamos', 'precisavam'],
    esForms: ES_NECESITABA,
  },
  {
    word: 'poder',
    es: 'poder',
    forms: ['podia', 'podias', 'podia', 'podia', 'podíamos', 'podiam'],
    esForms: ES_PODIA,
  },
  {
    word: 'dever',
    es: 'deber',
    forms: ['devia', 'devias', 'devia', 'devia', 'devíamos', 'deviam'],
    esForms: ES_DEBIA,
  },
  {
    word: 'saber',
    es: 'saber',
    forms: ['sabia', 'sabias', 'sabia', 'sabia', 'sabíamos', 'sabiam'],
    esForms: ES_SABIA,
  },
];

const PORTUGUESE_MODALS_COND: MatrixWord[] = [
  {
    word: 'gostaria de',
    es: 'querer',
    forms: [
      'gostaria de',
      'gostarias de',
      'gostaria de',
      'gostaria de',
      'gostaríamos de',
      'gostariam de',
    ],
    esForms: ES_QUISIERA,
  },
  {
    word: 'precisar',
    es: 'necesitar',
    forms: [
      'precisaria',
      'precisarias',
      'precisaria',
      'precisaria',
      'precisaríamos',
      'precisariam',
    ],
    esForms: ES_NECESITARIA,
  },
  {
    word: 'poder',
    es: 'poder',
    forms: ['poderia', 'poderias', 'poderia', 'poderia', 'poderíamos', 'poderiam'],
    esForms: ES_PODRIA,
  },
  {
    word: 'dever',
    es: 'deber',
    forms: ['deveria', 'deverias', 'deveria', 'deveria', 'deveríamos', 'deveriam'],
    esForms: ES_DEBERIA,
  },
  {
    word: 'saber',
    es: 'saber',
    forms: ['saberia', 'saberias', 'saberia', 'saberia', 'saberíamos', 'saberiam'],
    esForms: ES_SABRIA,
  },
];

// Bancos A1/A2/B1 propios (uno por nivel, ya no comparten vocabulario): los
// verbos son siempre "genéricamente compatibles" (tener/comprar/buscar-
// estilo) para que TODA combinación verbo×objeto tenga sentido sin filtro
// adicional — mismo principio que evita el bug de "viajar el alemán".
const PORTUGUESE_A1_VERBS: MatrixWord[] = [
  { word: 'ter', es: 'tener' },
  { word: 'comprar', es: 'comprar' },
  { word: 'procurar', es: 'buscar' },
];
// artigos-genero.md (primera lección real de pt, unit 1)
const PORTUGUESE_A1_OBJECTS: MatrixWord[] = [
  { word: 'um livro', es: 'un libro' },
  { word: 'um carro', es: 'un auto' },
  { word: 'uma casa', es: 'una casa' },
  { word: 'uma mesa', es: 'una mesa' },
];

const PORTUGUESE_A2_VERBS: MatrixWord[] = [
  { word: 'ter', es: 'tener' },
  { word: 'comprar', es: 'comprar' },
  { word: 'provar', es: 'probar' },
];
// comida.md — sustantivos masivos/genéricos, el portugués los usa sin
// artículo como objeto directo ("comprar pão"), a diferencia del francés/
// italiano que necesitan partitivo — mismo patrón que essen-trinken.md en
// alemán (Brot/Käse sin artículo).
const PORTUGUESE_A2_OBJECTS: MatrixWord[] = [
  { word: 'pão', es: 'pan' },
  { word: 'queijo', es: 'queso' },
  { word: 'fruta', es: 'fruta' },
  { word: 'carne', es: 'carne' },
];

// A2 · destino con verbo de movimiento (transportes-direcoes.md). Verbos de
// movimiento son compatibles con cualquier frase direccional, así que no
// hace falta filtro de combinaciones. Las 4 preposiciones cubren las 2
// contracciones reales del portugués: à (a+a, femenino) y ao (a+o, masc.).
const PORTUGUESE_MOTION_VERBS: MatrixWord[] = [
  { word: 'ir', es: 'ir' },
  { word: 'chegar', es: 'llegar' },
  { word: 'voltar', es: 'volver' },
];
const PORTUGUESE_DIRECTIONAL_OBJECTS: MatrixWord[] = [
  { word: 'à estação', es: 'a la estación' },
  { word: 'ao banco', es: 'al banco' },
  { word: 'ao mercado', es: 'al mercado' },
  { word: 'à escola', es: 'a la escuela' },
];

const PORTUGUESE_B1_VERBS: MatrixWord[] = [
  { word: 'ter', es: 'tener' },
  { word: 'procurar', es: 'buscar' },
];
// trabalho.md
const PORTUGUESE_B1_OBJECTS: MatrixWord[] = [
  { word: 'emprego', es: 'empleo' }, // o (masc.)
  { word: 'currículo', es: 'currículum' }, // o (masc.)
  { word: 'vaga', es: 'vacante' }, // a (fem.)
  { word: 'reunião', es: 'reunión' }, // a (fem.)
];
// posicao-adjetivos.md: adjetivo antes del sustantivo, con el artículo
// horneado en la MISMA forma ("um bom" no "bom um") — agreesWith:'object'
// elige la forma según qué objeto se sorteó, declinación real por género.
const PORTUGUESE_B1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'bom',
    es: 'bueno/a',
    forms: ['um bom', 'um bom', 'uma boa', 'uma boa'],
    esForms: ['un buen', 'un buen', 'una buena', 'una buena'],
  },
];

const PORTUGUESE_OBJECTS: MatrixWord[] = [
  { word: 'alemão', es: 'alemán' },
  { word: 'inglês', es: 'inglés' },
  { word: 'francês', es: 'francés' },
  { word: 'espanhol', es: 'español' },
];

const PORTUGUESE_PASSIVE_NOUNS: MatrixWord[] = [
  { word: 'O relatório', es: 'el informe' },
  { word: 'A carta', es: 'la carta' },
  { word: 'O contrato', es: 'el contrato' },
  { word: 'A proposta', es: 'la propuesta' },
  { word: 'O projeto', es: 'el proyecto' },
  { word: 'A decisão', es: 'la decisión' },
];
const PORTUGUESE_PASSIVE_AUX: MatrixWord[] = [{ word: 'é', es: 'es' }];
const PORTUGUESE_PASSIVE_PARTICIPLE: MatrixWord[] = [
  {
    word: 'escrito',
    es: 'escrito/a',
    forms: ['escrito', 'escrita', 'escrito', 'escrita', 'escrito', 'escrita'],
    esForms: ['escrito', 'escrita', 'escrito', 'escrita', 'escrito', 'escrita'],
  },
  {
    word: 'enviado',
    es: 'enviado/a',
    forms: ['enviado', 'enviada', 'enviado', 'enviada', 'enviado', 'enviada'],
    esForms: ['enviado', 'enviada', 'enviado', 'enviada', 'enviado', 'enviada'],
  },
];

const PORTUGUESE_SUBJUNCTIVE_TRIGGER: MatrixWord[] = [
  { word: 'É importante que', es: 'Es importante que' },
];
const PORTUGUESE_SUBJUNCTIVE_VERBS: MatrixWord[] = [
  {
    word: 'falar',
    es: 'hablar',
    forms: ['fale', 'fales', 'fale', 'fale', 'falemos', 'falem'],
    esForms: ES_HABLE,
  },
  {
    word: 'ler',
    es: 'leer',
    forms: ['leia', 'leias', 'leia', 'leia', 'leiamos', 'leiam'],
    esForms: ES_LEA,
  },
  {
    word: 'viajar',
    es: 'viajar',
    forms: ['viaje', 'viajes', 'viaje', 'viaje', 'viajemos', 'viajem'],
    esForms: ES_VIAJE,
  },
];

// C1 · Condicional hipotético: "Se eu fosse rico, viajaria mais."
const PORTUGUESE_C1_SILENT_SUBJECTS: MatrixWord[] = PORTUGUESE_SUBJECTS.map((s) => ({
  word: '',
  es: s.es,
}));
const PORTUGUESE_C1_TRIGGER: MatrixWord[] = [
  {
    word: 'Se',
    es: 'Si',
    forms: ['Se eu', 'Se tu', 'Se ele', 'Se ela', 'Se nós', 'Se vocês'],
  },
];
const PORTUGUESE_C1_ADJECTIVES: MatrixWord[] = [
  {
    word: 'rico',
    es: 'rico/a',
    forms: [
      'fosse rico,',
      'fosses rico,',
      'fosse rico,',
      'fosse rica,',
      'fôssemos ricos,',
      'fossem ricos,',
    ],
    esForms: ES_FUERA_RICO,
  },
  {
    word: 'livre',
    es: 'libre',
    forms: [
      'fosse livre,',
      'fosses livre,',
      'fosse livre,',
      'fosse livre,',
      'fôssemos livres,',
      'fossem livres,',
    ],
    esForms: ES_FUERA_LIBRE,
  },
  {
    word: 'feliz',
    es: 'feliz',
    forms: [
      'fosse feliz,',
      'fosses feliz,',
      'fosse feliz,',
      'fosse feliz,',
      'fôssemos felizes,',
      'fossem felizes,',
    ],
    esForms: ES_FUERA_FELIZ,
  },
  {
    word: 'aventureiro',
    es: 'aventurero/a',
    forms: [
      'fosse aventureiro,',
      'fosses aventureiro,',
      'fosse aventureiro,',
      'fosse aventureira,',
      'fôssemos aventureiros,',
      'fossem aventureiros,',
    ],
    esForms: ES_FUERA_AVENTURERO,
  },
  {
    word: 'forte',
    es: 'fuerte',
    forms: [
      'fosse forte,',
      'fosses forte,',
      'fosse forte,',
      'fosse forte,',
      'fôssemos fortes,',
      'fossem fortes,',
    ],
    esForms: ES_FUERA_FUERTE,
  },
  {
    word: 'inteligente',
    es: 'inteligente',
    forms: [
      'fosse inteligente,',
      'fosses inteligente,',
      'fosse inteligente,',
      'fosse inteligente,',
      'fôssemos inteligentes,',
      'fossem inteligentes,',
    ],
    esForms: ES_FUERA_INTELIGENTE,
  },
];
// El portugués es pro-drop: no repite el pronombre en la apódosis.
const PORTUGUESE_C1_APODOSIS: MatrixWord[] = [
  {
    word: 'viajaria',
    es: 'viajaría',
    forms: [
      'viajaria mais',
      'viajarias mais',
      'viajaria mais',
      'viajaria mais',
      'viajaríamos mais',
      'viajariam mais',
    ],
    esForms: ES_VIAJARIA_MAS,
  },
];

// C2 · Discurso indireto no passado: "Disse que eu tinha falado alemão."
// El pronombre no va mayúscula fuera del inicio de la oración.
const PORTUGUESE_SUBJECTS_LOWER: MatrixWord[] = PORTUGUESE_SUBJECTS.map((s) => ({
  word: s.word.toLowerCase(),
  es: s.es,
}));
const PORTUGUESE_PAST_TRIGGER: MatrixWord[] = [{ word: 'Disse que', es: ES_DIJO_QUE }];
const PORTUGUESE_PLUPERFECT_FALADO: MatrixWord[] = [
  {
    word: 'falado',
    es: 'hablado',
    forms: [
      'tinha falado',
      'tinhas falado',
      'tinha falado',
      'tinha falado',
      'tínhamos falado',
      'tinham falado',
    ],
    esForms: ES_HABIA_HABLADO,
  },
];

function joinWords(words: string[]): string {
  return words.filter((w) => w.length > 0).join(' ');
}

const VOWELS = 'aeiouyâàéèêëîïôùûüœæ';

function frenchAssemble(words: string[]): string {
  const clean = words.filter((w) => w.length > 0);
  if (clean.length === 0) return '';

  // Funde cualquier elemento que termine en apóstrofo con el siguiente, sin
  // espacio ("Il a dit que j'" + "avais parlé" → "Il a dit que j'avais
  // parlé"). Esta elisión se hornea a mano en los datos (nunca aparece en
  // las matrices existentes), así que es un agregado seguro y no cambia el
  // comportamiento de ninguna matriz previa.
  const fused: string[] = [];
  for (const word of clean) {
    if (fused.length > 0 && fused[fused.length - 1].endsWith("'")) {
      fused[fused.length - 1] += word;
    } else {
      fused.push(word);
    }
  }

  if (fused.length < 2) return fused.join(' ');
  const [subject, ...rest] = fused;
  if (subject.toLowerCase() === 'je' && rest.length > 0) {
    const next = rest[0];
    if (next && VOWELS.includes(next[0].toLowerCase())) {
      return "J'" + next + (rest.length > 1 ? ' ' + rest.slice(1).join(' ') : '');
    }
  }
  return fused.join(' ');
}

function esTextFor(matrix: PhraseMatrix, colIdx: number, colIndices: number[]): string {
  const column = matrix.columns[colIdx];
  const item = column.items[colIndices[colIdx]];
  const agreesWithRole = column.agreesWith ?? 'subject';
  const agreeColIdx = matrix.columns.findIndex((c) => c.role === agreesWithRole);
  const agreeIdx = agreeColIdx === -1 ? colIndices[colIdx] : colIndices[agreeColIdx];
  return item.esForms?.[agreeIdx] ?? item.es;
}

// El resto de los roles (todo lo que no sea sujeto/modal) siempre va en este
// orden en español, sin importar el orden de palabras del idioma meta.
const SPANISH_TAIL_ORDER: MatrixColumnRole[] = ['action', 'adjective', 'object'];

// El español arma sujeto+modal de dos formas distintas según el tipo de
// matriz:
//  - Matrices "de siempre" (modales conjugados): el modal ya lleva el sujeto
//    adentro vía esForms ("Yo quiero", no solo "quiero") — se emite un solo
//    bloque, igual que siempre.
//  - Matrices nuevas (cópula/disparador invariable, sin esForms): sujeto y
//    modal se emiten por separado, en el orden en que aparecen las columnas
//    de la matriz, así "Ella dice que" sale antes que "yo" y no al revés.
export function assembleSpanishSentence(matrix: PhraseMatrix, colIndices: number[]): string {
  const parts: string[] = [];
  const subjectColIdx = matrix.columns.findIndex((c) => c.role === 'subject');
  const modalColIdx = matrix.columns.findIndex((c) => c.role === 'modal');
  const modalColumn = modalColIdx === -1 ? undefined : matrix.columns[modalColIdx];
  const modalItem = modalColumn ? modalColumn.items[colIndices[modalColIdx]] : undefined;
  const modalIsPersonBaked =
    modalItem?.esForms !== undefined && (modalColumn?.agreesWith ?? 'subject') === 'subject';

  if (modalIsPersonBaked && subjectColIdx !== -1) {
    parts.push(esTextFor(matrix, modalColIdx, colIndices));
  } else {
    matrix.columns.forEach((col, colIdx) => {
      if (col.role !== 'subject' && col.role !== 'modal') return;
      const text = esTextFor(matrix, colIdx, colIndices);
      if (text) parts.push(text);
    });
  }

  for (const role of SPANISH_TAIL_ORDER) {
    const colIdx = matrix.columns.findIndex((c) => c.role === role);
    if (colIdx === -1) continue;
    const text = esTextFor(matrix, colIdx, colIndices);
    if (text) parts.push(text);
  }

  return `${parts.join(' ')}.`;
}

export const MATRIX_DATA: Partial<Record<LanguageId, LanguageMatrixConfig>> = {
  de: {
    matrices: [
      {
        id: 'basico-modal-v2',
        name: 'Verbos modales',
        description:
          'Empiezas por la base: sujetos, verbos modales en presente y vocabulario de comida (essen-trinken.md). Aquí no hay tiempos verbales que confundan — solo automatizas el orden de la frase alemana (sujeto-modal-objeto-infinitivo) y vocabulario nuevo.',
        level: 'a1',
        tabLabel: 'A1 · Modalverben',
        columns: [
          { label: 'Quién', labelTarget: 'Subjekt', role: 'subject', items: GERMAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modalverb', role: 'modal', items: GERMAN_MODALS },
          { label: 'Qué', labelTarget: 'Objekt', role: 'object', items: GERMAN_A1_OBJECTS },
          { label: 'Acción', labelTarget: 'Infinitiv', role: 'action', items: GERMAN_A1_VERBS },
        ],
      },
      {
        id: 'pasado-modal-v2',
        name: 'Verbos modales en pasado',
        description:
          'Mismos modales, ahora en Präteritum (pasado), sobre vocabulario de dinero (geld.md) — propio de A2, no repetido de A1. Sigue al A1 porque el orden de la frase ya lo tienes incorporado — el desafío ahora es la conjugación en pasado, no la estructura.',
        level: 'a2',
        tabLabel: 'A2 · Präteritum',
        columns: [
          { label: 'Quién', labelTarget: 'Subjekt', role: 'subject', items: GERMAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modalverb', role: 'modal', items: GERMAN_MODALS_PAST },
          { label: 'Qué', labelTarget: 'Objekt', role: 'object', items: GERMAN_A2_OBJECTS },
          { label: 'Acción', labelTarget: 'Infinitiv', role: 'action', items: GERMAN_A2_VERBS },
        ],
      },
      {
        id: 'wechselpraepositionen-a2',
        name: 'Wechselpräpositionen (Akkusativ)',
        description:
          'Preposiciones de doble régimen (wechselpraepositionen.md) en su sentido de movimiento — "¿adónde?", siempre Akkusativ. Verbos de movimiento (gehen/fahren/springen) combinan con cualquier frase direccional, así que no hay combinaciones raras.',
        level: 'a2',
        tabLabel: 'A2 · Wechselpräpositionen',
        columns: [
          { label: 'Quién', labelTarget: 'Subjekt', role: 'subject', items: GERMAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modalverb', role: 'modal', items: GERMAN_MODALS_PAST },
          {
            label: 'Adónde',
            labelTarget: 'Wohin',
            role: 'object',
            items: GERMAN_DIRECTIONAL_OBJECTS,
          },
          {
            label: 'Acción',
            labelTarget: 'Infinitiv',
            role: 'action',
            items: GERMAN_MOTION_VERBS,
          },
        ],
      },
      {
        id: 'condicional-modal-v2',
        name: 'Verbos modales de cortesía',
        description:
          'Subes a los modales de cortesía (möchte/müsste/könnte/sollte/dürfte) para pedir las cosas como se pide realmente en alemán, sobre vocabulario de trabajo (arbeit.md) y adjetivos declinados según el género del objeto (adjektivdeklination.md). Viene después del A2 porque para pedir con cortesía primero necesitas dominar el modal en sus tiempos básicos.',
        level: 'b1',
        tabLabel: 'B1 · Modalverben',
        columns: [
          { label: 'Quién', labelTarget: 'Subjekt', role: 'subject', items: GERMAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modalverb', role: 'modal', items: GERMAN_MODALS_COND },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjektiv',
            role: 'adjective',
            items: GERMAN_B1_ADJECTIVES,
            agreesWith: 'object',
          },
          { label: 'Qué', labelTarget: 'Objekt', role: 'object', items: GERMAN_B1_OBJECTS },
          { label: 'Acción', labelTarget: 'Infinitiv', role: 'action', items: GERMAN_B1_VERBS },
        ],
      },
      {
        id: 'pasiva-b2',
        name: 'Voz pasiva',
        description:
          'El foco cambia: en vez de quién hace algo, practicas quién lo recibe con el Passiv (wird + participio). Llega después de B1 porque necesitas los verbos automatizados — la pasiva es reorganizar esa misma info con el foco en otro lado.',
        level: 'b2',
        tabLabel: 'B2 · Pasiva',
        columns: [
          {
            label: 'Sustantivo',
            labelTarget: 'Subjekt',
            role: 'subject',
            items: GERMAN_PASSIVE_NOUNS,
          },
          { label: 'Auxiliar', labelTarget: 'Hilfsverb', role: 'modal', items: GERMAN_PASSIVE_AUX },
          {
            label: 'Participio',
            labelTarget: 'Partizip',
            role: 'action',
            items: GERMAN_PASSIVE_PARTICIPLE,
          },
        ],
      },
      {
        id: 'subjuntivo-b2',
        name: 'Konjunktiv I (discurso indirecto)',
        description:
          'Practicas el Konjunktiv I, la forma que usa el alemán para citar lo que dijo otra persona — el equivalente más cercano al subjuntivo que buscas. Va después de la pasiva porque ya sabes separar sujeto y acción; ahora el desafío es una conjugación distinta, no un orden de palabras nuevo.',
        level: 'b2',
        tabLabel: 'B2 · Subjuntivo',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Auslöser',
            role: 'modal',
            items: GERMAN_REPORT_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Subjekt',
            role: 'subject',
            items: GERMAN_SUBJECTS_LOWER,
          },
          { label: 'Qué', labelTarget: 'Objekt', role: 'object', items: GERMAN_OBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Konjunktiv I',
            role: 'action',
            items: GERMAN_SUBJUNCTIVE_VERBS,
          },
        ],
      },
      {
        id: 'condicional-hipotetico-c1',
        name: 'Condicional hipotético',
        description:
          'Retomas los modales de B1, pero ahora dentro de una condición real: "Wenn ich reich wäre, würde ich mehr reisen." Viene después de B2 porque ya sabes separar sujeto y acción por separado — aquí se combinan una prótasis y una consecuencia en una sola frase.',
        level: 'c1',
        tabLabel: 'C1 · Hipotético',
        columns: [
          { label: 'Condición', labelTarget: 'Bedingung', role: 'modal', items: GERMAN_C1_TRIGGER },
          {
            label: 'Quién',
            labelTarget: 'Subjekt',
            role: 'subject',
            items: GERMAN_C1_SILENT_SUBJECTS,
          },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjektiv',
            role: 'action',
            items: GERMAN_C1_ADJECTIVES,
          },
          {
            label: 'Consecuencia',
            labelTarget: 'Folge',
            role: 'object',
            items: GERMAN_C1_APODOSIS,
          },
        ],
      },
      {
        id: 'discurso-indirecto-c2',
        name: 'Konjunktiv I en pasado',
        description:
          'El disparador pasa de presente a pasado ("Er sagte, dass...") y el verbo reportado retrocede un tiempo — esa es la marca de dominio C2 en discurso indirecto. Viene después de C1 porque ya sabes armar prótasis y consecuencia; aquí el desafío es una conjugación en pasado, no una estructura nueva.',
        level: 'c2',
        tabLabel: 'C2 · Discurso indirecto',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Auslöser',
            role: 'modal',
            items: GERMAN_PAST_TRIGGER,
          },
          { label: 'Quién', labelTarget: 'Subjekt', role: 'subject', items: GERMAN_SUBJECTS_LOWER },
          { label: 'Qué', labelTarget: 'Objekt', role: 'object', items: GERMAN_OBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Plusquamperfekt',
            role: 'action',
            items: GERMAN_PLUPERFECT_SPRECHEN,
          },
        ],
      },
    ],
    assemble: joinWords,
  },
  en: {
    matrices: [
      {
        id: 'basico-modal-v2',
        name: 'Modal verbs',
        description:
          "You start with the base: subjects, modal verbs in the present, and your first nouns and adjectives. There's no tense to confuse you yet — you're just automating English word order (subject-modal-action-object) and new vocabulary.",
        level: 'a1',
        tabLabel: 'A1 · Modal verbs',
        columns: [
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: ENGLISH_MODALS },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: ENGLISH_A1_VERBS },
          { label: 'Qué', labelTarget: 'Object', role: 'object', items: ENGLISH_A1_OBJECTS },
        ],
      },
      {
        id: 'pasado-modal-v2',
        name: 'Modal verbs in the past',
        description:
          'Same modals, now in the past, over money vocabulary (money.md). It follows A1 because you already have the sentence order down — the challenge now is the past tense, not the structure.',
        level: 'a2',
        tabLabel: 'A2 · Past',
        columns: [
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: ENGLISH_MODALS_PAST },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: ENGLISH_A2_VERBS },
          { label: 'Qué', labelTarget: 'Object', role: 'object', items: ENGLISH_A2_OBJECTS },
        ],
      },
      {
        id: 'direcciones-a2',
        name: 'Getting around',
        description:
          'Movement verbs (go/get/walk) with real destinations from transport-directions.md — "How do I get to the station?". English doesn\'t decline the preposition like the other 4 languages, but you still automate choosing "to" before a place.',
        level: 'a2',
        tabLabel: 'A2 · Directions',
        columns: [
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: ENGLISH_MODALS_PAST },
          {
            label: 'Acción',
            labelTarget: 'Action',
            role: 'action',
            items: ENGLISH_MOTION_VERBS,
          },
          {
            label: 'Adónde',
            labelTarget: 'Where to',
            role: 'object',
            items: ENGLISH_DIRECTIONAL_OBJECTS,
          },
        ],
      },
      {
        id: 'condicional-modal-v2',
        name: 'Polite modal verbs',
        description:
          "You move up to polite modals (would like to/would need to/would have to/would love to/would be allowed to) to ask for things politely, over work vocabulary (work-travel.md) and comparatives (comparatives-superlatives.md) — English has no gender agreement, so the challenge here is the comparative's own irregular form. It comes after A2 because asking politely first requires mastering the modal in its basic tenses.",
        level: 'b1',
        tabLabel: 'B1 · Modal verbs',
        columns: [
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: ENGLISH_MODALS_COND },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: ENGLISH_B1_VERBS },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjective',
            role: 'adjective',
            items: ENGLISH_B1_ADJECTIVES,
          },
          { label: 'Qué', labelTarget: 'Object', role: 'object', items: ENGLISH_B1_OBJECTS },
        ],
      },
      {
        id: 'pasiva-b2',
        name: 'Passive voice',
        description:
          'The focus shifts: instead of who does something, you practice who receives it, with be + participle. It comes after B1 because you need the verbs automatized already — passive voice is that same information reorganized with the focus moved.',
        level: 'b2',
        tabLabel: 'B2 · Passive',
        columns: [
          {
            label: 'Sustantivo',
            labelTarget: 'Subject',
            role: 'subject',
            items: ENGLISH_PASSIVE_NOUNS,
          },
          {
            label: 'Auxiliar',
            labelTarget: 'Auxiliary',
            role: 'modal',
            items: ENGLISH_PASSIVE_AUX,
          },
          {
            label: 'Participio',
            labelTarget: 'Participle',
            role: 'action',
            items: ENGLISH_PASSIVE_PARTICIPLE,
          },
        ],
      },
      {
        id: 'subjuntivo-b2',
        name: 'Mandative subjunctive',
        description:
          'You practice the mandative subjunctive — the base form of the verb after triggers like "it\'s essential that", with no -s even for he/she. It comes after passive voice because you already separate subject from action; now the challenge is a form that stays invariable, not a new word order.',
        level: 'b2',
        tabLabel: 'B2 · Subjunctive',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Trigger',
            role: 'modal',
            items: ENGLISH_MANDATIVE_TRIGGER,
          },
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Subjunctive',
            role: 'action',
            items: ENGLISH_SUBJUNCTIVE_VERBS,
          },
          { label: 'Qué', labelTarget: 'Object', role: 'object', items: ENGLISH_OBJECTS },
        ],
      },
      {
        id: 'condicional-hipotetico-c1',
        name: 'Hypothetical conditional',
        description:
          'You go back to B1\'s modals, but now inside a real condition: "If I were rich, I would travel more." It comes after B2 because you already separate subject from action — here a protasis and a consequence combine into one sentence.',
        level: 'c1',
        tabLabel: 'C1 · Hypothetical',
        columns: [
          {
            label: 'Condición',
            labelTarget: 'Condition',
            role: 'modal',
            items: ENGLISH_C1_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Subject',
            role: 'subject',
            items: ENGLISH_C1_SILENT_SUBJECTS,
          },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjective',
            role: 'action',
            items: ENGLISH_C1_ADJECTIVES,
          },
          {
            label: 'Consecuencia',
            labelTarget: 'Consequence',
            role: 'object',
            items: ENGLISH_C1_APODOSIS,
          },
        ],
      },
      {
        id: 'discurso-indirecto-c2',
        name: 'Reported speech with backshift',
        description:
          'The trigger shifts from present to past ("He said that...") and the reported verb moves one tense further back — that\'s the mark of C2 mastery in reported speech. It comes after C1 because you already build a protasis and a consequence; the challenge here is a past tense, not a new structure.',
        level: 'c2',
        tabLabel: 'C2 · Reported speech',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Trigger',
            role: 'modal',
            items: ENGLISH_PAST_TRIGGER,
          },
          { label: 'Quién', labelTarget: 'Subject', role: 'subject', items: ENGLISH_SUBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Pluperfect',
            role: 'action',
            items: ENGLISH_PLUPERFECT_SPOKEN,
          },
          { label: 'Qué', labelTarget: 'Object', role: 'object', items: ENGLISH_OBJECTS },
        ],
      },
    ],
    assemble: joinWords,
  },
  fr: {
    matrices: [
      {
        id: 'basico-modal-v2',
        name: 'Verbes modaux',
        description:
          'Empiezas por la base: sujetos, verbos modales en presente y los primeros sustantivos y adjetivos. Aquí no hay tiempos verbales que confundan — solo automatizas el orden de la frase francesa y vocabulario nuevo.',
        level: 'a1',
        tabLabel: 'A1 · Modaux',
        columns: [
          { label: 'Quién', labelTarget: 'Sujet', role: 'subject', items: FRENCH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: FRENCH_MODALS },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: FRENCH_A1_VERBS },
          { label: 'Qué', labelTarget: 'Objet', role: 'object', items: FRENCH_A1_OBJECTS },
        ],
      },
      {
        id: 'pasado-modal-v2',
        name: "Verbes modaux à l'imparfait",
        description:
          'Mismos modales, ahora en imparfait, sobre vocabulario de comida (nourriture.md). Sigue al A1 porque el orden de la frase ya lo tienes incorporado — el desafío ahora es la conjugación en pasado, no la estructura.',
        level: 'a2',
        tabLabel: 'A2 · Imparfait',
        columns: [
          { label: 'Quién', labelTarget: 'Sujet', role: 'subject', items: FRENCH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: FRENCH_MODALS_PAST },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: FRENCH_A2_VERBS },
          { label: 'Qué', labelTarget: 'Objet', role: 'object', items: FRENCH_A2_OBJECTS },
        ],
      },
      {
        id: 'directions-a2',
        name: 'Se déplacer en ville',
        description:
          'Verbos de movimiento (aller/arriver/retourner) con destinos reales de transports-directions.md — "Comment aller à la gare?". Practicas las contracciones au/à la/à l\' con preposiciones de destino.',
        level: 'a2',
        tabLabel: 'A2 · Directions',
        columns: [
          { label: 'Quién', labelTarget: 'Sujet', role: 'subject', items: FRENCH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: FRENCH_MODALS_PAST },
          {
            label: 'Acción',
            labelTarget: 'Action',
            role: 'action',
            items: FRENCH_MOTION_VERBS,
          },
          {
            label: 'Adónde',
            labelTarget: 'Où',
            role: 'object',
            items: FRENCH_DIRECTIONAL_OBJECTS,
          },
        ],
      },
      {
        id: 'condicional-modal-v2',
        name: 'Verbes modaux au conditionnel',
        description:
          'Subes a los modales de cortesía (voudrais/devrais/pourrais/aimerais/saurais) para pedir las cosas con cortesía, sobre vocabulario de trabajo (travail.md) y adjetivos concordados en género (place-adjectifs.md). Viene después del A2 porque para pedir con cortesía primero necesitas dominar el modal en sus tiempos básicos.',
        level: 'b1',
        tabLabel: 'B1 · Modaux',
        columns: [
          { label: 'Quién', labelTarget: 'Sujet', role: 'subject', items: FRENCH_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: FRENCH_MODALS_COND },
          { label: 'Acción', labelTarget: 'Action', role: 'action', items: FRENCH_B1_VERBS },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjectif',
            role: 'adjective',
            items: FRENCH_B1_ADJECTIVES,
            agreesWith: 'object',
          },
          { label: 'Qué', labelTarget: 'Objet', role: 'object', items: FRENCH_B1_OBJECTS },
        ],
      },
      {
        id: 'pasiva-b2',
        name: 'Voix passive',
        description:
          'El foco cambia: en vez de quién hace algo, practicas quién lo recibe con être + participio, concordando en género con el sustantivo. Llega después de B1 porque necesitas los verbos automatizados — la pasiva es reorganizar esa misma info con el foco en otro lado.',
        level: 'b2',
        tabLabel: 'B2 · Passive',
        columns: [
          {
            label: 'Sustantivo',
            labelTarget: 'Sujet',
            role: 'subject',
            items: FRENCH_PASSIVE_NOUNS,
          },
          {
            label: 'Auxiliar',
            labelTarget: 'Auxiliaire',
            role: 'modal',
            items: FRENCH_PASSIVE_AUX,
          },
          {
            label: 'Participio',
            labelTarget: 'Participe',
            role: 'action',
            items: FRENCH_PASSIVE_PARTICIPLE,
            agreesWith: 'subject',
          },
        ],
      },
      {
        id: 'subjuntivo-b2',
        name: 'Subjonctif (déclencheur impersonnel)',
        description:
          'Practicas el subjuntivo real del francés, disparado por "il faut que" — la construcción impersonal más común para expresar necesidad. Va después de la pasiva porque ya sabes separar sujeto y acción; ahora el desafío es un modo verbal nuevo, no un orden de palabras nuevo.',
        level: 'b2',
        tabLabel: 'B2 · Subjonctif',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Déclencheur',
            role: 'modal',
            items: FRENCH_SUBJUNCTIVE_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Sujet',
            role: 'subject',
            items: FRENCH_SUBJUNCTIVE_SUBJECTS_SILENT,
          },
          {
            label: 'Acción',
            labelTarget: 'Subjonctif',
            role: 'action',
            items: FRENCH_SUBJUNCTIVE_VERBS,
          },
          { label: 'Qué', labelTarget: 'Objet', role: 'object', items: FRENCH_OBJECTS },
        ],
      },
      {
        id: 'condicional-hipotetico-c1',
        name: 'Conditionnel hypothétique',
        description:
          'Retomas los modales de B1, pero ahora dentro de una condición real: "Si j\'étais riche, je voyagerais plus." Viene después de B2 porque ya sabes separar sujeto y acción por separado — aquí se combinan una prótasis y una consecuencia en una sola frase.',
        level: 'c1',
        tabLabel: 'C1 · Hypothétique',
        columns: [
          {
            label: 'Condición',
            labelTarget: 'Condition',
            role: 'modal',
            items: FRENCH_C1_TRIGGER_PLACEHOLDER,
          },
          {
            label: 'Quién',
            labelTarget: 'Sujet',
            role: 'subject',
            items: FRENCH_C1_SILENT_SUBJECTS,
          },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjectif',
            role: 'action',
            items: FRENCH_C1_ADJECTIVES,
          },
          {
            label: 'Consecuencia',
            labelTarget: 'Conséquence',
            role: 'object',
            items: FRENCH_C1_APODOSIS,
          },
        ],
      },
      {
        id: 'discurso-indirecto-c2',
        name: 'Discours indirect au passé',
        description:
          'El disparador pasa de presente a pasado ("Il a dit que...") y el verbo reportado retrocede un tiempo — esa es la marca de dominio C2 en discurso indirecto. Viene después de C1 porque ya sabes armar prótasis y consecuencia; aquí el desafío es una conjugación en pasado, no una estructura nueva.',
        level: 'c2',
        tabLabel: 'C2 · Discours indirect',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Déclencheur',
            role: 'modal',
            items: FRENCH_PAST_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Sujet',
            role: 'subject',
            items: FRENCH_SUBJUNCTIVE_SUBJECTS_SILENT,
          },
          {
            label: 'Acción',
            labelTarget: 'Plus-que-parfait',
            role: 'action',
            items: FRENCH_PLUPERFECT_PARLE,
          },
          { label: 'Qué', labelTarget: 'Objet', role: 'object', items: FRENCH_OBJECTS },
        ],
      },
    ],
    assemble: frenchAssemble,
  },
  it: {
    matrices: [
      {
        id: 'basico-modal-v2',
        name: 'Verbi modali',
        description:
          'Empiezas por la base: sujetos, verbos modales en presente y los primeros sustantivos y adjetivos. Aquí no hay tiempos verbales que confundan — solo automatizas el orden de la frase italiana y vocabulario nuevo.',
        level: 'a1',
        tabLabel: 'A1 · Modali',
        columns: [
          { label: 'Quién', labelTarget: 'Soggetto', role: 'subject', items: ITALIAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modale', role: 'modal', items: ITALIAN_MODALS },
          { label: 'Acción', labelTarget: 'Azione', role: 'action', items: ITALIAN_A1_VERBS },
          { label: 'Qué', labelTarget: 'Oggetto', role: 'object', items: ITALIAN_A1_OBJECTS },
        ],
      },
      {
        id: 'pasado-modal-v2',
        name: "Verbi modali all'imperfetto",
        description:
          'Mismos modales, ahora en imperfetto, sobre vocabulario de comida (cibo.md). Sigue al A1 porque el orden de la frase ya lo tienes incorporado — el desafío ahora es la conjugación en pasado, no la estructura.',
        level: 'a2',
        tabLabel: 'A2 · Imperfetto',
        columns: [
          { label: 'Quién', labelTarget: 'Soggetto', role: 'subject', items: ITALIAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modale', role: 'modal', items: ITALIAN_MODALS_PAST },
          { label: 'Acción', labelTarget: 'Azione', role: 'action', items: ITALIAN_A2_VERBS },
          { label: 'Qué', labelTarget: 'Oggetto', role: 'object', items: ITALIAN_A2_OBJECTS },
        ],
      },
      {
        id: 'direzioni-a2',
        name: 'Muoversi in città',
        description:
          'Verbos de movimiento (andare/arrivare/tornare) con destinos reales de trasporti-indicazioni.md — "Come arrivo alla stazione?". Practicas las preposizioni articolate al/alla/all\' con destinos.',
        level: 'a2',
        tabLabel: 'A2 · Direzioni',
        columns: [
          { label: 'Quién', labelTarget: 'Soggetto', role: 'subject', items: ITALIAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modale', role: 'modal', items: ITALIAN_MODALS_PAST },
          {
            label: 'Acción',
            labelTarget: 'Azione',
            role: 'action',
            items: ITALIAN_MOTION_VERBS,
          },
          {
            label: 'Adónde',
            labelTarget: 'Dove',
            role: 'object',
            items: ITALIAN_DIRECTIONAL_OBJECTS,
          },
        ],
      },
      {
        id: 'condicional-modal-v2',
        name: 'Verbi modali al condizionale',
        description:
          'Subes a los modales de cortesía (vorrei/dovrei/potrei/preferirei/saprei) para pedir las cosas con cortesía, sobre vocabulario de trabajo (lavoro.md) y adjetivos concordados en género (posizione-aggettivi.md). Viene después del A2 porque para pedir con cortesía primero necesitas dominar el modal en sus tiempos básicos.',
        level: 'b1',
        tabLabel: 'B1 · Modali',
        columns: [
          { label: 'Quién', labelTarget: 'Soggetto', role: 'subject', items: ITALIAN_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modale', role: 'modal', items: ITALIAN_MODALS_COND },
          { label: 'Acción', labelTarget: 'Azione', role: 'action', items: ITALIAN_B1_VERBS },
          {
            label: 'Adjetivo',
            labelTarget: 'Aggettivo',
            role: 'adjective',
            items: ITALIAN_B1_ADJECTIVES,
            agreesWith: 'object',
          },
          { label: 'Qué', labelTarget: 'Oggetto', role: 'object', items: ITALIAN_B1_OBJECTS },
        ],
      },
      {
        id: 'pasiva-b2',
        name: 'Voce passiva',
        description:
          'El foco cambia: en vez de quién hace algo, practicas quién lo recibe con essere + participio, concordando en género con el sustantivo. Llega después de B1 porque necesitas los verbos automatizados — la pasiva es reorganizar esa misma info con el foco en otro lado.',
        level: 'b2',
        tabLabel: 'B2 · Passiva',
        columns: [
          {
            label: 'Sustantivo',
            labelTarget: 'Soggetto',
            role: 'subject',
            items: ITALIAN_PASSIVE_NOUNS,
          },
          {
            label: 'Auxiliar',
            labelTarget: 'Ausiliare',
            role: 'modal',
            items: ITALIAN_PASSIVE_AUX,
          },
          {
            label: 'Participio',
            labelTarget: 'Participio',
            role: 'action',
            items: ITALIAN_PASSIVE_PARTICIPLE,
            agreesWith: 'subject',
          },
        ],
      },
      {
        id: 'subjuntivo-b2',
        name: 'Congiuntivo (disparador impersonale)',
        description:
          'Practicas el congiuntivo real del italiano, disparado por "bisogna che" — la construcción impersonal más común para expresar necesidad. Va después de la pasiva porque ya sabes separar sujeto y acción; ahora el desafío es un modo verbal nuevo, no un orden de palabras nuevo.',
        level: 'b2',
        tabLabel: 'B2 · Congiuntivo',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Disparador',
            role: 'modal',
            items: ITALIAN_SUBJUNCTIVE_TRIGGER,
          },
          { label: 'Quién', labelTarget: 'Soggetto', role: 'subject', items: ITALIAN_SUBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Congiuntivo',
            role: 'action',
            items: ITALIAN_SUBJUNCTIVE_VERBS,
          },
          { label: 'Qué', labelTarget: 'Oggetto', role: 'object', items: ITALIAN_OBJECTS },
        ],
      },
      {
        id: 'condicional-hipotetico-c1',
        name: 'Condizionale ipotetico',
        description:
          'Retomas los modales de B1, pero ahora dentro de una condición real: "Se fossi ricco, viaggerei di più." Viene después de B2 porque ya sabes separar sujeto y acción por separado — aquí se combinan una prótasis y una consecuencia en una sola frase.',
        level: 'c1',
        tabLabel: 'C1 · Ipotetico',
        columns: [
          {
            label: 'Condición',
            labelTarget: 'Condizione',
            role: 'modal',
            items: ITALIAN_C1_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Soggetto',
            role: 'subject',
            items: ITALIAN_C1_SILENT_SUBJECTS,
          },
          {
            label: 'Adjetivo',
            labelTarget: 'Aggettivo',
            role: 'action',
            items: ITALIAN_C1_ADJECTIVES,
          },
          {
            label: 'Consecuencia',
            labelTarget: 'Conseguenza',
            role: 'object',
            items: ITALIAN_C1_APODOSIS,
          },
        ],
      },
      {
        id: 'discurso-indirecto-c2',
        name: 'Discorso indiretto al passato',
        description:
          'El disparador pasa de presente a pasado ("Ha detto che...") y el verbo reportado retrocede un tiempo — esa es la marca de dominio C2 en discurso indirecto. Viene después de C1 porque ya sabes armar prótasis y consecuencia; aquí el desafío es una conjugación en pasado, no una estructura nueva.',
        level: 'c2',
        tabLabel: 'C2 · Discorso indiretto',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Disparador',
            role: 'modal',
            items: ITALIAN_PAST_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Soggetto',
            role: 'subject',
            items: ITALIAN_SUBJECTS_LOWER,
          },
          {
            label: 'Acción',
            labelTarget: 'Trapassato',
            role: 'action',
            items: ITALIAN_PLUPERFECT_PARLATO,
          },
          { label: 'Qué', labelTarget: 'Oggetto', role: 'object', items: ITALIAN_OBJECTS },
        ],
      },
    ],
    assemble: joinWords,
  },
  pt: {
    matrices: [
      {
        id: 'basico-modal-v2',
        name: 'Verbos modais',
        description:
          'Empiezas por la base: sujetos, verbos modales en presente y los primeros sustantivos y adjetivos. Aquí no hay tiempos verbales que confundan — solo automatizas el orden de la frase portuguesa y vocabulario nuevo.',
        level: 'a1',
        tabLabel: 'A1 · Modais',
        columns: [
          { label: 'Quién', labelTarget: 'Sujeito', role: 'subject', items: PORTUGUESE_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: PORTUGUESE_MODALS },
          { label: 'Acción', labelTarget: 'Ação', role: 'action', items: PORTUGUESE_A1_VERBS },
          { label: 'Qué', labelTarget: 'Objeto', role: 'object', items: PORTUGUESE_A1_OBJECTS },
        ],
      },
      {
        id: 'pasado-modal-v2',
        name: 'Verbos modais no pretérito imperfeito',
        description:
          'Mismos modales, ahora en pretérito imperfecto, sobre vocabulario de comida (comida.md). Sigue al A1 porque el orden de la frase ya lo tienes incorporado — el desafío ahora es la conjugación en pasado, no la estructura.',
        level: 'a2',
        tabLabel: 'A2 · Imperfeito',
        columns: [
          { label: 'Quién', labelTarget: 'Sujeito', role: 'subject', items: PORTUGUESE_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: PORTUGUESE_MODALS_PAST },
          { label: 'Acción', labelTarget: 'Ação', role: 'action', items: PORTUGUESE_A2_VERBS },
          { label: 'Qué', labelTarget: 'Objeto', role: 'object', items: PORTUGUESE_A2_OBJECTS },
        ],
      },
      {
        id: 'direcoes-a2',
        name: 'Se locomover na cidade',
        description:
          'Verbos de movimiento (ir/chegar/voltar) con destinos reales de transportes-direcoes.md — "Como chego à estação?". Practicas las contrações à/ao con destinos.',
        level: 'a2',
        tabLabel: 'A2 · Direções',
        columns: [
          { label: 'Quién', labelTarget: 'Sujeito', role: 'subject', items: PORTUGUESE_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: PORTUGUESE_MODALS_PAST },
          {
            label: 'Acción',
            labelTarget: 'Ação',
            role: 'action',
            items: PORTUGUESE_MOTION_VERBS,
          },
          {
            label: 'Adónde',
            labelTarget: 'Para onde',
            role: 'object',
            items: PORTUGUESE_DIRECTIONAL_OBJECTS,
          },
        ],
      },
      {
        id: 'condicional-modal-v2',
        name: 'Verbos modais no condicional',
        description:
          'Subes a los modales de cortesía (gostaria de/precisaria/poderia/deveria/saberia) para pedir las cosas con cortesía, sobre vocabulario de trabajo (trabalho.md) y adjetivos concordados en género (posicao-adjetivos.md). Viene después del A2 porque para pedir con cortesía primero necesitas dominar el modal en sus tiempos básicos.',
        level: 'b1',
        tabLabel: 'B1 · Modais',
        columns: [
          { label: 'Quién', labelTarget: 'Sujeito', role: 'subject', items: PORTUGUESE_SUBJECTS },
          { label: 'Motivo', labelTarget: 'Modal', role: 'modal', items: PORTUGUESE_MODALS_COND },
          { label: 'Acción', labelTarget: 'Ação', role: 'action', items: PORTUGUESE_B1_VERBS },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjetivo',
            role: 'adjective',
            items: PORTUGUESE_B1_ADJECTIVES,
            agreesWith: 'object',
          },
          { label: 'Qué', labelTarget: 'Objeto', role: 'object', items: PORTUGUESE_B1_OBJECTS },
        ],
      },
      {
        id: 'pasiva-b2',
        name: 'Voz passiva',
        description:
          'El foco cambia: en vez de quién hace algo, practicas quién lo recibe con ser + participio, concordando en género con el sustantivo. Llega después de B1 porque necesitas los verbos automatizados — la pasiva es reorganizar esa misma info con el foco en otro lado.',
        level: 'b2',
        tabLabel: 'B2 · Passiva',
        columns: [
          {
            label: 'Sustantivo',
            labelTarget: 'Sujeito',
            role: 'subject',
            items: PORTUGUESE_PASSIVE_NOUNS,
          },
          {
            label: 'Auxiliar',
            labelTarget: 'Auxiliar',
            role: 'modal',
            items: PORTUGUESE_PASSIVE_AUX,
          },
          {
            label: 'Participio',
            labelTarget: 'Particípio',
            role: 'action',
            items: PORTUGUESE_PASSIVE_PARTICIPLE,
            agreesWith: 'subject',
          },
        ],
      },
      {
        id: 'subjuntivo-b2',
        name: 'Subjuntivo (disparador impessoal)',
        description:
          'Practicas el subjuntivo real del portugués, disparado por "é importante que" — la construcción impersonal más común para expresar necesidad. Va después de la pasiva porque ya sabes separar sujeto y acción; ahora el desafío es un modo verbal nuevo, no un orden de palabras nuevo.',
        level: 'b2',
        tabLabel: 'B2 · Subjuntivo',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Disparador',
            role: 'modal',
            items: PORTUGUESE_SUBJUNCTIVE_TRIGGER,
          },
          { label: 'Quién', labelTarget: 'Sujeito', role: 'subject', items: PORTUGUESE_SUBJECTS },
          {
            label: 'Acción',
            labelTarget: 'Subjuntivo',
            role: 'action',
            items: PORTUGUESE_SUBJUNCTIVE_VERBS,
          },
          { label: 'Qué', labelTarget: 'Objeto', role: 'object', items: PORTUGUESE_OBJECTS },
        ],
      },
      {
        id: 'condicional-hipotetico-c1',
        name: 'Condicional hipotético',
        description:
          'Retomas los modales de B1, pero ahora dentro de una condición real: "Se eu fosse rico, viajaria mais." Viene después de B2 porque ya sabes separar sujeto y acción por separado — aquí se combinan una prótasis y una consecuencia en una sola frase.',
        level: 'c1',
        tabLabel: 'C1 · Hipotético',
        columns: [
          {
            label: 'Condición',
            labelTarget: 'Condição',
            role: 'modal',
            items: PORTUGUESE_C1_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Sujeito',
            role: 'subject',
            items: PORTUGUESE_C1_SILENT_SUBJECTS,
          },
          {
            label: 'Adjetivo',
            labelTarget: 'Adjetivo',
            role: 'action',
            items: PORTUGUESE_C1_ADJECTIVES,
          },
          {
            label: 'Consecuencia',
            labelTarget: 'Consequência',
            role: 'object',
            items: PORTUGUESE_C1_APODOSIS,
          },
        ],
      },
      {
        id: 'discurso-indirecto-c2',
        name: 'Discurso indireto no passado',
        description:
          'El disparador pasa de presente a pasado ("Disse que...") y el verbo reportado retrocede un tiempo — esa es la marca de dominio C2 en discurso indirecto. Viene después de C1 porque ya sabes armar prótasis y consecuencia; aquí el desafío es una conjugación en pasado, no una estructura nueva.',
        level: 'c2',
        tabLabel: 'C2 · Discurso indireto',
        columns: [
          {
            label: 'Disparador',
            labelTarget: 'Disparador',
            role: 'modal',
            items: PORTUGUESE_PAST_TRIGGER,
          },
          {
            label: 'Quién',
            labelTarget: 'Sujeito',
            role: 'subject',
            items: PORTUGUESE_SUBJECTS_LOWER,
          },
          {
            label: 'Acción',
            labelTarget: 'Mais-que-perfeito',
            role: 'action',
            items: PORTUGUESE_PLUPERFECT_FALADO,
          },
          { label: 'Qué', labelTarget: 'Objeto', role: 'object', items: PORTUGUESE_OBJECTS },
        ],
      },
    ],
    assemble: joinWords,
  },
};
