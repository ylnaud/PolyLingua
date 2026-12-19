// Frasuna Versión 2 — Capítulo 1 (saludos y presentaciones) para cada curso
// desde español. Contenido original; la estructura de lecciones es la misma
// para todos los idiomas y vive en src/components/V2Course.astro.
// Para añadir capítulos futuros: ampliar este archivo, sin tocar la V1.
export interface FraseV2 {
  frase: string;
  es: string;
  nota: string;
}
export interface CursoV2 {
  code: 'de' | 'en' | 'fr' | 'it' | 'pt';
  nombre: string;
  flag: string;
  tts: string;
  hola: FraseV2;
  adios: string;
  manana: FraseV2;
  dia: FraseV2;
  tarde: FraseV2;
  noche: FraseV2;
  nocheFichas: string[];
  nocheRespuesta: string[];
  meLlamoAna: string;
  meLlamoLuis: string;
  meLlamoPrefijo: string;
  meLlamoMal: string;
  notaMeLlamo: string;
  soyAna: string;
  soyLuis: string;
  pregunta: string;
  preguntaFichas: string[];
  preguntaRespuesta: string[];
  notaPregunta: string;
  encantado: string;
  encantadoTambien: string;
  yTu: string;
  minuto: string; // plantilla con {nombre}
}

export const CURSOS_V2: CursoV2[] = [
  {
    code: 'de',
    nombre: 'Alemán',
    flag: '🇩🇪',
    tts: 'de-DE',
    hola: { frase: 'Hallo!', es: '¡Hola!', nota: 'Para saludar a alguien, a cualquier hora.' },
    adios: 'Tschüss',
    manana: {
      frase: 'Guten Morgen!',
      es: '¡Buenos días!',
      nota: 'Por la mañana, hasta media mañana.',
    },
    dia: {
      frase: 'Guten Tag!',
      es: '¡Buen día!',
      nota: 'Durante el día. Un poco más formal que Hallo.',
    },
    tarde: {
      frase: 'Guten Abend!',
      es: '¡Buenas tardes/noches!',
      nota: 'Al caer la tarde y por la noche, al llegar.',
    },
    noche: {
      frase: 'Gute Nacht!',
      es: '¡Buenas noches!',
      nota: 'Solo para despedirte e ir a dormir.',
    },
    nocheFichas: ['Nacht!', 'Gute'],
    nocheRespuesta: ['Gute', 'Nacht!'],
    meLlamoAna: 'Ich heiße Ana.',
    meLlamoLuis: 'Ich heiße Luis.',
    meLlamoPrefijo: 'Ich heiße',
    meLlamoMal: 'Heiße ich',
    notaMeLlamo: 'Primero ich (yo), después heiße (me llamo).',
    soyAna: 'Ich bin Ana.',
    soyLuis: 'Ich bin Luis.',
    pregunta: 'Wie heißt du?',
    preguntaFichas: ['du?', 'Wie', 'heißt'],
    preguntaRespuesta: ['Wie', 'heißt', 'du?'],
    notaPregunta: 'La ß se pronuncia como «ss».',
    encantado: 'Freut mich!',
    encantadoTambien: 'Freut mich auch!',
    yTu: 'Und du?',
    minuto: 'Hallo! Ich heiße {nombre}. Freut mich!',
  },
  {
    code: 'en',
    nombre: 'Inglés',
    flag: '🇬🇧',
    tts: 'en-US',
    hola: {
      frase: 'Hello!',
      es: '¡Hola!',
      nota: 'Para saludar a alguien, a cualquier hora. Hi es más informal.',
    },
    adios: 'Bye',
    manana: {
      frase: 'Good morning!',
      es: '¡Buenos días!',
      nota: 'Por la mañana, hasta el mediodía.',
    },
    dia: {
      frase: 'Good afternoon!',
      es: '¡Buenas tardes!',
      nota: 'Desde el mediodía hasta que oscurece.',
    },
    tarde: {
      frase: 'Good evening!',
      es: '¡Buenas tardes/noches!',
      nota: 'Al caer la tarde y por la noche, al llegar.',
    },
    noche: {
      frase: 'Good night!',
      es: '¡Buenas noches!',
      nota: 'Solo para despedirte e ir a dormir.',
    },
    nocheFichas: ['night!', 'Good'],
    nocheRespuesta: ['Good', 'night!'],
    meLlamoAna: 'My name is Ana.',
    meLlamoLuis: 'My name is Luis.',
    meLlamoPrefijo: 'My name is',
    meLlamoMal: 'Name my is',
    notaMeLlamo: 'My name is… = mi nombre es… Siempre en ese orden.',
    soyAna: "I'm Ana.",
    soyLuis: "I'm Luis.",
    pregunta: "What's your name?",
    preguntaFichas: ['name?', "What's", 'your'],
    preguntaRespuesta: ["What's", 'your', 'name?'],
    notaPregunta: "What's es la forma corta de what is (qué es).",
    encantado: 'Nice to meet you!',
    encantadoTambien: 'Nice to meet you too!',
    yTu: 'And you?',
    minuto: 'Hello! My name is {nombre}. Nice to meet you!',
  },
  {
    code: 'fr',
    nombre: 'Francés',
    flag: '🇫🇷',
    tts: 'fr-FR',
    hola: {
      frase: 'Bonjour !',
      es: '¡Hola! / ¡Buenos días!',
      nota: 'El saludo seguro durante el día. Salut es informal.',
    },
    adios: 'Au revoir',
    manana: {
      frase: 'Bonjour !',
      es: '¡Buenos días!',
      nota: 'En francés, bonjour vale para hola y buenos días.',
    },
    dia: { frase: 'Bonjour !', es: '¡Buen día!', nota: 'Durante el día, siempre bonjour.' },
    tarde: {
      frase: 'Bonsoir !',
      es: '¡Buenas tardes/noches!',
      nota: 'Al caer la tarde y por la noche, al llegar.',
    },
    noche: {
      frase: 'Bonne nuit !',
      es: '¡Buenas noches!',
      nota: 'Solo para despedirte e ir a dormir.',
    },
    nocheFichas: ['nuit !', 'Bonne'],
    nocheRespuesta: ['Bonne', 'nuit !'],
    meLlamoAna: "Je m'appelle Ana.",
    meLlamoLuis: "Je m'appelle Luis.",
    meLlamoPrefijo: "Je m'appelle",
    meLlamoMal: "M'appelle je",
    notaMeLlamo: "Je m'appelle… = me llamo… Siempre en ese orden.",
    soyAna: 'Je suis Ana.',
    soyLuis: 'Je suis Luis.',
    pregunta: "Comment tu t'appelles ?",
    preguntaFichas: ["t'appelles ?", 'Comment', 'tu'],
    preguntaRespuesta: ['Comment', 'tu', "t'appelles ?"],
    notaPregunta: 'Comment = cómo. La pregunta lleva espacio antes del ?',
    encantado: 'Enchanté !',
    encantadoTambien: 'Enchanté aussi !',
    yTu: 'Et toi ?',
    minuto: "Bonjour ! Je m'appelle {nombre}. Enchanté !",
  },
  {
    code: 'it',
    nombre: 'Italiano',
    flag: '🇮🇹',
    tts: 'it-IT',
    hola: {
      frase: 'Ciao!',
      es: '¡Hola!',
      nota: 'Informal y muy usado. También vale para decir adiós entre amigos.',
    },
    adios: 'Arrivederci',
    manana: {
      frase: 'Buongiorno!',
      es: '¡Buenos días!',
      nota: 'Por la mañana y hasta media tarde, más formal.',
    },
    dia: { frase: 'Buon pomeriggio!', es: '¡Buenas tardes!', nota: 'Durante la tarde.' },
    tarde: {
      frase: 'Buonasera!',
      es: '¡Buenas tardes/noches!',
      nota: 'Al caer la tarde y por la noche, al llegar.',
    },
    noche: {
      frase: 'Buonanotte!',
      es: '¡Buenas noches!',
      nota: 'Solo para despedirte e ir a dormir.',
    },
    nocheFichas: ['notte!', 'Buona'],
    nocheRespuesta: ['Buona', 'notte!'],
    meLlamoAna: 'Mi chiamo Ana.',
    meLlamoLuis: 'Mi chiamo Luis.',
    meLlamoPrefijo: 'Mi chiamo',
    meLlamoMal: 'Chiamo mi',
    notaMeLlamo: 'Mi chiamo… = me llamo… Siempre en ese orden.',
    soyAna: 'Sono Ana.',
    soyLuis: 'Sono Luis.',
    pregunta: 'Come ti chiami?',
    preguntaFichas: ['chiami?', 'Come', 'ti'],
    preguntaRespuesta: ['Come', 'ti', 'chiami?'],
    notaPregunta: 'Come = cómo. Se pronuncia parecido al español.',
    encantado: 'Piacere!',
    encantadoTambien: 'Piacere mio!',
    yTu: 'E tu?',
    minuto: 'Ciao! Mi chiamo {nombre}. Piacere!',
  },
  {
    code: 'pt',
    nombre: 'Portugués',
    flag: '🇧🇷',
    tts: 'pt-BR',
    hola: { frase: 'Oi!', es: '¡Hola!', nota: 'El saludo más común en Brasil. Olá es más formal.' },
    adios: 'Tchau',
    manana: { frase: 'Bom dia!', es: '¡Buenos días!', nota: 'Por la mañana, hasta el mediodía.' },
    dia: {
      frase: 'Boa tarde!',
      es: '¡Buenas tardes!',
      nota: 'Desde el mediodía hasta el anochecer.',
    },
    tarde: {
      frase: 'Boa noite!',
      es: '¡Buenas noches!',
      nota: 'Por la noche, al llegar. Sirve también para despedirse.',
    },
    noche: {
      frase: 'Boa noite!',
      es: '¡Buenas noches!',
      nota: 'En portugués, boa noite vale al llegar y al ir a dormir.',
    },
    nocheFichas: ['noite!', 'Boa'],
    nocheRespuesta: ['Boa', 'noite!'],
    meLlamoAna: 'Eu me chamo Ana.',
    meLlamoLuis: 'Eu me chamo Luis.',
    meLlamoPrefijo: 'Eu me chamo',
    meLlamoMal: 'Chamo me eu',
    notaMeLlamo: 'Eu me chamo… = yo me llamo… También: Meu nome é…',
    soyAna: 'Eu sou a Ana.',
    soyLuis: 'Eu sou o Luis.',
    pregunta: 'Como você se chama?',
    preguntaFichas: ['chama?', 'Como', 'você', 'se'],
    preguntaRespuesta: ['Como', 'você', 'se', 'chama?'],
    notaPregunta: 'Você es «tú/usted» en Brasil, para casi todo el mundo.',
    encantado: 'Prazer!',
    encantadoTambien: 'O prazer é meu!',
    yTu: 'E você?',
    minuto: 'Oi! Eu me chamo {nombre}. Prazer!',
  },
];

export const cursoV2 = (code: string) => CURSOS_V2.find((c) => c.code === code)!;

// Capítulos 2-4: frases reales A1 por curso. La estructura de lecciones
// (aprender → practicar → prueba de control) es común y vive en V2Course.
export interface CapituloV2 {
  n: number;
  titulo: string;
  frases: FraseV2[];
}
const f = (frase: string, es: string, nota: string): FraseV2 => ({ frase, es, nota });

