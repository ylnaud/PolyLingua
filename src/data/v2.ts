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
