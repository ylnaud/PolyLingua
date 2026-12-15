// Diccionario de interfaz en alemán, para el silo /de/ (interfaz Deutsch:
// quien la usa aprende español, inglés, francés, italiano o portugués).
//
// Es una traducción COMPLETA de `en` en dictionary.ts: el tipo `Dictionary`
// no admite claves parciales, así que si falta una, el build falla en vez de
// publicar una página con un string vacío.
//
// Cosas que no se traducen y conviene no «arreglar»:
//
// - `tools.diario.placeholder` son ejemplos EN el idioma que se estudia
//   («Heute habe ich…»), no texto de interfaz. Van igual en todos los
//   diccionarios.
// - Los marcadores `{lang}`, `{nivel}`, `{n}`, `{x}`, `{y}`, `{enlace}` y
//   `{detalle}` los sustituye src/lib/interpolate.ts por nombre; si se
//   traducen o se renombran, el texto sale con el marcador crudo. Ojo con
//   `{lang}`: en alemán el nombre del idioma va sin artículo y en compuestos
//   con guion («{lang}-Kurs», «auf {lang}»), nunca declinado.
//
// Y dos detalles de adaptación, no de traducción literal:
//
// - La lista de idiomas de `silo.catalogoMetaDescripcion` excluye el alemán
//   e incluye el español, igual que `es` excluye el español y `en` el
//   inglés: es el catálogo que ve quien usa la interfaz en alemán. Por lo
//   mismo, las descripciones de italiano y portugués están escritas desde
//   el alemán, no desde el español.
// - Los strings del examen `intro`, `umbral`, `yDesbloquear` y
//   `yCompletarIdioma` son FRAGMENTOS que examen.astro concatena («Du
//   bestehst mit **70 % oder mehr** und schaltest das nächste Level frei:
//   **A2**»). Están redactados para que la frase alemana cierre bien con el
//   nivel al final, sin infinitivo colgando. Lo mismo con `pendientes`, que
//   no lleva punto final porque `{detalle}` lo aporta.
//
// `unitDescriptions` y `skillNames` traducen las mismas entradas `de-*` que
// trae `en` (el curso de alemán), para que el diccionario quede completo;
// si el silo alemán sirve otros cursos, esos bloques necesitarán sus propias
// entradas, igual que hoy `en` solo cubre `de-*`.
import type { Dictionary } from './dictionary';