export const CAPITULOS_V2: Record<string, CapituloV2[]> = {
  de: [
    {
      n: 2,
      titulo: 'De dónde eres',
      frases: [
        f('Ich komme aus Spanien.', 'Soy de España.', 'aus + país: de dónde vienes.'),
        f('Woher kommst du?', '¿De dónde eres?', 'woher = de dónde.'),
        f('Ich wohne in Madrid.', 'Vivo en Madrid.', 'wohnen = vivir (en una ciudad).'),
        f('Wo wohnst du?', '¿Dónde vives?', 'wo = dónde.'),
        f('Ich komme aus Kuba.', 'Soy de Cuba.', 'Cambia el país por el tuyo.'),
      ],
    },
    {
      n: 3,
      titulo: 'Números y edad',
      frases: [
        f('Eins, zwei, drei.', 'Uno, dos, tres.', 'Los tres primeros números.'),
        f('Vier, fünf, sechs.', 'Cuatro, cinco, seis.', 'Sigue contando.'),
        f('Ich bin zwanzig Jahre alt.', 'Tengo veinte años.', 'Literal: soy veinte años viejo.'),
        f('Wie alt bist du?', '¿Cuántos años tienes?', 'wie alt = qué edad.'),
        f('Ich bin dreißig Jahre alt.', 'Tengo treinta años.', 'Cambia zwanzig por tu edad.'),
      ],
    },
    {
      n: 4,
      titulo: 'La familia',
      frases: [
        f('Meine Mutter.', 'Mi madre.', 'die Mutter = la madre.'),
        f('Mein Vater.', 'Mi padre.', 'der Vater = el padre.'),
        f('Ich habe einen Bruder.', 'Tengo un hermano.', 'haben = tener.'),
        f('Ich habe eine Schwester.', 'Tengo una hermana.', 'die Schwester = la hermana.'),
        f('Hast du Geschwister?', '¿Tienes hermanos?', 'Geschwister = hermanos en general.'),
      ],
    },
  ],
  en: [
    {
      n: 2,
      titulo: 'De dónde eres',
      frases: [
        f("I'm from Spain.", 'Soy de España.', "I'm from + país."),
        f('Where are you from?', '¿De dónde eres?', 'where = dónde.'),
        f('I live in Madrid.', 'Vivo en Madrid.', 'live = vivir.'),
        f('Where do you live?', '¿Dónde vives?', 'La pregunta lleva do.'),
        f("I'm from Cuba.", 'Soy de Cuba.', 'Cambia el país por el tuyo.'),
      ],
    },
    {
      n: 3,
      titulo: 'Números y edad',
      frases: [
        f('One, two, three.', 'Uno, dos, tres.', 'Los tres primeros números.'),
        f('Four, five, six.', 'Cuatro, cinco, seis.', 'Sigue contando.'),
        f("I'm twenty years old.", 'Tengo veinte años.', 'Literal: soy veinte años viejo.'),
        f('How old are you?', '¿Cuántos años tienes?', 'how old = qué edad.'),
        f("I'm thirty years old.", 'Tengo treinta años.', 'Cambia twenty por tu edad.'),
      ],
    },
    {
      n: 4,
      titulo: 'La familia',
      frases: [
        f('My mother.', 'Mi madre.', 'mother = madre. Mum es informal.'),
        f('My father.', 'Mi padre.', 'father = padre. Dad es informal.'),
        f('I have a brother.', 'Tengo un hermano.', 'have = tener.'),
        f('I have a sister.', 'Tengo una hermana.', 'sister = hermana.'),
        f('Do you have siblings?', '¿Tienes hermanos?', 'siblings = hermanos en general.'),
      ],
    },
  ],
  fr: [
    {
      n: 2,
      titulo: 'De dónde eres',
      frases: [
        f("Je viens d'Espagne.", 'Soy de España.', 'venir de = venir de.'),
        f("D'où viens-tu ?", '¿De dónde eres?', "d'où = de dónde."),
        f("J'habite à Madrid.", 'Vivo en Madrid.', 'habiter = vivir en un sitio.'),
        f('Où habites-tu ?', '¿Dónde vives?', 'où = dónde.'),
        f('Je viens de Cuba.', 'Soy de Cuba.', 'Cambia el país por el tuyo.'),
      ],
    },
    {
      n: 3,
      titulo: 'Números y edad',
      frases: [
        f('Un, deux, trois.', 'Uno, dos, tres.', 'Los tres primeros números.'),
        f('Quatre, cinq, six.', 'Cuatro, cinco, seis.', 'Sigue contando.'),
        f("J'ai vingt ans.", 'Tengo veinte años.', 'En francés la edad se tiene: avoir.'),
        f('Quel âge as-tu ?', '¿Cuántos años tienes?', 'quel âge = qué edad.'),
        f("J'ai trente ans.", 'Tengo treinta años.', 'Cambia vingt por tu edad.'),
      ],
    },
    {
      n: 4,
      titulo: 'La familia',
      frases: [
        f('Ma mère.', 'Mi madre.', 'la mère = la madre.'),
        f('Mon père.', 'Mi padre.', 'le père = el padre.'),
        f("J'ai un frère.", 'Tengo un hermano.', 'avoir = tener.'),
        f("J'ai une sœur.", 'Tengo una hermana.', 'la sœur = la hermana.'),
        f('Tu as des frères et sœurs ?', '¿Tienes hermanos?', 'frères et sœurs = hermanos.'),
      ],
    },
  ],
  it: [
    {
      n: 2,
      titulo: 'De dónde eres',
      frases: [
        f('Vengo dalla Spagna.', 'Soy de España.', 'venire da = venir de.'),
        f('Di dove sei?', '¿De dónde eres?', 'di dove = de dónde.'),
        f('Abito a Madrid.', 'Vivo en Madrid.', 'abitare = vivir en un sitio.'),
        f('Dove abiti?', '¿Dónde vives?', 'dove = dónde.'),
        f('Vengo da Cuba.', 'Soy de Cuba.', 'Cambia el país por el tuyo.'),
      ],
    },
    {
      n: 3,
      titulo: 'Números y edad',
      frases: [
        f('Uno, due, tre.', 'Uno, dos, tres.', 'Los tres primeros números.'),
        f('Quattro, cinque, sei.', 'Cuatro, cinco, seis.', 'Sigue contando.'),
        f("Ho vent'anni.", 'Tengo veinte años.', 'En italiano la edad se tiene: avere.'),
        f('Quanti anni hai?', '¿Cuántos años tienes?', 'quanti anni = cuántos años.'),
        f("Ho trent'anni.", 'Tengo treinta años.', "Cambia vent'anni por tu edad."),
      ],
    },
    {
      n: 4,
      titulo: 'La familia',
      frases: [
        f('Mia madre.', 'Mi madre.', 'la madre = la madre.'),
        f('Mio padre.', 'Mi padre.', 'il padre = el padre.'),
        f('Ho un fratello.', 'Tengo un hermano.', 'avere = tener.'),
        f('Ho una sorella.', 'Tengo una hermana.', 'la sorella = la hermana.'),
        f(
          'Hai fratelli o sorelle?',
          '¿Tienes hermanos?',
          'fratelli o sorelle = hermanos o hermanas.',
        ),
      ],
    },
  ],
  pt: [
    {
      n: 2,
      titulo: 'De dónde eres',
      frases: [
        f('Eu sou da Espanha.', 'Soy de España.', 'ser de = ser de.'),
        f('De onde você é?', '¿De dónde eres?', 'de onde = de dónde.'),
        f('Eu moro em Madri.', 'Vivo en Madrid.', 'morar = vivir en un sitio.'),
        f('Onde você mora?', '¿Dónde vives?', 'onde = dónde.'),
        f('Eu sou de Cuba.', 'Soy de Cuba.', 'Cambia el país por el tuyo.'),
      ],
    },
    {
      n: 3,
      titulo: 'Números y edad',
      frases: [
        f('Um, dois, três.', 'Uno, dos, tres.', 'Los tres primeros números.'),
        f('Quatro, cinco, seis.', 'Cuatro, cinco, seis.', 'Sigue contando.'),
        f('Eu tenho vinte anos.', 'Tengo veinte años.', 'ter = tener, también para la edad.'),
        f('Quantos anos você tem?', '¿Cuántos años tienes?', 'quantos anos = cuántos años.'),
        f('Eu tenho trinta anos.', 'Tengo treinta años.', 'Cambia vinte por tu edad.'),
      ],
    },
    {
      n: 4,
      titulo: 'La familia',
      frases: [
        f('Minha mãe.', 'Mi madre.', 'a mãe = la madre.'),
        f('Meu pai.', 'Mi padre.', 'o pai = el padre.'),
        f('Eu tenho um irmão.', 'Tengo un hermano.', 'ter = tener.'),
        f('Eu tenho uma irmã.', 'Tengo una hermana.', 'a irmã = la hermana.'),
        f('Você tem irmãos?', '¿Tienes hermanos?', 'irmãos = hermanos en general.'),
      ],
    },
  ],
};

// Niveles A2-C2: cada nivel tiene su ruta de 4 capítulos, todos jugables
// (5 frases reales por capítulo y curso), con títulos de temas reales del
// nivel, coherentes con las lecciones de la Versión 1. Contenido original.
export const NIVELES_V2 = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type NivelV2 = (typeof NIVELES_V2)[number];

export const TEMAS_NIVEL_V2: Record<string, string[]> = {
  A2: ['Ayer y mañana', 'En el médico y al teléfono', 'Dinero y compras', 'Planes y tiempo libre'],
  B1: [
    'Trabajo y experiencia',
    'Viajes y problemas',
    'Opiniones y consejos',
    'Historias y recuerdos',
  ],
  B2: [
    'Argumentar con calma',
    'Trabajo y economía',
    'Medio ambiente y sociedad',
    'Condiciones e hipótesis',
  ],
  C1: [
    'Matices y registro',
    'Ciencia y tecnología',
    'Debatir con precisión',
    'Estilo formal y académico',
  ],
  C2: ['Ironía y refranes', 'Registro y variantes', 'Retórica y persuasión', 'Dominio total'],
};

