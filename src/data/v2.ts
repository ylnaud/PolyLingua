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

// Niveles A2-C2: cada nivel tiene su ruta de 4 capítulos. El Capítulo 1 de
// cada nivel es jugable (5 frases reales por curso); los capítulos 2-4 se
// muestran en la ruta como próximos, con títulos de temas reales del nivel,
// coherentes con las lecciones de la Versión 1. Contenido original.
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