export const de: Dictionary = {
  header: {
    logoAria: 'Frasuna — Startseite',
    navAria: 'Hauptnavigation',
    nav: {
      idiomas: 'Sprachen',
      buscar: 'Suche',
      blog: 'Blog',
      porQue: 'Warum',
      faq: 'FAQ',
    },
    toolsAria: 'Weitere Werkzeuge',
    tools: {
      repasar: 'Wiederholen',
      repasarAria: 'Wörter wiederholen, die du falsch hattest',
      vocabulario: 'Wortschatz',
      vocabularioAria: 'Deinen Wortschatz ansehen und wiederholen',
      practicaLibre: 'Freies Üben',
      practicaLibreAria: 'Zufälliges freies Üben',
      ahorcado: 'Galgenmännchen',
      ahorcadoAria: 'Galgenmännchen spielen',
      logros: 'Erfolge',
      logrosAria: 'Deine Erfolge ansehen',
      misErrores: 'Meine Fehler',
      misErroresAria: 'Deine häufigsten Fehler ansehen',
    },
    ctaStart: 'Kostenlos starten',
  },
  bottomNav: {
    navAria: 'Mobile Hauptnavigation',
    tabs: {
      inicio: 'Start',
      idiomas: 'Sprachen',
      repasar: 'Wiederholen',
      logros: 'Erfolge',
      mas: 'Mehr',
    },
    sheetAria: 'Weitere Optionen',
    groups: {
      practicar: 'Üben',
      tuProgreso: 'Dein Fortschritt',
      recursos: 'Ressourcen',
      sobreFrasuna: 'Über Frasuna',
      preferencias: 'Einstellungen',
    },
    links: {
      buscarLecciones: 'Lektionen suchen',
      situaciones: 'Alltagssituationen',
      dialogos: 'Dialoge',
      vocabulario: 'Wortschatz',
      practicaLibre: 'Freies Üben',
      ahorcado: 'Galgenmännchen',
      escucharRepetir: 'Hören und nachsprechen',
      generadorFrases: 'Satzbaukasten',
      misErrores: 'Meine Fehler',
      gramatica: 'Grammatik',
      copiaSeguridad: 'Fortschritt sichern',
      recursos: 'Ressourcen',
      diario: 'Tagebuch',
      blog: 'Blog',
      porQueFrasuna: 'Warum Frasuna',
      faq: 'FAQ',
    },
    ctaStart: 'Kostenlos starten',
  },
  footer: {
    tagline:
      'Sprachen von A1 bis C2, mit Grammatik, die wirklich Spaß macht. Kostenlos, solange wir die Community aufbauen.',
    idiomas: 'Sprachen',
    proyecto: 'Projekt',
    codigoGitHub: 'Code auf GitHub',
    blog: 'Blog',
    faq: 'Häufige Fragen',
    acercaDe: 'Über uns',
    terminos: 'Nutzungsbedingungen',
    privacidad: 'Datenschutz',
    hechoCon: 'Mit ☕ gemacht für alle, die Sprachen lieben.',
  },
  breadcrumbAria: 'Brotkrümelnavigation',
  cookies: {
    texto:
      'Frasuna speichert deinen Fortschritt nur in deinem Browser — wir verwenden keine Tracking-Cookies. Mehr dazu in der {enlace}.',
    enlace: 'Datenschutzerklärung',
    entendido: 'Verstanden',
  },
  languageNames: {
    de: 'Deutsch',
    en: 'Englisch',
    es: 'Spanisch',
    fr: 'Französisch',
    it: 'Italienisch',
    pt: 'Portugiesisch',
  },
  levelNames: {
    a1: 'A1 · Anfänger',
    a2: 'A2 · Grundkenntnisse',
    b1: 'B1 · Mittelstufe',
    b2: 'B2 · Obere Mittelstufe',
    c1: 'C1 · Fortgeschritten',
    c2: 'C2 · Muttersprachliches Niveau',
  },
  levelTaglines: {
    a1: 'Deine ersten Wörter',
    a2: 'Erzähle, was du gestern gemacht hast',
    b1: 'Gespräche mit Substanz',
    b2: 'Passiv und Konjunktiv sicher beherrschen',
    c1: 'Stil, Nuancen und Register',
    c2: 'Die Sprache auf dem Niveau gebildeter Muttersprachler',
  },
  levelDescriptions: {
    a1: 'Stelle dich vor, bestelle etwas zu essen und überlebe deinen ersten Tag in der Sprache.',
    a2: 'Vergangenheit, Alltagsroutinen und die ersten Sätze, mit denen du (fast) wie ein Einheimischer klingst.',
    b1: 'Verbinde Ideen mit Ursache, Gegensatz und Bedingung und beginne, deine Meinung zu sagen wie jemand, der die Sprache wirklich beherrscht.',
    b2: 'Sprich über Hypothesen, Nachrichten und Nuancen mit der Präzision fortgeschrittener Sprecher.',
    c1: 'Schreibe, diskutiere und verstehe komplexe Texte fast wie ein Muttersprachler.',
    c2: 'Ironie, Umgangssprache und die stilistischen Nuancen, die nur Experten sicher treffen.',
  },
  unitDescriptions: {
    'de-a1': {
      1: 'Aussprache und deine ersten Sätze',
      2: 'Die Grundlagen der Grammatik',
      3: 'Wortschatz für den Alltag',
      4: 'Alltagssituationen',
      5: 'Unterwegs',
      6: 'Präpositionen des Ortes und der Zeit',
    },
    'de-a2': {
      1: 'Vergangenheit und Modalverben',
      2: 'Fälle und Präpositionen',
      3: 'Pronomen und feste Präpositionen',
      4: 'Anspruchsvollere Alltagssituationen',
    },
    'de-b1': {
      1: 'Nebensätze und Erzählzeiten',
      2: 'Angewandte Grammatik und Berufswortschatz',
      3: 'Sich beschweren, bitten und höflich erzählen',
      4: 'Verben mit festen Präpositionen und der vollständige Leitfaden',
    },
    'de-b2': {
      1: 'Passiv, Konjunktiv und Futur',
      2: 'Fortgeschrittene Konnektoren und Themenwortschatz',
    },
    'de-c1': {
      1: 'Konjunktiv I, Partizipien und Modalverben',
      2: 'Nominalstil, Konnektoren und akademischer Wortschatz',
      3: 'Präpositionen im akademischen und beruflichen Register',
    },
    'de-c2': {
      1: 'Modalpartikeln, Redewendungen und Register',
      2: 'Regionale Varietäten, Humor und Rhetorik',
      3: 'Idiomatischer Gebrauch und Nuancen bei Präpositionen',
    },
    'en-a1': {
      1: 'Aussprache von Anfang an',
      2: 'Die Grundlagen der Grammatik',
      3: 'Wortschatz für den Alltag',
      4: 'Alltagssituationen',
    },
    'fr-a1': {
      1: 'Wesentliche Grammatik',
      2: 'Wortschatz und Gespräche',
      3: 'Grammatik und Aussprache für Fortgeschrittene',
      4: 'Alltagssituationen',
    },
    'it-a1': {
      1: 'Wesentliche Grammatik',
      2: 'Wortschatz und Gespräche',
      3: 'Grammatik und Aussprache für Fortgeschrittene',
    },
    'pt-a1': {
      1: 'Wesentliche Grammatik',
      2: 'Wortschatz und Gespräche',
      3: 'Grammatik und Aussprache für Fortgeschrittene',
    },
    'en-a2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Englisch für den Alltag',
    },
    'fr-a2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
    },
    'it-a2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
    },
    'pt-a2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
    },
    'en-b1': {
      1: 'Zusammengesetzte Zeiten und fortgeschrittene Strukturen',
      2: 'Angewandte Grammatik und Berufswortschatz',
      3: 'Indefinitpronomen und Zeitdauer',
    },
    'fr-b1': {
      1: 'Nebensätze, Zeiten und Pronomen',
      2: 'Angewandte Grammatik und Berufswortschatz',
      3: 'Indefinitpronomen und Zeitdauer',
    },
    'it-b1': {
      1: 'Nebensätze, Zeiten und Pronomen',
      2: 'Angewandte Grammatik und Berufswortschatz',
      3: 'Indefinitpronomen und Zeitdauer',
    },
    'pt-b1': {
      1: 'Nebensätze, Zeiten und Pronomen',
      2: 'Angewandte Grammatik und Berufswortschatz',
      3: 'Indefinitpronomen und Zeitdauer',
    },
    'en-b2': {
      1: 'Bedingungssätze, Passiv und indirekte Rede',
      2: 'Fortgeschrittene Konnektoren und Themenwortschatz',
      3: 'Wünsche, Bedauern und modale Schlussfolgerungen',
    },
    'fr-b2': {
      1: 'Passiv, Relativsätze und Bedingung in der Vergangenheit',
      2: 'Fortgeschrittene Konnektoren und Themenwortschatz',
      3: 'Plusquamperfekt und Demonstrativpronomen',
    },
    'it-b2': {
      1: 'Passiv, Relativsätze und Bedingung in der Vergangenheit',
      2: 'Fortgeschrittene Konnektoren und Themenwortschatz',
      3: 'Zusammengesetzte Vergangenheit und Hypothesen',
    },
    'pt-b2': {
      1: 'Passiv, Relativsätze und zusammengesetzte Bedingung',
      2: 'Fortgeschrittene Konnektoren und Themenwortschatz',
      3: 'Zusammengesetzte Vergangenheit und Demonstrativpronomen',
    },
    'en-c1': {
      1: 'Indirekte Rede, Modalverben und Spaltsätze',
      2: 'Kollokationen, Konnektoren und Geschäftswortschatz',
      3: 'Partizipialsätze und formeller Konjunktiv',
    },
    'fr-c1': {
      1: 'Subjonctif, indirekte Rede und Hervorhebung',
      2: 'Idiomatische Ausdrücke und Fachwortschatz',
      3: 'Zusammengesetzte Relativpronomen und Futur II',
    },
    'it-c1': {
      1: 'Congiuntivo, indirekte Rede und Satzstellung',
      2: 'Idiomatische Ausdrücke und Fachwortschatz',
      3: 'Zusammengesetzter Konjunktiv und Futur II',
    },
    'pt-c1': {
      1: 'Futur-Konjunktiv, indirekte Rede und Spaltsätze',
      2: 'Idiomatische Ausdrücke und Fachwortschatz',
      3: 'Passiv mit se und persönlicher Infinitiv',
    },
    'en-c2': {
      1: 'Inversion, Phrasal Verbs und Register',
      2: 'Rhetorik, Humor und literarischer Stil',
      3: 'Nominalisierung und britische Feinheiten',
    },
    'fr-c2': {
      1: 'Register, formeller Stil und Ironie',
      2: 'Frankofonie, Wortspiele und Rhetorik',
      3: 'Argot, Verlan und Anglizismen',
    },
    'it-c2': {
      1: 'Register, formeller Stil und Ironie',
      2: 'Regionale Varietäten, Wortspiele und Rhetorik',
      3: 'Slang, Anglizismen und Neologismen',
    },
    'pt-c2': {
      1: 'Register, formeller Stil und Ironie',
      2: 'Regionale Varietäten, Wortspiele und Rhetorik',
      3: 'Umgangssprache, Fremdwörter und Diminutive',
    },
    'es-a1': {
      1: 'Aussprache und erste Sätze',
      2: 'Die Grundlagen der Grammatik',
      3: 'Wortschatz für den Alltag',
      4: 'Alltagssituationen',
    },
    'es-a2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
    },
    'es-b1': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
      3: 'Fortgeschrittene Strukturen',
    },
    'es-b2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
      3: 'Fortgeschrittene Strukturen',
    },
    'es-c1': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
      3: 'Fortgeschrittene Strukturen',
    },
    'es-c2': {
      1: 'Wichtige grammatische Strukturen',
      2: 'Sich im Alltag ausdrücken',
      3: 'Fortgeschrittene Strukturen',
    },
  },
  skillNames: {
    // ── A1 ────────────────────────────────────────────────────────
    'de.a1.pron.umlaute': 'Die Umlaute (ä, ö, ü)',
    'de.a1.pron.diptongos': 'Diphthonge (ei, ie, eu, au)',
    'de.a1.pron.consonantes': 'sch, ch, ck, st, sp',
    'de.a1.introduction.name': 'Den eigenen Namen sagen',
    'de.a1.introduction.origin': 'Sagen, woher man kommt',
    'de.a1.question.words': 'Fragewörter (W-Fragen)',
    'de.a1.article.der-die-das': 'Die Artikel der / die / das',
    'de.a1.article.der': 'Der Artikel der (maskulin)',
    'de.a1.article.die': 'Der Artikel die (feminin)',
    'de.a1.article.das': 'Der Artikel das (neutral)',
    'de.a1.verb.present-regular': 'Präsens regelmäßiger Verben',
    'de.a1.verb.present-irregular': 'Verben mit Vokalwechsel',
    'de.a1.vocabulary.numbers': 'Zahlen (0–100)',
    'de.a1.vocabulary.time': 'Die Uhrzeit sagen',
    'de.a1.wordorder.basic': 'Das Verb an zweiter Stelle',
    'de.a1.wordorder.time-verb-subject': 'Mit einer Zeitangabe beginnen (Heute trinke ich…)',
    'de.a1.wordorder.questions': 'Wortstellung in Fragen',
    'de.a1.verb.sein': 'Das Verb sein',
    'de.a1.verb.haben': 'Das Verb haben',
    'de.a1.pronoun.personal': 'Personalpronomen',
    'de.a1.negation.nicht-kein': 'Verneinen mit nicht und kein',
    'de.a1.noun.plural': 'Den Plural bilden',
    'de.a1.verb.imperative': 'Der Imperativ',
    'de.a1.vocabulary.family': 'Familie',
    'de.a1.vocabulary.food': 'Essen und Trinken',
    'de.a1.vocabulary.home': 'Wohnen und Zuhause',
    'de.a1.vocabulary.work': 'Arbeit und Berufe',
    'de.a1.vocabulary.shopping': 'Einkaufen',
    'de.a1.writing.about-me': 'Über sich selbst schreiben',
    'de.a1.vocabulary.restaurant': 'Im Restaurant',
    'de.a1.vocabulary.transport': 'Verkehr und Wegbeschreibungen',
    'de.a1.vocabulary.freetime': 'Vorlieben und Freizeit',
    'de.a1.vocabulary.animals': 'Tiere',
    'de.a1.preposition.place-time': 'Präpositionen des Ortes und der Zeit',

    // ── A2 ────────────────────────────────────────────────────────
    'de.a2.verb.perfekt': 'Perfekt: haben oder sein wählen',
    'de.a2.verb.participle': 'Das Partizip bilden (ge-…-t / ge-…-en)',
    'de.a2.verb.modal': 'Modalverben (können, müssen, wollen…)',
    'de.a2.wordorder.verb-final': 'Das zweite Verb am Satzende',
    'de.a2.verb.separable': 'Trennbare Verben',
    'de.a2.adjective.comparative': 'Komparativ und Superlativ',
    'de.a2.case.akkusativ': 'Akkusativ: das direkte Objekt',
    'de.a2.case.dativ': 'Dativ: die Person, die etwas bekommt',
    'de.a2.preposition.fixed': 'Feste Akkusativ- und Dativpräpositionen',
    'de.a2.preposition.wechsel': 'Wechselpräpositionen: Bewegung oder Position',
    'de.a2.verb.reflexive': 'Reflexive Verben (sich + Verb)',
    'de.a2.vocabulary.freetime': 'Freizeit und Hobbys',
    'de.a2.pronoun.akkusativ': 'Akkusativpronomen (mich, dich, ihn…)',
    'de.a2.pronoun.possessive': 'Possessivartikel (mein, dein, sein…)',
    'de.a2.time.past-future': 'Über Vergangenheit und Zukunft sprechen',
    'de.a2.vocabulary.phone': 'Am Telefon',
    'de.a2.vocabulary.health': 'Gesundheit und Arzt',
    'de.a2.vocabulary.money': 'Geld und Bezahlen',
    'de.a2.vocabulary.problems': 'Alltagsprobleme',
    'de.a2.vocabulary.plans': 'Pläne machen: einladen, zusagen, absagen',

    // ── B1 ────────────────────────────────────────────────────────
    'de.b1.wordorder.subordinate': 'Das Verb am Ende in Nebensätzen',
    'de.b1.conjunction.subordinating': 'Die passende Konjunktion wählen (weil, dass, obwohl, wenn)',
    'de.b1.verb.praeteritum': 'Präteritum: die Erzählvergangenheit',
    'de.b1.clause.relative': 'Relativsätze (der, die, das)',
    'de.b1.clause.indirect-question': 'Indirekte Fragen (ob, W-Wort)',
    'de.b1.clause.final': 'Finalsätze (um…zu, damit)',
    'de.b1.case.genitiv': 'Genitiv: Besitz in formeller Sprache',
    'de.b1.adjective.declension': 'Adjektivdeklination',
    'de.b1.vocabulary.work': 'Arbeit und Beruf',
    'de.b1.verb.konjunktiv2': 'Höflicher Konjunktiv II (wäre, hätte, könnte)',
    'de.b1.verb.konjunktiv2-wuerde': 'Konjunktiv II mit würde + Infinitiv',
    'de.b1.verb.perfekt-zustand': 'Handlung (Perfekt) vs. Zustand (sein + Partizip)',
    'de.b1.vocabulary.complaints': 'Sich beschweren und um eine Lösung bitten',
    'de.b1.adverb.direction': 'Richtungsadverbien (hin, her, da-)',
    'de.b1.verb.with-preposition': 'Verben mit festen Präpositionen (warten auf, denken an…)',

    // ── B2 ────────────────────────────────────────────────────────
    'de.b2.verb.futur': 'Futur I und Futur II',
    'de.b2.clause.conditional-irreal': 'Irreale Bedingungssätze (wenn + Konjunktiv II)',
    'de.b2.voice.passive': 'Das Passiv mit werden',
    'de.b2.voice.zustandspassiv': 'Zustandspassiv vs. Vorgangspassiv',
    'de.b2.connector.discourse': 'Diskurskonnektoren (deshalb, trotzdem, allerdings)',
    'de.b2.conjunction.double': 'Doppelkonjunktionen (sowohl…als auch, je…desto)',
    'de.b2.preposition.genitiv': 'Genitivpräpositionen (trotz, wegen, während)',
    'de.b2.vocabulary.economy': 'Wirtschaft und Gesellschaft',

    // ── C1 ────────────────────────────────────────────────────────
    'de.c1.verb.konjunktiv1': 'Konjunktiv I: indirekte Rede',
    'de.c1.verb.modal-subjective': 'Subjektive Modalverben (er muss krank sein)',
    'de.c1.construction.participial': 'Partizipialkonstruktionen',
    'de.c1.construction.funktionsverb': 'Funktionsverbgefüge (in Frage stellen…)',
    'de.c1.style.nominal': 'Nominalstil vs. Verbalstil',
    'de.c1.connector.causal': 'Kausale Konnektoren (da, denn, zumal)',
    'de.c1.wordformation.affixes': 'Wortbildung: Präfixe und Suffixe',
    'de.c1.preposition.academic': 'Präpositionen im akademischen Register',
    'de.c1.vocabulary.academic': 'Akademische und wissenschaftliche Sprache',

    // ── C2 ────────────────────────────────────────────────────────
    'de.c2.particle.modal': 'Modalpartikeln (doch, mal, ja, wohl)',
    'de.c2.idiom.prepositional': 'Idiomatischer Gebrauch von Präpositionen',
    'de.c2.idiom.redewendungen': 'Redewendungen',
    'de.c2.idiom.sprichwoerter': 'Sprichwörter und Redensarten',
    'de.c2.variety.regional': 'Regionale Varietäten (Österreich, Schweiz)',
    'de.c2.variety.youth': 'Jugendsprache und Anglizismen',
    'de.c2.style.irony-register': 'Ironie und Register',
    'de.c2.style.rhetoric': 'Rhetorische Mittel',
    'de.c2.style.wordplay': 'Humor und Wortspiele',
  },
  languageTaglines: {
    de: 'Präzision, Fälle und herrlich lange Wörter',
    en: 'Die Sprache, die dir überall begegnet',
    es: 'Ser oder estar: das ist hier die Frage',
    fr: 'Eleganz, Genus und dieser berühmte Subjonctif',
    it: 'Melodisch, ausdrucksstark und näher, als du denkst',
    pt: 'Klingt vertraut und überrascht dich dann mit seinen Nuancen',
  },
  languageDescriptions: {
    de: 'Die Sprache der Logik: klare Regeln, eine eigenwillige Wortstellung und ein Wortschatz, der sich wie Lego-Steine zusammensetzen lässt.',
    en: 'Einfache Grammatik auf den ersten Blick, aber Feinheiten wie Zeitformen und Phrasal Verbs machen den Unterschied zwischen „klingt okay“ und „klingt muttersprachlich“.',
    es: 'Eine der meistgesprochenen Sprachen der Welt, mit reicher Verbgrammatik — der Subjuntivo taucht überall auf —, aber ohne Falldeklination.',
    fr: 'Nasallaute, ein grammatisches Genus, das es zu meistern gilt, und ein Subjonctif, der gute von exzellenten Sprechern trennt.',
    it: 'Klare Aussprache, ein eigener Rhythmus, Doppelkonsonanten und ein Congiuntivo, den es zu erobern lohnt.',
    pt: 'Klingt vertraut und überrascht dann: eigene Nasallaute und Strukturen wie der Futuro do subjuntivo, die es im Deutschen einfach nicht gibt.',
  },
  silo: {
    idiomas: 'Sprachen',
    catalogoEyebrow: 'Sprachkatalog',
    catalogoTitulo: 'Welche Sprache möchtest du lernen?',
    catalogoMetaTitulo: 'Verfügbare Sprachen',
    catalogoMetaDescripcion:
      'Wähle die Sprache, die du lernen möchtest: Spanisch, Englisch, Französisch, Italienisch oder Portugiesisch. Spielerische Grammatik von A1 bis C2, kostenlos.',
    catalogoIntro:
      'Jede Sprache hat ihren eigenen Weg von A1 bis C2, mit derselben spielerischen Grammatik, bei der sich Lernen nicht wie Büffeln anfühlt.',
    continuar: 'Weiter',
    repaso: 'Wiederholung',
    errores: 'Fehler',
    racha: 'Serie',
    explorarMas: '🧭 Mehr entdecken',
    masPractica: 'Mehr Übung',
    masPracticaDesc: 'Zusätzliche Werkzeuge, nur wenn du sie brauchst.',
    repasar: 'Wiederholen',
    explorar: {
      practicarAhora: 'Jetzt üben',
      situaciones: 'Alltagssituationen',
      dialogos: 'Dialoge',
      pronunciacion: 'Hören und nachsprechen',
      recursos: 'Ressourcen',
      sprintSemanal: 'Wochensprint',
      diario: 'Tagebuch',
      misErrores: 'Meine Fehler',
      gramatica: 'Grammatik',
      generadorFrases: 'Satzbaukasten',
    },
    nivelVacio: 'Wir schreiben noch an den Lektionen für dieses Level. Schau bald wieder vorbei!',
    examenNivel: 'Leveltest',
    examenDesc:
      'Alles, was du auf {nivel} gelernt hast, in einem Durchgang — bestehe ihn, um das nächste Level freizuschalten.',
    bloqueado: '🔒 Gesperrt',
    completado: '✓ Abgeschlossen',
    irAlExamen: 'Zum Test →',
    leccion: 'Lektion',
    lecciones: 'Lektionen',
    unidad: 'Einheit',
    seguiCon: 'Weiter mit:',
    seguiPorAca: 'Hier geht es weiter',
    delBlog: 'Aus dem Blog',
    verNiveles: 'Levels ansehen →',
    inicio: {
      titulo: 'Kannst du schon etwas?',
      desc: 'Wähle, auf welchem Level du anfangen möchtest. Die Level darunter bleiben offen, falls du sie wiederholen möchtest.',
      elegido: 'Du startest auf {nivel}',
      cambiar: 'Level ändern',
      cerrar: 'Fertig',
      aria: 'Startlevel wählen',
    },
  },
  lesson: {
    anterior: '← Zurück',
    cursoNombre: 'Interaktiver {lang}-Kurs — Frasuna',
    cursoDescripcion:
      'Lerne {lang} kostenlos von A1 bis C2, mit Grammatik, die wirklich Spaß macht, und interaktiven Übungen.',
    trucoTitulo: '💡 Ein Trick gegen Langeweile',
    vocabularioTitulo: '📚 Wortschatz dieser Lektion',
    escuchar: 'Anhören',
    empezarPractica: 'Übung starten →',
    siguiente: 'Weiter →',
    frasesTitulo: '🗣️ Sätze für heute',
    frasesIntro: 'Höre dir jeden Satz an und sprich ihn laut nach, bevor du übst.',
  },
  practice: {
    kinds: {
      choice: '🔘 Multiple Choice',
      fillBlank: '✏️ Lücke füllen',
      match: '🔗 Zuordnen',
      write: '⌨️ Antwort eintippen',
      order: '🧩 Satz ordnen',
    },
    publicidad: 'Werbung',
    tituloSeccion: '🎮 Teste dich selbst',
    aria: 'Interaktive Übung',
    pista: '💡 Tipp',
    completado: 'Geschafft!',
    completaLaFrase: 'Vervollständige den Satz',
    ordenaPalabras: 'Bring die Wörter in die richtige Reihenfolge',
    emparejaElementos: 'Verbinde jedes Element mit dem passenden Gegenstück',
    escucharDeNuevo: 'Noch einmal anhören',
    fraseConstruyendo: 'Der Satz, den du gerade baust',
    correcto: '✅ Richtig!',
    incorrecto: '❌ Nicht ganz.',
    respuestaCorrecta: 'Richtige Antwort:',
    resultado: 'Richtig beantwortet:',
    tuRespuesta: 'Deine Antwort',
    comprobar: 'Prüfen',
    repetir: 'Wiederholen',
    escuchaYEscribe: '🔊 Höre zu und schreibe, was du hörst',
    yaLoDije: '🎤 Ich habe es laut gesagt',
  },
  exam: {
    titulo: 'Test',
    tituloPagina: 'Leveltest',
    metaTitulo: '{lang}-Test — {nivel}',
    metaDescripcion:
      'Abschlusstest {nivel} für {lang}: alles, was du auf diesem Level gelernt hast, in einem Durchgang. Erreiche 70 % oder mehr, um das nächste Level freizuschalten.',
    intro:
      'Dieser Test kombiniert Fragen und Übungen aus den {n} Lektionen von {nivel}. Du bestehst mit',
    yDesbloquear: 'und schaltest das nächste Level frei:',
    desbloqueaste: 'Freigeschaltet:',
    cursoCompleto: 'Du hast den gesamten {lang}-Kurs abgeschlossen. Glückwunsch!',
    irA: 'Weiter zu',
    aprobado: 'Bestanden!',
    todaviaNo: 'Noch nicht',
    umbral: '70 % oder mehr',
    explicacionFallo:
      'Du brauchst mindestens 70 %, um zu bestehen. Alles, was du falsch hattest, ist schon zum Wiederholen gespeichert.',
    reintentar: 'Nochmal versuchen',
    repasarAhora: 'Jetzt wiederholen',
    verMisLogros: 'Meine Erfolge ansehen',
    yCompletarIdioma: 'und schließt damit die Sprache ab',
  },
  tools: {
    nombres: {
      vocabulario: 'Wortschatz',
      repasar: 'Wiederholen',
      practicaLibre: 'Freies Üben',
      ahorcado: 'Galgenmännchen',
      diario: 'Tagebuch',
      gramatica: 'Grammatik',
      misErrores: 'Meine Fehler',
      pronunciacion: 'Hören und nachsprechen',
      situaciones: 'Alltagssituationen',
    },
    comun: {
      verLecciones: 'Lektionen ansehen',
      todos: 'Alle ({n})',
      mastery: ['Neu', 'Am Lernen', 'Vertraut', 'Gut', 'Sicher', 'Gemeistert'],
      caja: 'Fach {n}',
      practicar: 'Üben',
      sinDatos: 'Keine Daten',
    },
    selectores: {
      vocabulario: {
        metaTitulo: 'Wortschatz',
        metaDescripcion:
          'Alle neuen Wörter, die du in deinen Lektionen gelernt hast, an einem Ort zum Ansehen und Wiederholen.',
        h1: 'Für welche Sprache möchtest du den Wortschatz sehen?',
        desc: 'Wähle eine Sprache, um die Wörter zu sehen, die du schon kannst.',
      },
      repasar: {
        metaTitulo: 'Wiederholen',
        metaDescripcion:
          'Wiederhole die Wörter und Übungen, die du falsch hattest, mit verteilter Wiederholung, bis du sie wirklich kannst.',
        h1: 'Welche Sprache möchtest du wiederholen?',
        desc: 'Wähle eine Sprache, um zu sehen, was bei dir ansteht.',
      },
      practicaLibre: {
        metaTitulo: 'Freies Üben',
        metaDescripcion:
          'Übe mit einer zufälligen Auswahl an Fragen und Übungen aus allen deinen Lektionen, jedes Mal anders.',
        h1: 'Welche Sprache möchtest du üben?',
        desc: 'Wähle eine Sprache für eine freie Übungseinheit.',
      },
      ahorcado: {
        metaTitulo: 'Galgenmännchen',
        metaDescripcion:
          'Spiele Galgenmännchen mit dem Wortschatz, den du bei Frasuna schon gelernt hast, in der Sprache, die du gerade lernst.',
        h1: 'In welcher Sprache möchtest du spielen?',
        desc: 'Wähle eine Sprache und spiele Galgenmännchen mit deinem eigenen Wortschatz.',
      },
      diario: {
        metaTitulo: 'Schreibtagebuch',
        metaDescripcion:
          'Schreibe jeden Tag ein paar Zeilen in der Sprache, die du lernst, und übe freies Schreiben ganz ohne feste Antworten.',
        h1: 'In welcher Sprache möchtest du heute schreiben?',
        desc: 'Wähle eine Sprache für deinen heutigen Eintrag.',
      },
      pronunciacion: {
        metaTitulo: 'Hören und nachsprechen',
        metaDescripcion:
          'Höre dir Wörter mit muttersprachlicher Stimme an und sprich sie laut nach, um deine Aussprache in der Sprache zu üben, die du lernst.',
        h1: 'Welche Sprache möchtest du üben?',
        desc: 'Wähle eine Sprache, höre dir Wörter an und sprich sie laut nach.',
      },
      situaciones: {
        metaTitulo: 'Alltagssituationen',
        metaDescripcion:
          'Lerne Sprachen anhand realer Situationen — Arbeit, Zuhause, Einkaufen — mit den Sätzen, die man im Alltag wirklich benutzt.',
        h1: 'In welcher Sprache möchtest du Alltagssituationen üben?',
        desc: 'Wähle eine Sprache und lerne mit echten Sätzen statt mit einzelnen Regeln.',
      },
    },
    vocabulario: {
      metaTitulo: '{lang}-Wortschatz',
      metaDescripcion:
        'Alle Wörter auf {lang}, die du in deinen Lektionen gelernt hast, an einem Ort zum Ansehen und Wiederholen.',
      h1: 'Dein {lang}-Wortschatz',
      cargando: 'Dein Wortschatz wird geladen…',
      vacioTitulo: 'Du hast noch keine Vokabeln auf {lang} gelernt',
      vacioDesc: 'Schließe eine Lektion ab, dann tauchen ihre neuen Wörter hier auf.',
      palabrasTitulo: '📚 Gelernte Wörter',
      pruebaTitulo: '🎯 Teste dich selbst',
      palabraAprendida: '{n} Wort gelernt.',
      palabrasAprendidas: '{n} Wörter gelernt.',
      comoSeDice: 'Wie sagt man „{x}“?',
    },
    repasar: {
      metaTitulo: '{lang} wiederholen',
      metaDescripcion:
        'Wiederhole die Wörter und Übungen auf {lang}, die du falsch hattest, mit verteilter Wiederholung, bis du sie wirklich kannst.',
      h1: '{lang} wiederholen',
      cargando: 'Deine Wiederholung wird geladen…',
      vacioTitulo: 'Für heute ist nichts mehr zu wiederholen',
      vacioDesc: 'Komm morgen wieder oder mache in der Zwischenzeit mit neuen Lektionen weiter.',
      pendientes: 'Du hast {n} Einträge zu wiederholen{detalle}',
      pendiente: 'Du hast {n} Eintrag zu wiederholen{detalle}',
    },
    practicaLibre: {
      metaTitulo: '{lang} frei üben',
      metaDescripcion:
        'Übe {lang} mit einer zufälligen Auswahl an Fragen und Übungen aus allen deinen Lektionen, jedes Mal anders.',
      h1: '{lang} frei üben',
      armando: 'Eine zufällige Übungseinheit wird zusammengestellt…',
      vacioTitulo: 'Noch keine Übungen zum Üben',
      vacioDesc: 'Schließe zuerst eine Lektion ab und komm dann hierher zurück.',
      sesion:
        'Eine zufällige Übungseinheit mit {n} Aufgaben, jedes Mal anders, wenn du diese Seite besuchst.',
    },
    gramatica: {
      metaTitulo: 'Grammatik — {lang}',
      metaDescripcion:
        'Gehe die Grammatikthemen auf {lang} durch: Sieh dir an, wie sicher du bei jedem bist, und übe die, die du am meisten brauchst.',
      h1: '{lang}-Grammatik',
      desc: 'Wie sicher du bei jedem Grammatikthema bist.',
      ejercicio: '{n} Übung',
      ejercicios: '{n} Übungen',
    },
    practicar: {
      metaTitulo: '{lang} üben',
      metaDescripcion:
        'Übe {lang} mit Übungen, die danach ausgewählt werden, was du schon kannst und was du oft falsch machst.',
      h1: '{lang} üben',
      preparando: 'Deine Übungseinheit wird zusammengestellt…',
      elegidos: '{n} Übungen für dich ausgewählt.',
      vacioTitulo: 'Noch nichts zu üben',
      vacioDesc:
        'Schließe zuerst eine Lektion ab, dann beginnt das System zu lernen, was du verstärken musst.',
      progresoTitulo: '📊 Dein Fortschritt: {lang}',
      progresoGeneral: 'Gesamtfortschritt {pct} % · {n} von {total} Fähigkeiten begonnen',
      debilesTitulo: 'Das lohnt sich zu üben',
      motivos: {
        severe_error: {
          tag: '🔴 Das lohnt sich zu üben',
          texto: 'Dieses Muster hat dich schon mehrmals erwischt. Gehen wir es in Ruhe an.',
        },
        persistent_error: {
          tag: '🟠 Das wiederholt sich',
          texto: 'Das hattest du schon mehr als einmal falsch, also festigen wir es jetzt.',
        },
        weak_skill: {
          tag: '🟡 Noch nicht automatisch',
          texto: 'Du bist auf dem Weg: noch ein bisschen Übung.',
        },
        due_review: {
          tag: '🔁 Zeit für eine Wiederholung',
          texto: 'Das hast du eine Weile nicht gesehen. Schauen wir, ob es noch sitzt.',
        },
        new_skill: { tag: '🌱 Etwas Neues', texto: 'Du bist bereit dafür.' },
        random_review: {
          tag: '✨ Nur eine Auffrischung',
          texto: 'Hier ist alles in Ordnung: eine kurze Wiederholung, damit es frisch bleibt.',
        },
      },
      categorias: {
        grammar: 'Grammatik',
        vocabulary: 'Wortschatz',
        word_order: 'Wortstellung',
        pronunciation: 'Aussprache',
        writing: 'Schreiben',
      },
    },
    misErrores: {
      metaTitulo: 'Meine Fehler — {lang}',
      metaDescripcion:
        'Gehe die Übungen auf {lang} noch einmal durch, die dir am schwersten fallen, und übe sie.',
      h1: 'Meine Fehler',
      cargando: 'Deine Fehler werden geladen…',
      vacioTitulo: 'Keine Fehler gespeichert',
      vacioDesc:
        'Wenn du eine Übung falsch machst, taucht sie hier auf, damit du sie durchgehen kannst.',
      practicarBtn: 'Meine Fehler üben',
      conErrores: 'Du hast {n} Übungen mit Fehlern.',
      conError: 'Du hast {n} Übung mit Fehlern.',
      falladoVeces: '{n}× falsch beantwortet',
      tuRespuesta: 'Deine Antwort:',
      correcta: 'Richtig:',
    },
    diario: {
      metaTitulo: 'Schreibtagebuch auf {lang}',
      metaDescripcion:
        'Schreibe jeden Tag ein paar Zeilen auf {lang} und übe freies Schreiben ganz ohne feste Antworten — gespeichert nur in deinem Browser.',
      h1: 'Tagebuch auf {lang}',
      desc: 'Schreibe ein paar Zeilen über deinen Tag — ganz ohne Druck und ohne richtige Antwort. Gespeichert wird nur in diesem Browser.',
      etiquetaTextarea: 'Dein Eintrag von heute',
      placeholder: {
        de: 'Heute habe ich...',
        en: 'Today I...',
        es: 'Hoy he...',
        fr: "Aujourd'hui j'ai...",
        it: 'Oggi ho...',
        pt: 'Hoje eu...',
      },
      palabras: '{n} Wörter',
      guardado: '✅ Gespeichert',
      pista:
        '💡 Wenn du deinen Text prüfen möchtest, kannst du ihn in {enlace} einfügen und dir die Grammatik ansehen — das gehört nicht zu Frasuna, es ist nur ein optionales externes Werkzeug.',
      anterioresTitulo: '📅 Frühere Einträge',
    },
    pronunciacion: {
      metaTitulo: 'Hören und nachsprechen auf {lang}',
      metaDescripcion:
        'Höre dir Wörter auf {lang} mit muttersprachlicher Stimme an, sprich sie laut nach und markiere die schwierigen — die kommen öfter wieder.',
      h1: 'Hören und nachsprechen auf {lang}',
      desc: 'Höre dir das Wort an, mache eine Pause und sprich es laut nach. Markiere dann, ob es geklappt hat — die Wörter, die dir schwerfallen, kommen öfter wieder.',
      vacioTitulo: 'Noch kein Wortschatz',
      vacioDesc: 'Schließe zuerst eine {lang}-Lektion ab, um diese Übung freizuschalten.',
      escuchar: '🔊 Anhören',
      guia: 'Höre zu, mache eine Pause und sprich es laut nach.',
      meSalio: '✅ Hat geklappt',
      meCosto: '🔁 War schwierig',
      traduccion: 'Übersetzung: {x}',
      practicada: '{n} Wort geübt',
      practicadas: '{n} Wörter geübt',
    },
    situaciones: {
      metaTitulo: 'Alltagssituationen auf {lang}',
      metaDescripcion:
        'Lerne {lang} anhand realer Situationen — Arbeit, Zuhause, Einkaufen — mit den Sätzen, die man im Alltag wirklich benutzt.',
      h1: 'Alltagssituationen',
      desc: 'Statt einzelne Regeln zu lernen, lernst du die Sätze, die man in jeder Situation wirklich benutzt. Höre sie dir an, sprich sie laut nach und übe, sie selbst zu bilden.',
      vacioTitulo: 'Noch keine Alltagssituationen auf {lang}',
      vacioDesc: 'Wir bauen diesen Modus Sprache für Sprache auf — schau bald wieder vorbei.',
      frase: '{n} Satz',
      frases: '{n} Sätze',
    },
    ahorcado: {
      metaTitulo: 'Galgenmännchen auf {lang}',
      metaDescripcion:
        'Spiele Galgenmännchen mit dem {lang}-Wortschatz, den du bei Frasuna schon gelernt hast — errate das Wort Buchstabe für Buchstabe.',
      h1: 'Galgenmännchen auf {lang}',
      desc: 'Errate das Wort Buchstabe für Buchstabe, bevor dir die Versuche ausgehen.',
      vacioTitulo: 'Noch kein Wortschatz',
      vacioDesc: 'Schließe zuerst eine {lang}-Lektion ab, um das Galgenmännchen freizuschalten.',
      escuchar: '🔊 Anhören',
      jugarDeNuevo: '🔁 Nochmal spielen',
      pista: 'Tipp: {x}',
      ganaste: '🎉 Gut gemacht! Das Wort war „{x}“ ({y}).',
      perdiste: '💀 Keine Versuche mehr. Das Wort war „{x}“ ({y}).',
      consignaSrs: 'Schreibe dieses Wort auf {lang}: „{x}“',
    },
  },
  widgets: {
    saltarContenido: 'Zum Inhalt springen',
    volverArriba: 'Nach oben',
    barra: { cerrar: 'Hinweis schließen' },
    metaDiaria: {
      pildoraAria: 'Dein Übungsziel für heute ansehen oder ändern',
      titulo: 'Wie viel möchtest du heute üben?',
      sub: 'Wähle ein Ziel für heute — du kannst es jederzeit ändern.',
      opcionesAria: 'Minuten pro Tag',
      ahoraNo: 'Jetzt nicht',
    },
    racha: {
      cta: 'Jetzt üben',
      texto: 'Verliere deine Serie von {n} Tag nicht — übe heute etwas.',
      textos: 'Verliere deine Serie von {n} Tagen nicht — übe heute etwas.',
    },
    copia: {
      texto:
        'Sichere deinen Fortschritt, damit du ihn nicht verlierst, wenn du das Handy wechselst.',
      cta: 'Meinen Fortschritt sichern',
    },
    refuerzo: {
      pausado:
        'Dieses Thema wehrt sich heute ein bisschen. Wir machen mit der Lektion weiter und heben es für „Jetzt üben“ auf.',
      otraVez: 'Dieselbe Struktur noch einmal, in einem anderen Satz.',
      dominado:
        'Dreimal hintereinander richtig bei {tema}. Thema gemeistert: weiter geht es mit der Lektion.',
    },
    shadowing: {
      aria: 'Shadowing-Modus: laut nachsprechen, bevor es weitergeht',
      etiqueta: 'Shadowing-Modus (laut nachsprechen)',
    },
    selectorIdioma: { aria: 'Sprache der Oberfläche ändern', proximamente: 'Demnächst' },
    tema: {
      aria: 'Zwischen dunklem und hellem Modus wechseln',
      aClaro: ' Zum hellen Modus wechseln',
      aOscuro: ' Zum dunklen Modus wechseln',
    },
    sonido: { silenciar: 'Töne stummschalten', activar: 'Töne einschalten' },
    instalar: {
      aria: 'Frasuna als App installieren',
      etiqueta: '📲 App installieren',
      comoInstalar: '❓ So geht die Installation',
      iosPasos: 'Tippe auf Teilen (□↑) und wähle „Zum Home-Bildschirm“.',
      otrosPasos:
        'Tippe auf das Browsermenü (⋮) und wähle „Zum Home-Bildschirm hinzufügen“ oder „App installieren“.',
    },
  },
};