export const FRASES_NIVEL_V2: Record<string, Record<string, FraseV2[]>> = {
  de: {
    A2: [
      f('Gestern war ich zu Hause.', 'Ayer estuve en casa.', 'gestern = ayer; war = estuve/era.'),
      f(
        'Morgen fahre ich in die Stadt.',
        'Mañana voy a la ciudad.',
        'morgen = mañana; fahren = ir en vehículo.',
      ),
      f('Ich habe gestern gearbeitet.', 'Ayer trabajé.', 'Perfekt: habe + participio al final.'),
      f(
        'Möchtest du am Wochenende mitkommen?',
        '¿Quieres venir el fin de semana?',
        'möchtest du = ¿quieres? (invitación amable).',
      ),
      f(
        'Ich muss heute einkaufen gehen.',
        'Hoy tengo que ir a comprar.',
        'müssen = tener que; el infinitivo va al final.',
      ),
    ],
    B1: [
      f(
        'Ich arbeite seit zwei Jahren hier.',
        'Trabajo aquí desde hace dos años.',
        'seit + dativo = desde hace.',
      ),
      f(
        'Meiner Meinung nach ist das wichtig.',
        'En mi opinión, eso es importante.',
        'Fórmula fija para opinar.',
      ),
      f(
        'Könnten Sie mir bitte helfen?',
        '¿Podría ayudarme, por favor?',
        'könnten Sie = forma cortés de pedir.',
      ),
      f(
        'Als ich klein war, wohnte ich in Kuba.',
        'Cuando era pequeño, vivía en Cuba.',
        'als = cuando (una vez, en el pasado).',
      ),
      f(
        'Ich habe mich für den Kurs entschieden.',
        'Me decidí por el curso.',
        'sich entscheiden für = decidirse por.',
      ),
    ],
    B2: [
      f(
        'Einerseits ist es teuer, andererseits spart es Zeit.',
        'Por un lado es caro; por otro, ahorra tiempo.',
        'einerseits… andererseits = por un lado… por otro.',
      ),
      f(
        'Wenn ich mehr Zeit hätte, würde ich mehr lesen.',
        'Si tuviera más tiempo, leería más.',
        'Konjunktiv II para hipótesis.',
      ),
      f(
        'Das hängt von der Situation ab.',
        'Eso depende de la situación.',
        'abhängen von = depender de.',
      ),
      f(
        'Obwohl es regnete, gingen wir spazieren.',
        'Aunque llovía, salimos a pasear.',
        'obwohl = aunque; el verbo va al final.',
      ),
      f(
        'Es ist wichtig, die Umwelt zu schützen.',
        'Es importante proteger el medio ambiente.',
        'zu + infinitivo al final.',
      ),
    ],
    C1: [
      f(
        'Es lässt sich nicht leugnen, dass Übung hilft.',
        'No se puede negar que practicar ayuda.',
        'es lässt sich nicht leugnen = no se puede negar.',
      ),
      f(
        'Im Hinblick auf die Kosten ist das sinnvoll.',
        'En cuanto a los costes, eso tiene sentido.',
        'im Hinblick auf = en cuanto a (formal).',
      ),
      f(
        'Das dürfte wohl stimmen.',
        'Eso probablemente sea cierto.',
        'dürfte + wohl = probabilidad con matiz.',
      ),
      f(
        'Je mehr man übt, desto sicherer wird man.',
        'Cuanto más practicas, más seguridad ganas.',
        'je… desto = cuanto más… más.',
      ),
      f(
        'Dabei handelt es sich um ein Missverständnis.',
        'Se trata de un malentendido.',
        'es handelt sich um = se trata de (formal).',
      ),
    ],
    C2: [
      f(
        'Das ist ja ein Ding!',
        '¡Vaya cosa! / ¡No me lo creo!',
        'Exclamación coloquial de sorpresa.',
      ),
      f('Übung macht den Meister.', 'La práctica hace al maestro.', 'Refrán clásico alemán.'),
      f(
        'Du hast den Nagel auf den Kopf getroffen.',
        'Diste en el clavo.',
        'Idioma: acertar de pleno.',
      ),
      f(
        'Kurz und gut: Wir machen weiter.',
        'En resumen: seguimos adelante.',
        'kurz und gut = en pocas palabras.',
      ),
      f(
        'Das geht mir durch Mark und Bein.',
        'Eso me llega hasta lo más hondo.',
        'Idioma para algo que te afecta mucho.',
      ),
    ],
  },
  en: {
    A2: [
      f('Yesterday I was at home.', 'Ayer estuve en casa.', 'yesterday = ayer; was = estuve.'),
      f(
        "Tomorrow I'm going to the city.",
        'Mañana voy a la ciudad.',
        "I'm going to = voy a (plan cercano).",
      ),
      f('I worked yesterday.', 'Ayer trabajé.', 'Pasado simple: work → worked.'),
      f(
        'Would you like to come this weekend?',
        '¿Quieres venir este fin de semana?',
        'Would you like…? = invitación amable.',
      ),
      f('I have to go shopping today.', 'Hoy tengo que ir a comprar.', 'have to = tener que.'),
    ],
    B1: [
      f(
        "I've worked here for two years.",
        'Trabajo aquí desde hace dos años.',
        'for + duración; present perfect.',
      ),
      f(
        'In my opinion, that is important.',
        'En mi opinión, eso es importante.',
        'Fórmula fija para opinar.',
      ),
      f(
        'Could you help me, please?',
        '¿Podría ayudarme, por favor?',
        'Could you…? = petición cortés.',
      ),
      f(
        'When I was little, I lived in Cuba.',
        'Cuando era pequeño, vivía en Cuba.',
        'when I was little = cuando era pequeño.',
      ),
      f('I decided to take the course.', 'Decidí hacer el curso.', 'decide to + infinitivo.'),
    ],
    B2: [
      f(
        'On the one hand it is expensive; on the other, it saves time.',
        'Por un lado es caro; por otro, ahorra tiempo.',
        'on the one hand… on the other…',
      ),
      f(
        'If I had more time, I would read more.',
        'Si tuviera más tiempo, leería más.',
        'Segundo condicional: if + pasado, would.',
      ),
      f('It depends on the situation.', 'Depende de la situación.', 'depend on = depender de.'),
      f(
        'Although it was raining, we went for a walk.',
        'Aunque llovía, salimos a pasear.',
        'although = aunque.',
      ),
      f(
        'It is important to protect the environment.',
        'Es importante proteger el medio ambiente.',
        'It is important to + infinitivo.',
      ),
    ],
    C1: [
      f(
        'It cannot be denied that practice helps.',
        'No se puede negar que practicar ayuda.',
        'Registro formal: it cannot be denied that…',
      ),
      f(
        'With regard to the costs, that makes sense.',
        'En cuanto a los costes, eso tiene sentido.',
        'with regard to = en cuanto a (formal).',
      ),
      f(
        'That is likely to be true.',
        'Eso probablemente sea cierto.',
        'be likely to = ser probable.',
      ),
      f(
        'The more you practise, the more confident you become.',
        'Cuanto más practicas, más seguridad ganas.',
        'the more… the more…',
      ),
      f(
        'This is a matter of a misunderstanding.',
        'Se trata de un malentendido.',
        'a matter of = una cuestión de.',
      ),
    ],
    C2: [
      f('Well, I never!', '¡Vaya! / ¡No me lo creo!', 'Exclamación británica de sorpresa.'),
      f('Practice makes perfect.', 'La práctica hace al maestro.', 'Refrán clásico inglés.'),
      f('You hit the nail on the head.', 'Diste en el clavo.', 'Idioma: acertar de pleno.'),
      f(
        'In short, we carry on.',
        'En resumen, seguimos adelante.',
        'in short = en pocas palabras.',
      ),
      f(
        'It sent shivers down my spine.',
        'Me dio escalofríos / me llegó muy hondo.',
        'Idioma para algo que te afecta mucho.',
      ),
    ],
  },
  fr: {
    A2: [
      f(
        "Hier, j'étais à la maison.",
        'Ayer estuve en casa.',
        'hier = ayer; imparfait para el fondo.',
      ),
      f(
        'Demain, je vais en ville.',
        'Mañana voy a la ciudad.',
        'demain = mañana; aller au présent con valor de futuro.',
      ),
      f("Hier, j'ai travaillé.", 'Ayer trabajé.', 'Passé composé: avoir + participio.'),
      f(
        'Tu veux venir ce week-end ?',
        '¿Quieres venir este fin de semana?',
        'Invitación directa e informal.',
      ),
      f(
        "Je dois faire les courses aujourd'hui.",
        'Hoy tengo que ir a comprar.',
        'devoir = tener que; faire les courses = hacer la compra.',
      ),
    ],
    B1: [
      f(
        'Je travaille ici depuis deux ans.',
        'Trabajo aquí desde hace dos años.',
        'depuis + presente = desde hace.',
      ),
      f(
        "À mon avis, c'est important.",
        'En mi opinión, eso es importante.',
        'à mon avis = en mi opinión.',
      ),
      f(
        "Pourriez-vous m'aider, s'il vous plaît ?",
        '¿Podría ayudarme, por favor?',
        'Conditionnel de cortesía.',
      ),
      f(
        "Quand j'étais petit, j'habitais à Cuba.",
        'Cuando era pequeño, vivía en Cuba.',
        'Imparfait para recuerdos.',
      ),
      f("J'ai décidé de suivre le cours.", 'Decidí hacer el curso.', 'décider de + infinitivo.'),
    ],
    B2: [
      f(
        "D'une part c'est cher, d'autre part ça fait gagner du temps.",
        'Por un lado es caro; por otro, ahorra tiempo.',
        "d'une part… d'autre part…",
      ),
      f(
        "Si j'avais plus de temps, je lirais davantage.",
        'Si tuviera más tiempo, leería más.',
        'Si + imparfait → conditionnel.',
      ),
      f(
        'Cela dépend de la situation.',
        'Eso depende de la situación.',
        'dépendre de = depender de.',
      ),
      f(
        'Bien qu’il pleuve, nous sommes sortis nous promener.',
        'Aunque llueve, salimos a pasear.',
        'bien que + subjuntivo.',
      ),
      f(
        "Il est important de protéger l'environnement.",
        'Es importante proteger el medio ambiente.',
        'Il est important de + infinitivo.',
      ),
    ],
    C1: [
      f(
        "On ne peut nier que l'entraînement aide.",
        'No se puede negar que practicar ayuda.',
        'Registro formal.',
      ),
      f(
        'En ce qui concerne les coûts, cela a du sens.',
        'En cuanto a los costes, eso tiene sentido.',
        'en ce qui concerne = en cuanto a.',
      ),
      f(
        "C'est probablement vrai.",
        'Eso probablemente sea cierto.',
        'probablement = probablemente.',
      ),
      f(
        "Plus on s'entraîne, plus on prend confiance.",
        'Cuanto más practicas, más seguridad ganas.',
        'plus… plus… = cuanto más… más.',
      ),
      f(
        "Il s'agit d'un malentendu.",
        'Se trata de un malentendido.',
        "il s'agit de = se trata de.",
      ),
    ],
    C2: [
      f('Eh bien, ça alors !', '¡Vaya! / ¡No me lo creo!', 'Exclamación coloquial de sorpresa.'),
      f(
        "C'est en forgeant qu'on devient forgeron.",
        'La práctica hace al maestro.',
        'Refrán clásico francés.',
      ),
      f('Tu as mis le doigt dessus.', 'Diste en el clavo.', 'Idioma: acertar de pleno.'),
      f('Bref, on continue.', 'En resumen, seguimos adelante.', 'bref = en pocas palabras.'),
      f(
        "Ça m'a donné des frissons.",
        'Me dio escalofríos / me llegó muy hondo.',
        'Idioma para algo que te afecta mucho.',
      ),
    ],
  },
  it: {
    A2: [
      f('Ieri ero a casa.', 'Ayer estuve en casa.', 'ieri = ayer; imperfetto para el fondo.'),
      f(
        'Domani vado in città.',
        'Mañana voy a la ciudad.',
        'domani = mañana; presente con valor de futuro.',
      ),
      f('Ieri ho lavorato.', 'Ayer trabajé.', 'Passato prossimo: avere + participio.'),
      f(
        'Vuoi venire questo fine settimana?',
        '¿Quieres venir este fin de semana?',
        'Invitación directa e informal.',
      ),
      f(
        'Oggi devo fare la spesa.',
        'Hoy tengo que ir a comprar.',
        'dovere = tener que; fare la spesa = hacer la compra.',
      ),
    ],
    B1: [
      f(
        'Lavoro qui da due anni.',
        'Trabajo aquí desde hace dos años.',
        'da + presente = desde hace.',
      ),
      f(
        'Secondo me, è importante.',
        'En mi opinión, eso es importante.',
        'secondo me = en mi opinión.',
      ),
      f(
        'Potrebbe aiutarmi, per favore?',
        '¿Podría ayudarme, por favor?',
        'Condizionale de cortesía.',
      ),
      f(
        'Quando ero piccolo, abitavo a Cuba.',
        'Cuando era pequeño, vivía en Cuba.',
        'Imperfetto para recuerdos.',
      ),
      f('Ho deciso di seguire il corso.', 'Decidí hacer el curso.', 'decidere di + infinitivo.'),
    ],
    B2: [
      f(
        'Da un lato è caro, dall’altro fa risparmiare tempo.',
        'Por un lado es caro; por otro, ahorra tiempo.',
        'da un lato… dall’altro…',
      ),
      f(
        'Se avessi più tempo, leggerei di più.',
        'Si tuviera más tiempo, leería más.',
        'Se + congiuntivo → condizionale.',
      ),
      f('Dipende dalla situazione.', 'Depende de la situación.', 'dipendere da = depender de.'),
      f(
        'Anche se pioveva, siamo usciti a passeggiare.',
        'Aunque llovía, salimos a pasear.',
        'anche se = aunque.',
      ),
      f(
        "È importante proteggere l'ambiente.",
        'Es importante proteger el medio ambiente.',
        'È importante + infinitivo.',
      ),
    ],
    C1: [
      f(
        'Non si può negare che la pratica aiuti.',
        'No se puede negar que practicar ayuda.',
        'Congiuntivo tras negación formal.',
      ),
      f(
        'Per quanto riguarda i costi, ha senso.',
        'En cuanto a los costes, eso tiene sentido.',
        'per quanto riguarda = en cuanto a.',
      ),
      f('Probabilmente è vero.', 'Eso probablemente sea cierto.', 'probabilmente = probablemente.'),
      f(
        'Più ci si allena, più si acquista sicurezza.',
        'Cuanto más practicas, más seguridad ganas.',
        'più… più… = cuanto más… más.',
      ),
      f(
        'Si tratta di un malinteso.',
        'Se trata de un malentendido.',
        'si tratta di = se trata de.',
      ),
    ],
    C2: [
      f('Ma guarda un po’!', '¡Vaya! / ¡No me lo creo!', 'Exclamación coloquial de sorpresa.'),
      f(
        'La pratica rende perfetti.',
        'La práctica hace al maestro.',
        'Refrán muy usado en italiano.',
      ),
      f('Hai colto nel segno.', 'Diste en el clavo.', 'Idioma: acertar de pleno.'),
      f(
        'Insomma, andiamo avanti.',
        'En resumen, seguimos adelante.',
        'insomma = en pocas palabras.',
      ),
      f(
        'Mi ha fatto venire i brividi.',
        'Me dio escalofríos / me llegó muy hondo.',
        'Idioma para algo que te afecta mucho.',
      ),
    ],
  },
  pt: {
    A2: [
      f(
        'Ontem eu estava em casa.',
        'Ayer estuve en casa.',
        'ontem = ayer; imperfeito para el fondo.',
      ),
      f('Amanhã vou à cidade.', 'Mañana voy a la ciudad.', 'amanhã = mañana.'),
      f('Ontem eu trabalhei.', 'Ayer trabajé.', 'Pretérito perfeito: trabalhei.'),
      f(
        'Você quer vir neste fim de semana?',
        '¿Quieres venir este fin de semana?',
        'Invitación directa.',
      ),
      f(
        'Hoje preciso fazer compras.',
        'Hoy tengo que ir a comprar.',
        'precisar = necesitar/tener que.',
      ),
    ],
    B1: [
      f(
        'Trabalho aqui há dois anos.',
        'Trabajo aquí desde hace dos años.',
        'há + tiempo = desde hace.',
      ),
      f(
        'Na minha opinião, isso é importante.',
        'En mi opinión, eso es importante.',
        'na minha opinião = en mi opinión.',
      ),
      f(
        'Você poderia me ajudar, por favor?',
        '¿Podría ayudarme, por favor?',
        'Futuro do pretérito de cortesía.',
      ),
      f(
        'Quando eu era pequeno, morava em Cuba.',
        'Cuando era pequeño, vivía en Cuba.',
        'Imperfeito para recuerdos.',
      ),
      f('Decidi fazer o curso.', 'Decidí hacer el curso.', 'decidir + infinitivo.'),
    ],
    B2: [
      f(
        'Por um lado é caro; por outro, economiza tempo.',
        'Por un lado es caro; por otro, ahorra tiempo.',
        'por um lado… por outro…',
      ),
      f(
        'Se eu tivesse mais tempo, leria mais.',
        'Si tuviera más tiempo, leería más.',
        'Se + imperfeito do subjuntivo → condicional.',
      ),
      f('Depende da situação.', 'Depende de la situación.', 'depender de = depender de.'),
      f(
        'Embora estivesse chovendo, saímos para passear.',
        'Aunque llovía, salimos a pasear.',
        'embora + subjuntivo.',
      ),
      f(
        'É importante proteger o meio ambiente.',
        'Es importante proteger el medio ambiente.',
        'É importante + infinitivo.',
      ),
    ],
    C1: [
      f(
        'Não se pode negar que a prática ajuda.',
        'No se puede negar que practicar ayuda.',
        'Registro formal.',
      ),
      f(
        'No que diz respeito aos custos, isso faz sentido.',
        'En cuanto a los costes, eso tiene sentido.',
        'no que diz respeito a = en cuanto a.',
      ),
      f(
        'Provavelmente é verdade.',
        'Eso probablemente sea cierto.',
        'provavelmente = probablemente.',
      ),
      f(
        'Quanto mais se pratica, mais confiança se ganha.',
        'Cuanto más practicas, más seguridad ganas.',
        'quanto mais… mais…',
      ),
      f(
        'Trata-se de um mal-entendido.',
        'Se trata de un malentendido.',
        'trata-se de = se trata de.',
      ),
    ],
    C2: [
      f('Ora, vejam só!', '¡Vaya! / ¡No me lo creo!', 'Exclamación coloquial de sorpresa.'),
      f(
        'A prática leva à perfeição.',
        'La práctica hace al maestro.',
        'Refrán muy usado en portugués.',
      ),
      f('Você acertou em cheio.', 'Diste en el clavo.', 'Idioma: acertar de pleno.'),
      f(
        'Em resumo, vamos em frente.',
        'En resumen, seguimos adelante.',
        'em resumo = en pocas palabras.',
      ),
      f(
        'Isso me deu arrepios.',
        'Me dio escalofríos / me llegó muy hondo.',
        'Idioma para algo que te afecta mucho.',
      ),
    ],
  },
};

// Capítulos 2-4 de A2-C2 por curso y nivel. El capítulo 1 de cada nivel
// vive en FRASES_NIVEL_V2 (ids y progreso de siempre, intactos).
export const CAPITULOS_NIVEL_V2: Record<string, Record<string, CapituloV2[]>> = {
  de: {
    A2: [
      {
        n: 2,
        titulo: 'En el médico y al teléfono',
        frases: [
          f(
            'Ich habe seit gestern Halsschmerzen.',
            'Me duele la garganta desde ayer.',
            'seit + tiempo significa desde.',
          ),
          f(
            'Können Sie mir bitte einen Termin geben?',
            '¿Puede darme una cita, por favor?',
            'Können Sie es una petición cortés con usted.',
          ),
          f(
            'Ich brauche ein Rezept für dieses Medikament.',
            'Necesito una receta para este medicamento.',
            'brauchen va con acusativo: lo que necesitas.',
          ),
          f(
            'Der Arzt hat gesagt, ich soll viel trinken.',
            'El médico ha dicho que debo beber mucho.',
            'soll expresa lo que otra persona recomienda.',
          ),
          f(
            'Hallo, kann ich bitte Herrn Müller sprechen?',
            'Hola, ¿puedo hablar con el señor Müller, por favor?',
            'Herrn va en acusativo después de sprechen.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Dinero y compras',
        frases: [
          f(
            'Wie viel kostet die Jacke im Angebot?',
            '¿Cuánto cuesta la chaqueta en oferta?',
            'Wie viel kostet pregunta por el precio.',
          ),
          f(
            'Ich bezahle lieber mit Karte als bar.',
            'Prefiero pagar con tarjeta que en efectivo.',
            'lieber ... als compara dos opciones.',
          ),
          f(
            'Können Sie mir den Kassenbon geben?',
            '¿Puede darme el recibo?',
            'den Kassenbon es acusativo masculino.',
          ),
          f(
            'Das ist zu teuer für mich.',
            'Eso es demasiado caro para mí.',
            'zu + adjetivo significa demasiado.',
          ),
          f(
            'Ich habe gestern Geld von meinem Konto abgehoben.',
            'Ayer saqué dinero de mi cuenta.',
            'abheben es separable: abgehoben en pasado.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Planes y tiempo libre',
        frases: [
          f(
            'Am Wochenende möchte ich mit Freunden wandern gehen.',
            'El fin de semana quiero ir de senderismo con amigos.',
            'möchte expresa un deseo o un plan.',
          ),
          f(
            'Hast du Lust, morgen ins Kino zu gehen?',
            '¿Te apetece ir mañana al cine?',
            'Hast du Lust ... zu ... sirve para invitar.',
          ),
          f(
            'Wir treffen uns um sieben vor dem Bahnhof.',
            'Nos encontramos a las siete delante de la estación.',
            'um se usa para la hora exacta.',
          ),
          f(
            'Wenn das Wetter gut ist, machen wir ein Picknick.',
            'Si hace buen tiempo, hacemos un picnic.',
            'Con wenn, el verbo va al final de su parte.',
          ),
          f(
            'Ich lerne Gitarre, weil Musik mir Spaß macht.',
            'Aprendo guitarra porque la música me divierte.',
            'Con weil, el verbo va al final.',
          ),
        ],
      },
    ],
    B1: [
      {
        n: 2,
        titulo: 'Viajes y problemas',
        frases: [
          f(
            'Unser Zug hatte Verspätung, deshalb haben wir den Anschluss verpasst.',
            'Nuestro tren llevaba retraso, por eso perdimos el enlace.',
            'deshalb introduce la consecuencia y luego va el verbo.',
          ),
          f(
            'Könnten Sie mir sagen, wo der Ausgang ist?',
            '¿Podría decirme dónde está la salida?',
            'En la pregunta indirecta, ist va al final.',
          ),
          f(
            'Mein Koffer ist leider nicht angekommen.',
            'Por desgracia, mi maleta no ha llegado.',
            'ankommen en perfecto: ist angekommen.',
          ),
          f(
            'Wir mussten im Hotel um ein ruhigeres Zimmer bitten.',
            'Tuvimos que pedir en el hotel una habitación más tranquila.',
            'bitten um + acusativo significa pedir algo.',
          ),
          f(
            'Trotz des Regens haben wir die Stadt besichtigt.',
            'A pesar de la lluvia, visitamos la ciudad.',
            'trotz va con genitivo: des Regens.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Opiniones y consejos',
        frases: [
          f(
            'Meiner Meinung nach sollte man mehr zu Fuß gehen.',
            'En mi opinión, se debería caminar más.',
            'Meiner Meinung nach introduce tu opinión.',
          ),
          f(
            'Ich finde es wichtig, dass Kinder viel lesen.',
            'Creo que es importante que los niños lean mucho.',
            'Con dass, el verbo va al final.',
          ),
          f(
            'An deiner Stelle würde ich früher ins Bett gehen.',
            'En tu lugar, me acostaría más temprano.',
            'würde + infinitivo da un consejo hipotético.',
          ),
          f(
            'Es kommt darauf an, wie viel Zeit du hast.',
            'Depende de cuánto tiempo tengas.',
            'Es kommt darauf an significa depende.',
          ),
          f(
            'Du solltest weniger Zucker essen und mehr Wasser trinken.',
            'Deberías comer menos azúcar y beber más agua.',
            'solltest es un consejo suave: deberías.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Historias y recuerdos',
        frases: [
          f(
            'Als ich klein war, wohnten wir in einem kleinen Dorf.',
            'Cuando era pequeño, vivíamos en un pueblo pequeño.',
            'als se usa para un momento del pasado.',
          ),
          f(
            'Ich erinnere mich noch gut an meinen ersten Schultag.',
            'Todavía recuerdo bien mi primer día de colegio.',
            'sich erinnern an + acusativo: acordarse de.',
          ),
          f(
            'Plötzlich fiel der Strom aus und alles war dunkel.',
            'De repente se fue la luz y todo quedó oscuro.',
            'ausfallen es separable: fiel ... aus.',
          ),
          f(
            'Nachdem wir gegessen hatten, gingen wir spazieren.',
            'Después de comer, fuimos a pasear.',
            'nachdem marca lo que pasó antes.',
          ),
          f(
            'Diese Geschichte habe ich schon oft erzählt.',
            'Esta historia ya la he contado muchas veces.',
            'schon oft significa ya muchas veces.',
          ),
        ],
      },
    ],
    B2: [
      {
        n: 2,
        titulo: 'Trabajo y economía',
        frases: [
          f(
            'Die Firma sucht Mitarbeiter mit Erfahrung im Verkauf.',
            'La empresa busca empleados con experiencia en ventas.',
            'mit va siempre con dativo: mit Erfahrung.',
          ),
          f(
            'Obwohl die Preise steigen, kaufen die Leute weiterhin ein.',
            'Aunque los precios suben, la gente sigue comprando.',
            'obwohl manda el verbo al final de su parte.',
          ),
          f(
            'Er wurde befördert, weil er zuverlässig und fleißig ist.',
            'Lo ascendieron porque es fiable y trabajador.',
            'wurde befördert es pasiva en pasado.',
          ),
          f(
            'Die Arbeitslosigkeit ist in diesem Jahr leicht gesunken.',
            'El desempleo ha bajado ligeramente este año.',
            'sinken en perfecto usa ist: ist gesunken.',
          ),
          f(
            'Wir müssen die Kosten senken, ohne die Qualität zu verlieren.',
            'Debemos reducir los costes sin perder calidad.',
            'ohne ... zu + infinitivo significa sin hacer algo.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Medio ambiente y sociedad',
        frases: [
          f(
            'Je mehr Plastik wir sparen, desto sauberer wird die Umwelt.',
            'Cuanto más plástico ahorramos, más limpio será el medio ambiente.',
            'je ... desto compara dos cambios a la vez.',
          ),
          f(
            'Erneuerbare Energien spielen eine immer größere Rolle.',
            'Las energías renovables tienen un papel cada vez mayor.',
            'eine Rolle spielen significa tener importancia.',
          ),
          f(
            'Es ist notwendig, dass wir weniger Energie verbrauchen.',
            'Es necesario que consumamos menos energía.',
            'Con dass, verbrauchen va al final.',
          ),
          f(
            'Viele Städte fördern Fahrräder, um die Luft zu verbessern.',
            'Muchas ciudades fomentan la bicicleta para mejorar el aire.',
            'um ... zu expresa la finalidad: para.',
          ),
          f(
            'Der Klimawandel betrifft nicht nur ferne Länder, sondern auch uns alle.',
            'El cambio climático no afecta solo a países lejanos, sino también a todos nosotros.',
            'nicht nur ... sondern auch significa no solo... sino también.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Condiciones e hipótesis',
        frases: [
          f(
            'Wenn ich mehr Zeit hätte, würde ich öfter reisen.',
            'Si tuviera más tiempo, viajaría más a menudo.',
            'hätte y würde forman una hipótesis presente.',
          ),
          f(
            'Hätte er früher angerufen, wäre alles einfacher gewesen.',
            'Si hubiera llamado antes, todo habría sido más fácil.',
            'Sin wenn, el verbo condicional va primero.',
          ),
          f(
            'Falls es morgen regnet, verschieben wir den Ausflug.',
            'En caso de que mañana llueva, aplazamos la excursión.',
            'falls es como wenn, pero más formal.',
          ),
          f(
            'Ich würde dir helfen, wenn ich könnte.',
            'Te ayudaría si pudiera.',
            'könnte es el condicional de können.',
          ),
          f(
            'Ohne deine Hilfe wäre ich nicht fertig geworden.',
            'Sin tu ayuda no habría terminado.',
            'wäre ... geworden expresa hipótesis en pasado.',
          ),
        ],
      },
    ],
    C1: [
      {
        n: 2,
        titulo: 'Ciencia y tecnología',
        frases: [
          f(
            'Die Studie belegt, dass regelmäßige Bewegung das Gedächtnis verbessert.',
            'El estudio demuestra que el ejercicio regular mejora la memoria.',
            'belegen es demostrar con pruebas.',
          ),
          f(
            'Künstliche Intelligenz verändert zunehmend die Art, wie wir arbeiten.',
            'La inteligencia artificial cambia cada vez más nuestra forma de trabajar.',
            'zunehmend significa cada vez más.',
          ),
          f(
            'Die Forscher konnten die Ergebnisse nicht eindeutig erklären.',
            'Los investigadores no pudieron explicar los resultados con claridad.',
            'eindeutig significa de forma clara y sin duda.',
          ),
          f(
            'Es bleibt abzuwarten, ob sich diese Methode durchsetzt.',
            'Queda por ver si este método se impone.',
            'Es bleibt abzuwarten es una expresión formal.',
          ),
          f(
            'Daten sollten nur mit ausdrücklicher Zustimmung verarbeitet werden.',
            'Los datos solo deberían tratarse con consentimiento expreso.',
            'sollten ... verarbeitet werden es pasiva con modal.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Debatir con precisión',
        frases: [
          f(
            'Einerseits spart das Zeit, andererseits entstehen neue Probleme.',
            'Por un lado ahorra tiempo; por otro, surgen nuevos problemas.',
            'einerseits ... andererseits presenta dos caras.',
          ),
          f(
            'Diese Behauptung lässt sich kaum belegen.',
            'Esta afirmación apenas se puede demostrar.',
            'sich lassen + infinitivo significa poder hacerse.',
          ),
          f(
            'Man muss zwischen Ursache und Wirkung unterscheiden.',
            'Hay que distinguir entre causa y efecto.',
            'unterscheiden zwischen va con dativo.',
          ),
          f(
            'Das mag stimmen, überzeugt mich aber nicht vollständig.',
            'Eso puede ser cierto, pero no me convence del todo.',
            'mag stimmen concede algo sin aceptarlo todo.',
          ),
          f(
            'Entscheidend ist nicht die Menge, sondern die Qualität.',
            'Lo decisivo no es la cantidad, sino la calidad.',
            'nicht ... sondern corrige y contrasta.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Estilo formal y académico',
        frases: [
          f(
            'Im Folgenden wird die Entwicklung der Sprache untersucht.',
            'A continuación se examina la evolución de la lengua.',
            'wird untersucht es pasiva formal.',
          ),
          f(
            'Die vorliegende Arbeit befasst sich mit diesem Thema.',
            'El presente trabajo trata este tema.',
            'sich befassen mit + dativo: ocuparse de.',
          ),
          f(
            'Daraus lässt sich schließen, dass weiterer Forschungsbedarf besteht.',
            'De ello se puede concluir que hace falta más investigación.',
            'daraus schließen significa concluir de algo.',
          ),
          f(
            'Es sei darauf hingewiesen, dass die Daten begrenzt sind.',
            'Cabe señalar que los datos son limitados.',
            'sei es una forma formal para señalar algo.',
          ),
          f(
            'Zusammenfassend lässt sich sagen, dass die Ergebnisse vielversprechend sind.',
            'En resumen, se puede decir que los resultados son prometedores.',
            'zusammenfassend introduce la conclusión.',
          ),
        ],
      },
    ],
    C2: [
      {
        n: 2,
        titulo: 'Registro y variantes',
        frases: [
          f(
            'Er hat das Angebot höflich, aber bestimmt abgelehnt.',
            'Rechazó la oferta con cortesía, pero con firmeza.',
            'bestimmt aquí es firme, no determinado.',
          ),
          f(
            'Das ist, gelinde gesagt, eine gewagte Behauptung.',
            'Eso es, por decirlo suavemente, una afirmación atrevida.',
            'gelinde gesagt suaviza una crítica fuerte.',
          ),
          f(
            'Je nach Region sagt man Brötchen, Semmel oder Schrippe.',
            'Según la región se dice Brötchen, Semmel o Schrippe.',
            'je nach + sustantivo significa según.',
          ),
          f(
            'Im Alltag klingt das lässig, im Amt jedoch unpassend.',
            'En el día a día suena relajado; en una oficina pública, inadecuado.',
            'jedoch es un pero formal.',
          ),
          f(
            'Sie pflegt einen äußerst präzisen und eleganten Ausdruck.',
            'Ella cultiva una expresión muy precisa y elegante.',
            'pflegen aquí es cultivar un estilo.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Retórica y persuasión',
        frases: [
          f(
            'Wer heute schweigt, darf sich morgen nicht beklagen.',
            'Quien hoy calla no podrá quejarse mañana.',
            'Wer introduce una frase general, como quien.',
          ),
          f(
            'Nicht der lauteste Redner gewinnt, sondern der glaubwürdigste.',
            'No gana el orador más ruidoso, sino el más creíble.',
            'glaubwürdigste es superlativo: el más creíble.',
          ),
          f(
            'Lassen Sie uns gemeinsam eine Lösung finden, die allen nützt.',
            'Busquemos juntos una solución que beneficie a todos.',
            'Lassen Sie uns invita a actuar juntos.',
          ),
          f(
            'Diese Chance kommt nicht wieder; nutzen wir sie jetzt.',
            'Esta oportunidad no volverá; aprovechémosla ahora.',
            'nutzen wir es exhortación: aprovechemos.',
          ),
          f(
            'Was nützt uns Fortschritt, wenn er die Menschlichkeit kostet?',
            '¿De qué nos sirve el progreso si cuesta la humanidad?',
            'Was nützt ...? es pregunta retórica de utilidad.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Dominio total',
        frases: [
          f(
            'Er beherrscht die Feinheiten der Sprache bis ins kleinste Detail.',
            'Domina los matices de la lengua hasta el detalle más pequeño.',
            'bis ins kleinste Detail: hasta el último detalle.',
          ),
          f(
            'Kaum hatte sie begonnen, da verstummte der ganze Saal.',
            'Apenas había empezado, toda la sala se quedó en silencio.',
            'kaum ... da marca una sucesión inmediata.',
          ),
          f(
            'Es wäre verfehlt, daraus voreilige Schlüsse zu ziehen.',
            'Sería erróneo sacar conclusiones precipitadas de ello.',
            'Schlüsse ziehen significa sacar conclusiones.',
          ),
          f(
            'Seine Worte trafen den Nagel auf den Kopf.',
            'Sus palabras dieron en el clavo.',
            'den Nagel auf den Kopf treffen es un modismo.',
          ),
          f(
            'Selbst in heiklen Lagen bewahrt sie stets einen kühlen Kopf.',
            'Incluso en situaciones delicadas mantiene siempre la calma.',
            'einen kühlen Kopf bewahren: mantener la calma.',
          ),
        ],
      },
    ],
  },
  en: {
    A2: [
      {
        n: 2,
        titulo: 'En el médico y al teléfono',
        frases: [
          f(
            'My back has hurt since yesterday.',
            'Me duele la espalda desde ayer.',
            'has hurt: duele desde un momento pasado.',
          ),
          f(
            'I would like to make an appointment for Friday.',
            'Quisiera pedir una cita para el viernes.',
            'make an appointment: pedir una cita.',
          ),
          f(
            'Can you speak more slowly, please?',
            '¿Puede hablar más despacio, por favor?',
            'Útil al teléfono cuando no entiendes.',
          ),
          f(
            'I will call you back in ten minutes.',
            'Te devuelvo la llamada en diez minutos.',
            'call back: devolver la llamada.',
          ),
          f(
            'The doctor told me to rest for three days.',
            'El médico me dijo que descansara tres días.',
            'told me to + verbo: me dijo que hiciera algo.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Dinero y compras',
        frases: [
          f(
            'This shirt is cheaper than the blue one.',
            'Esta camisa es más barata que la azul.',
            'cheaper than: más barato que.',
          ),
          f(
            'Can I pay by card or only in cash?',
            '¿Puedo pagar con tarjeta o solo en efectivo?',
            'in cash: en efectivo.',
          ),
          f(
            'I am saving money for a new phone.',
            'Estoy ahorrando dinero para un teléfono nuevo.',
            'save money: ahorrar dinero.',
          ),
          f(
            'The shop closes early on Sundays.',
            'La tienda cierra temprano los domingos.',
            'early: temprano.',
          ),
          f(
            'How much does this bag cost in total?',
            '¿Cuánto cuesta esta bolsa en total?',
            'in total: en total.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Planes y tiempo libre',
        frases: [
          f(
            'We are going to visit my family this weekend.',
            'Vamos a visitar a mi familia este fin de semana.',
            'going to + verbo: planes futuros.',
          ),
          f(
            'Would you like to go for a walk later?',
            '¿Te gustaría dar un paseo más tarde?',
            'Would you like...?: invitación amable.',
          ),
          f(
            'I usually play football on Saturday mornings.',
            'Normalmente juego al fútbol los sábados por la mañana.',
            'usually va antes del verbo principal.',
          ),
          f(
            "Let's meet at the park at six.",
            'Quedemos en el parque a las seis.',
            "Let's + verbo: propongamos hacer algo.",
          ),
          f(
            'If it rains, we will stay at home.',
            'Si llueve, nos quedaremos en casa.',
            'If + presente, will + verbo.',
          ),
        ],
      },
    ],
    B1: [
      {
        n: 2,
        titulo: 'Viajes y problemas',
        frases: [
          f(
            'Our flight was delayed because of bad weather.',
            'Nuestro vuelo se retrasó por el mal tiempo.',
            'was delayed: se retrasó.',
          ),
          f(
            'I lost my wallet while I was travelling.',
            'Perdí mi cartera mientras viajaba.',
            'while + pasado continuo: mientras hacía algo.',
          ),
          f(
            'Could you tell me how to get to the station?',
            '¿Podría decirme cómo llegar a la estación?',
            'how to get to: cómo llegar a.',
          ),
          f(
            'The hotel room was not as clean as expected.',
            'La habitación no estaba tan limpia como esperábamos.',
            'as clean as: tan limpia como.',
          ),
          f(
            'We had to change trains twice during the trip.',
            'Tuvimos que cambiar de tren dos veces durante el viaje.',
            'had to: tuvimos que.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Opiniones y consejos',
        frases: [
          f(
            'In my opinion, learning a little every day works best.',
            'En mi opinión, aprender un poco cada día funciona mejor.',
            'In my opinion: en mi opinión.',
          ),
          f(
            'You should talk to her before making a decision.',
            'Deberías hablar con ella antes de tomar una decisión.',
            'should: deberías, para aconsejar.',
          ),
          f(
            'I agree with you, but there is another side.',
            'Estoy de acuerdo contigo, pero hay otro punto de vista.',
            'agree with: estar de acuerdo con.',
          ),
          f(
            "Why don't you try a different approach?",
            '¿Por qué no pruebas un enfoque diferente?',
            "Why don't you...?: sugerencia suave.",
          ),
          f(
            'It depends on how much time you have.',
            'Depende de cuánto tiempo tengas.',
            'It depends on: depende de.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Historias y recuerdos',
        frases: [
          f(
            'When I was a child, we lived near the sea.',
            'Cuando era niño, vivíamos cerca del mar.',
            'When I was a child: cuando era niño.',
          ),
          f(
            'She was cooking when the phone suddenly rang.',
            'Estaba cocinando cuando el teléfono sonó de repente.',
            'Pasado continuo interrumpido por pasado simple.',
          ),
          f(
            'I still remember the day we first met.',
            'Todavía recuerdo el día en que nos conocimos.',
            'still remember: todavía recuerdo.',
          ),
          f(
            'After finishing school, he moved to another city.',
            'Después de terminar la escuela, se mudó a otra ciudad.',
            'After + verbo en -ing: después de hacer algo.',
          ),
          f(
            'That trip taught me a lot about myself.',
            'Ese viaje me enseñó mucho sobre mí mismo.',
            'taught: pasado de teach, enseñar.',
          ),
        ],
      },
    ],
    B2: [
      {
        n: 2,
        titulo: 'Trabajo y economía',
        frases: [
          f(
            'The company has decided to hire more staff this year.',
            'La empresa ha decidido contratar más personal este año.',
            'hire staff: contratar personal.',
          ),
          f(
            'Prices have risen sharply over the last few months.',
            'Los precios han subido mucho en los últimos meses.',
            'rise sharply: subir de forma marcada.',
          ),
          f(
            'She is responsible for training new employees at work.',
            'Ella es responsable de formar a los nuevos empleados.',
            'responsible for + -ing: responsable de hacer algo.',
          ),
          f(
            'Despite the crisis, small businesses are finding new customers.',
            'A pesar de la crisis, los pequeños negocios encuentran nuevos clientes.',
            'Despite: a pesar de.',
          ),
          f(
            'We need to reduce costs without lowering quality.',
            'Necesitamos reducir costes sin bajar la calidad.',
            'without + -ing: sin hacer algo.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Medio ambiente y sociedad',
        frases: [
          f(
            'Recycling helps, but producing less waste matters even more.',
            'Reciclar ayuda, pero producir menos residuos importa aún más.',
            'waste: residuos o basura.',
          ),
          f(
            'Many cities are investing in cleaner public transport.',
            'Muchas ciudades invierten en transporte público más limpio.',
            'invest in: invertir en.',
          ),
          f(
            'The government should protect forests for future generations.',
            'El gobierno debería proteger los bosques para las futuras generaciones.',
            'future generations: generaciones futuras.',
          ),
          f(
            'Social media can spread false information very quickly.',
            'Las redes sociales pueden difundir información falsa muy rápido.',
            'spread: difundir o propagar.',
          ),
          f(
            'Everyone deserves equal access to education and healthcare.',
            'Todos merecen igual acceso a la educación y la sanidad.',
            'deserve: merecer.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Condiciones e hipótesis',
        frases: [
          f(
            'If I had more time, I would learn another language.',
            'Si tuviera más tiempo, aprendería otro idioma.',
            'Condicional irreal del presente.',
          ),
          f(
            'If we had left earlier, we would have caught the bus.',
            'Si hubiéramos salido antes, habríamos cogido el autobús.',
            'Condicional irreal del pasado.',
          ),
          f(
            'Unless you hurry, you will miss the beginning.',
            'A menos que te des prisa, te perderás el principio.',
            'Unless: a menos que.',
          ),
          f(
            'Suppose it rains tomorrow; what shall we do then?',
            'Supongamos que mañana llueve; ¿qué haremos entonces?',
            'Suppose: supongamos que.',
          ),
          f(
            'I wish I knew the answer to that question.',
            'Ojalá supiera la respuesta a esa pregunta.',
            'I wish + pasado: ojalá supiera.',
          ),
        ],
      },
    ],
    C1: [
      {
        n: 2,
        titulo: 'Ciencia y tecnología',
        frases: [
          f(
            'Artificial intelligence is reshaping how we work and learn.',
            'La inteligencia artificial está transformando cómo trabajamos y aprendemos.',
            'reshape: transformar o remodelar.',
          ),
          f(
            'The study suggests a link between sleep and memory.',
            'El estudio sugiere un vínculo entre el sueño y la memoria.',
            'suggest a link: sugerir un vínculo.',
          ),
          f(
            'New batteries could make electric cars far more practical.',
            'Las nuevas baterías podrían hacer los coches eléctricos mucho más prácticos.',
            'far more: mucho más.',
          ),
          f(
            'Data must be handled carefully to protect privacy.',
            'Los datos deben tratarse con cuidado para proteger la privacidad.',
            'handle data: tratar o manejar datos.',
          ),
          f(
            'Researchers are testing a treatment with promising early results.',
            'Los investigadores prueban un tratamiento con primeros resultados prometedores.',
            'promising: prometedor.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Debatir con precisión',
        frases: [
          f(
            'That argument overlooks a crucial point about long-term costs.',
            'Ese argumento pasa por alto un punto clave sobre los costes a largo plazo.',
            'overlook: pasar por alto.',
          ),
          f(
            'To some extent, both sides have a valid point.',
            'Hasta cierto punto, ambas partes tienen un argumento válido.',
            'To some extent: hasta cierto punto.',
          ),
          f(
            'The evidence does not necessarily support that conclusion.',
            'La evidencia no apoya necesariamente esa conclusión.',
            'not necessarily: no necesariamente.',
          ),
          f(
            "Let's distinguish between cause and mere correlation here.",
            'Distingamos entre causa y mera correlación aquí.',
            'distinguish between: distinguir entre.',
          ),
          f(
            'I would argue that quality matters more than speed.',
            'Yo sostendría que la calidad importa más que la velocidad.',
            'I would argue that: sostendría que.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Estilo formal y académico',
        frases: [
          f(
            'This essay examines the causes of urban housing shortages.',
            'Este ensayo examina las causas de la escasez de vivienda urbana.',
            'examines: examina, tono formal.',
          ),
          f(
            'Further research is needed to confirm these findings.',
            'Se necesita más investigación para confirmar estos resultados.',
            'findings: resultados o hallazgos.',
          ),
          f(
            'The results were consistent across all three groups studied.',
            'Los resultados fueron consistentes en los tres grupos estudiados.',
            'consistent across: consistente en todos.',
          ),
          f(
            'It is worth noting that exceptions do exist.',
            'Vale la pena señalar que sí existen excepciones.',
            'It is worth noting: vale la pena señalar.',
          ),
          f(
            'In conclusion, the benefits clearly outweigh the risks involved.',
            'En conclusión, los beneficios superan claramente los riesgos implicados.',
            'outweigh: superar en peso o importancia.',
          ),
        ],
      },
    ],
    C2: [
      {
        n: 2,
        titulo: 'Registro y variantes',
        frases: [
          f(
            'That request sounds rather formal for a friendly chat.',
            'Esa petición suena bastante formal para una charla amistosa.',
            'rather formal: bastante formal.',
          ),
          f(
            'In casual speech, people often shorten common phrases.',
            'En el habla informal, la gente suele acortar frases comunes.',
            'casual speech: habla informal.',
          ),
          f(
            'The same word can carry different shades of meaning.',
            'La misma palabra puede tener distintos matices de significado.',
            'shades of meaning: matices de significado.',
          ),
          f(
            'British and American spelling differ in a few patterns.',
            'La ortografía británica y la estadounidense difieren en algunos patrones.',
            'differ in: diferir en.',
          ),
          f(
            'Choosing the right tone matters as much as grammar.',
            'Elegir el tono adecuado importa tanto como la gramática.',
            'tone: tono del lenguaje.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Retórica y persuasión',
        frases: [
          f(
            'A powerful story can move people more than statistics.',
            'Una historia potente puede emocionar más que las estadísticas.',
            'move people: emocionar a la gente.',
          ),
          f(
            'Repetition makes a message memorable without adding new facts.',
            'La repetición hace memorable un mensaje sin añadir datos nuevos.',
            'memorable: fácil de recordar.',
          ),
          f(
            'Questions can guide an audience towards your conclusion.',
            'Las preguntas pueden guiar al público hacia tu conclusión.',
            'guide towards: guiar hacia.',
          ),
          f(
            'Honest speakers acknowledge doubts instead of hiding them.',
            'Los oradores honestos reconocen las dudas en vez de ocultarlas.',
            'acknowledge: reconocer abiertamente.',
          ),
          f(
            'A clear ending leaves listeners with one strong idea.',
            'Un final claro deja al público con una idea fuerte.',
            'leaves listeners with: deja al público con.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Dominio total',
        frases: [
          f(
            'Nuance often lies in what is left unsaid.',
            'El matiz a menudo está en lo que no se dice.',
            'left unsaid: dejado sin decir.',
          ),
          f(
            'Fluency means adapting your language to every situation.',
            'La fluidez significa adaptar tu lenguaje a cada situación.',
            'adapt to: adaptarse a.',
          ),
          f(
            'Even experts keep refining how they express complex ideas.',
            'Incluso los expertos siguen perfeccionando cómo expresan ideas complejas.',
            'keep refining: seguir perfeccionando.',
          ),
          f(
            'Precision and warmth can coexist in the same sentence.',
            'La precisión y la calidez pueden coexistir en la misma frase.',
            'coexist: coexistir.',
          ),
          f(
            'True mastery is knowing when simplicity serves best.',
            'El verdadero dominio es saber cuándo la simplicidad funciona mejor.',
            'mastery: dominio total.',
          ),
        ],
      },
    ],
  },
  fr: {
    A2: [
      {
        n: 2,
        titulo: 'En el médico y al teléfono',
        frases: [
          f(
            'Je voudrais prendre rendez-vous pour demain matin.',
            'Quisiera pedir cita para mañana por la mañana.',
            'voudrais = quisiera, forma cortés',
          ),
          f(
            "J'ai mal à la tête depuis hier soir.",
            'Me duele la cabeza desde anoche.',
            'avoir mal à = doler una parte del cuerpo',
          ),
          f(
            "Pouvez-vous répéter plus lentement, s'il vous plaît ?",
            '¿Puede repetir más despacio, por favor?',
            'en francés va un espacio antes de ?',
          ),
          f(
            "Le médecin m'a donné une ordonnance pour la pharmacie.",
            'El médico me dio una receta para la farmacia.',
            'ordonnance = receta médica',
          ),
          f(
            'Allô, je vous appelle au sujet de mon rendez-vous.',
            'Hola, le llamo por mi cita.',
            'au sujet de = sobre, acerca de',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Dinero y compras',
        frases: [
          f(
            'Combien coûte cette chemise en promotion ?',
            '¿Cuánto cuesta esta camisa en oferta?',
            'combien coûte = cuánto cuesta',
          ),
          f(
            'Je paie par carte, mais je garde la monnaie.',
            'Pago con tarjeta, pero me quedo con el cambio.',
            'monnaie = cambio o monedas',
          ),
          f(
            "Ce magasin est moins cher que l'autre.",
            'Esta tienda es más barata que la otra.',
            'moins cher = menos caro',
          ),
          f(
            'Avez-vous la même taille en noir ?',
            '¿Tiene la misma talla en negro?',
            'taille = talla',
          ),
          f(
            'Je cherche un cadeau pour moins de vingt euros.',
            'Busco un regalo por menos de veinte euros.',
            'moins de + cantidad = menos de',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Planes y tiempo libre',
        frases: [
          f(
            'Samedi, nous allons visiter un musée avec des amis.',
            'El sábado vamos a visitar un museo con amigos.',
            'aller + infinitivo = futuro cercano',
          ),
          f(
            'Tu veux faire une promenade après le déjeuner ?',
            '¿Quieres dar un paseo después de comer?',
            'faire une promenade = dar un paseo',
          ),
          f(
            'Je préfère rester à la maison ce soir.',
            'Prefiero quedarme en casa esta noche.',
            'préférer + infinitivo = preferir hacer algo',
          ),
          f(
            'Nous avons réservé des places pour le concert.',
            'Reservamos entradas para el concierto.',
            'places = entradas o asientos',
          ),
          f(
            'Si tu es libre, on peut jouer au football.',
            'Si estás libre, podemos jugar al fútbol.',
            'jouer au + deporte = jugar a',
          ),
        ],
      },
    ],
    B1: [
      {
        n: 2,
        titulo: 'Viajes y problemas',
        frases: [
          f(
            'Notre train a été annulé à cause de la neige.',
            'Nuestro tren fue cancelado por la nieve.',
            'à cause de = a causa de, algo negativo',
          ),
          f(
            "J'ai perdu ma valise pendant le voyage.",
            'Perdí mi maleta durante el viaje.',
            'pendant = durante',
          ),
          f(
            "Pourriez-vous m'indiquer le chemin vers la gare ?",
            '¿Podría indicarme el camino hacia la estación?',
            'pourriez-vous = podría usted, muy cortés',
          ),
          f(
            'Nous cherchons un hôtel près du centre-ville.',
            'Buscamos un hotel cerca del centro.',
            'près de = cerca de',
          ),
          f(
            'Malgré le retard, nous sommes arrivés à temps.',
            'A pesar del retraso, llegamos a tiempo.',
            'malgré = a pesar de',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Opiniones y consejos',
        frases: [
          f(
            'À mon avis, ce film est trop long.',
            'En mi opinión, esta película es demasiado larga.',
            'à mon avis = en mi opinión',
          ),
          f(
            'Tu devrais dormir plus et travailler moins.',
            'Deberías dormir más y trabajar menos.',
            'devrais = deberías, para aconsejar',
          ),
          f(
            "Je suis d'accord avec toi sur ce point.",
            'Estoy de acuerdo contigo en este punto.',
            "être d'accord = estar de acuerdo",
          ),
          f(
            'Il vaut mieux partir tôt pour éviter les embouteillages.',
            'Es mejor salir temprano para evitar atascos.',
            'il vaut mieux = es mejor',
          ),
          f(
            'Que penses-tu de cette idée ?',
            '¿Qué piensas de esta idea?',
            'penser de = opinar de algo',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Historias y recuerdos',
        frases: [
          f(
            "Quand j'étais enfant, je vivais près de la mer.",
            'Cuando era niño, vivía cerca del mar.',
            'el imperfecto sirve para recuerdos',
          ),
          f(
            'Soudain, elle a entendu un bruit étrange.',
            'De repente, oyó un ruido extraño.',
            'soudain = de repente',
          ),
          f(
            'Nous nous souvenons encore de ce voyage merveilleux.',
            'Todavía recordamos ese viaje maravilloso.',
            'se souvenir de = recordar',
          ),
          f(
            'Il racontait toujours la même histoire à ses petits-enfants.',
            'Siempre contaba la misma historia a sus nietos.',
            'raconter = contar una historia',
          ),
          f(
            'Après le dîner, ils sont partis sans dire au revoir.',
            'Después de cenar, se fueron sin decir adiós.',
            'sans + infinitivo = sin hacer algo',
          ),
        ],
      },
    ],
    B2: [
      {
        n: 2,
        titulo: 'Trabajo y economía',
        frases: [
          f(
            "L'entreprise a augmenté les salaires malgré la crise.",
            'La empresa subió los salarios a pesar de la crisis.',
            'augmenter = aumentar o subir',
          ),
          f(
            'Il cherche un emploi stable avec de bonnes conditions.',
            'Busca un empleo estable con buenas condiciones.',
            'emploi = empleo',
          ),
          f(
            'Les prix ont fortement augmenté ces derniers mois.',
            'Los precios han subido mucho estos últimos meses.',
            'fortement = mucho, fuertemente',
          ),
          f(
            'Elle a démissionné pour créer sa propre entreprise.',
            'Renunció para crear su propia empresa.',
            'démissionner = renunciar a un trabajo',
          ),
          f(
            'Le chômage baisse, mais les inégalités persistent.',
            'El paro baja, pero las desigualdades persisten.',
            'chômage = desempleo',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Medio ambiente y sociedad',
        frases: [
          f(
            "Il faut réduire notre consommation d'énergie au quotidien.",
            'Hay que reducir nuestro consumo de energía a diario.',
            'il faut = hay que',
          ),
          f(
            'Le recyclage permet de protéger les ressources naturelles.',
            'El reciclaje permite proteger los recursos naturales.',
            'permettre de = permitir',
          ),
          f(
            'De plus en plus de gens utilisent les transports publics.',
            'Cada vez más gente usa el transporte público.',
            'de plus en plus = cada vez más',
          ),
          f(
            "La pollution de l'air menace la santé des enfants.",
            'La contaminación del aire amenaza la salud de los niños.',
            'menacer = amenazar',
          ),
          f(
            'Nous devons agir maintenant pour les générations futures.',
            'Debemos actuar ahora por las generaciones futuras.',
            'agir = actuar',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Condiciones e hipótesis',
        frases: [
          f(
            "Si j'avais le temps, je voyagerais davantage.",
            'Si tuviera tiempo, viajaría más.',
            'si + imperfecto, después condicional',
          ),
          f(
            'Si tu travailles dur, tu réussiras ton examen.',
            'Si trabajas duro, aprobarás tu examen.',
            'si + presente, después futuro',
          ),
          f(
            'Au cas où il pleuvrait, prends un parapluie.',
            'En caso de que llueva, lleva un paraguas.',
            'au cas où + condicional = en caso de que',
          ),
          f(
            'À condition que tu viennes, nous partirons ensemble.',
            'Con tal de que vengas, saldremos juntos.',
            'à condition que + subjuntivo',
          ),
          f(
            "Sans ton aide, je n'aurais jamais terminé.",
            'Sin tu ayuda, nunca habría terminado.',
            'condicional pasado para una hipótesis pasada',
          ),
        ],
      },
    ],
    C1: [
      {
        n: 2,
        titulo: 'Ciencia y tecnología',
        frases: [
          f(
            'Les chercheurs ont mis au point un nouveau traitement.',
            'Los investigadores desarrollaron un nuevo tratamiento.',
            'mettre au point = desarrollar',
          ),
          f(
            'Cette technologie soulève des questions éthiques complexes.',
            'Esta tecnología plantea cuestiones éticas complejas.',
            'soulever une question = plantear una cuestión',
          ),
          f(
            'Les données suggèrent un lien entre sommeil et mémoire.',
            'Los datos sugieren un vínculo entre sueño y memoria.',
            'lien = vínculo o relación',
          ),
          f(
            "L'intelligence artificielle transforme profondément notre façon de travailler.",
            'La inteligencia artificial transforma profundamente nuestra forma de trabajar.',
            'profondément = profundamente',
          ),
          f(
            "Il convient d'évaluer les risques avant toute généralisation.",
            'Conviene evaluar los riesgos antes de cualquier generalización.',
            'il convient de = conviene, es apropiado',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Debatir con precisión',
        frases: [
          f(
            'Certes, cet argument est valable, mais il reste incomplet.',
            'Cierto, este argumento es válido, pero sigue incompleto.',
            'certes... mais = cierto... pero',
          ),
          f(
            'En revanche, les chiffres montrent une tendance inverse.',
            'En cambio, las cifras muestran una tendencia inversa.',
            'en revanche = en cambio',
          ),
          f(
            "Il ne s'agit pas seulement d'argent, mais aussi de confiance.",
            'No se trata solo de dinero, sino también de confianza.',
            "il s'agit de = se trata de",
          ),
          f(
            'Force est de constater que les résultats sont décevants.',
            'Hay que reconocer que los resultados son decepcionantes.',
            'force est de constater = hay que constatar',
          ),
          f(
            'À supposer que ce soit vrai, quelles en seraient les conséquences ?',
            'Suponiendo que sea cierto, ¿cuáles serían las consecuencias?',
            'à supposer que + subjuntivo = suponiendo que',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Estilo formal y académico',
        frases: [
          f(
            'Nous tenons à vous remercier de votre confiance.',
            'Queremos agradecerle su confianza.',
            'tenir à = querer especialmente, formal',
          ),
          f(
            'Veuillez trouver ci-joint le rapport demandé.',
            'Adjunto encontrará el informe solicitado.',
            'veuillez trouver ci-joint = adjunto, formal',
          ),
          f(
            'Cette étude vise à analyser les causes du phénomène.',
            'Este estudio pretende analizar las causas del fenómeno.',
            'viser à = pretender, tener por objetivo',
          ),
          f(
            'Il ressort de cette analyse une conclusion claire.',
            'De este análisis se desprende una conclusión clara.',
            'il ressort de = se desprende de',
          ),
          f(
            'Nous restons à votre disposition pour tout renseignement complémentaire.',
            'Quedamos a su disposición para cualquier información adicional.',
            'rester à disposition = quedar a disposición',
          ),
        ],
      },
    ],
    C2: [
      {
        n: 2,
        titulo: 'Registro y variantes',
        frases: [
          f(
            "Il a piqué une colère, mais il s'est vite calmé.",
            'Se enfadó mucho, pero se calmó pronto.',
            'piquer une colère = enfadarse, coloquial',
          ),
          f(
            "Ce n'est pas sorcier, tu vas y arriver.",
            'No es tan difícil, lo vas a lograr.',
            "ce n'est pas sorcier = no es complicado",
          ),
          f(
            "Je vous prie d'agréer l'expression de mes salutations distinguées.",
            'Le ruego acepte mis saludos más distinguidos.',
            'fórmula final muy formal en cartas',
          ),
          f(
            'On se voit demain, ça te dit ?',
            'Nos vemos mañana, ¿te apetece?',
            'ça te dit = ¿te apetece?, informal',
          ),
          f(
            'Il parle un français soutenu, presque littéraire.',
            'Habla un francés culto, casi literario.',
            'soutenu = culto, elevado',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Retórica y persuasión',
        frases: [
          f(
            "Ne serait-il pas temps d'agir enfin ?",
            '¿No sería hora de actuar por fin?',
            'pregunta retórica para persuadir',
          ),
          f(
            "C'est précisément là que réside le problème.",
            'Es precisamente ahí donde reside el problema.',
            "c'est là que = es ahí donde, énfasis",
          ),
          f(
            'Non seulement il écoute, mais il comprend vraiment.',
            'No solo escucha, sino que realmente comprende.',
            'non seulement... mais = no solo... sino',
          ),
          f(
            'Que de promesses non tenues depuis des années !',
            '¡Cuántas promesas incumplidas desde hace años!',
            'que de = cuántos, en exclamación',
          ),
          f(
            'En définitive, seule la persévérance fait la différence.',
            'En definitiva, solo la perseverancia marca la diferencia.',
            'en définitive = en definitiva',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Dominio total',
        frases: [
          f(
            'Il a beau insister, personne ne le croit.',
            'Por mucho que insista, nadie le cree.',
            'avoir beau + infinitivo = por mucho que',
          ),
          f(
            "Tant s'en faut que ce soit terminé.",
            'Ni mucho menos está terminado.',
            "tant s'en faut = ni mucho menos",
          ),
          f(
            "Il s'en est fallu de peu qu'elle ne renonce.",
            'Por poco renuncia ella.',
            "il s'en faut de peu = faltar poco",
          ),
          f(
            "Quoi qu'il arrive, elle garde son sang-froid.",
            'Pase lo que pase, mantiene la calma.',
            "quoi qu'il arrive = pase lo que pase",
          ),
          f(
            'À la longue, la patience finit toujours par payer.',
            'A la larga, la paciencia siempre acaba dando frutos.',
            'à la longue = a la larga',
          ),
        ],
      },
    ],
  },
  it: {
    A2: [
      {
        n: 2,
        titulo: 'En el médico y al teléfono',
        frases: [
          f(
            'Vorrei prenotare una visita dal medico.',
            'Quisiera reservar una cita con el médico.',
            'Vorrei es la forma cortés de quiero.',
          ),
          f(
            "Ho mal di testa e un po' di febbre.",
            'Tengo dolor de cabeza y un poco de fiebre.',
            'Con mal di se dice el dolor que tienes.',
          ),
          f(
            'Può parlare più lentamente, per favore?',
            '¿Puede hablar más despacio, por favor?',
            'Può es usted puede, en forma cortés.',
          ),
          f(
            'Mi richiami domani mattina, grazie.',
            'Llámeme de nuevo mañana por la mañana, gracias.',
            'Richiamare es volver a llamar.',
          ),
          f(
            'Da quanto tempo ha questo dolore?',
            '¿Desde cuándo tiene este dolor?',
            'Da quanto tempo pregunta desde cuándo.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Dinero y compras',
        frases: [
          f(
            'Quanto costa questo maglione in totale?',
            '¿Cuánto cuesta este jersey en total?',
            'Quanto costa pregunta el precio.',
          ),
          f(
            'Posso pagare con la carta o in contanti?',
            '¿Puedo pagar con tarjeta o en efectivo?',
            'In contanti significa en efectivo.',
          ),
          f(
            'Cerco un paio di scarpe più economiche.',
            'Busco un par de zapatos más baratos.',
            'Economico aquí significa barato.',
          ),
          f(
            'Mi fa uno sconto se ne compro due?',
            '¿Me hace un descuento si compro dos?',
            'Ne sustituye a la cosa ya mencionada.',
          ),
          f(
            'Vorrei cambiare questa taglia, è troppo piccola.',
            'Quisiera cambiar esta talla, es demasiado pequeña.',
            'Taglia es la talla de la ropa.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Planes y tiempo libre',
        frases: [
          f(
            'Questo fine settimana andiamo al mare con gli amici.',
            'Este fin de semana vamos a la playa con los amigos.',
            'Al mare es a la playa o al mar.',
          ),
          f(
            'Ti va di vedere un film stasera?',
            '¿Te apetece ver una película esta noche?',
            'Ti va di es te apetece.',
          ),
          f(
            'Sabato ho intenzione di riposare a casa.',
            'El sábado tengo intención de descansar en casa.',
            'Avere intenzione di es tener intención de.',
          ),
          f(
            'Che cosa fai di solito nel tempo libero?',
            '¿Qué haces normalmente en tu tiempo libre?',
            'Di solito significa normalmente.',
          ),
          f(
            'Se fa bel tempo, facciamo una passeggiata.',
            'Si hace buen tiempo, damos un paseo.',
            'Fare una passeggiata es dar un paseo.',
          ),
        ],
      },
    ],
    B1: [
      {
        n: 2,
        titulo: 'Viajes y problemas',
        frases: [
          f(
            'Abbiamo perso il treno a causa di un ritardo.',
            'Perdimos el tren a causa de un retraso.',
            'A causa di introduce la causa.',
          ),
          f(
            "La mia valigia non è arrivata all'aeroporto.",
            'Mi maleta no ha llegado al aeropuerto.',
            'Valigia es maleta.',
          ),
          f(
            'Potrebbe indicarmi un albergo vicino alla stazione?',
            '¿Podría indicarme un hotel cerca de la estación?',
            'Potrebbe es podría, forma cortés.',
          ),
          f(
            'Il volo è stato cancellato per il maltempo.',
            'El vuelo fue cancelado por el mal tiempo.',
            'È stato cancellato es fue cancelado.',
          ),
          f(
            'Mi sono perso, può aiutarmi a ritrovare la strada?',
            'Me he perdido, ¿puede ayudarme a encontrar el camino?',
            'Mi sono perso es me he perdido.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Opiniones y consejos',
        frases: [
          f(
            "Secondo me, dovresti dormire un po' di più.",
            'En mi opinión, deberías dormir un poco más.',
            'Secondo me es en mi opinión.',
          ),
          f(
            'Penso che sia una buona idea, ma costa troppo.',
            'Pienso que es una buena idea, pero cuesta demasiado.',
            'Tras penso che se usa el subjuntivo sia.',
          ),
          f(
            'Ti consiglio di leggere il contratto con attenzione.',
            'Te aconsejo leer el contrato con atención.',
            'Consigliare di es aconsejar hacer algo.',
          ),
          f(
            "Non sono d'accordo, perché mancano informazioni importanti.",
            'No estoy de acuerdo, porque faltan datos importantes.',
            "Essere d'accordo es estar de acuerdo.",
          ),
          f(
            'Vale la pena provare, anche se è difficile.',
            'Vale la pena intentarlo, aunque sea difícil.',
            'Vale la pena es igual que en español.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Historias y recuerdos',
        frases: [
          f(
            'Quando ero bambino, passavo le estati dai nonni.',
            'Cuando era niño, pasaba los veranos en casa de los abuelos.',
            'El imperfecto cuenta recuerdos del pasado.',
          ),
          f(
            'Ricordo ancora il giorno in cui ci siamo conosciuti.',
            'Todavía recuerdo el día en que nos conocimos.',
            'In cui significa en el que.',
          ),
          f(
            'Mentre tornavamo a casa, è cominciato a piovere forte.',
            'Mientras volvíamos a casa, empezó a llover fuerte.',
            'Mentre es mientras.',
          ),
          f(
            'Una volta abbiamo viaggiato tutta la notte in treno.',
            'Una vez viajamos toda la noche en tren.',
            'Una volta es una vez.',
          ),
          f(
            'Quella storia mi ha insegnato a non mollare mai.',
            'Aquella historia me enseñó a no rendirme nunca.',
            'Mollare es rendirse o soltar.',
          ),
        ],
      },
    ],
    B2: [
      {
        n: 2,
        titulo: 'Trabajo y economía',
        frases: [
          f(
            "L'azienda cerca personale con esperienza nel settore commerciale.",
            'La empresa busca personal con experiencia en el sector comercial.',
            'Azienda es empresa.',
          ),
          f(
            'Il costo della vita è aumentato negli ultimi anni.',
            'El coste de la vida ha aumentado en los últimos años.',
            'Negli ultimi anni es en los últimos años.',
          ),
          f(
            'Bisogna investire nella formazione dei giovani lavoratori.',
            'Hay que invertir en la formación de los jóvenes trabajadores.',
            'Bisogna es hay que, sin sujeto.',
          ),
          f(
            'Ha ottenuto una promozione grazie ai suoi risultati.',
            'Obtuvo un ascenso gracias a sus resultados.',
            'Grazie a es gracias a.',
          ),
          f(
            'Il mercato richiede competenze digitali sempre più avanzate.',
            'El mercado exige competencias digitales cada vez más avanzadas.',
            'Sempre più es cada vez más.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Medio ambiente y sociedad',
        frases: [
          f(
            "Ridurre gli sprechi è fondamentale per proteggere l'ambiente.",
            'Reducir el desperdicio es fundamental para proteger el medio ambiente.',
            'Sprechi son desperdicios.',
          ),
          f(
            'Le città devono migliorare i trasporti pubblici e le piste ciclabili.',
            'Las ciudades deben mejorar el transporte público y los carriles bici.',
            'Pista ciclabile es carril bici.',
          ),
          f(
            "L'inquinamento dell'aria danneggia la salute di tutti.",
            'La contaminación del aire daña la salud de todos.',
            'Inquinamento es contaminación.',
          ),
          f(
            'Ogni cittadino può contribuire separando i rifiuti correttamente.',
            'Cada ciudadano puede contribuir separando bien los residuos.',
            'Separando es el gerundio de separar.',
          ),
          f(
            'Il cambiamento climatico richiede decisioni coraggiose e rapide.',
            'El cambio climático exige decisiones valientes y rápidas.',
            'Richiedere es exigir o requerir.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Condiciones e hipótesis',
        frases: [
          f(
            "Se avessi più tempo, studierei un'altra lingua.",
            'Si tuviera más tiempo, estudiaría otro idioma.',
            'Hipótesis irreal: subjuntivo más condicional.',
          ),
          f(
            'Se piovesse, rimanderemmo la gita a domenica.',
            'Si lloviera, aplazaríamos la excursión al domingo.',
            'Rimandare es aplazar.',
          ),
          f(
            'Avrei accettato quel lavoro se fosse stato più vicino.',
            'Habría aceptado ese trabajo si hubiera estado más cerca.',
            'Condicional pasado para lo que no ocurrió.',
          ),
          f(
            "Se non ti sbrighi, perderai l'autobus delle otto.",
            'Si no te das prisa, perderás el autobús de las ocho.',
            'Sbrigarsi es darse prisa.',
          ),
          f(
            'Qualora avessi bisogno di aiuto, chiamami senza esitare.',
            'En caso de que necesites ayuda, llámame sin dudar.',
            'Qualora es en caso de que, formal.',
          ),
        ],
      },
    ],
    C1: [
      {
        n: 2,
        titulo: 'Ciencia y tecnología',
        frases: [
          f(
            'La ricerca scientifica richiede metodo, pazienza e verifiche rigorose.',
            'La investigación científica requiere método, paciencia y comprobaciones rigurosas.',
            'Ricerca es investigación.',
          ),
          f(
            "L'intelligenza artificiale sta trasformando il modo di lavorare.",
            'La inteligencia artificial está transformando la forma de trabajar.',
            'Sta trasformando es está transformando.',
          ),
          f(
            "I dati raccolti confermano l'ipotesi formulata dai ricercatori.",
            'Los datos recogidos confirman la hipótesis formulada por los investigadores.',
            'Dati raccolti son datos recogidos.',
          ),
          f(
            'Occorre valutare i rischi prima di adottare nuove tecnologie.',
            'Es necesario valorar los riesgos antes de adoptar nuevas tecnologías.',
            'Occorre es es necesario.',
          ),
          f(
            "Questo dispositivo misura con precisione la qualità dell'aria.",
            'Este dispositivo mide con precisión la calidad del aire.',
            'Dispositivo es igual que en español.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Debatir con precisión',
        frases: [
          f(
            "Da un lato è vantaggioso, dall'altro presenta rischi evidenti.",
            'Por un lado es ventajoso, por otro presenta riesgos evidentes.',
            "Da un lato, dall'altro ordena dos lados.",
          ),
          f(
            'Vorrei sottolineare un aspetto che finora è stato trascurato.',
            'Quisiera subrayar un aspecto que hasta ahora se ha descuidado.',
            'Sottolineare es subrayar o destacar.',
          ),
          f(
            'Le prove presentate non sono sufficienti per trarre conclusioni.',
            'Las pruebas presentadas no bastan para sacar conclusiones.',
            'Trarre conclusioni es sacar conclusiones.',
          ),
          f(
            "Condivido l'obiettivo, ma non il metodo proposto.",
            'Comparto el objetivo, pero no el método propuesto.',
            'Condividere es compartir una idea.',
          ),
          f(
            'È necessario distinguere tra fatti, opinioni e interpretazioni.',
            'Es necesario distinguir entre hechos, opiniones e interpretaciones.',
            'Distinguere tra es distinguir entre.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Estilo formal y académico',
        frases: [
          f(
            'Il presente studio analizza le cause del fenomeno osservato.',
            'El presente estudio analiza las causas del fenómeno observado.',
            'Il presente studio suena académico.',
          ),
          f(
            'In conclusione, i risultati suggeriscono ulteriori approfondimenti necessari.',
            'En conclusión, los resultados sugieren que hacen falta más estudios.',
            'Ulteriori es adicionales o más.',
          ),
          f(
            'Si prega di inviare la documentazione entro venerdì prossimo.',
            'Se ruega enviar la documentación antes del próximo viernes.',
            'Si prega di es se ruega, muy formal.',
          ),
          f(
            "La questione merita un'analisi approfondita e imparziale.",
            'La cuestión merece un análisis profundo e imparcial.',
            'Approfondita es profunda y detallada.',
          ),
          f(
            'Come evidenziato in precedenza, il contesto svolge un ruolo determinante.',
            'Como se señaló antes, el contexto desempeña un papel determinante.',
            'Svolgere un ruolo es desempeñar un papel.',
          ),
        ],
      },
    ],
    C2: [
      {
        n: 2,
        titulo: 'Registro y variantes',
        frases: [
          f(
            'La ringrazio sentitamente per la cortese e tempestiva risposta.',
            'Le agradezco sinceramente su amable y rápida respuesta.',
            'Registro formal: sentitamente y cortese.',
          ),
          f(
            'Dai, non farla così lunga, andiamo subito!',
            'Venga, no le des tantas vueltas, ¡vámonos ya!',
            'Registro coloquial: dai y farla lunga.',
          ),
          f(
            "Codesto documento va consegnato all'ufficio competente entro domani.",
            'Dicho documento debe entregarse en la oficina competente antes de mañana.',
            'Codesto es lenguaje burocrático antiguo.',
          ),
          f(
            'Mica male, questo vino: ha un profumo davvero particolare.',
            'No está nada mal este vino: tiene un aroma muy particular.',
            'Mica refuerza la negación coloquial.',
          ),
          f(
            'Vogliate gradire i miei più cordiali saluti.',
            'Reciban mis más cordiales saludos.',
            'Cierre de carta muy formal y clásico.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Retórica y persuasión',
        frases: [
          f(
            'Non si tratta soltanto di denaro, ma di dignità.',
            'No se trata solo de dinero, sino de dignidad.',
            'Contraste que eleva el argumento.',
          ),
          f(
            'Chi potrebbe restare indifferente di fronte a tanta ingiustizia?',
            '¿Quién podría quedarse indiferente ante tanta injusticia?',
            'Pregunta retórica, no espera respuesta.',
          ),
          f(
            'Agire ora significa proteggere il futuro dei nostri figli.',
            'Actuar ahora significa proteger el futuro de nuestros hijos.',
            'Apela al futuro para persuadir.',
          ),
          f(
            "Le sue parole, misurate e incisive, convinsero l'intera assemblea.",
            'Sus palabras, medidas e incisivas, convencieron a toda la asamblea.',
            'Convinsero es pasado lejano de convencer.',
          ),
          f(
            'Senza fiducia, nessun progetto, per quanto ambizioso, può reggere.',
            'Sin confianza, ningún proyecto, por ambicioso que sea, puede sostenerse.',
            'Per quanto ambizioso es por ambicioso que sea.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Dominio total',
        frases: [
          f(
            'Benché fosse esausto, non diede a vedere il minimo cedimento.',
            'Aunque estaba agotado, no dejó ver el menor signo de flaqueza.',
            'Benché lleva subjuntivo: fosse.',
          ),
          f(
            'A furia di insistere, finì per ottenere ciò che voleva.',
            'A fuerza de insistir, acabó consiguiendo lo que quería.',
            'A furia di es a fuerza de.',
          ),
          f(
            'Checché se ne dica, la coerenza resta una virtù rara.',
            'Se diga lo que se diga, la coherencia sigue siendo una virtud rara.',
            'Checché es se diga lo que se diga.',
          ),
          f(
            'Non appena ebbe varcato la soglia, calò un silenzio irreale.',
            'En cuanto cruzó el umbral, cayó un silencio irreal.',
            'Ebbe varcato es pasado anterior literario.',
          ),
          f(
            'Pur di non deluderla, avrebbe rinunciato a qualsiasi vantaggio personale.',
            'Con tal de no decepcionarla, habría renunciado a cualquier ventaja personal.',
            'Pur di es con tal de.',
          ),
        ],
      },
    ],
  },
  pt: {
    A2: [
      {
        n: 2,
        titulo: 'En el médico y al teléfono',
        frases: [
          f(
            'Estou com dor de cabeça desde ontem à noite.',
            'Me duele la cabeza desde anoche.',
            'Estou com dor significa tengo dolor.',
          ),
          f(
            'Preciso marcar uma consulta para amanhã de manhã.',
            'Necesito pedir una cita para mañana por la mañana.',
            'Marcar uma consulta es pedir cita médica.',
          ),
          f(
            'Você pode repetir mais devagar, por favor?',
            '¿Puedes repetir más despacio, por favor?',
            'Mais devagar significa más despacio.',
          ),
          f(
            'O remédio deve ser tomado duas vezes ao dia.',
            'La medicina debe tomarse dos veces al día.',
            'Remédio es medicina en Brasil.',
          ),
          f(
            'Vou ligar de novo se a febre não baixar.',
            'Llamaré otra vez si no baja la fiebre.',
            'Ligar de novo es llamar otra vez.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Dinero y compras',
        frases: [
          f(
            'Quanto custa esta camisa em promoção?',
            '¿Cuánto cuesta esta camisa en oferta?',
            'Em promoção significa en oferta o rebajada.',
          ),
          f(
            'Posso pagar com cartão ou só em dinheiro?',
            '¿Puedo pagar con tarjeta o solo en efectivo?',
            'Em dinheiro es en efectivo.',
          ),
          f(
            'Este preço está um pouco caro para mim.',
            'Este precio es un poco caro para mí.',
            'Um pouco significa un poco.',
          ),
          f(
            'Você tem um tamanho menor desta calça?',
            '¿Tienes una talla más pequeña de este pantalón?',
            'Tamanho es talla y calça es pantalón.',
          ),
          f(
            'Guarde o recibo caso precise trocar o produto.',
            'Guarda el recibo por si necesitas cambiar el producto.',
            'Trocar es cambiar o devolver un producto.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Planes y tiempo libre',
        frases: [
          f(
            'No sábado vamos passear no parque com as crianças.',
            'El sábado vamos a pasear por el parque con los niños.',
            'Passear es pasear o dar una vuelta.',
          ),
          f(
            'Você quer assistir a um filme depois do jantar?',
            '¿Quieres ver una película después de la cena?',
            'Assistir a um filme es ver una película.',
          ),
          f(
            'Estou aprendendo a tocar violão nas horas livres.',
            'Estoy aprendiendo a tocar la guitarra en mi tiempo libre.',
            'Violão es la guitarra en Brasil.',
          ),
          f(
            'Se fizer sol, iremos à praia no domingo.',
            'Si hace sol, iremos a la playa el domingo.',
            'Fizer sol es una forma de futuro tras se.',
          ),
          f(
            'Prefiro ficar em casa e descansar esta noite.',
            'Prefiero quedarme en casa y descansar esta noche.',
            'Ficar em casa es quedarse en casa.',
          ),
        ],
      },
    ],
    B1: [
      {
        n: 2,
        titulo: 'Viajes y problemas',
        frases: [
          f(
            'Perdemos o ônibus porque o trânsito estava muito lento.',
            'Perdimos el autobús porque el tráfico estaba muy lento.',
            'Ônibus es autobús y trânsito es tráfico.',
          ),
          f(
            'Minha mala não chegou e preciso fazer uma reclamação.',
            'Mi maleta no llegó y necesito poner una reclamación.',
            'Fazer uma reclamação es poner una reclamación.',
          ),
          f(
            'O hotel fica longe do centro, mas é tranquilo.',
            'El hotel está lejos del centro, pero es tranquilo.',
            'Fica longe significa está lejos.',
          ),
          f(
            'Poderia me indicar um caminho mais rápido até a estação?',
            '¿Podría indicarme un camino más rápido hasta la estación?',
            'Poderia es una forma cortés de pedir algo.',
          ),
          f(
            'Apesar do atraso, conseguimos pegar o último trem.',
            'A pesar del retraso, logramos tomar el último tren.',
            'Apesar de significa a pesar de.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Opiniones y consejos',
        frases: [
          f(
            'Na minha opinião, estudar pouco todos os dias funciona melhor.',
            'En mi opinión, estudiar poco cada día funciona mejor.',
            'Na minha opinião introduce tu punto de vista.',
          ),
          f(
            'Você deveria descansar antes de tomar uma decisão importante.',
            'Deberías descansar antes de tomar una decisión importante.',
            'Deveria expresa un consejo suave.',
          ),
          f(
            'Acho que esse filme é interessante, embora seja longo.',
            'Creo que esa película es interesante, aunque sea larga.',
            'Embora pide subjuntivo: seja.',
          ),
          f(
            'Se eu fosse você, falaria com ela com calma.',
            'Si yo fuera tú, hablaría con ella con calma.',
            'Se eu fosse você es si yo fuera tú.',
          ),
          f(
            'É importante ouvir os outros antes de julgar.',
            'Es importante escuchar a los demás antes de juzgar.',
            'Ouvir es escuchar y julgar es juzgar.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Historias y recuerdos',
        frases: [
          f(
            'Quando era criança, passava as férias na casa da minha avó.',
            'Cuando era niño, pasaba las vacaciones en casa de mi abuela.',
            'El imperfecto describe hábitos del pasado.',
          ),
          f(
            'Lembro-me da primeira vez que viajei sozinho de avião.',
            'Recuerdo la primera vez que viajé solo en avión.',
            'Lembro-me de significa recuerdo algo.',
          ),
          f(
            'Antigamente, as pessoas escreviam cartas em vez de mensagens.',
            'Antes, la gente escribía cartas en vez de mensajes.',
            'Antigamente significa antiguamente o antes.',
          ),
          f(
            'Ele contou uma história engraçada sobre a sua infância.',
            'Contó una historia divertida sobre su infancia.',
            'Engraçada significa divertida o graciosa.',
          ),
          f(
            'Naquela época, eu ainda não sabia falar português.',
            'En aquella época, todavía no sabía hablar portugués.',
            'Naquela época es en aquella época.',
          ),
        ],
      },
    ],
    B2: [
      {
        n: 2,
        titulo: 'Trabajo y economía',
        frases: [
          f(
            'A empresa reduziu os custos sem despedir nenhum funcionário.',
            'La empresa redujo los costes sin despedir a ningún empleado.',
            'Funcionário es empleado en Brasil.',
          ),
          f(
            'O aumento dos preços afeta principalmente as famílias mais pobres.',
            'La subida de precios afecta sobre todo a las familias más pobres.',
            'Aumento es subida o aumento.',
          ),
          f(
            'É fundamental investir na formação contínua dos trabalhadores.',
            'Es fundamental invertir en la formación continua de los trabajadores.',
            'Formação contínua es formación continua.',
          ),
          f(
            'O mercado de trabalho exige cada vez mais competências digitais.',
            'El mercado laboral exige cada vez más competencias digitales.',
            'Cada vez mais significa cada vez más.',
          ),
          f(
            'Apesar da crise, as pequenas empresas continuam criando empregos.',
            'A pesar de la crisis, las pequeñas empresas siguen creando empleo.',
            'En Brasil se usa el gerundio: continuam criando.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Medio ambiente y sociedad',
        frases: [
          f(
            'A reciclagem só funciona se houver coleta seletiva eficiente.',
            'El reciclaje solo funciona si hay recogida selectiva eficiente.',
            'Coleta seletiva es recogida selectiva.',
          ),
          f(
            'Precisamos reduzir o desperdício de água nas grandes cidades.',
            'Necesitamos reducir el desperdicio de agua en las grandes ciudades.',
            'Desperdício es desperdicio o derroche.',
          ),
          f(
            'O desmatamento ameaça espécies que ainda nem foram estudadas.',
            'La deforestación amenaza especies que aún ni han sido estudiadas.',
            'Desmatamento es deforestación en Brasil.',
          ),
          f(
            'Políticas públicas devem proteger quem vive em situação vulnerável.',
            'Las políticas públicas deben proteger a quien vive en situación vulnerable.',
            'Quem vive significa quien vive.',
          ),
          f(
            'Cada cidadão pode contribuir separando o lixo corretamente.',
            'Cada ciudadano puede contribuir separando la basura correctamente.',
            'Lixo es basura y cidadão es ciudadano.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Condiciones e hipótesis',
        frases: [
          f(
            'Se tivéssemos mais tempo, terminaríamos o projeto com mais calma.',
            'Si tuviéramos más tiempo, terminaríamos el proyecto con más calma.',
            'Tivéssemos es imperfecto de subjuntivo de ter.',
          ),
          f(
            'Caso chova amanhã, adiaremos a reunião para a próxima semana.',
            'En caso de que llueva mañana, aplazaremos la reunión a la próxima semana.',
            'Caso chova equivale a si llueve.',
          ),
          f(
            'Sem a sua ajuda, eu não teria conseguido terminar.',
            'Sin tu ayuda, no habría logrado terminar.',
            'Teria conseguido es habría logrado.',
          ),
          f(
            'Se ele estudasse mais, teria melhores resultados nos exames.',
            'Si estudiara más, tendría mejores resultados en los exámenes.',
            'Estudasse expresa una condición irreal.',
          ),
          f(
            'Mesmo que seja difícil, vale a pena tentar outra vez.',
            'Aunque sea difícil, vale la pena intentarlo otra vez.',
            'Mesmo que significa aunque y pide subjuntivo.',
          ),
        ],
      },
    ],
    C1: [
      {
        n: 2,
        titulo: 'Ciencia y tecnología',
        frases: [
          f(
            'A inteligência artificial transforma a forma como produzimos conhecimento.',
            'La inteligencia artificial transforma la forma en que producimos conocimiento.',
            'A forma como es la forma en que.',
          ),
          f(
            'Os dados coletados permitem prever tendências com maior precisão.',
            'Los datos recopilados permiten prever tendencias con mayor precisión.',
            'Dados coletados son datos recopilados.',
          ),
          f(
            'Pesquisadores questionam os limites éticos da edição genética.',
            'Los investigadores cuestionan los límites éticos de la edición genética.',
            'Pesquisadores es investigadores en Brasil.',
          ),
          f(
            'A tecnologia, por si só, não resolve desigualdades estruturais.',
            'La tecnología, por sí sola, no resuelve desigualdades estructurales.',
            'Por si só significa por sí sola.',
          ),
          f(
            'Novos materiais podem tornar as baterias mais leves e duráveis.',
            'Nuevos materiales pueden hacer las baterías más ligeras y duraderas.',
            'Tornar es volver o hacer algo de cierta forma.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Debatir con precisión',
        frases: [
          f(
            'Convém distinguir entre correlação e relação de causa e efeito.',
            'Conviene distinguir entre correlación y relación de causa y efecto.',
            'Convém es una forma formal de conviene.',
          ),
          f(
            'O argumento é válido, embora parta de uma premissa discutível.',
            'El argumento es válido, aunque parte de una premisa discutible.',
            'Parta es subjuntivo tras embora.',
          ),
          f(
            'Não se trata de escolher, mas de equilibrar interesses opostos.',
            'No se trata de elegir, sino de equilibrar intereses opuestos.',
            'Não se trata de es no se trata de.',
          ),
          f(
            'A evidência disponível não sustenta uma conclusão tão categórica.',
            'La evidencia disponible no sostiene una conclusión tan categórica.',
            'Sustenta aquí significa respalda o sostiene.',
          ),
          f(
            'Em termos práticos, a proposta exige recursos que não temos.',
            'En términos prácticos, la propuesta exige recursos que no tenemos.',
            'Em termos práticos es en términos prácticos.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Estilo formal y académico',
        frases: [
          f(
            'O presente estudo tem como objetivo analisar esse fenômeno social.',
            'El presente estudio tiene como objetivo analizar ese fenómeno social.',
            'Tem como objetivo es típico del estilo académico.',
          ),
          f(
            'Cabe ressaltar que os resultados variam conforme o contexto.',
            'Cabe destacar que los resultados varían según el contexto.',
            'Cabe ressaltar es cabe destacar.',
          ),
          f(
            'Diante do exposto, conclui-se que a hipótese foi confirmada.',
            'Ante lo expuesto, se concluye que la hipótesis fue confirmada.',
            'Diante do exposto es ante lo expuesto.',
          ),
          f(
            'A metodologia adotada garante maior rigor à pesquisa realizada.',
            'La metodología adoptada garantiza mayor rigor a la investigación realizada.',
            'Pesquisa es investigación en Brasil.',
          ),
          f(
            'Solicita-se o envio dos documentos até o final do mês.',
            'Se solicita el envío de los documentos hasta final de mes.',
            'Solicita-se es una fórmula formal impersonal.',
          ),
        ],
      },
    ],
    C2: [
      {
        n: 2,
        titulo: 'Registro y variantes',
        frases: [
          f(
            'A gente vai sair mais tarde, tá bom?',
            'Nosotros vamos a salir más tarde, ¿vale?',
            'A gente y tá bom son muy coloquiales en Brasil.',
          ),
          f(
            'Solicito, respeitosamente, a prorrogação do prazo estabelecido anteriormente.',
            'Solicito, respetuosamente, la prórroga del plazo establecido anteriormente.',
            'Prorrogação do prazo es prórroga del plazo.',
          ),
          f(
            'Diz-se ônibus no Brasil e autocarro em Portugal.',
            'Se dice ônibus en Brasil y autocarro en Portugal.',
            'La misma palabra cambia según el país.',
          ),
          f(
            'Ele está meio cansado, então prefere ficar em casa hoje.',
            'Está un poco cansado, así que prefiere quedarse en casa hoy.',
            'Meio antes de adjetivo significa un poco.',
          ),
          f(
            'Vossa Senhoria deverá apresentar-se munida dos documentos exigidos.',
            'Su Señoría deberá presentarse provista de los documentos exigidos.',
            'Vossa Senhoria es un tratamiento muy formal.',
          ),
        ],
      },
      {
        n: 3,
        titulo: 'Retórica y persuasión',
        frases: [
          f(
            'Não é apenas uma questão de preço, mas de confiança.',
            'No es solo una cuestión de precio, sino de confianza.',
            'Não apenas... mas refuerza el contraste.',
          ),
          f(
            'Quem poderia negar o valor de uma educação de qualidade?',
            '¿Quién podría negar el valor de una educación de calidad?',
            'Es una pregunta retórica, no busca respuesta.',
          ),
          f(
            'Primeiro ouvimos, depois analisamos e, por fim, decidimos juntos.',
            'Primero escuchamos, después analizamos y, por fin, decidimos juntos.',
            'La enumeración en tres da ritmo al discurso.',
          ),
          f(
            'Se queremos mudar o futuro, precisamos agir no presente.',
            'Si queremos cambiar el futuro, necesitamos actuar en el presente.',
            'Contraste entre futuro y presente para persuadir.',
          ),
          f(
            'A liberdade sem responsabilidade transforma-se rapidamente em desordem.',
            'La libertad sin responsabilidad se transforma rápidamente en desorden.',
            'Transforma-se em es se convierte en.',
          ),
        ],
      },
      {
        n: 4,
        titulo: 'Dominio total',
        frases: [
          f(
            'Por mais que tentasse disfarçar, sua hesitação denunciava a dúvida.',
            'Por más que intentara disimular, su vacilación delataba la duda.',
            'Por mais que pide subjuntivo: tentasse.',
          ),
          f(
            'O silêncio que se seguiu dizia mais do que palavras.',
            'El silencio que siguió decía más que las palabras.',
            'Que se seguiu significa que siguió o vino después.',
          ),
          f(
            'É justamente nessa ambiguidade que reside a força do texto.',
            'Es justamente en esa ambigüedad donde reside la fuerza del texto.',
            'É... que es una estructura de énfasis.',
          ),
          f(
            'Nem tudo o que reluz é ouro, como diz o provérbio.',
            'No todo lo que reluce es oro, como dice el refrán.',
            'Provérbio es refrán o proverbio.',
          ),
          f(
            'No fim das contas, o que importa é a coerência.',
            'Al fin y al cabo, lo que importa es la coherencia.',
            'No fim das contas es al fin y al cabo.',
          ),
        ],
      },
    ],
  },
};
