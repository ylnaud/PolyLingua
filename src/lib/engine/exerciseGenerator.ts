/**
 * De qué ejercicio concreto se sirve el motor para practicar una habilidad.
 *
 * Dos fuentes, en este orden:
 *
 * 1. **El banco que ya existe.** Las lecciones traen 4301 ítems escritos a
 *    mano (quiz y ejercicios). Etiquetadas con `skills`, se convierten en un
 *    banco de ejercicios reales, con contextos distintos entre sí — que es
 *    justo lo que pide el documento cuando dice que dominar una estructura no
 *    es repetir la misma frase. Escribir ejercicios nuevos habría sido
 *    ignorar el mejor material que tiene el proyecto.
 *
 * 2. **Plantillas**, solo para el modo reparación. Cuando alguien lleva cinco
 *    fallos con el mismo patrón, hace falta insistir con variaciones dirigidas
 *    ("Heute ___ ich Deutsch", "Morgen ___ ich zur Arbeit") y el banco puede
 *    no tener suficientes del mismo patrón.
 *
 * Sin DOM ni almacenamiento: recibe el banco ya cargado y devuelve ejercicios.
 */

import { profileFor } from './difficulty';
import type { Exercise, Skill } from './types';

/** Un ítem del banco, tal como lo publica la página en su manifiesto. */
export interface BankItem {
  /** Id estable del ítem: `<lessonId>#<índice>`, igual que el pool SRS. */
  id: string;
  /** `choice` | `fill-blank` | `match` | `write` | `order`, lo que entiende
   *  practiceItemMarkup.ts. */
  kind: string;
  data: any;
  /** Habilidades que ejercita, heredadas de la lección de la que sale. */
  skills: string[];
}

/** Los `kind` del sitio, traducidos a los tipos del documento. */
const KIND_TO_TYPE: Record<string, Exercise['type']> = {
  choice: 'multiple_choice',
  'fill-blank': 'fill_blank',
  match: 'match',
  write: 'write',
  order: 'reorder',
};

export interface GenerateInput {
  skill: Skill;
  difficulty: number;
  bank: BankItem[];
  /** Ids ya usados en esta sesión o en la racha actual: no se repiten, que es
   *  lo que obliga a demostrar la habilidad en contextos distintos. */
  exclude?: string[];
  random?: () => number;
}

/**
 * Elige un ejercicio para la habilidad, respetando la dificultad.
 *
 * Devuelve `null` si no hay nada disponible; quien llama decide si baja las
 * exigencias o pasa a otra habilidad. Prefiere no devolver nada antes que
 * devolver un ejercicio de otra habilidad: un ejercicio que no ejercita lo que
 * hay que practicar es peor que ninguno.
 */
export function generateExercise(input: GenerateInput): Exercise | null {
  const excluidos = new Set(input.exclude ?? []);
  const random = input.random ?? Math.random;
  const perfil = profileFor(input.difficulty);

  const delTema = input.bank.filter(
    (i) => i.skills.includes(input.skill.id) && !excluidos.has(i.id),
  );
  if (delTema.length === 0) return null;

  // Primero los del tipo que mejor le va a esta dificultad; si no hay, vale
  // cualquiera del tema: es mejor practicar la habilidad con un formato poco
  // ideal que no practicarla.
  const preferidos = delTema.filter((i) => {
    const tipo = KIND_TO_TYPE[i.kind];
    return tipo && perfil.preferredTypes.includes(tipo);
  });
  const candidatos = preferidos.length > 0 ? preferidos : delTema;

  const elegido = candidatos[Math.floor(random() * candidatos.length)];
  return toExercise(elegido, input.skill, input.difficulty);
}

/** Varios ejercicios distintos de la misma habilidad, para una tanda. */
export function generateSet(input: GenerateInput, count: number): Exercise[] {
  const out: Exercise[] = [];
  const usados = [...(input.exclude ?? [])];
  for (let i = 0; i < count; i++) {
    const ej = generateExercise({ ...input, exclude: usados });
    if (!ej) break;
    out.push(ej);
    usados.push(ej.id);
  }
  return out;
}

export function toExercise(item: BankItem, skill: Skill, difficulty: number): Exercise {
  const type = KIND_TO_TYPE[item.kind] ?? 'multiple_choice';
  const { prompt, expected, accepted, explanation, options } = extract(item);
  return {
    id: item.id,
    skillId: skill.id,
    level: skill.level,
    difficulty,
    type,
    prompt,
    expectedAnswer: expected,
    acceptedAnswers: accepted,
    explanation,
    options,
    // Se conserva la forma original para poder pintarlo con el mismo markup
    // que genera Practice.astro en build, vía practiceItemMarkup.ts.
    render: { kind: item.kind, data: item.data },
  };
}

/** Saca enunciado y respuesta de cada forma de ítem del sitio. */
function extract(item: BankItem): {
  prompt: string;
  expected: string;
  accepted: string[];
  explanation: string;
  options?: string[];
} {
  const d = item.data ?? {};
  switch (item.kind) {
    case 'choice':
      return {
        prompt: d.question ?? '',
        expected: d.options?.[d.answerIndex] ?? '',
        accepted: [d.options?.[d.answerIndex] ?? ''],
        explanation: d.explanation ?? '',
        options: d.options ?? [],
      };
    case 'fill-blank':
      return {
        prompt: d.sentence ?? '',
        expected: d.answer ?? '',
        accepted: [d.answer, ...(d.accepted ?? [])].filter(Boolean),
        explanation: d.hint ?? '',
      };
    case 'write':
      return {
        prompt: d.prompt ?? '',
        expected: d.answer ?? '',
        accepted: [d.answer, ...(d.accepted ?? [])].filter(Boolean),
        explanation: d.hint ?? '',
      };
    case 'order':
      return {
        prompt: d.translation ?? d.sentence ?? '',
        expected: d.sentence ?? '',
        accepted: [d.sentence].filter(Boolean),
        explanation: '',
      };
    case 'match':
      return {
        prompt: d.instructions ?? '',
        expected: (d.pairs ?? []).map((p: any) => `${p.left}=${p.right}`).join(', '),
        accepted: [],
        explanation: '',
      };
    default:
      return { prompt: '', expected: '', accepted: [], explanation: '' };
  }
}

/**
 * Plantillas del modo reparación.
 *
 * La idea del documento: si alguien pone el sujeto antes del verbo, no sirve
 * repetirle la misma frase, sirve hacerle producir la misma ESTRUCTURA con
 * contextos distintos hasta que el patrón quede. Por eso una plantilla es una
 * frase con un hueco y una lista de contextos que la rellenan.
 */
export interface RepairVariation {
  /** Con `kind: 'fill-blank'` (el defecto), la frase lleva `___`. Con
   *  `kind: 'order'`, es la frase completa y correcta a reconstruir. */
  sentence: string;
  answer: string;
  translation?: string;
  /** Ordenar palabras es el único formato que comprueba de verdad una
   *  habilidad de orden: un hueco en medio de la frase no obliga a colocar
   *  nada. Por eso una plantilla puede mezclar formatos. */
  kind?: 'fill-blank' | 'order';
}

export interface RepairTemplate {
  skillId: string;
  /** Explicación corta que se muestra antes, no una clase. */
  explanation: string;
  variations: RepairVariation[];
}

/**
 * Los DOS ejes de idioma de una plantilla.
 *
 * Una plantilla mezcla dos cosas que no dependen de lo mismo:
 *
 *   - `sentence` y `answer` son del idioma META (el alemán que se aprende).
 *     No cambian según quién lo estudie.
 *   - `explanation` y `translation` son del idioma del USUARIO. «Heute lerne
 *     ich Deutsch» se explica en español a un hispanohablante y en inglés a un
 *     angloparlante.
 *
 * REPAIR_TEMPLATES está indexado por `skillId`, que lleva el idioma meta
 * delante (`de.a1.…`), así que una sola entrada servía a es-de y a en-de por
 * igual: el curso inglés recibía la explicación en castellano.
 *
 * En vez de duplicar las 253 plantillas —con sus frases alemanas, que son
 * idénticas— se separa la GLOSA: solo los campos del usuario, por idioma. Es
 * la misma forma que `TSA`/`TSA_EN` en src/data/tsa.ts y que
 * `unitDescriptions` en el diccionario.
 */
export interface RepairGloss {
  explanation: string;
  /** Paralelo a `variations`, por índice. */
  translations: string[];
}

/**
 * Glosas por idioma de interfaz, para los que NO son el glosado por defecto.
 *
 * Una entrada aquí ENCIENDE el bucle de refuerzo de esa habilidad en ese
 * idioma: `repairTemplateFor()` devuelve la plantilla con estos textos y las
 * frases alemanas intactas. Sin entrada devuelve `null` y el bucle no se abre,
 * que es lo correcto mientras no haya nada que mostrar en el idioma de quien
 * estudia. No hay caída de un idioma a otro, nunca.
 *
 * `translations` va por ÍNDICE contra `variations` de la plantilla. Vacío es
 * válido y significa «todavía no»: la variación se pinta sin su línea de
 * traducción (los dos renderizadores la protegen con `if (data.translation)`),
 * no con la española.
 *
 * Estado: A1-C2 completo en inglés para `de.*` — 61 explicaciones (17 A1 +
 * 44 A2-C2, unidad U-02 del Gauntlet). Cubre todos los skillId `de.*` con
 * plantilla de refuerzo (`REPAIR_TEMPLATES`). No incluye `en.*`, `fr.*`,
 * `it.*` ni `pt.*`: esos targetLang no tienen curso con interfaz inglesa.
 */
export const REPAIR_GLOSSES: Record<string, Record<string, RepairGloss>> = {
  en: {
    // ── A1 ──────────────────────────────────────────────────────────────
    //
    // Traducción del `explanation` español de cada plantilla, sin añadir
    // reglas que el original no diga. Se conservan literalmente los términos y
    // ejemplos alemanes —der/die/das, sein, haben, W-Frage, las terminaciones,
    // las conjugaciones— porque son lo que se está enseñando, no envoltorio.
    //
    // En `question.words` el español glosa cada W-Frage con una palabra
    // (wo = dónde, woher = de dónde, wohin = adónde). El inglés necesita dos
    // para las dos últimas (where from, where to); es la misma distinción del
    // original, dicha como se dice en inglés, no una regla nueva.
    'de.a1.wordorder.time-verb-subject': {
      // El español lleva **negrita** aquí, y los dos consumidores pintan con
      // textContent, así que los asteriscos saldrían literales. No se copian.
      explanation:
        'In German the verb is ALWAYS in second position. If the sentence starts with the time, the verb stays second and the subject moves behind it: Heute trinke ich Kaffee.',
      translations: [
        'Today I learn German.',
        'Today I drink coffee.',
        'Tomorrow I go to work.',
        'Afterwards I do sport.',
        'On Monday I visit my family.',
        'Now I am reading a book.',
      ],
    },
    'de.a1.wordorder.basic': {
      explanation:
        'The conjugated verb takes the second position in the sentence. What comes first can change; the verb does not move.',
      translations: [
        'I learn German every day.',
        'My sister lives in Berlin.',
        'At the weekend we go to the cinema.',
        'The shop opens at eight.',
        'In summer I always go to Spain.',
        'My parents work in Hamburg.',
      ],
    },
    'de.a1.article.der-die-das': {
      explanation:
        'The article goes with the noun, not with its meaning: you learn them together, as a single word.',
      translations: [
        'The man is tall.',
        'The woman works here.',
        'The child plays outside.',
        'The table is new.',
        'The house is old.',
        'The newspaper is here.',
      ],
    },
    'de.a1.article.der': {
      explanation:
        'Masculine: male people, days, months, seasons, compass points and the endings -ig, -ismus, -ich, -ling. Watch out for the two exceptions that break their own categories: die Nacht and das Bier.',
      translations: [
        'Monday is free.',
        'Winter is cold.',
        'Honey is sweet.',
        'The night is long. (exception: the other times of day are der)',
        'The carpet is old.',
        'The beer is cold. (exception: the other alcoholic drinks are der)',
        'The journalist writes.',
        'The south is warm.',
      ],
    },
    'de.a1.article.die': {
      explanation:
        'Feminine: female people and the most reliable endings in the language — -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -ik, -in. A final -e leans feminine, but der Name and der Käse are exceptions.',
      translations: [
        'The newspaper is new.',
        'Freedom is important.',
        'The teacher explains a lot.',
        'The music is loud.',
        'The university is big.',
        'The name is difficult. (exception: -e is usually feminine)',
        'The bakery opens early.',
        'The nation is celebrating today.',
      ],
    },
    'de.a1.article.das': {
      explanation:
        'Neuter: the diminutives -chen and -lein (100% certain, even when they refer to people), -um, -nis, -ment, international loanwords and infinitives used as nouns.',
      translations: [
        'The girl is reading a book.',
        'The bread roll is fresh.',
        'The centre is modern.',
        'The result is good.',
        'Marketing works.',
        'The butterfly is beautiful. (German -ling, not the English -ing)',
        'Life is beautiful.',
        'The hotel is in the centre.',
      ],
    },
    'de.a1.question.words': {
      explanation:
        'Each W-Frage asks for a different piece of information: wer (who), was (what), wo (where), woher (where from), wohin (where to), wann (when), wie (how) and warum (why).',
      translations: [
        'What is your name?',
        'Where do you come from?',
        'Where do you live?',
        'Who is that?',
        'When does the course begin?',
        'What are you doing here?',
        'Why are you learning German?',
        'Where are you going to?',
      ],
    },
    'de.a1.wordorder.questions': {
      explanation:
        'In W- questions the order is question word + verb + subject. In yes/no questions the verb goes straight to the front.',
      translations: [
        'When does the course begin?',
        'Where do you come from?',
        'Do you speak German?',
        'Where does your family live?',
        'Do you have time today?',
        'What are you doing at the weekend?',
      ],
    },
    'de.a1.verb.present-regular': {
      explanation:
        'Regular present: drop the -en from the infinitive and add the ending for the person — ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
      translations: [
        'I learn German.',
        'You live in Berlin.',
        'He plays football.',
        'We drink coffee.',
        'You work a lot.',
        'The children go home.',
        'My mother likes cooking.',
        'You learn every day.',
      ],
    },
    'de.a1.verb.present-irregular': {
      explanation:
        'Some verbs change their vowel ONLY in du and er/sie/es: e→i (sprechen → du sprichst), e→ie (lesen → du liest) and a→ä (fahren → du fährst). The other persons are regular.',
      translations: [
        'I drive, you drive.',
        'I eat, he eats bread.',
        'I read, she reads a book.',
        'I speak, you speak German.',
        'I sleep, he sleeps a lot.',
        'I take, you take the bus.',
        'I give, she gives me the book.',
        'We run, he runs fast.',
      ],
    },
    'de.a1.verb.sein': {
      explanation:
        'sein is irregular and you have to know it by heart: ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.',
      translations: [
        'I am tired.',
        'You are very kind.',
        'He is my brother.',
        'We are from Spain.',
        'You are on time.',
        'This is my family.',
        'The children are in the garden.',
        'Are you a teacher?',
      ],
    },
    'de.a1.verb.haben': {
      explanation:
        'haben is irregular too: ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben. Only du and er/sie/es lose the -b-.',
      translations: [
        'I have a brother.',
        'You have time.',
        'He is hungry.',
        'We have a flat.',
        'You have a lot of books.',
        'My sister has a dog.',
        'The neighbours have two children.',
        'Are you thirsty?',
      ],
    },
    'de.a1.pronoun.personal': {
      explanation:
        'The pronoun follows the GENDER of the word, not whether it is a person or a thing: der Tisch → er, die Zeitung → sie, das Kind → es.',
      translations: [
        'Anna is tired. She is sleeping.',
        'The table is new. It is big. (der → er, even though it is a thing)',
        'The child is playing. It is happy.',
        'My brother and I are learning German.',
        'The children are eating. They are hungry.',
        'The newspaper is old. It is on the table. (die → sie)',
        'Peter, you are late.',
        'Mr Müller, you are very kind.',
      ],
    },
    'de.a1.negation.nicht-kein': {
      explanation:
        'kein negates nouns that take an indefinite article or none at all (kein Auto, keine Zeit). nicht negates everything else: verbs, adjectives and nouns with a definite article or a possessive.',
      translations: [
        'I have no time.',
        'That is not my car.',
        'He has no dog.',
        'I do not understand you.',
        'We do not drink beer.',
        'The soup is not warm.',
        'She has no siblings.',
        'Today I am not working.',
      ],
    },
    'de.a1.noun.plural': {
      explanation:
        'The German plural has five routes (-e, -er, -(e)n, -s or no change) and sometimes an Umlaut. What never changes is the article: in the plural it is always die.',
      translations: [
        'the table → the tables',
        'the child → the children',
        'the newspaper → the newspapers',
        'the car → the cars',
        'the girl → the girls (no change)',
        'the chair → the chairs (with Umlaut)',
        'the woman → the women',
        'the teacher → the teachers (no change)',
      ],
    },
    'de.a1.verb.imperative': {
      explanation:
        'The du imperative goes without the pronoun and without the -st (du sprichst → Sprich!). The ihr one is the same as the present (Sprecht!) and the Sie one is infinitive + Sie (Sprechen Sie!).',
      translations: [
        'Speak slowly!',
        'Help me, please!',
        'Wait here!',
        'Speak louder, please!',
        'Please take a seat!',
        'Open the window!',
        'Be quiet!',
        'Please help me!',
      ],
    },
    'de.a1.preposition.place-time': {
      explanation:
        'For time: um with the hour (um acht), am with the day (am Montag) and im with the month or season (im Sommer). For place: in a city or country, auf on top of something, an next to something and zu/zum towards someone.',
      translations: [
        'The course begins at eight.',
        'On Monday I have the day off.',
        'In summer I go to Italy.',
        'I live in Berlin.',
        'The book is on the table.',
        'I am going to the doctor.',
        'We are meeting at the station.',
        'At the weekend I sleep late.',
      ],
    },

    // ── A2 ──────────────────────────────────────────────────────────────
    'de.a2.verb.perfekt': {
      explanation:
        'The Perfekt is built with haben or sein + participle. Verbs of movement (gehen, fahren, kommen) and change of state (aufstehen, bleiben, werden) take sein; everything else takes haben.',
      translations: [
        'I ate pizza yesterday.',
        'He went to Berlin. (movement → sein)',
        'We watched a film.',
        'She got up at eight. (change of state → sein)',
        'I stayed at home. (bleiben takes sein even without movement)',
        'You have worked a lot.',
        'The children went to the cinema.',
        'You (plural) have read the book.',
      ],
    },
    'de.a2.verb.participle': {
      explanation:
        'The regular participle is ge- + stem + -t (machen → gemacht) and the irregular one is ge- + stem + -en (lesen → gelesen). Two exceptions people always forget: verbs ending in -ieren drop the ge- (studiert), and in separable verbs the ge- goes in the middle (eingekauft).',
      translations: [
        'to do → I have done',
        'to read → I have read',
        'to work → I have worked',
        'to travel → I have travelled',
        'to study → I have studied (-ieren verbs drop the ge-)',
        'to shop → I have shopped (the ge- goes in the middle)',
        'to drink → I have drunk',
        'to understand → I have understood (inseparable prefix: no ge-)',
      ],
    },
    'de.a2.verb.modal': {
      explanation:
        'Modal verbs are irregular in the singular: ich and er/sie/es take no ending and usually change the vowel (ich kann, ich muss, ich will). The plural is regular.',
      translations: [
        'I can swim well. (können)',
        'You have to work today. (müssen)',
        'He wants to go to the cinema. (wollen)',
        'We are not allowed to smoke here. (dürfen)',
        'You (plural) should study more. (sollen)',
        'I would like a coffee, please. (möchten)',
        'The child cannot read yet. (können)',
        'The students have to study a lot. (müssen)',
      ],
    },
    'de.a2.wordorder.verb-final': {
      explanation:
        "When there are two verbs, the conjugated one stays in second position and the other — infinitive or participle — goes to the END of the sentence. It's German's 'sandwich' structure.",
      translations: [
        "I can't come today.",
        'We have watched a film.',
        'He has to get up early tomorrow.',
        'I ate pizza yesterday.',
        'She wants to go to Berlin.',
        'I would like to drink a coffee.',
      ],
    },
    'de.a2.verb.separable': {
      explanation:
        'In the present tense the prefix splits off from the verb and jumps to the end of the sentence: aufstehen → ich stehe um sieben auf. It joins back together in the infinitive and the participle.',
      translations: [
        'I get up at seven. (aufstehen)',
        'We do the shopping at the supermarket. (einkaufen)',
        'The train arrives at ten. (ankommen)',
        'Call me later! (anrufen)',
        'Will you open the window, please? (aufmachen)',
        'She likes watching TV. (fernsehen)',
        'When does the film start? (anfangen)',
        "I'm moving house tomorrow. (umziehen)",
      ],
    },
    'de.a2.adjective.comparative': {
      explanation:
        'Comparative: adjective + -er (schnell → schneller). Superlative: am + adjective + -sten (am schnellsten). Short adjectives often add an Umlaut (groß → größer), and there are four irregulars: gut → besser, viel → mehr, gern → lieber, hoch → höher.',
      translations: [
        'Anna is faster than Peter. (schnell)',
        'Berlin is bigger than Munich. (groß)',
        'That is the best film. (gut)',
        'I prefer coffee to tea. (gern)',
        'He runs the fastest. (schnell)',
        "Today it's warmer than yesterday. (warm)",
        'The car is more expensive than the bike. (teuer)',
        'She has more time than I do. (viel)',
      ],
    },
    'de.a2.case.akkusativ': {
      explanation:
        "In the Akkusativ only the masculine changes: der → den, ein → einen. Feminine, neuter and plural stay the same. It's the best news about German cases.",
      translations: [
        'I see the man. (der)',
        "She buys the newspaper. (the feminine doesn't change)",
        'We have the car. (das)',
        'He is looking for a key. (ein)',
        'I need the chair. (der)',
        'Are you drinking the coffee? (der)',
        'She is reading the book. (das)',
        'I know the teacher. (der)',
      ],
    },
    'de.a2.case.dativ': {
      explanation:
        'In the Dativ all three change: der → dem, die → der, das → dem, and the plural die → den (the noun also adds an -n). It is required by the indirect object and by verbs like helfen, danken and gehören.',
      translations: [
        'I give the book to the man. (der)',
        'She helps the woman. (die)',
        'We thank the child. (das)',
        'He is talking with the teacher. (die)',
        'The book belongs to the student. (der)',
        'I go by bus. (der)',
        'She writes a letter to the children. (die, plural)',
        'After work I go home. (die)',
      ],
    },
    'de.a2.preposition.fixed': {
      explanation:
        "You don't work these out, you memorise them. Always Akkusativ: für, durch, gegen, ohne, um. Always Dativ: aus, bei, mit, nach, seit, von, zu.",
      translations: [
        'The present is for the father. (der)',
        'I travel by train. (der)',
        'We go for a walk without the dog. (der)',
        'She comes from Switzerland. (die)',
        'After the course we have coffee. (der)',
        'He works at the company. (die)',
        'The book is from the teacher. (der)',
        'I walk through the park. (der)',
      ],
    },
    'de.a2.preposition.wechsel': {
      explanation:
        'The nine two-way prepositions are decided with a question: wohin? (movement towards a place) takes Akkusativ; wo? (something is staying in a place) takes Dativ.',
      translations: [
        "I'm going into the park. (der, movement → wohin, Akkusativ)",
        'I am in the park. (der, staying → wo, Dativ)',
        'The book is lying on the table. (der, staying)',
        "I'm putting the book on the table. (der, movement)",
        "We're hanging the picture on the wall. (die, movement)",
        'The picture is hanging on the wall. (die, staying)',
        'The cat jumps under the bed. (das, movement)',
        'The cat sleeps under the bed. (das, staying)',
      ],
    },
    'de.a2.verb.reflexive': {
      explanation:
        "The reflexive pronoun changes with the person: mich, dich, sich, uns, euch, sich. Only third person and the formal 'Sie' use sich, which is the one people usually memorise.",
      translations: [
        "I'm looking forward to the weekend.",
        'He is interested in music.',
        "We're meeting at eight.",
        'You (plural) sit down on the sofa.',
        'They remember the film.',
        'I get dressed quickly.',
        'How are you feeling today?',
        'The child washes itself alone.',
      ],
    },
    'de.a2.pronoun.akkusativ': {
      explanation:
        'The Akkusativ pronouns are mich, dich, ihn, sie, es, uns, euch, sie/Sie. The trickiest one is ihn: der Mann → ihn, because the pronoun follows the gender of the noun.',
      translations: [
        'Do you know Peter? — Yes, I know him.',
        'Do you see Anna? — Yes, I see her.',
        "Where is the book? I'm looking for it.",
        'Call me, please! (me)',
        "I'm visiting you tomorrow. (you)",
        'The teacher asks us. (us)',
        "I don't understand you (plural). (you)",
        "The children? I'll pick them up at three.",
      ],
    },
    'de.a2.pronoun.possessive': {
      explanation:
        'The possessive behaves like ein: no ending in the masculine and neuter nominative (mein Bruder, mein Auto), with -e in the feminine and plural (meine Schwester), and with -en in the masculine Akkusativ (meinen Vater).',
      translations: [
        'This is my brother. (my)',
        'This is my sister. (my)',
        'I see your father. (your, Akkusativ)',
        'Where is his car? (his)',
        "I'm travelling with my mother. (my, Dativ)",
        'These are our children. (our)',
        'She loves her dog. (her, Akkusativ)',
        "What's your (plural) teacher called? (your)",
      ],
    },
    'de.a2.time.past-future': {
      explanation:
        "The Perfekt for the past and the present tense for the future are enough for everyday German: 'Morgen fahre ich nach Berlin' is future even though the verb is in the present. It's the time expression that marks the tense, not the verb form.",
      translations: [
        'Yesterday I studied German. (yesterday)',
        "Tomorrow I'm going to Berlin. (tomorrow)",
        "Next week I'm visiting my family. (besuchen)",
        'Last summer we were in Italy. (sein)',
        'Last year I started German. (last year)',
        'Last week I was ill. (last week)',
        'The course starts in two days. (beginnen)',
        "Tonight I'm watching a film. (sehen)",
      ],
    },

    // ── B1 ──────────────────────────────────────────────────────────────
    'de.b1.wordorder.subordinate': {
      explanation:
        "Every subordinating conjunction (weil, dass, obwohl, wenn) sends the conjugated verb to the END of its clause. If there are two verbs, the conjugated one goes last of all: '…weil sie arbeiten muss'.",
      translations: [
        "I'm staying home because I'm ill.",
        "He says that he's coming tomorrow.",
        "Although it's raining, we're going for a walk.",
        'When I have time, I read a book.',
        "I know that you're right.",
        "She isn't coming because she has to work.",
      ],
    },
    'de.b1.conjunction.subordinating': {
      explanation:
        "weil = because (the cause), dass = that (the content), obwohl = although (the contrast), wenn = when or if (the condition). All four send the verb to the end; watch out for denn, which also means 'because' but does NOT send it there.",
      translations: [
        "I'm learning German because I want to work in Berlin.",
        "I believe that he's right.",
        "Although it's raining, we're going for a walk.",
        "When I have time, I'll call you.",
        "She's tired because she's worked a lot.",
        "It's a shame that you can't come.",
        'Although he is ill, he goes to work.',
        "When you're ready, let me know.",
      ],
    },
    'de.b1.verb.praeteritum': {
      explanation:
        "The Präteritum is the past tense of books and the news, but sein, haben and the modal verbs also use it in speech. Regular verbs: stem + -te (machen → machte). Irregular verbs: they change the vowel and don't take -te (gehen → ging).",
      translations: [
        'Yesterday I was ill. (sein)',
        'We had no time. (haben)',
        'He went home. (gehen)',
        'She read the whole book. (lesen)',
        "I couldn't do that. (können)",
        'The child did the task. (machen)',
        'We travelled to Berlin. (fahren)',
        'He wrote me a letter. (schreiben)',
      ],
    },
    'de.b1.clause.relative': {
      explanation:
        'The relative pronoun takes its GENDER from the noun it refers to, but its CASE from its function inside the clause: der Mann, der hier arbeitet (subject) versus der Mann, den ich sehe (object).',
      translations: [
        "That's the man who works here. (subject)",
        "That's the man I saw yesterday. (object → Akkusativ)",
        "That's the woman who helped me.",
        "That's the book I'm reading right now.",
        "That's the friend I gave the book to. (Dativ)",
        'Do you know the people standing over there?',
        "That's the city I live in.",
        "That's the car that belongs to my brother.",
      ],
    },
    'de.b1.clause.indirect-question': {
      explanation:
        "An indirect question loses the inversion and sends the verb to the end. If the direct question was a yes/no question, it's introduced with ob; if it had a W-word, that same word acts as the conjunction.",
      translations: [
        "Do you know if he's coming today? (yes/no)",
        "I don't know where he lives. (where)",
        'Can you tell me when the train leaves? (when)',
        'She is asking whether we have time. (yes/no)',
        'Do you know who the book belongs to? (whom)',
        'He wants to know what your name is. (how)',
        'I have no idea why he did that. (why)',
        "Please tell me what you're doing at the weekend. (what)",
      ],
    },
    'de.b1.clause.final': {
      explanation:
        "um…zu when the subject is the SAME in both parts; damit when it changes. 'Ich lerne, um zu arbeiten' (I and I) versus 'Ich spreche langsam, damit du mich verstehst' (I and you).",
      translations: [
        "I'm learning German (in order) to work in Berlin. (same subject)",
        'I speak slowly so that you understand me. (subject changes)',
        'She leaves early to be on time.',
        'He explains it again so that everyone understands it.',
        "We're saving money to go on a trip.",
        "I'm writing it down so that I don't forget it.",
        "She's calling to arrange an appointment.",
        "I'm opening the window so that it isn't so warm.",
      ],
    },
    'de.b1.case.genitiv': {
      explanation:
        "The Genitiv is formal possession. Masculine and neuter: des + an -(e)s on the noun (des Mannes). Feminine and plural: der. In speech it's almost always replaced by von + Dativ.",
      translations: [
        "The man's car is new. (der Mann)",
        'I like the colour of the house. (das Haus)',
        'The end of the story was sad. (die Geschichte)',
        "People's opinion is important. (die Leute)",
        'Despite the rain I go for a walk. (der Regen)',
        'During the week I work. (die Woche)',
        "Because of the weather we're staying home. (das Wetter)",
        "That's the boss's office. (die Chefin)",
      ],
    },
    'de.b1.adjective.declension': {
      explanation:
        'The ending depends on whether the article already marks the gender. With der/die/das it is already marked, so the adjective relaxes (-e or -en); with ein/kein/mein the adjective has to mark it itself: ein guter Mann, ein gutes Kind.',
      translations: [
        'The good man is coming. (gut)',
        "A good man is coming. (ein doesn't mark the masculine: the adjective does)",
        'The small child is playing. (klein)',
        'A small child is playing. (klein)',
        'I see the big dog. (groß)',
        'She has a nice flat. (schön)',
        'We live in an old house. (alt)',
        'The new books are expensive. (neu)',
      ],
    },
    'de.b1.verb.konjunktiv2': {
      explanation:
        'wäre, hätte and könnte are the polite version of sein, haben and können. They are not past tense: they are used to make requests without sounding blunt, and to talk about the hypothetical.',
      translations: [
        'Would you be so kind as to help me? (sein)',
        'Could I have the bill, please? (haben)',
        'Could you help me, please? (können)',
        'That would be very kind. (sein)',
        'I would like a room with a view. (haben)',
        'Could you help me for a moment? (können)',
        'It would be nice if you came. (sein)',
        'We would like to have booked. (haben)',
      ],
    },
    'de.b1.verb.konjunktiv2-wuerde': {
      explanation:
        'For almost all verbs the Konjunktiv II is built with würde + infinitive at the end. Only sein, haben and the modal verbs have their own form (wäre, hätte, könnte); for everything else, würde.',
      translations: [
        'I would be glad about a solution.',
        'Would you give me an answer, please?',
        'We would like to get another room.',
        'Would you do that for me?',
        'He would never say such a thing.',
        'I would rather come tomorrow.',
        'The guests would be very pleased.',
        'Would you (plural) help me, please?',
      ],
    },
    'de.b1.verb.perfekt-zustand': {
      explanation:
        "haben + participle tells the ACTION: 'ich habe das Fenster geöffnet'. sein + participle describes the resulting STATE: 'das Fenster ist geöffnet'. The form is almost the same; what changes is what you're talking about.",
      translations: [
        'I have opened the window. (the action)',
        'The window is open. (the state)',
        'We have solved the problem. (the action)',
        'The problem is solved. (the state)',
        'The waiter has reserved the table. (the action)',
        'The table is reserved. (the state)',
        'She has closed the door. (the action)',
        'The door is closed. (the state)',
      ],
    },
    'de.b1.adverb.direction': {
      explanation:
        "hin = away (the movement moves away from the speaker), her = towards (it comes closer). And da- + preposition replaces 'preposition + that': dahinter is 'behind that'. If the preposition begins with a vowel, an -r- goes in between: darüber, darunter.",
      translations: [
        "Come in! It's warm in here. (the speaker is inside)",
        "Go in! I'll wait outside. (the speaker is outside)",
        "I'm going up the stairs. (going up, away from the speaker)",
        'The house is beautiful, the garden is behind it. (behind that)',
        "There's a picture hanging above it. (above that)",
        'The shoes are underneath it. (below that)',
        "Come over here! I'm on this side. (towards this side)",
        'Put the bag next to it. (next to that)',
      ],
    },
    'de.b1.verb.with-preposition': {
      explanation:
        "Each verb is paired with a fixed preposition, and you have to memorise the whole pair: warten auf, denken an, sich freuen über, sich interessieren für, Angst haben vor. The preposition can't be guessed from its Spanish or English equivalent.",
      translations: [
        "I'm waiting for the bus.",
        'Are you thinking of me?',
        "She's happy about the present.",
        'He is interested in music.',
        "I'm talking to my boss.",
        "We're hoping for good weather.",
        "She's afraid of dogs.",
        'I thank you for your help.',
      ],
    },

    // ── B2 ──────────────────────────────────────────────────────────────
    'de.b2.verb.futur': {
      explanation:
        'Futur I: werden + infinitive at the end. Futur II: werden + participle + haben/sein, used to guess that something has already happened. In everyday speech the future is expressed with the present tense; Futur I is mainly used for promises and predictions.',
      translations: [
        'I will call you tomorrow.',
        'Will you help me?',
        'It will rain tomorrow.',
        'We will move house next year.',
        'She will surely manage it.',
        'You (plural) will certainly be pleased.',
        'He will have forgotten the appointment. (Futur II)',
        'She will already have gone home. (Futur II)',
      ],
    },
    'de.b2.clause.conditional-irreal': {
      explanation:
        "The unreal conditional takes Konjunktiv II in BOTH parts: 'Wenn ich Zeit hätte, würde ich kommen'. For something that can no longer be changed, it's built with hätte or wäre + participle: 'Wenn ich Zeit gehabt hätte, wäre ich gekommen'.",
      translations: [
        'If I had time, I would come. (haben)',
        'If I were rich, I would travel a lot. (sein)',
        'If you had come earlier, you would have met him. (sein)',
        'If we had more money, we would buy a house. (haben)',
        'I would help you if I could. (werden)',
        "If I had known that, I wouldn't have said anything. (haben)",
        "In your place I wouldn't do that. (werden)",
        "If he weren't ill, he would have come. (sein)",
      ],
    },
    'de.b2.voice.passive': {
      explanation:
        "The passive is built with werden + participle at the end: 'Das Haus wird gebaut'. In the past, wurde; in the Perfekt, ist + participle + worden. Whoever does the action, if mentioned, is introduced with von.",
      translations: [
        'The house is being built right now.',
        'The letters are written every day.',
        'The car was repaired yesterday. (past)',
        'The windows were cleaned last week. (past)',
        'The contract was signed yesterday. (Perfekt)',
        'There is no smoking here.',
        'The problem is solved by the technicians.',
        'The invoice was already paid. (past)',
      ],
    },
    'de.b2.voice.zustandspassiv': {
      explanation:
        "werden + participle is the PROCESS (das Fenster wird geöffnet: it is being opened); sein + participle is the resulting STATE (das Fenster ist geöffnet: it is open). The sentence looks similar; what changes is what's being talked about.",
      translations: [
        'The shop is opened at eight. (the process)',
        'The shop is open now. (the state)',
        'The letter is being written right now. (the process)',
        'The letter is already written. (the state)',
        'The door is locked. (the state)',
        'The door is locked every evening. (the process)',
        'The food is already prepared. (the state)',
        'The food is being prepared right now. (the process)',
      ],
    },
    'de.b2.connector.discourse': {
      explanation:
        "deshalb, deswegen, trotzdem and allerdings are NOT subordinating: they come first and the verb stays second. 'Es regnet. Deshalb bleibe ich zu Hause' — never 'deshalb ich bleibe'.",
      translations: [
        "It's raining. That's why I'm staying home. (deshalb = that's why)",
        "He studied a lot. That's why he passed. (deswegen = that's why)",
        'It was cold. Even so, we went for a walk. (trotzdem = even so)',
        'The hotel was good. However, it was too expensive. (allerdings = however)',
        "I have no time. Even so, I'll help you. (trotzdem)",
        "She's ill. That's why she isn't coming. (deshalb)",
        'First we eat. Afterwards we go to the cinema. (danach = afterwards)',
        "The train was delayed. That's why I was late. (deswegen)",
      ],
    },
    'de.b2.conjunction.double': {
      explanation:
        'They come in pairs, and both halves have to be there: sowohl…als auch (both… and), entweder…oder (either… or), weder…noch (neither… nor), je…desto (the more… the more), nicht nur…sondern auch (not only… but also).',
      translations: [
        'Both Anna and Peter are coming.',
        'Both Anna and Peter are coming.',
        'Either we go to the cinema or we stay home.',
        'He speaks neither German nor English.',
        'The more I study, the better I understand.',
        'The more I study, the better I understand.',
        'She is not only clever, but also nice.',
        'Neither he nor she called.',
      ],
    },
    'de.b2.preposition.genitiv': {
      explanation:
        'trotz, wegen, während, aufgrund, statt and innerhalb take the Genitiv: des in the masculine and neuter, der in the feminine and plural.',
      translations: [
        "Despite the rain we're going out. (der Regen)",
        "Because of the weather we're staying here. (das Wetter)",
        'During the week I work a lot. (die Woche)',
        'Because of the strike, no train is running. (der Streik)',
        "Instead of the car I'll take the bike. (das Auto)",
        'Within the city the speed limit is 50. (die Stadt)',
        'During the holidays I read a lot. (die Ferien, plural)',
        'Despite the problems it was nice. (die Probleme, plural)',
      ],
    },

    // ── C1 ──────────────────────────────────────────────────────────────
    'de.c1.verb.konjunktiv1': {
      explanation:
        "Konjunktiv I marks that you're quoting someone without vouching for what they say: 'Er sagt, er sei krank'. It's formed with the infinitive stem + -e (sei, habe, komme); when it would coincide with the indicative, Konjunktiv II is used instead (hätten instead of haben).",
      translations: [
        'He says he is ill. (sein)',
        'She claims she has no time. (haben)',
        'The minister states that he knew nothing. (haben)',
        'They say the weather will improve. (werden)',
        "She says she's coming tomorrow. (kommen)",
        'He thinks that prices have risen. (sein)',
        'The newspaper writes that the company is making losses. (machen)',
        'They say they have no time. (haben would coincide with the indicative → Konjunktiv II)',
      ],
    },
    'de.c1.verb.modal-subjective': {
      explanation:
        "Modal verbs can also express how certain you are: müssen = almost certain, dürfte = probable, können/könnte = possible, wollen = he claims it (and you doubt it), sollen = it's said / rumoured.",
      translations: [
        'He must be ill, he looks bad. (almost certain)',
        "That's probably around 20 euros. (probable)",
        "She might be right, I'm not sure. (possible)",
        'He claims to be a millionaire. (he says so himself)',
        "The restaurant is said to be very good. (it's rumoured)",
        'She must already be home, the light is on. (almost certain)',
        'That might have been a mistake. (possible)',
        'He is said to have broken the record. (it’s rumoured)',
      ],
    },
    'de.c1.construction.participial': {
      explanation:
        "The participle is placed before the noun and declined like an adjective: 'die spielenden Kinder' (Partizip I, ongoing action), 'das gelesene Buch' (Partizip II, finished action with a passive sense).",
      translations: [
        'the children who are playing (spielen, Partizip I)',
        'the book that has been read (lesen, Partizip II)',
        'the arriving train (ankommen, Partizip I)',
        'the closed door (schließen, Partizip II)',
        'a growing problem (wachsen, Partizip I)',
        'the expected results (erwarten, Partizip II)',
        'the sleeping man (schlafen, Partizip I)',
        'the question that was asked (stellen, Partizip II)',
      ],
    },
    'de.c1.construction.funktionsverb': {
      explanation:
        "These are fixed verb + noun pairs that replace a simple verb: 'in Frage stellen' (to question), 'zur Verfügung stehen' (to be available). The verb loses its own meaning, and the noun carries it instead.",
      translations: [
        'I question that. (to question)',
        'The documents are available to you. (to be available)',
        'We are referring to the results. (to refer to)',
        'He brings up the proposal. (to bring up)',
        'The project is coming to an end. (to come to an end)',
        'She casts doubt on the statement. (to cast doubt on)',
        'We put the plan into action. (to put into action)',
        'The matter falls into oblivion. (to fall into oblivion)',
      ],
    },
    'de.c1.style.nominal': {
      explanation:
        "The nominal style turns the verb into a noun and the conjunction into a preposition: 'Weil es regnete, blieben wir' → 'Wegen des Regens blieben wir'. It's the register of formal texts.",
      translations: [
        'because it was raining → because of the rain',
        'after he had arrived → after his arrival',
        'before we leave → before departure',
        'while he was studying → during his studies',
        'although there were problems → despite the problems',
        "if it's necessary → if needed",
        'because she was ill → because of her illness',
        'since he has worked here → since he started working',
      ],
    },
    'de.c1.connector.causal': {
      explanation:
        "weil answers the question 'why?' and sends the verb to the end; denn coordinates and leaves the verb second; da presents a cause that's already known and usually comes first; zumal adds a weighty extra reason.",
      translations: [
        "I'm staying home because I'm ill. (subordinate)",
        "I'm staying home, for I'm ill. (coordinating)",
        "Since it's already late, we're going home. (known cause)",
        'We should go, especially since the weather is getting bad. (weighty reason)',
        'He did not come because he had no time.',
        'Since you are ill, stay in bed.',
        "I'll take the bike, for the car is broken.",
        'The project is worthwhile, especially since the costs are low.',
      ],
    },
    'de.c1.wordformation.affixes': {
      explanation:
        "Productive affixes multiply your vocabulary without memorising new words: un- negates, -bar forms adjectives of possibility, -lich forms adjectives, -ung and -heit form nouns, -los means 'without something'.",
      translations: [
        'possible → impossible',
        'to read → readable',
        'child → childhood',
        'hope → hopeless',
        'to form/educate → education',
        'friend → friendly',
        'satisfied → dissatisfied',
        'to drink → drinkable',
      ],
    },
    'de.c1.preposition.academic': {
      explanation:
        'Academic register has its own set of prepositions: anhand (on the basis of), hinsichtlich (with regard to), bezüglich (regarding), gemäß (according to), infolge (as a result of), im Hinblick auf (with a view to).',
      translations: [
        'On the basis of the results, it can be said that… (on the basis of)',
        'With regard to the costs, there are concerns. (with regard to)',
        'Regarding your enquiry, we would like to inform you… (regarding)',
        'According to the regulations, that is forbidden. (according to)',
        'As a result of the strike, classes were cancelled. (as a result of)',
        'With a view to the future, that is important. (with a view to)',
        'According to the study, the number keeps rising. (according to)',
        'On the basis of this data, the author argues. (on the basis of)',
      ],
    },

    // ── C2 ──────────────────────────────────────────────────────────────
    'de.c2.particle.modal': {
      explanation:
        'Modal particles are not translated word for word, they add colour: doch insists or contradicts, mal softens a request, ja treats something as already known between speakers, wohl marks a supposition, denn shows interest in a question, and halt sounds like resignation.',
      translations: [
        'Oh, come here! (insistence)',
        'Go on, open the window. (softens the request)',
        "Well, that's obvious! (we both know that)",
        "He's probably ill. (I suppose)",
        'So what are you doing here? (interest)',
        "That's just how it is. (resignation)",
        'Just tell the truth already! (insistence)',
        "So what's your name? (interest)",
      ],
    },
    'de.c2.idiom.prepositional': {
      explanation:
        "Fixed expressions where the preposition can't be worked out from anything: auf Anhieb (at the first attempt), im Großen und Ganzen (on the whole), unter Umständen (depending on the circumstances), von Haus aus (by training/originally). You memorise them whole.",
      translations: [
        'It worked at the first attempt. (at the first attempt)',
        'On the whole it was good. (on the whole)',
        'Depending on the circumstances, I might come later. (depending on the circumstances)',
        'He is a musician by training. (by training)',
        "In any case I'll call. (in any case)",
        "That's out of the question!",
        "The solution is obvious. (it's obvious)",
        'He took that to heart.',
      ],
    },
  },
  de: {
    "es.a1.animales": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Tiere. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.articulos-genero": {
      "explanation": "Wiederhole in Ruhe: Artikel und Genus (el/la, un/una). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.casa": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: das Zuhause. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.compras": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Einkaufen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.familia": {
      "explanation": "Wiederhole in Ruhe: La familia. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.hora": {
      "explanation": "Wiederhole in Ruhe: Uhrzeit (la hora): es la una / son las dos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.imperativo": {
      "explanation": "Wiederhole in Ruhe: Der Imperativ (bejaht). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.negacion": {
      "explanation": "Wiederhole in Ruhe: La negación. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.numeros": {
      "explanation": "Wiederhole in Ruhe: Kardinalzahlen (números cardinales) 0-100. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.plural": {
      "explanation": "Wiederhole in Ruhe: Die Pluralbildung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.posesivos": {
      "explanation": "Wiederhole in Ruhe: Los posesivos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.preguntas": {
      "explanation": "Wiederhole in Ruhe: Fragebildung im Spanischen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.presente-indicativo": {
      "explanation": "Wiederhole in Ruhe: Präsens (presente de indicativo) der regelmäßigen Verben. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.pronombres-personales": {
      "explanation": "Wiederhole in Ruhe: Personalpronomen und Pro-Drop. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.saludos": {
      "explanation": "Wiederhole in Ruhe: Begrüßungen und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.ser-estar": {
      "explanation": "Wiederhole in Ruhe: Ser vs. estar. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.tiempo-libre": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Freizeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a1.trabajo-cotidiano": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Arbeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.ayer-y-manana": {
      "explanation": "Wiederhole in Ruhe: Vokabular: ayer und mañana (Zeitausdrücke). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.comida": {
      "explanation": "Wiederhole in Ruhe: Vocabulario: comida y restaurante. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.comparativo-superlativo": {
      "explanation": "Wiederhole in Ruhe: Comparativo y superlativo (más...que, el/la más...de). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.dinero": {
      "explanation": "Wiederhole in Ruhe: Vokabular: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.futuro-proximo": {
      "explanation": "Wiederhole in Ruhe: Futuro próximo (ir a + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.hacer-planes": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Pläne machen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.hay-que": {
      "explanation": "Wiederhole in Ruhe: Expresiones impersonales (hay que, es necesario). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.medico": {
      "explanation": "Wiederhole in Ruhe: Vokabular: der Arztbesuch. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.por-telefono": {
      "explanation": "Wiederhole in Ruhe: Vokabular: am Telefon sprechen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.posicion-adjetivos": {
      "explanation": "Wiederhole in Ruhe: Posición de los adjetivos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.preposiciones-lugar-tiempo": {
      "explanation": "Wiederhole in Ruhe: Präpositionen: Ort und Zeit (en, a, de, para, con, sobre, durante). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.preterito-indefinido": {
      "explanation": "Wiederhole in Ruhe: Pretérito indefinido (pasado simple, regelmäßige Formen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.problemas-cotidianos": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Alltagsprobleme. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.pronombres-directos-indirectos": {
      "explanation": "Wiederhole in Ruhe: Pronombres de objeto directo e indirecto (lo/la/los/las, le/les). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.transporte-direcciones": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Verkehrsmittel und Wegbeschreibungen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.a2.verbos-modales": {
      "explanation": "Wiederhole in Ruhe: Perífrasis modales (poder, deber, querer + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.colocacion-pronombres": {
      "explanation": "Wiederhole in Ruhe: Position der unbetonten Objektpronomen (lo, la, le, se) und Enklise. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.condicional-simple": {
      "explanation": "Wiederhole in Ruhe: Condicional simple: Bildung, unregelmäßige Stämme und Höflichkeitsgebrauch. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.conjunciones-tiempo": {
      "explanation": "Wiederhole in Ruhe: Temporale Konjunktionen (cuando, mientras, en cuanto, tan pronto como) mit Subjuntivo bei Zukunftsbezug. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.desde-hace-durante": {
      "explanation": "Wiederhole in Ruhe: Desde, desde hace und durante: Zeitpunkt vs. Dauer. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.futuro-simple": {
      "explanation": "Wiederhole in Ruhe: Futuro simple (Bildung und unregelmäßige Stämme). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.imperfecto-indefinido": {
      "explanation": "Wiederhole in Ruhe: Pretérito imperfecto vs. pretérito indefinido (Aspekt in der Vergangenheit). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.negaciones-avanzadas": {
      "explanation": "Wiederhole in Ruhe: Erweiterte Verneinung: nunca, nada, nadie, ninguno, tampoco (doppelte Verneinung). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.oraciones-subordinadas": {
      "explanation": "Wiederhole in Ruhe: Subordination (porque, aunque, cuando) und Einführung in den Subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.pedir-una-compensacion": {
      "explanation": "Wiederhole in Ruhe: Subjuntivo nach Erwartungsausdrücken (espero que, es justo que). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.pronombres-indefinidos": {
      "explanation": "Wiederhole in Ruhe: Pronombres indefinidos: alguien, algo, nadie, nada, alguno, ninguno. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.quejarse-en-el-hotel": {
      "explanation": "Wiederhole in Ruhe: Pretérito imperfecto de subjuntivo nach si und ojalá (Höflichkeit und Hypothese). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.resolver-una-queja-en-el-hotel": {
      "explanation": "Wiederhole in Ruhe: Pretérito perfecto compuesto vs. estar + participio (Vorgang vs. Zustand). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b1.trabajo": {
      "explanation": "Wiederhole in Ruhe: Wortschatz Berufsleben + ser (dauerhafte Berufsangabe) vs. estar (temporärer Arbeitszustand). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.causa-consecuencia": {
      "explanation": "Wiederhole in Ruhe: Conectores de causa y consecuencia. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.condicional-compuesto": {
      "explanation": "Wiederhole in Ruhe: Condicional compuesto (haber + participio). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.conectores-logicos": {
      "explanation": "Wiederhole in Ruhe: Conectores lógicos de contraste y concesión. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.gerundio": {
      "explanation": "Wiederhole in Ruhe: Gerundio (estar + gerundio). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.medio-ambiente": {
      "explanation": "Wiederhole in Ruhe: Vocabulario: medio ambiente y sociedad. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.pluscuamperfecto": {
      "explanation": "Wiederhole in Ruhe: Pretérito pluscuamperfecto. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.pronombres-demostrativos": {
      "explanation": "Wiederhole in Ruhe: Pronombres demostrativos (este, ese, aquel). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.pronombres-posesivos-tonicos": {
      "explanation": "Wiederhole in Ruhe: Pronombres posesivos tónicos (el mío, el tuyo...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.pronombres-relativos": {
      "explanation": "Wiederhole in Ruhe: Pronombres relativos (que, quien, cuyo, donde). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.b2.voz-pasiva": {
      "explanation": "Wiederhole in Ruhe: Voz pasiva (ser + participio). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.espanol-de-negocios": {
      "explanation": "Wiederhole in Ruhe: Registro profesional y fórmulas de negocios. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.estilo-indirecto": {
      "explanation": "Wiederhole in Ruhe: Estilo indirecto (concordancia de tiempos). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.expresiones-idiomaticas": {
      "explanation": "Wiederhole in Ruhe: Expresiones idiomáticas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.futuro-perfecto": {
      "explanation": "Wiederhole in Ruhe: El futuro perfecto (habré hablado). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.oraciones-hendidas": {
      "explanation": "Wiederhole in Ruhe: Oraciones hendidas / enfáticas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.pluscuamperfecto-subjuntivo": {
      "explanation": "Wiederhole in Ruhe: Pretérito pluscuamperfecto de subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.subjuntivo-perfecto": {
      "explanation": "Wiederhole in Ruhe: El pretérito perfecto de subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.subjuntivo-presente": {
      "explanation": "Wiederhole in Ruhe: El modo subjuntivo (presente). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.vocabulario-academico": {
      "explanation": "Wiederhole in Ruhe: Léxico y registro académico. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c1.voz-pasiva-refleja": {
      "explanation": "Wiederhole in Ruhe: Pasiva refleja (Passiv mit \"se\"). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.diminutivos-aumentativos": {
      "explanation": "Wiederhole in Ruhe: Diminutivos y aumentativos (además del tamaño). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.estilo-formal": {
      "explanation": "Wiederhole in Ruhe: Estilo formal y nominalización (registro burocrático/académico). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.estilo-literario": {
      "explanation": "Wiederhole in Ruhe: Estilo literario y prosa elevada. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.ironia-humor": {
      "explanation": "Wiederhole in Ruhe: Ironía y humor en español. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.jerga-juvenil": {
      "explanation": "Wiederhole in Ruhe: Jerga juvenil y anglicismos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.juegos-de-palabras": {
      "explanation": "Wiederhole in Ruhe: Juegos de palabras y dobles sentidos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.muletillas-registro": {
      "explanation": "Wiederhole in Ruhe: Muletillas coloquiales y registro (bueno, pues, o sea, vale, venga). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.refranes": {
      "explanation": "Wiederhole in Ruhe: Refranes y dichos populares. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.retorica": {
      "explanation": "Wiederhole in Ruhe: Figuras retóricas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "es.c2.variantes-regionales": {
      "explanation": "Wiederhole in Ruhe: Variedades regionales del español (España, México, Río de la Plata, Caribe). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.animals": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Tiere und unregelmäßige Pluralformen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.article.a-an-the": {
      "explanation": "Wiederhole in Ruhe: Artikel (a/an/the). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.restaurant": {
      "explanation": "Wiederhole in Ruhe: Essen bestellen und die Rechnung verlangen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.family": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Familie. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Freizeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.home": {
      "explanation": "Wiederhole in Ruhe: there is' / 'there are' und Wortschatz: das Zuhause. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.numbers": {
      "explanation": "Wiederhole in Ruhe: Kardinalzahlen (0-100). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.noun.plural": {
      "explanation": "Wiederhole in Ruhe: Plural von Nomen (regelmäßig und unregelmäßig). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.possessive.forms": {
      "explanation": "Wiederhole in Ruhe: Possessive ('s und Possessivadjektive). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.pron.endings": {
      "explanation": "Wiederhole in Ruhe: Aussprache: die Endungen -ed und -s. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.pron.spanish-errors": {
      "explanation": "Wiederhole in Ruhe: Aussprache: typische Fehler deutscher Sprecher. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.pron.vowels": {
      "explanation": "Wiederhole in Ruhe: Aussprache: kurze und lange Vokale. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.pron.silent-e": {
      "explanation": "Wiederhole in Ruhe: Aussprache: das stumme finale E (magic e). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.pron.th": {
      "explanation": "Wiederhole in Ruhe: Aussprache: die zwei TH-Laute. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.shopping": {
      "explanation": "Wiederhole in Ruhe: How much\" vs. \"How many\" und Redewendungen zum Einkaufen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.verb.simple-present": {
      "explanation": "Wiederhole in Ruhe: Simple Present. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.verb.third-person-s": {
      "explanation": "Wiederhole in Ruhe: Simple Present. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.time": {
      "explanation": "Wiederhole in Ruhe: Uhrzeiten (telling time). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.verb.to-be": {
      "explanation": "Wiederhole in Ruhe: Verb 'to be' (am/is/are). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Arbeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.adjective.comparative": {
      "explanation": "Wiederhole in Ruhe: Komparativ und Superlativ. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.noun.countable": {
      "explanation": "Wiederhole in Ruhe: Zählbare und unzählbare Substantive (much/many/a lot of). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.routine": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Tagesablauf. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.problems": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Alltagsprobleme. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.health": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Gesundheit und der Arztbesuch. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.plans": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Pläne machen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.verb.modal": {
      "explanation": "Wiederhole in Ruhe: Modalverben (can, must, should, have to). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.money": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.phone": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: am Telefon. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.verb.past-simple": {
      "explanation": "Wiederhole in Ruhe: Past Simple (regelmäßige und unregelmäßige Verben). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.verb.past-irregular": {
      "explanation": "Wiederhole in Ruhe: Past Simple (regelmäßige und unregelmäßige Verben). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.preposition.time-place": {
      "explanation": "Wiederhole in Ruhe: Präpositionen für Zeit und Ort (in/on/at). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.wordorder.questions": {
      "explanation": "Wiederhole in Ruhe: Fragebildung (do/does/did + Fragewörter). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.existential.there-is": {
      "explanation": "Wiederhole in Ruhe: There is/are + some/any. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.quantifier.some-any": {
      "explanation": "Wiederhole in Ruhe: There is/are + some/any. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.transport": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Verkehrsmittel und Wegbeschreibung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.a2.vocabulary.time-expressions": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: yesterday and tomorrow. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.modal.would-polite": {
      "explanation": "Wiederhole in Ruhe: would für höfliche Erwartungen und Bitten. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.vocabulary.complaints": {
      "explanation": "Wiederhole in Ruhe: Present Perfect (Handlung) vs. Present Passive (resultierender Zustand). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.conditional.second": {
      "explanation": "Wiederhole in Ruhe: First Conditional und Second Conditional. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.verb.future-forms": {
      "explanation": "Wiederhole in Ruhe: Future Forms (will / going to / Present Continuous). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.verb.gerund-infinitive": {
      "explanation": "Wiederhole in Ruhe: Gerund (-ing) vs. Infinitiv (to + Verb) nach Verben. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.verb.past-continuous": {
      "explanation": "Wiederhole in Ruhe: Past Continuous vs. Simple Past. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.verb.present-perfect": {
      "explanation": "Wiederhole in Ruhe: Present Perfect (have/has + Partizip Perfekt) vs. Simple Past. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.quantifier.few-little": {
      "explanation": "Wiederhole in Ruhe: Quantifiers (few/a few, little/a little, many/much). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.question.tags": {
      "explanation": "Wiederhole in Ruhe: Question Tags (isn't it?, don't you?, aren't you?). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.clause.relative": {
      "explanation": "Wiederhole in Ruhe: Relative Clauses (who, which, that, whose). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.voice.perfect-vs-passive": {
      "explanation": "Wiederhole in Ruhe: Present Perfect (Handlung) vs. Present Passive (resultierender Zustand). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.intensifier.so-such": {
      "explanation": "Wiederhole in Ruhe: so vs. such (Intensivierer). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.verb.used-to": {
      "explanation": "Wiederhole in Ruhe: Used to + Infinitiv (vergangene Gewohnheiten). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b1.vocabulary.work-travel": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Arbeit und Reisen (mit Present Simple/Continuous für Routinen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.connector.discourse": {
      "explanation": "Wiederhole in Ruhe: Advanced Discourse Connectors (however, moreover, consequently...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.verb.causative": {
      "explanation": "Wiederhole in Ruhe: Causative Verbs (have/get + Objekt + Past Participle). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.conditional.first": {
      "explanation": "Wiederhole in Ruhe: First Conditional und Second Conditional. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.vocabulary.environment": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Umwelt und Gesellschaft (mit Passiv-Kollokationen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.conditional.mixed": {
      "explanation": "Wiederhole in Ruhe: Mixed Conditionals. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.modal.deduction-present": {
      "explanation": "Wiederhole in Ruhe: Modals of Present Deduction (must / might / could / can not). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.voice.passive": {
      "explanation": "Wiederhole in Ruhe: Passive Voice (be + Past Participle). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.reported.questions": {
      "explanation": "Wiederhole in Ruhe: Reported Questions (indirekte Fragen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.conditional.third": {
      "explanation": "Wiederhole in Ruhe: Third Conditional. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.b2.verb.wish": {
      "explanation": "Wiederhole in Ruhe: wish / if only (Wünsche und Bedauern). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.connector.academic": {
      "explanation": "Wiederhole in Ruhe: Advanced academic linking words. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.vocabulary.business": {
      "explanation": "Wiederhole in Ruhe: Business English vocabulary. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.structure.cleft": {
      "explanation": "Wiederhole in Ruhe: Cleft Sentences (It-clefts und Wh-clefts). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.collocation.make-do": {
      "explanation": "Wiederhole in Ruhe: Advanced collocations (make/do/take/have + noun). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.structure.ellipsis": {
      "explanation": "Wiederhole in Ruhe: Ellipsis and substitution (so/neither, do so, one/ones). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.verb.subjunctive": {
      "explanation": "Wiederhole in Ruhe: The mandative subjunctive in formal English. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.vocabulary.idioms": {
      "explanation": "Wiederhole in Ruhe: Common idiomatic expressions. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.modal.deduction-past": {
      "explanation": "Wiederhole in Ruhe: Modals of Deduction (must/might/could/cant + have + participle). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.clause.participle": {
      "explanation": "Wiederhole in Ruhe: Participle clauses (reduced clauses with -ing/-ed). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c1.reported.speech": {
      "explanation": "Wiederhole in Ruhe: Reported Speech (indirekte Rede). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.variety.british-american": {
      "explanation": "Wiederhole in Ruhe: British English vs. American English. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.structure.inversion": {
      "explanation": "Wiederhole in Ruhe: Inversion (emphatic structures). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.literary": {
      "explanation": "Wiederhole in Ruhe: Literary style and elevated prose. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.nominalization": {
      "explanation": "Wiederhole in Ruhe: Nominalization and academic noun phrases. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.verb.phrasal": {
      "explanation": "Wiederhole in Ruhe: Advanced phrasal verbs and their register. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.vocabulary.proverbs": {
      "explanation": "Wiederhole in Ruhe: English proverbs and idiomatic sayings. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.register": {
      "explanation": "Wiederhole in Ruhe: Register (formal, neutral, informal, colloquial, slang). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.rhetoric": {
      "explanation": "Wiederhole in Ruhe: Rhetorical devices (anaphora, tricolon, antithesis, chiasmus). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.understatement": {
      "explanation": "Wiederhole in Ruhe: Understatement and litotes (British indirectness). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "en.c2.style.wordplay": {
      "explanation": "Wiederhole in Ruhe: Humor, irony, sarcasm, and puns. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.animals": {
      "explanation": "Wiederhole in Ruhe: Vokabular: les animaux. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.article.gender": {
      "explanation": "Wiederhole in Ruhe: Artikel und Genus (le/la/les, un/une). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.restaurant": {
      "explanation": "Wiederhole in Ruhe: Essen bestellen und die Rechnung erbitten. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.shopping": {
      "explanation": "Wiederhole in Ruhe: Einkaufssätze. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.family": {
      "explanation": "Wiederhole in Ruhe: Familienwortschatz und Genus-Paare. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.time": {
      "explanation": "Wiederhole in Ruhe: Uhrzeit (l’heure). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.verb.imperative": {
      "explanation": "Wiederhole in Ruhe: Der Imperativ (tu / nous / vous). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.home": {
      "explanation": "Wiederhole in Ruhe: Vokabular: la maison. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.negation.ne-pas": {
      "explanation": "Wiederhole in Ruhe: Verneinung (ne...pas). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.numbers": {
      "explanation": "Wiederhole in Ruhe: Kardinalzahlen 0-100. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.noun.plural": {
      "explanation": "Wiederhole in Ruhe: Le pluriel des noms (-s, -x, -aux). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.question.formation": {
      "explanation": "Wiederhole in Ruhe: Fragebildung (Intonation, est-ce que, Inversion). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.possessive.adjectives": {
      "explanation": "Wiederhole in Ruhe: Possessivbegleiter (mon/ma/mes, son/sa/ses...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.verb.present-er": {
      "explanation": "Wiederhole in Ruhe: Präsens (présent de l’indicatif). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.verb.etre-avoir": {
      "explanation": "Wiederhole in Ruhe: Präsens (présent de l’indicatif). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.pronoun.subject": {
      "explanation": "Wiederhole in Ruhe: Subjektpronomen (je/tu/il/elle/on/nous/vous/ils/elles). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.pron.nasales": {
      "explanation": "Wiederhole in Ruhe: Aussprache: Nasalvokale. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.introduction.greetings": {
      "explanation": "Wiederhole in Ruhe: Begrüßung und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Vokabular: le temps libre. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Vokabular: le travail. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.money": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.phone": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: au téléphone. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.health": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: chez le médecin. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.comparison": {
      "explanation": "Wiederhole in Ruhe: Komparativ und Superlativ. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.plans": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: faire des projets. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.verb.futur-proche": {
      "explanation": "Wiederhole in Ruhe: Futur proche (aller + Infinitiv). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.past-future": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: hier et demain. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.impersonal.il-faut": {
      "explanation": "Wiederhole in Ruhe: Unpersönliche Ausdrücke (il faut, il y a, il est important de). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.food": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Essen und Restaurant. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.verb.passe-compose": {
      "explanation": "Wiederhole in Ruhe: Passé composé (avoir/être + participe passé). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.adjective.position": {
      "explanation": "Wiederhole in Ruhe: Position der Adjektive. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.preposition.place-time": {
      "explanation": "Wiederhole in Ruhe: Präpositionen für Ort und Zeit (dans, sur, sous, devant, derrière, à/en/dans). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.problems": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: les problèmes quotidiens. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.pronoun.cod-coi": {
      "explanation": "Wiederhole in Ruhe: Direkte (COD) und indirekte (COI) Objektpronomen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.vocabulary.transport": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: les transports et les directions. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.a2.verb.semi-modals": {
      "explanation": "Wiederhole in Ruhe: Semi-Modalverben (vouloir, pouvoir, devoir) + il faut. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.verb.conditionnel": {
      "explanation": "Wiederhole in Ruhe: Conditionnel présent. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.conjunction.time": {
      "explanation": "Wiederhole in Ruhe: Conjonctions de temps (quand, lorsque, dès que) und concordance des temps. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.subjunctive.expectation": {
      "explanation": "Wiederhole in Ruhe: Subjonctif nach einem Erwartungsausdruck. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.time.depuis-pendant": {
      "explanation": "Wiederhole in Ruhe: Depuis / pendant / il y a / dans (expressions de temps). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.verb.futur-simple": {
      "explanation": "Wiederhole in Ruhe: Futur simple. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.verb.imparfait": {
      "explanation": "Wiederhole in Ruhe: Imparfait vs. Passé Composé. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.aspect.imparfait-vs-pc": {
      "explanation": "Wiederhole in Ruhe: Imparfait vs. Passé Composé. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.negation.advanced": {
      "explanation": "Wiederhole in Ruhe: Erweiterte Verneinung (ne...jamais/rien/personne/plus). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.pronoun.indefinite": {
      "explanation": "Wiederhole in Ruhe: Pronoms indéfinis (quelqu'un, quelque chose, personne, rien). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.pronoun.y-en": {
      "explanation": "Wiederhole in Ruhe: Pronoms adverbiaux y et en. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.aspect.action-vs-result": {
      "explanation": "Wiederhole in Ruhe: Passé composé vs. présent-état (Handlung vs. Ergebnis). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.conditional.si-imparfait": {
      "explanation": "Wiederhole in Ruhe: Imparfait nach « si » (Höflichkeit und Hypothese). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.clause.subordinate": {
      "explanation": "Wiederhole in Ruhe: Subordination (parce que, bien que, quand) und Einführung in den Subjonctif. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.subjunctive.intro": {
      "explanation": "Wiederhole in Ruhe: Subordination (parce que, bien que, quand) und Einführung in den Subjonctif. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Arbeit und Berufe (le travail, les métiers). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.connector.cause-consequence": {
      "explanation": "Wiederhole in Ruhe: Connecteurs de cause et de conséquence. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.verb.conditionnel-passe": {
      "explanation": "Wiederhole in Ruhe: Le conditionnel passé. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.connector.logical": {
      "explanation": "Wiederhole in Ruhe: Connecteurs logiques (opposition, concession, addition, synthèse). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.vocabulary.environment": {
      "explanation": "Wiederhole in Ruhe: Vocabulaire de l'environnement et de la société. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.verb.gerondif": {
      "explanation": "Wiederhole in Ruhe: Le gérondif (en + participe présent). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.verb.plus-que-parfait": {
      "explanation": "Wiederhole in Ruhe: Le plus-que-parfait. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.pronoun.demonstrative": {
      "explanation": "Wiederhole in Ruhe: Les pronoms démonstratifs (celui, celle, ceux, celles). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.pronoun.possessive": {
      "explanation": "Wiederhole in Ruhe: Les pronoms possessifs (le mien, le tien, le sien...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.pronoun.relative": {
      "explanation": "Wiederhole in Ruhe: Les pronoms relatifs (qui, que, dont, où). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.b2.voice.passive": {
      "explanation": "Wiederhole in Ruhe: La voix passive (être + participe passé). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.pronoun.relative-complex": {
      "explanation": "Wiederhole in Ruhe: Ce dont, ce à quoi (pronoms relatifs composés). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.speech.indirect": {
      "explanation": "Wiederhole in Ruhe: Discours indirect au passé (concordance des temps). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.idiom.expressions": {
      "explanation": "Wiederhole in Ruhe: Expressions idiomatiques (Redewendungen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.vocabulary.business": {
      "explanation": "Wiederhole in Ruhe: Vocabulaire du français des affaires. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.verb.futur-anterieur": {
      "explanation": "Wiederhole in Ruhe: Le futur antérieur. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.emphasis.cleft": {
      "explanation": "Wiederhole in Ruhe: La mise en relief (c'est...qui/que). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.verb.passe-simple": {
      "explanation": "Wiederhole in Ruhe: Le passé simple. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.subjunctive.past": {
      "explanation": "Wiederhole in Ruhe: Der subjonctif passé. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.subjunctive.full": {
      "explanation": "Wiederhole in Ruhe: Der subjonctif présent. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c1.vocabulary.academic": {
      "explanation": "Wiederhole in Ruhe: Vocabulaire académique et connecteurs logiques. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.lexicon.anglicisms": {
      "explanation": "Wiederhole in Ruhe: Les anglicismes dans le français contemporain. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.register.slang": {
      "explanation": "Wiederhole in Ruhe: Argot et verlan (Jugendumgangssprache). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.variety.francophonie": {
      "explanation": "Wiederhole in Ruhe: Regionale Varianten des Französischen (francophonie). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.style.irony": {
      "explanation": "Wiederhole in Ruhe: Ironie und Humor im Französischen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.style.wordplay": {
      "explanation": "Wiederhole in Ruhe: Wortspiele (jeux de mots) und Homophone. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.idiom.proverbs": {
      "explanation": "Wiederhole in Ruhe: Proverbes (Sprichwörter und Redewendungen). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.register.familiar": {
      "explanation": "Wiederhole in Ruhe: Registre familier et particules discursives. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.style.rhetoric": {
      "explanation": "Wiederhole in Ruhe: Figures de style (rhetorische Figuren). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.style.literary": {
      "explanation": "Wiederhole in Ruhe: Literarischer Stil und gehobene Prosa. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "fr.c2.style.nominalisation": {
      "explanation": "Wiederhole in Ruhe: Style soutenu et nominalisation. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.animals": {
      "explanation": "Wiederhole in Ruhe: Vocabolario: gli animali. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.noun.plural": {
      "explanation": "Wiederhole in Ruhe: Pluralbildung (-o/-i, -a/-e, -e/-i). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.article.definite": {
      "explanation": "Wiederhole in Ruhe: Pluralbildung (-o/-i, -a/-e, -e/-i). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.article.indefinite": {
      "explanation": "Wiederhole in Ruhe: Artikel und Genus (il/lo/la, un/uno/una). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.home": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: das Zuhause. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.family": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Familie (la famiglia). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.possessive.article": {
      "explanation": "Wiederhole in Ruhe: Possessivadjektive (mio/tuo/suo) mit Artikel. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.question.words": {
      "explanation": "Wiederhole in Ruhe: Fragebildung (domande): Intonation und Fragewörter. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.verb.imperative": {
      "explanation": "Wiederhole in Ruhe: Der Imperativ. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Vocabolario: il lavoro. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.negation.non": {
      "explanation": "Wiederhole in Ruhe: Verneinung (la negazione con non). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.number.cardinal": {
      "explanation": "Wiederhole in Ruhe: Vocabolario: fare la spesa. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.time.telling": {
      "explanation": "Wiederhole in Ruhe: Uhrzeit (che ora è / che ore sono). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.verb.present-regular": {
      "explanation": "Wiederhole in Ruhe: Präsens (presente indicativo) der regelmäßigen Verben. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.verb.essere-avere": {
      "explanation": "Wiederhole in Ruhe: Begrüßung und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.pronoun.subject": {
      "explanation": "Wiederhole in Ruhe: Personalpronomen (Subjekt): io, tu, lui/lei, noi, voi, loro. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.pronunciation.doppie": {
      "explanation": "Wiederhole in Ruhe: Aussprache: doppelte Konsonanten. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.greetings": {
      "explanation": "Wiederhole in Ruhe: Begrüßung und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.shopping": {
      "explanation": "Wiederhole in Ruhe: Vocabolario: fare la spesa. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a1.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Vocabolario: il tempo libero. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.phone": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: al telefono. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.impersonal.bisogna": {
      "explanation": "Wiederhole in Ruhe: Espressioni impersonali (bisogna, ci vuole, è necessario). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.food": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Essen und Restaurant. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.comparative.superlative": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: i soldi. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.health": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: dal medico. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.plans": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: fare piani. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.verb.futuro-immediato": {
      "explanation": "Wiederhole in Ruhe: Futuro immediato (presente + stare per). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.time-refs": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: ieri e domani. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.verb.passato-prossimo": {
      "explanation": "Wiederhole in Ruhe: Passato prossimo (avere/essere + participio passato). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.adjective.position": {
      "explanation": "Wiederhole in Ruhe: Posizione degli aggettivi. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.preposition.place-time": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: i trasporti e le indicazioni. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.problems": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: i problemi quotidiani. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.pronoun.direct-indirect": {
      "explanation": "Wiederhole in Ruhe: Pronomi diretti e indiretti. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.money": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: i soldi. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.vocabulary.transport": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: i trasporti e le indicazioni. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.a2.verb.modal": {
      "explanation": "Wiederhole in Ruhe: Verbi modali (dovere, potere, volere). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.subjunctive.intro": {
      "explanation": "Wiederhole in Ruhe: Subordination (perché, sebbene, quando) und Einführung in den Congiuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.verb.condizionale": {
      "explanation": "Wiederhole in Ruhe: Congiuntivo imperfetto nach se (periodo ipotetico). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.conjunction.time": {
      "explanation": "Wiederhole in Ruhe: Zeitkonjunktionen (quando, appena, mentre, prima che). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.preposition.da-per": {
      "explanation": "Wiederhole in Ruhe: Zeitangaben mit da und per (Dauer). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.verb.futuro-semplice": {
      "explanation": "Wiederhole in Ruhe: Futuro semplice (Bildung, unregelmäßige Stämme, Vermutung). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.verb.imperfetto": {
      "explanation": "Wiederhole in Ruhe: Imperfetto vs. Passato Prossimo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.subjunctive.imperfetto-se": {
      "explanation": "Wiederhole in Ruhe: Congiuntivo imperfetto nach se (periodo ipotetico). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Arbeit und Berufe (il lavoro, i mestieri). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.negation.advanced": {
      "explanation": "Wiederhole in Ruhe: Erweiterte Verneinung (non...mai, niente, nessuno, più). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.pronoun.ci-ne": {
      "explanation": "Wiederhole in Ruhe: Pronominalpartikel ci und ne. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.pronoun.indefinite": {
      "explanation": "Wiederhole in Ruhe: Unbestimmte Pronomen (qualcuno, qualcosa, nessuno, niente). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b1.verb.passive-state": {
      "explanation": "Wiederhole in Ruhe: Passato prossimo passivo vs. Zustandsbeschreibung mit essere + Partizip. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.vocabulary.environment": {
      "explanation": "Wiederhole in Ruhe: Vocabulario: medio ambiente y sociedad. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.connector.cause": {
      "explanation": "Wiederhole in Ruhe: Conectores de causa y consecuencia. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.verb.condizionale-passato": {
      "explanation": "Wiederhole in Ruhe: Condizionale passato. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.connector.logical": {
      "explanation": "Wiederhole in Ruhe: Conectores lógicos avanzados. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.verb.gerundio": {
      "explanation": "Wiederhole in Ruhe: Il gerundio (-ando/-endo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.conditional.periodo-ipotetico": {
      "explanation": "Wiederhole in Ruhe: Periodo ipotetico della realtà e della possibilità. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.pronoun.possessive": {
      "explanation": "Wiederhole in Ruhe: Pronombres posesivos (il mio, il tuo, il suo...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.pronoun.relative": {
      "explanation": "Wiederhole in Ruhe: Pronomi relativi (che, cui, il quale). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.verb.trapassato": {
      "explanation": "Wiederhole in Ruhe: Trapassato prossimo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.b2.verb.passive": {
      "explanation": "Wiederhole in Ruhe: Voce passiva (essere + participio passato). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.subjunctive.passato": {
      "explanation": "Wiederhole in Ruhe: Congiuntivo passato. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.subjunctive.trapassato": {
      "explanation": "Wiederhole in Ruhe: Il congiuntivo trapassato. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.subjunctive.full": {
      "explanation": "Wiederhole in Ruhe: Il modo congiuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.speech.indirect": {
      "explanation": "Wiederhole in Ruhe: Discorso indiretto (concordanza dei tempi). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.emphasis.cleft": {
      "explanation": "Wiederhole in Ruhe: Frase scissa / dislocazione (è... che). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.idiom.expressions": {
      "explanation": "Wiederhole in Ruhe: Expresiones idiomáticas italianas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.verb.futuro-anteriore": {
      "explanation": "Wiederhole in Ruhe: Il futuro anteriore. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.vocabulary.business": {
      "explanation": "Wiederhole in Ruhe: Vocabulario: italiano de negocios. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.verb.passato-remoto": {
      "explanation": "Wiederhole in Ruhe: Passato remoto (tiempo literario/regional). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c1.vocabulary.academic": {
      "explanation": "Wiederhole in Ruhe: Stile formale e nominalizzazione. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.style.wordplay": {
      "explanation": "Wiederhole in Ruhe: Giochi di parole e doppi sensi (giochi di parole). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.style.irony": {
      "explanation": "Wiederhole in Ruhe: Ironía y humor en italiano. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.lexicon.neologisms": {
      "explanation": "Wiederhole in Ruhe: Neologismi e prestiti linguistici. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.register.colloquial": {
      "explanation": "Wiederhole in Ruhe: Particelle colloquiali e registro (dai, boh, mah, insomma, appunto). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.idiom.proverbs": {
      "explanation": "Wiederhole in Ruhe: Proverbi (refranes y dichos populares). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.style.rhetoric": {
      "explanation": "Wiederhole in Ruhe: Figure retoriche (metafora, iperbole, anafora, antitesi, domanda retorica). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.register.slang": {
      "explanation": "Wiederhole in Ruhe: Slang giovanile e anglicismi. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.style.nominalizzazione": {
      "explanation": "Wiederhole in Ruhe: Stile formale e nominalizzazione. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.style.literary": {
      "explanation": "Wiederhole in Ruhe: Estilo literario y prosa elevada. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "it.c2.variety.regional": {
      "explanation": "Wiederhole in Ruhe: Variedades regionales del italiano (dialetti regionali). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.animals": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Tiere. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.noun.plural-ao": {
      "explanation": "Wiederhole in Ruhe: Pluralbildung (Plural). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.article.definite": {
      "explanation": "Wiederhole in Ruhe: Pluralbildung (Plural). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.article.indefinite": {
      "explanation": "Wiederhole in Ruhe: Artigos e gênero (o/a, um/uma). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.home": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: das Haus. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.shopping": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: einkaufen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.number.cardinal": {
      "explanation": "Wiederhole in Ruhe: Números cardinais. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.family": {
      "explanation": "Wiederhole in Ruhe: Vocabulário da família. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.possessive.article": {
      "explanation": "Wiederhole in Ruhe: Pronomes possessivos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.time.telling": {
      "explanation": "Wiederhole in Ruhe: As horas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.verb.imperative": {
      "explanation": "Wiederhole in Ruhe: Imperativ (Befehlsform). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.negation.nao": {
      "explanation": "Wiederhole in Ruhe: Negação com \"não. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.question.words": {
      "explanation": "Wiederhole in Ruhe: Formação de perguntas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.verb.present-regular": {
      "explanation": "Wiederhole in Ruhe: Presente do indicativo (verbos regulares -ar/-er/-ir). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.verb.ser-estar-ter": {
      "explanation": "Wiederhole in Ruhe: Begrüßungen und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.pronoun.subject": {
      "explanation": "Wiederhole in Ruhe: Pronomes pessoais. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.pronunciation.nasal": {
      "explanation": "Wiederhole in Ruhe: Aussprache: Nasalvokale. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.greetings": {
      "explanation": "Wiederhole in Ruhe: Begrüßungen und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Freizeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: die Arbeit. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.phone": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Am Telefon. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.food": {
      "explanation": "Wiederhole in Ruhe: Vocabulário de comida e restaurante. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.comparative.superlative": {
      "explanation": "Wiederhole in Ruhe: Vokabular: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.money": {
      "explanation": "Wiederhole in Ruhe: Vokabular: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.impersonal.e-preciso": {
      "explanation": "Wiederhole in Ruhe: Expressões impessoais (é preciso, é necessário + infinitivo/que + subjuntivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.plans": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Pläne machen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.verb.futuro-proximo": {
      "explanation": "Wiederhole in Ruhe: Futuro próximo (ir + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.health": {
      "explanation": "Wiederhole in Ruhe: Vokabular: der Arzt. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.time-refs": {
      "explanation": "Wiederhole in Ruhe: Vokabular: gestern und morgen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.verb.preterito-perfeito": {
      "explanation": "Wiederhole in Ruhe: Pretérito perfeito simples. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.verb.modal": {
      "explanation": "Wiederhole in Ruhe: Perífrases modais (poder, dever, querer + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.adjective.position": {
      "explanation": "Wiederhole in Ruhe: Posição dos adjetivos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.preposition.contraction": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Verkehrsmittel und Wegbeschreibungen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.problems": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Probleme des Alltags. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.pronoun.direct-indirect": {
      "explanation": "Wiederhole in Ruhe: Pronomes diretos e indiretos (o/a/os/as, lhe/lhes). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.a2.vocabulary.transport": {
      "explanation": "Wiederhole in Ruhe: Vokabular: Verkehrsmittel und Wegbeschreibungen. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.pronoun.colocacao": {
      "explanation": "Wiederhole in Ruhe: Colocação Pronominal (Próclise, Ênclise, Mesóclise). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.verb.condicional": {
      "explanation": "Wiederhole in Ruhe: Pretérito imperfeito do conjuntivo nach se (höfliche Hypothese). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.conjunction.time": {
      "explanation": "Wiederhole in Ruhe: Conjunções Temporais und Futuro do Conjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.verb.futuro-simples": {
      "explanation": "Wiederhole in Ruhe: Futuro Simples (Futuro do Presente). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.preposition.ha-desde": {
      "explanation": "Wiederhole in Ruhe: Zeitausdrücke: há, desde, durante (im Vergleich zu seit/für). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.verb.imperfeito": {
      "explanation": "Wiederhole in Ruhe: Pretérito Imperfeito vs. Pretérito Perfeito Simples. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.negation.advanced": {
      "explanation": "Wiederhole in Ruhe: Erweiterte Verneinung: nunca, nada, ninguém, nenhum, tampouco. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.subjunctive.intro": {
      "explanation": "Wiederhole in Ruhe: Conjuntivo nach Ausdrücken der Erwartung (espero que, é justo que). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.pronoun.indefinite": {
      "explanation": "Wiederhole in Ruhe: Indefinitpronomen: alguém, algo, ninguém, nada. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.subjunctive.imperfeito-se": {
      "explanation": "Wiederhole in Ruhe: Pretérito imperfeito do conjuntivo nach se (höfliche Hypothese). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.verb.passive-state": {
      "explanation": "Wiederhole in Ruhe: Pretérito perfeito simples / passiva com ser vs. estar + particípio (ação vs. estado). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Wortschatz: Arbeit und Berufe (o trabalho, as profissões). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.connector.cause": {
      "explanation": "Wiederhole in Ruhe: Conectores de causa e consequência. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.verb.condicional-passado": {
      "explanation": "Wiederhole in Ruhe: Futuro do pretérito composto (condicional composto). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.connector.logical": {
      "explanation": "Wiederhole in Ruhe: Conectores lógicos de contraste e concessão. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.verb.gerundio": {
      "explanation": "Wiederhole in Ruhe: Gerúndio (estar a + infinitivo / estar + gerúndio). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.verb.mais-que-perfeito": {
      "explanation": "Wiederhole in Ruhe: Pretérito mais-que-perfeito composto. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.vocabulary.environment": {
      "explanation": "Wiederhole in Ruhe: Vocabulário: meio ambiente e sustentabilidade. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.pronoun.demonstrative": {
      "explanation": "Wiederhole in Ruhe: Pronomes demonstrativos (este, esse, aquele). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.pronoun.possessive": {
      "explanation": "Wiederhole in Ruhe: Pronomes possessivos substantivos (o meu, o teu...). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.pronoun.relative": {
      "explanation": "Wiederhole in Ruhe: Pronomes relativos (que, quem, cujo, onde). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.b2.verb.passive": {
      "explanation": "Wiederhole in Ruhe: Voz passiva (ser + particípio passado). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.speech.indirect": {
      "explanation": "Wiederhole in Ruhe: Discurso indireto (concordância verbal/temporal). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.idiom.expressions": {
      "explanation": "Wiederhole in Ruhe: Expressões idiomáticas. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.emphasis.cleft": {
      "explanation": "Wiederhole in Ruhe: Frases clivadas (é que). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.subjunctive.futuro": {
      "explanation": "Wiederhole in Ruhe: Futuro do conjuntivo (subjuntivo). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.verb.infinitivo-pessoal": {
      "explanation": "Wiederhole in Ruhe: Infinitivo pessoal. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.verb.mais-que-perfeito-simples": {
      "explanation": "Wiederhole in Ruhe: Pretérito mais-que-perfeito simples (registro literário). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.vocabulary.business": {
      "explanation": "Wiederhole in Ruhe: Português dos negócios. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.subjunctive.imperfeito": {
      "explanation": "Wiederhole in Ruhe: Pretérito imperfeito do conjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.vocabulary.academic": {
      "explanation": "Wiederhole in Ruhe: Vocabulário e registo acadêmico. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c1.verb.passive-se": {
      "explanation": "Wiederhole in Ruhe: Voz passiva com se (passiva sintética). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.morphology.diminutive": {
      "explanation": "Wiederhole in Ruhe: Diminutivos e aumentativos (-inho/-inha, -ão/-ona). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.style.nominalizacao": {
      "explanation": "Wiederhole in Ruhe: Registo formal e nominalização. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.style.literary": {
      "explanation": "Wiederhole in Ruhe: Estilo literário: mesóclise, futuro do conjuntivo, inversão. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.register.slang": {
      "explanation": "Wiederhole in Ruhe: Gírias e estrangeirismos (calão juvenil). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.style.irony": {
      "explanation": "Wiederhole in Ruhe: Ironia, sarcasmo e humor no registo coloquial. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.style.wordplay": {
      "explanation": "Wiederhole in Ruhe: Jogos de palavras e trocadilhos. Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.idiom.proverbs": {
      "explanation": "Wiederhole in Ruhe: Provérbios (ditados populares). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.register.colloquial": {
      "explanation": "Wiederhole in Ruhe: Partículas coloquiais e registro (pois, então, lá, bem, olha, ora). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.style.rhetoric": {
      "explanation": "Wiederhole in Ruhe: Figuras de retórica (metáfora, hipérbole, lítotes, anáfora). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "pt.c2.variety.regional": {
      "explanation": "Wiederhole in Ruhe: Variedades regionais do português (PT-PT, PT-BR, África lusófona). Lies den Satz, denke an die Regel und fülle die Lücke.",
      "translations": []
    },
    "de.a1.pron.umlaute": {
      "explanation": "Wiederhole in Ruhe: Los Umlaute (ä, ö, ü). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.pron.diptongos": {
      "explanation": "Wiederhole in Ruhe: Diptongos (ei, ie, eu, au). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.pron.consonantes": {
      "explanation": "Wiederhole in Ruhe: sch, ch, ck, st, sp. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.introduction.name": {
      "explanation": "Wiederhole in Ruhe: Decir cómo te llamás. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.introduction.origin": {
      "explanation": "Wiederhole in Ruhe: Decir de dónde sos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.question.words": {
      "explanation": "Wiederhole in Ruhe: Palabras interrogativas (W-Fragen). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.article.der-die-das": {
      "explanation": "Wiederhole in Ruhe: Artículos der / die / das. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.article.der": {
      "explanation": "Wiederhole in Ruhe: Artículo der (masculino). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.article.die": {
      "explanation": "Wiederhole in Ruhe: Artículo die (femenino). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.article.das": {
      "explanation": "Wiederhole in Ruhe: Artículo das (neutro). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.verb.present-regular": {
      "explanation": "Wiederhole in Ruhe: Presente de verbos regulares. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.verb.present-irregular": {
      "explanation": "Wiederhole in Ruhe: Verbos con cambio de vocal. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.numbers": {
      "explanation": "Wiederhole in Ruhe: Números (0-100). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.time": {
      "explanation": "Wiederhole in Ruhe: Decir la hora. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.wordorder.basic": {
      "explanation": "Wiederhole in Ruhe: El verbo en segunda posición. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.wordorder.time-verb-subject": {
      "explanation": "Wiederhole in Ruhe: Empezar por el tiempo (Heute trinke ich…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.wordorder.questions": {
      "explanation": "Wiederhole in Ruhe: Orden en las preguntas. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.verb.sein": {
      "explanation": "Wiederhole in Ruhe: El verbo sein. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.verb.haben": {
      "explanation": "Wiederhole in Ruhe: El verbo haben. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.pronoun.personal": {
      "explanation": "Wiederhole in Ruhe: Pronombres personales. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.negation.nicht-kein": {
      "explanation": "Wiederhole in Ruhe: Negar con nicht y kein. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.noun.plural": {
      "explanation": "Wiederhole in Ruhe: Formar el plural. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.verb.imperative": {
      "explanation": "Wiederhole in Ruhe: El imperativo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.family": {
      "explanation": "Wiederhole in Ruhe: La familia. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.food": {
      "explanation": "Wiederhole in Ruhe: Comida y bebida. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.home": {
      "explanation": "Wiederhole in Ruhe: La casa. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Trabajo y profesiones. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.shopping": {
      "explanation": "Wiederhole in Ruhe: Compras. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.writing.about-me": {
      "explanation": "Wiederhole in Ruhe: Escribir sobre vos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.restaurant": {
      "explanation": "Wiederhole in Ruhe: En el restaurante. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.transport": {
      "explanation": "Wiederhole in Ruhe: Transporte y orientación. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Gustos y tiempo libre. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.vocabulary.animals": {
      "explanation": "Wiederhole in Ruhe: Animales. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a1.preposition.place-time": {
      "explanation": "Wiederhole in Ruhe: Preposiciones de lugar y tiempo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.verb.perfekt": {
      "explanation": "Wiederhole in Ruhe: Perfekt: elegir haben o sein. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.verb.participle": {
      "explanation": "Wiederhole in Ruhe: Formar el participio (ge-…-t / ge-…-en). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.verb.modal": {
      "explanation": "Wiederhole in Ruhe: Verbos modales (können, müssen, wollen…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.wordorder.verb-final": {
      "explanation": "Wiederhole in Ruhe: El segundo verbo, al final de la frase. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.verb.separable": {
      "explanation": "Wiederhole in Ruhe: Verbos separables (trennbare Verben). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.adjective.comparative": {
      "explanation": "Wiederhole in Ruhe: Comparativo y superlativo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.case.akkusativ": {
      "explanation": "Wiederhole in Ruhe: Akkusativ: el objeto directo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.case.dativ": {
      "explanation": "Wiederhole in Ruhe: Dativ: a quién le llega la acción. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.preposition.fixed": {
      "explanation": "Wiederhole in Ruhe: Preposiciones fijas de Akkusativ y Dativ. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.preposition.wechsel": {
      "explanation": "Wiederhole in Ruhe: Wechselpräpositionen: movimiento o posición. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.verb.reflexive": {
      "explanation": "Wiederhole in Ruhe: Verbos reflexivos (sich + verbo). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.freetime": {
      "explanation": "Wiederhole in Ruhe: Tiempo libre y hobbies. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.pronoun.akkusativ": {
      "explanation": "Wiederhole in Ruhe: Pronombres en Akkusativ (mich, dich, ihn…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.pronoun.possessive": {
      "explanation": "Wiederhole in Ruhe: Posesivos (mein, dein, sein…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.time.past-future": {
      "explanation": "Wiederhole in Ruhe: Hablar del pasado y del futuro. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.phone": {
      "explanation": "Wiederhole in Ruhe: Hablar por teléfono. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.health": {
      "explanation": "Wiederhole in Ruhe: Salud y médico. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.money": {
      "explanation": "Wiederhole in Ruhe: Dinero y pagos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.problems": {
      "explanation": "Wiederhole in Ruhe: Problemas cotidianos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.a2.vocabulary.plans": {
      "explanation": "Wiederhole in Ruhe: Hacer planes: invitar, aceptar, cancelar. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.wordorder.subordinate": {
      "explanation": "Wiederhole in Ruhe: El verbo al final en la subordinada. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.conjunction.subordinating": {
      "explanation": "Wiederhole in Ruhe: Elegir la conjunción (weil, dass, obwohl, wenn). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.verb.praeteritum": {
      "explanation": "Wiederhole in Ruhe: Präteritum: el pasado narrativo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.clause.relative": {
      "explanation": "Wiederhole in Ruhe: Oraciones de relativo (der, die, das). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.clause.indirect-question": {
      "explanation": "Wiederhole in Ruhe: Preguntas indirectas (ob, W-Wort). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.clause.final": {
      "explanation": "Wiederhole in Ruhe: Oraciones finales (um…zu, damit). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.case.genitiv": {
      "explanation": "Wiederhole in Ruhe: Genitiv: la posesión formal. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.adjective.declension": {
      "explanation": "Wiederhole in Ruhe: Declinación del adjetivo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.vocabulary.work": {
      "explanation": "Wiederhole in Ruhe: Trabajo y profesión. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.verb.konjunktiv2": {
      "explanation": "Wiederhole in Ruhe: Konjunktiv II de cortesía (wäre, hätte, könnte). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.verb.konjunktiv2-wuerde": {
      "explanation": "Wiederhole in Ruhe: Konjunktiv II con würde + infinitivo. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.verb.perfekt-zustand": {
      "explanation": "Wiederhole in Ruhe: Acción (Perfekt) frente a estado (sein + participio). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.vocabulary.complaints": {
      "explanation": "Wiederhole in Ruhe: Reclamar y pedir una solución. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.adverb.direction": {
      "explanation": "Wiederhole in Ruhe: Adverbios de dirección (hin, her, da-). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b1.verb.with-preposition": {
      "explanation": "Wiederhole in Ruhe: Verbos con preposición fija (warten auf, denken an…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.verb.futur": {
      "explanation": "Wiederhole in Ruhe: Futur I y Futur II. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.clause.conditional-irreal": {
      "explanation": "Wiederhole in Ruhe: Condicionales irreales (wenn + Konjunktiv II). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.voice.passive": {
      "explanation": "Wiederhole in Ruhe: Voz pasiva con werden. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.voice.zustandspassiv": {
      "explanation": "Wiederhole in Ruhe: Zustandspassiv frente a Vorgangspassiv. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.connector.discourse": {
      "explanation": "Wiederhole in Ruhe: Conectores de discurso (deshalb, trotzdem, allerdings). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.conjunction.double": {
      "explanation": "Wiederhole in Ruhe: Conjunciones dobles (sowohl…als auch, je…desto). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.preposition.genitiv": {
      "explanation": "Wiederhole in Ruhe: Preposiciones con Genitiv (trotz, wegen, während). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.b2.vocabulary.economy": {
      "explanation": "Wiederhole in Ruhe: Economía y sociedad. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.verb.konjunktiv1": {
      "explanation": "Wiederhole in Ruhe: Konjunktiv I: el discurso indirecto. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.verb.modal-subjective": {
      "explanation": "Wiederhole in Ruhe: Modales especulativos (er muss krank sein). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.construction.participial": {
      "explanation": "Wiederhole in Ruhe: Construcciones de participio. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.construction.funktionsverb": {
      "explanation": "Wiederhole in Ruhe: Funktionsverbgefüge (in Frage stellen…). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.style.nominal": {
      "explanation": "Wiederhole in Ruhe: Estilo nominal frente a verbal. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.connector.causal": {
      "explanation": "Wiederhole in Ruhe: Conectores causales (da, denn, zumal). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.wordformation.affixes": {
      "explanation": "Wiederhole in Ruhe: Formación de palabras: prefijos y sufijos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.preposition.academic": {
      "explanation": "Wiederhole in Ruhe: Preposiciones de registro académico. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c1.vocabulary.academic": {
      "explanation": "Wiederhole in Ruhe: Lenguaje académico y científico. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.particle.modal": {
      "explanation": "Wiederhole in Ruhe: Partículas modales (doch, mal, ja, wohl). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.idiom.prepositional": {
      "explanation": "Wiederhole in Ruhe: Idiomática con preposiciones. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.idiom.redewendungen": {
      "explanation": "Wiederhole in Ruhe: Expresiones idiomáticas. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.idiom.sprichwoerter": {
      "explanation": "Wiederhole in Ruhe: Refranes y proverbios. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.variety.regional": {
      "explanation": "Wiederhole in Ruhe: Variedades regionales (Österreich, Schweiz). Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.variety.youth": {
      "explanation": "Wiederhole in Ruhe: Jugendsprache y anglicismos. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.style.irony-register": {
      "explanation": "Wiederhole in Ruhe: Ironía y registro. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.style.rhetoric": {
      "explanation": "Wiederhole in Ruhe: Figuras retóricas. Lies den Satz und fülle die Lücke.",
      "translations": []
    },
    "de.c2.style.wordplay": {
      "explanation": "Wiederhole in Ruhe: Humor y juegos de palabras. Lies den Satz und fülle die Lücke.",
      "translations": []
    }
  },

};

export const REPAIR_TEMPLATES: RepairTemplate[] = [
  {
    skillId: 'de.a1.wordorder.time-verb-subject',
    explanation:
      'En alemán el verbo va SIEMPRE en segunda posición. Si la frase empieza por el tiempo, el verbo se queda segundo y el sujeto pasa detrás: Heute **trinke ich** Kaffee.',
    variations: [
      { sentence: 'Heute ___ ich Deutsch.', answer: 'lerne', translation: 'Hoy aprendo alemán.' },
      { sentence: 'Heute ___ ich Kaffee.', answer: 'trinke', translation: 'Hoy tomo café.' },
      {
        sentence: 'Morgen ___ ich zur Arbeit.',
        answer: 'gehe',
        translation: 'Mañana voy al trabajo.',
      },
      { sentence: 'Danach ___ ich Sport.', answer: 'mache', translation: 'Después hago deporte.' },
      {
        sentence: 'Am Montag ___ ich meine Familie.',
        answer: 'besuche',
        translation: 'El lunes visito a mi familia.',
      },
      { sentence: 'Jetzt ___ ich ein Buch.', answer: 'lese', translation: 'Ahora leo un libro.' },
    ],
  },
  {
    skillId: 'de.a1.wordorder.basic',
    explanation:
      'El verbo conjugado ocupa la segunda posición de la frase. Lo que va primero puede cambiar, el verbo no se mueve.',
    variations: [
      {
        sentence: 'Ich ___ jeden Tag Deutsch.',
        answer: 'lerne',
        translation: 'Aprendo alemán todos los días.',
      },
      {
        sentence: 'Meine Schwester ___ in Berlin.',
        answer: 'wohnt',
        translation: 'Mi hermana vive en Berlín.',
      },
      {
        sentence: 'Am Wochenende ___ wir ins Kino.',
        answer: 'gehen',
        translation: 'El fin de semana vamos al cine.',
      },
      {
        sentence: 'Um acht Uhr ___ das Geschäft.',
        answer: 'öffnet',
        translation: 'A las ocho abre la tienda.',
      },
      {
        sentence: 'Im Sommer ___ ich immer nach Spanien.',
        answer: 'fahre',
        translation: 'En verano siempre voy a España.',
      },
      {
        sentence: 'Meine Eltern ___ in Hamburg.',
        answer: 'arbeiten',
        translation: 'Mis padres trabajan en Hamburgo.',
      },
    ],
  },
  {
    skillId: 'de.a1.article.der-die-das',
    explanation:
      'El artículo va con el sustantivo, no con su significado: se aprenden juntos, como una sola palabra.',
    variations: [
      { sentence: '___ Mann ist groß.', answer: 'Der', translation: 'El hombre es alto.' },
      { sentence: '___ Frau arbeitet hier.', answer: 'Die', translation: 'La mujer trabaja aquí.' },
      { sentence: '___ Kind spielt draußen.', answer: 'Das', translation: 'El niño juega afuera.' },
      { sentence: '___ Tisch ist neu.', answer: 'Der', translation: 'La mesa es nueva.' },
      { sentence: '___ Haus ist alt.', answer: 'Das', translation: 'La casa es vieja.' },
      {
        sentence: '___ Zeitung liegt hier.',
        answer: 'Die',
        translation: 'El periódico está aquí.',
      },
    ],
  },
  {
    skillId: 'de.a1.article.der',
    explanation:
      'Masculino: personas masculinas, días, meses, estaciones, puntos cardinales y las terminaciones -ig, -ismus, -ich, -ling. Ojo con las dos excepciones que rompen sus propias categorías: die Nacht y das Bier.',
    variations: [
      { sentence: '___ Montag ist frei.', answer: 'Der', translation: 'El lunes está libre.' },
      { sentence: '___ Winter ist kalt.', answer: 'Der', translation: 'El invierno es frío.' },
      { sentence: '___ Honig ist süß.', answer: 'Der', translation: 'La miel es dulce.' },
      {
        sentence: '___ Nacht ist lang.',
        answer: 'Die',
        translation: 'La noche es larga. (excepción: los demás momentos del día son der)',
      },
      { sentence: '___ Teppich ist alt.', answer: 'Der', translation: 'La alfombra es vieja.' },
      {
        sentence: '___ Bier ist kalt.',
        answer: 'Das',
        translation: 'La cerveza está fría. (excepción: las demás bebidas alcohólicas son der)',
      },
      {
        sentence: '___ Journalist schreibt.',
        answer: 'Der',
        translation: 'El periodista escribe.',
      },
      { sentence: '___ Süden ist warm.', answer: 'Der', translation: 'El sur es cálido.' },
    ],
  },
  {
    skillId: 'de.a1.article.die',
    explanation:
      'Femenino: personas femeninas y las terminaciones más fiables del idioma — -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -ik, -in. La -e tira al femenino, pero der Name y der Käse son excepciones.',
    variations: [
      { sentence: '___ Zeitung ist neu.', answer: 'Die', translation: 'El periódico es nuevo.' },
      {
        sentence: '___ Freiheit ist wichtig.',
        answer: 'Die',
        translation: 'La libertad es importante.',
      },
      {
        sentence: '___ Lehrerin erklärt viel.',
        answer: 'Die',
        translation: 'La profesora explica mucho.',
      },
      { sentence: '___ Musik ist laut.', answer: 'Die', translation: 'La música está alta.' },
      {
        sentence: '___ Universität ist groß.',
        answer: 'Die',
        translation: 'La universidad es grande.',
      },
      {
        sentence: '___ Name ist schwer.',
        answer: 'Der',
        translation: 'El nombre es difícil. (excepción: -e suele ser femenino)',
      },
      {
        sentence: '___ Bäckerei öffnet früh.',
        answer: 'Die',
        translation: 'La panadería abre temprano.',
      },
      {
        sentence: '___ Nation feiert heute.',
        answer: 'Die',
        translation: 'La nación celebra hoy.',
      },
    ],
  },
  {
    skillId: 'de.a1.article.das',
    explanation:
      'Neutro: los diminutivos -chen y -lein (100% de certeza, aunque hablen de personas), -um, -nis, -ment, los préstamos internacionales y los infinitivos usados como sustantivo.',
    variations: [
      {
        sentence: '___ Mädchen liest ein Buch.',
        answer: 'Das',
        translation: 'La niña lee un libro.',
      },
      {
        sentence: '___ Brötchen ist frisch.',
        answer: 'Das',
        translation: 'El panecillo está fresco.',
      },
      { sentence: '___ Zentrum ist modern.', answer: 'Das', translation: 'El centro es moderno.' },
      { sentence: '___ Ergebnis ist gut.', answer: 'Das', translation: 'El resultado es bueno.' },
      {
        sentence: '___ Marketing funktioniert.',
        answer: 'Das',
        translation: 'El marketing funciona.',
      },
      {
        sentence: '___ Schmetterling ist schön.',
        answer: 'Der',
        translation: 'La mariposa es bonita. (-ling alemán, no el -ing inglés)',
      },
      { sentence: '___ Leben ist schön.', answer: 'Das', translation: 'La vida es bella.' },
      {
        sentence: '___ Hotel liegt im Zentrum.',
        answer: 'Das',
        translation: 'El hotel está en el centro.',
      },
    ],
  },
  {
    skillId: 'de.a1.question.words',
    explanation:
      'Cada W-Frage pide un dato distinto: wer (quién), was (qué), wo (dónde), woher (de dónde), wohin (adónde), wann (cuándo), wie (cómo) y warum (por qué).',
    variations: [
      {
        sentence: '___ heißt du? — Ich heiße Ana.',
        answer: 'Wie',
        translation: '¿Cómo te llamas?',
      },
      {
        sentence: '___ kommst du? — Aus Spanien.',
        answer: 'Woher',
        translation: '¿De dónde vienes?',
      },
      { sentence: '___ wohnst du? — In Berlin.', answer: 'Wo', translation: '¿Dónde vives?' },
      { sentence: '___ ist das? — Mein Bruder.', answer: 'Wer', translation: '¿Quién es ese?' },
      {
        sentence: '___ beginnt der Kurs? — Um acht.',
        answer: 'Wann',
        translation: '¿Cuándo empieza el curso?',
      },
      {
        sentence: '___ machst du hier? — Ich arbeite.',
        answer: 'Was',
        translation: '¿Qué haces aquí?',
      },
      {
        sentence: '___ lernst du Deutsch? — Für die Arbeit.',
        answer: 'Warum',
        translation: '¿Por qué aprendes alemán?',
      },
      { sentence: '___ gehst du? — Nach Hause.', answer: 'Wohin', translation: '¿Adónde vas?' },
    ],
  },
  {
    skillId: 'de.a1.verb.present-regular',
    explanation:
      'Presente regular: se quita el -en del infinitivo y se añade la terminación de la persona — ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.',
    variations: [
      { sentence: 'Ich ___ Deutsch. (lernen)', answer: 'lerne', translation: 'Aprendo alemán.' },
      { sentence: 'Du ___ in Berlin. (wohnen)', answer: 'wohnst', translation: 'Vives en Berlín.' },
      {
        sentence: 'Er ___ Fußball. (spielen)',
        answer: 'spielt',
        translation: 'Él juega al fútbol.',
      },
      { sentence: 'Wir ___ Kaffee. (trinken)', answer: 'trinken', translation: 'Bebemos café.' },
      { sentence: 'Ihr ___ viel. (arbeiten)', answer: 'arbeitet', translation: 'Trabajáis mucho.' },
      {
        sentence: 'Die Kinder ___ nach Hause. (gehen)',
        answer: 'gehen',
        translation: 'Los niños van a casa.',
      },
      {
        sentence: 'Meine Mutter ___ gern. (kochen)',
        answer: 'kocht',
        translation: 'A mi madre le gusta cocinar.',
      },
      {
        sentence: 'Du ___ jeden Tag. (lernen)',
        answer: 'lernst',
        translation: 'Aprendes todos los días.',
      },
    ],
  },
  {
    skillId: 'de.a1.verb.present-irregular',
    explanation:
      'Algunos verbos cambian la vocal SOLO en du y en er/sie/es: e→i (sprechen → du sprichst), e→ie (lesen → du liest) y a→ä (fahren → du fährst). Las demás personas son regulares.',
    variations: [
      {
        sentence: 'Ich fahre, du ___ Auto. (fahren)',
        answer: 'fährst',
        translation: 'Yo conduzco, tú conduces.',
      },
      {
        sentence: 'Ich esse, er ___ Brot. (essen)',
        answer: 'isst',
        translation: 'Yo como, él come pan.',
      },
      {
        sentence: 'Ich lese, sie ___ ein Buch. (lesen)',
        answer: 'liest',
        translation: 'Yo leo, ella lee un libro.',
      },
      {
        sentence: 'Ich spreche, du ___ Deutsch. (sprechen)',
        answer: 'sprichst',
        translation: 'Yo hablo, tú hablas alemán.',
      },
      {
        sentence: 'Ich schlafe, er ___ lange. (schlafen)',
        answer: 'schläft',
        translation: 'Yo duermo, él duerme mucho.',
      },
      {
        sentence: 'Ich nehme, du ___ den Bus. (nehmen)',
        answer: 'nimmst',
        translation: 'Yo tomo, tú tomas el autobús.',
      },
      {
        sentence: 'Ich gebe, sie ___ mir das Buch. (geben)',
        answer: 'gibt',
        translation: 'Yo doy, ella me da el libro.',
      },
      {
        sentence: 'Wir laufen, er ___ schnell. (laufen)',
        answer: 'läuft',
        translation: 'Nosotros corremos, él corre rápido.',
      },
    ],
  },
  {
    skillId: 'de.a1.wordorder.questions',
    explanation:
      'En las preguntas con W- el orden es palabra interrogativa + verbo + sujeto. En las de sí/no el verbo se va directamente al principio.',
    variations: [
      {
        kind: 'order',
        sentence: 'Wann beginnt der Kurs',
        answer: 'Wann beginnt der Kurs',
        translation: '¿Cuándo empieza el curso?',
      },
      {
        kind: 'order',
        sentence: 'Woher kommst du',
        answer: 'Woher kommst du',
        translation: '¿De dónde vienes?',
      },
      {
        kind: 'order',
        sentence: 'Sprichst du Deutsch',
        answer: 'Sprichst du Deutsch',
        translation: '¿Hablas alemán?',
      },
      {
        kind: 'order',
        sentence: 'Wo wohnt deine Familie',
        answer: 'Wo wohnt deine Familie',
        translation: '¿Dónde vive tu familia?',
      },
      {
        kind: 'order',
        sentence: 'Hast du heute Zeit',
        answer: 'Hast du heute Zeit',
        translation: '¿Tienes tiempo hoy?',
      },
      {
        kind: 'order',
        sentence: 'Was machst du am Wochenende',
        answer: 'Was machst du am Wochenende',
        translation: '¿Qué haces el fin de semana?',
      },
    ],
  },
  {
    skillId: 'de.a1.verb.sein',
    explanation:
      'sein es irregular y hay que sabérselo de memoria: ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.',
    variations: [
      { sentence: 'Ich ___ müde.', answer: 'bin', translation: 'Estoy cansado.' },
      { sentence: 'Du ___ sehr nett.', answer: 'bist', translation: 'Eres muy amable.' },
      { sentence: 'Er ___ mein Bruder.', answer: 'ist', translation: 'Él es mi hermano.' },
      { sentence: 'Wir ___ aus Spanien.', answer: 'sind', translation: 'Somos de España.' },
      { sentence: 'Ihr ___ pünktlich.', answer: 'seid', translation: 'Sois puntuales.' },
      { sentence: 'Das ___ meine Familie.', answer: 'ist', translation: 'Esta es mi familia.' },
      {
        sentence: 'Die Kinder ___ im Garten.',
        answer: 'sind',
        translation: 'Los niños están en el jardín.',
      },
      { sentence: '___ du Lehrerin?', answer: 'Bist', translation: '¿Eres profesora?' },
    ],
  },
  {
    skillId: 'de.a1.verb.haben',
    explanation:
      'haben también es irregular: ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben. Solo du y er/sie/es pierden la -b-.',
    variations: [
      { sentence: 'Ich ___ einen Bruder.', answer: 'habe', translation: 'Tengo un hermano.' },
      { sentence: 'Du ___ Zeit.', answer: 'hast', translation: 'Tienes tiempo.' },
      { sentence: 'Er ___ Hunger.', answer: 'hat', translation: 'Él tiene hambre.' },
      { sentence: 'Wir ___ eine Wohnung.', answer: 'haben', translation: 'Tenemos un piso.' },
      { sentence: 'Ihr ___ viele Bücher.', answer: 'habt', translation: 'Tenéis muchos libros.' },
      {
        sentence: 'Meine Schwester ___ einen Hund.',
        answer: 'hat',
        translation: 'Mi hermana tiene un perro.',
      },
      {
        sentence: 'Die Nachbarn ___ zwei Kinder.',
        answer: 'haben',
        translation: 'Los vecinos tienen dos hijos.',
      },
      { sentence: '___ du Durst?', answer: 'Hast', translation: '¿Tienes sed?' },
    ],
  },
  {
    skillId: 'de.a1.pronoun.personal',
    explanation:
      'El pronombre sigue al GÉNERO de la palabra, no a si es persona o cosa: der Tisch → er, die Zeitung → sie, das Kind → es.',
    variations: [
      {
        sentence: 'Anna ist müde. ___ schläft.',
        answer: 'Sie',
        translation: 'Anna está cansada. Ella duerme.',
      },
      {
        sentence: 'Der Tisch ist neu. ___ ist groß.',
        answer: 'Er',
        translation: 'La mesa es nueva. Es grande. (der → er, aunque sea una cosa)',
      },
      {
        sentence: 'Das Kind spielt. ___ ist glücklich.',
        answer: 'Es',
        translation: 'El niño juega. Está contento.',
      },
      {
        sentence: 'Mein Bruder und ich lernen. ___ lernen Deutsch.',
        answer: 'Wir',
        translation: 'Mi hermano y yo aprendemos alemán.',
      },
      {
        sentence: 'Die Kinder essen. ___ haben Hunger.',
        answer: 'Sie',
        translation: 'Los niños comen. Tienen hambre.',
      },
      {
        sentence: 'Die Zeitung ist alt. ___ liegt auf dem Tisch.',
        answer: 'Sie',
        translation: 'El periódico es viejo. Está sobre la mesa. (die → sie)',
      },
      { sentence: 'Peter, ___ bist spät.', answer: 'du', translation: 'Peter, llegas tarde.' },
      {
        sentence: 'Herr Müller, ___ sind sehr freundlich.',
        answer: 'Sie',
        translation: 'Señor Müller, es usted muy amable.',
      },
    ],
  },
  {
    skillId: 'de.a1.negation.nicht-kein',
    explanation:
      'kein niega sustantivos que llevan artículo indeterminado o ninguno (kein Auto, keine Zeit). nicht niega todo lo demás: verbos, adjetivos y sustantivos con artículo determinado o posesivo.',
    variations: [
      { sentence: 'Ich habe ___ Zeit.', answer: 'keine', translation: 'No tengo tiempo.' },
      { sentence: 'Das ist ___ mein Auto.', answer: 'nicht', translation: 'Ese no es mi coche.' },
      { sentence: 'Er hat ___ Hund.', answer: 'keinen', translation: 'Él no tiene perro.' },
      { sentence: 'Ich verstehe dich ___.', answer: 'nicht', translation: 'No te entiendo.' },
      { sentence: 'Wir trinken ___ Bier.', answer: 'kein', translation: 'No bebemos cerveza.' },
      {
        sentence: 'Die Suppe ist ___ warm.',
        answer: 'nicht',
        translation: 'La sopa no está caliente.',
      },
      {
        sentence: 'Sie hat ___ Geschwister.',
        answer: 'keine',
        translation: 'Ella no tiene hermanos.',
      },
      { sentence: 'Heute arbeite ich ___.', answer: 'nicht', translation: 'Hoy no trabajo.' },
    ],
  },
  {
    skillId: 'de.a1.noun.plural',
    explanation:
      'El plural alemán tiene cinco caminos (-e, -er, -(e)n, -s o sin cambio) y a veces Umlaut. Lo que nunca cambia es el artículo: en plural siempre die.',
    variations: [
      { sentence: 'der Tisch → die ___', answer: 'Tische', translation: 'la mesa → las mesas' },
      { sentence: 'das Kind → die ___', answer: 'Kinder', translation: 'el niño → los niños' },
      {
        sentence: 'die Zeitung → die ___',
        answer: 'Zeitungen',
        translation: 'el periódico → los periódicos',
      },
      { sentence: 'das Auto → die ___', answer: 'Autos', translation: 'el coche → los coches' },
      {
        sentence: 'das Mädchen → die ___',
        answer: 'Mädchen',
        translation: 'la niña → las niñas (sin cambio)',
      },
      {
        sentence: 'der Stuhl → die ___',
        answer: 'Stühle',
        translation: 'la silla → las sillas (con Umlaut)',
      },
      { sentence: 'die Frau → die ___', answer: 'Frauen', translation: 'la mujer → las mujeres' },
      {
        sentence: 'der Lehrer → die ___',
        answer: 'Lehrer',
        translation: 'el profesor → los profesores (sin cambio)',
      },
    ],
  },
  {
    skillId: 'de.a1.verb.imperative',
    explanation:
      'El imperativo de du va sin pronombre y sin la -st (du sprichst → Sprich!). El de ihr es igual que el presente (Sprecht!) y el de Sie es infinitivo + Sie (Sprechen Sie!).',
    variations: [
      {
        sentence: '___ langsam! (du, sprechen)',
        answer: 'Sprich',
        translation: '¡Habla despacio!',
      },
      {
        sentence: '___ mir bitte! (du, helfen)',
        answer: 'Hilf',
        translation: '¡Ayúdame, por favor!',
      },
      { sentence: '___ hier! (du, warten)', answer: 'Warte', translation: '¡Espera aquí!' },
      {
        sentence: '___ bitte lauter! (ihr, sprechen)',
        answer: 'Sprecht',
        translation: '¡Hablad más alto!',
      },
      {
        sentence: '___ Sie bitte Platz! (nehmen)',
        answer: 'Nehmen',
        translation: '¡Tome asiento, por favor!',
      },
      {
        sentence: '___ das Fenster auf! (du, machen)',
        answer: 'Mach',
        translation: '¡Abre la ventana!',
      },
      { sentence: '___ ruhig! (ihr, sein)', answer: 'Seid', translation: '¡Estad tranquilos!' },
      {
        sentence: '___ Sie mir bitte! (helfen)',
        answer: 'Helfen',
        translation: '¡Ayúdeme, por favor!',
      },
    ],
  },
  {
    skillId: 'de.a1.preposition.place-time',
    explanation:
      'Para el tiempo: um con la hora (um acht), am con el día (am Montag) e im con el mes o la estación (im Sommer). Para el lugar: in una ciudad o país, auf encima de algo, an junto a algo y zu/zum hacia alguien.',
    variations: [
      {
        sentence: '___ acht Uhr beginnt der Kurs.',
        answer: 'Um',
        translation: 'A las ocho empieza el curso.',
      },
      { sentence: '___ Montag habe ich frei.', answer: 'Am', translation: 'El lunes tengo libre.' },
      {
        sentence: '___ Sommer fahre ich nach Italien.',
        answer: 'Im',
        translation: 'En verano voy a Italia.',
      },
      { sentence: 'Ich wohne ___ Berlin.', answer: 'in', translation: 'Vivo en Berlín.' },
      {
        sentence: 'Das Buch liegt ___ dem Tisch.',
        answer: 'auf',
        translation: 'El libro está sobre la mesa.',
      },
      { sentence: 'Ich gehe ___ Arzt.', answer: 'zum', translation: 'Voy al médico.' },
      {
        sentence: 'Wir treffen uns ___ Bahnhof.',
        answer: 'am',
        translation: 'Nos vemos en la estación.',
      },
      {
        sentence: '___ Wochenende schlafe ich lange.',
        answer: 'Am',
        translation: 'El fin de semana duermo mucho.',
      },
    ],
  },

  // ══ A2 ═══════════════════════════════════════════════════════════════════

  {
    skillId: 'de.a2.verb.perfekt',
    explanation:
      'El Perfekt se arma con haben o sein + participio. Van con sein los verbos de movimiento (gehen, fahren, kommen) y de cambio de estado (aufstehen, bleiben, werden); todo lo demás, con haben.',
    variations: [
      {
        sentence: 'Ich ___ gestern Pizza gegessen.',
        answer: 'habe',
        translation: 'Ayer comí pizza.',
      },
      {
        sentence: 'Er ___ nach Berlin gefahren.',
        answer: 'ist',
        translation: 'Él fue a Berlín. (movimiento → sein)',
      },
      {
        sentence: 'Wir ___ einen Film gesehen.',
        answer: 'haben',
        translation: 'Vimos una película.',
      },
      {
        sentence: 'Sie ___ um acht aufgestanden.',
        answer: 'ist',
        translation: 'Ella se levantó a las ocho. (cambio de estado → sein)',
      },
      {
        sentence: 'Ich ___ zu Hause geblieben.',
        answer: 'bin',
        translation: 'Me quedé en casa. (bleiben va con sein aunque no haya movimiento)',
      },
      { sentence: 'Du ___ viel gearbeitet.', answer: 'hast', translation: 'Has trabajado mucho.' },
      {
        sentence: 'Die Kinder ___ ins Kino gegangen.',
        answer: 'sind',
        translation: 'Los niños fueron al cine.',
      },
      {
        sentence: 'Ihr ___ das Buch gelesen.',
        answer: 'habt',
        translation: 'Habéis leído el libro.',
      },
    ],
  },
  {
    skillId: 'de.a2.verb.participle',
    explanation:
      'El participio regular es ge- + raíz + -t (machen → gemacht) y el irregular ge- + raíz + -en (lesen → gelesen). Dos excepciones que se olvidan siempre: los verbos en -ieren no llevan ge- (studiert), y en los separables el ge- se mete en medio (eingekauft).',
    variations: [
      { sentence: 'machen → ich habe ___', answer: 'gemacht', translation: 'hacer → he hecho' },
      { sentence: 'lesen → ich habe ___', answer: 'gelesen', translation: 'leer → he leído' },
      {
        sentence: 'arbeiten → ich habe ___',
        answer: 'gearbeitet',
        translation: 'trabajar → he trabajado',
      },
      {
        sentence: 'fahren → ich bin ___',
        answer: 'gefahren',
        translation: 'ir en vehículo → he ido',
      },
      {
        sentence: 'studieren → ich habe ___',
        answer: 'studiert',
        translation: 'estudiar → he estudiado (los -ieren no llevan ge-)',
      },
      {
        sentence: 'einkaufen → ich habe ___',
        answer: 'eingekauft',
        translation: 'hacer la compra → he comprado (el ge- va en medio)',
      },
      { sentence: 'trinken → ich habe ___', answer: 'getrunken', translation: 'beber → he bebido' },
      {
        sentence: 'verstehen → ich habe ___',
        answer: 'verstanden',
        translation: 'entender → he entendido (prefijo inseparable: sin ge-)',
      },
    ],
  },
  {
    skillId: 'de.a2.verb.modal',
    explanation:
      'Los modales son irregulares en singular: ich y er/sie/es no llevan terminación y suelen cambiar la vocal (ich kann, ich muss, ich will). El plural es regular.',
    variations: [
      {
        sentence: 'Ich ___ gut schwimmen. (können)',
        answer: 'kann',
        translation: 'Sé nadar bien.',
      },
      {
        sentence: 'Du ___ heute arbeiten. (müssen)',
        answer: 'musst',
        translation: 'Tienes que trabajar hoy.',
      },
      {
        sentence: 'Er ___ ins Kino gehen. (wollen)',
        answer: 'will',
        translation: 'Él quiere ir al cine.',
      },
      {
        sentence: 'Wir ___ hier nicht rauchen. (dürfen)',
        answer: 'dürfen',
        translation: 'Aquí no podemos fumar.',
      },
      {
        sentence: 'Ihr ___ mehr lernen. (sollen)',
        answer: 'sollt',
        translation: 'Deberíais estudiar más.',
      },
      {
        sentence: 'Ich ___ einen Kaffee, bitte. (möchten)',
        answer: 'möchte',
        translation: 'Quisiera un café, por favor.',
      },
      {
        sentence: 'Das Kind ___ noch nicht lesen. (können)',
        answer: 'kann',
        translation: 'El niño todavía no sabe leer.',
      },
      {
        sentence: 'Die Studenten ___ viel lernen. (müssen)',
        answer: 'müssen',
        translation: 'Los estudiantes tienen que estudiar mucho.',
      },
    ],
  },
  {
    skillId: 'de.a2.wordorder.verb-final',
    explanation:
      'Cuando hay dos verbos, el conjugado se queda segundo y el otro —infinitivo o participio— se va al FINAL de la frase. Es el «sándwich» del alemán.',
    variations: [
      {
        kind: 'order',
        sentence: 'Ich kann heute nicht kommen',
        answer: 'Ich kann heute nicht kommen',
        translation: 'Hoy no puedo venir.',
      },
      {
        kind: 'order',
        sentence: 'Wir haben einen Film gesehen',
        answer: 'Wir haben einen Film gesehen',
        translation: 'Hemos visto una película.',
      },
      {
        kind: 'order',
        sentence: 'Er muss morgen früh aufstehen',
        answer: 'Er muss morgen früh aufstehen',
        translation: 'Mañana tiene que levantarse temprano.',
      },
      {
        kind: 'order',
        sentence: 'Ich habe gestern Pizza gegessen',
        answer: 'Ich habe gestern Pizza gegessen',
        translation: 'Ayer comí pizza.',
      },
      {
        kind: 'order',
        sentence: 'Sie will nach Berlin fahren',
        answer: 'Sie will nach Berlin fahren',
        translation: 'Ella quiere ir a Berlín.',
      },
      {
        kind: 'order',
        sentence: 'Ich möchte einen Kaffee trinken',
        answer: 'Ich möchte einen Kaffee trinken',
        translation: 'Quiero tomar un café.',
      },
    ],
  },
  {
    skillId: 'de.a2.verb.separable',
    explanation:
      'En presente el prefijo se despega del verbo y salta al final de la frase: aufstehen → ich stehe um sieben **auf**. Vuelve a pegarse en el infinitivo y en el participio.',
    variations: [
      {
        sentence: 'Ich stehe um sieben ___. (aufstehen)',
        answer: 'auf',
        translation: 'Me levanto a las siete.',
      },
      {
        sentence: 'Wir kaufen im Supermarkt ___. (einkaufen)',
        answer: 'ein',
        translation: 'Hacemos la compra en el supermercado.',
      },
      {
        sentence: 'Der Zug kommt um zehn ___. (ankommen)',
        answer: 'an',
        translation: 'El tren llega a las diez.',
      },
      {
        sentence: 'Ruf mich später ___! (anrufen)',
        answer: 'an',
        translation: '¡Llámame más tarde!',
      },
      {
        sentence: 'Machst du bitte das Fenster ___? (aufmachen)',
        answer: 'auf',
        translation: '¿Abres la ventana, por favor?',
      },
      {
        sentence: 'Sie sieht gern ___. (fernsehen)',
        answer: 'fern',
        translation: 'A ella le gusta ver la tele.',
      },
      {
        sentence: 'Wann fängt der Film ___? (anfangen)',
        answer: 'an',
        translation: '¿Cuándo empieza la película?',
      },
      {
        sentence: 'Ich ziehe morgen ___. (umziehen)',
        answer: 'um',
        translation: 'Mañana me mudo.',
      },
    ],
  },
  {
    skillId: 'de.a2.adjective.comparative',
    explanation:
      'Comparativo: adjetivo + -er (schnell → schneller). Superlativo: am + adjetivo + -sten (am schnellsten). Los cortos suelen añadir Umlaut (groß → größer) y hay cuatro irregulares: gut → besser, viel → mehr, gern → lieber, hoch → höher.',
    variations: [
      {
        sentence: 'Anna ist ___ als Peter. (schnell)',
        answer: 'schneller',
        translation: 'Anna es más rápida que Peter.',
      },
      {
        sentence: 'Berlin ist ___ als München. (groß)',
        answer: 'größer',
        translation: 'Berlín es más grande que Múnich.',
      },
      {
        sentence: 'Das ist der ___ Film. (gut)',
        answer: 'beste',
        translation: 'Esa es la mejor película.',
      },
      {
        sentence: 'Ich trinke ___ Kaffee als Tee. (gern)',
        answer: 'lieber',
        translation: 'Prefiero el café al té.',
      },
      {
        sentence: 'Er läuft am ___. (schnell)',
        answer: 'schnellsten',
        translation: 'Él es el que corre más rápido.',
      },
      {
        sentence: 'Heute ist es ___ als gestern. (warm)',
        answer: 'wärmer',
        translation: 'Hoy hace más calor que ayer.',
      },
      {
        sentence: 'Das Auto ist ___ als das Fahrrad. (teuer)',
        answer: 'teurer',
        translation: 'El coche es más caro que la bici.',
      },
      {
        sentence: 'Sie hat ___ Zeit als ich. (viel)',
        answer: 'mehr',
        translation: 'Ella tiene más tiempo que yo.',
      },
    ],
  },
  {
    skillId: 'de.a2.case.akkusativ',
    explanation:
      'En Akkusativ solo cambia el masculino: der → den, ein → einen. Femenino, neutro y plural se quedan igual. Es la mejor noticia del caso alemán.',
    variations: [
      { sentence: 'Ich sehe ___ Mann. (der)', answer: 'den', translation: 'Veo al hombre.' },
      {
        sentence: 'Sie kauft ___ Zeitung. (die)',
        answer: 'die',
        translation: 'Ella compra el periódico. (el femenino no cambia)',
      },
      { sentence: 'Wir haben ___ Auto. (das)', answer: 'das', translation: 'Tenemos el coche.' },
      {
        sentence: 'Er sucht ___ Schlüssel. (ein)',
        answer: 'einen',
        translation: 'Él busca una llave.',
      },
      {
        sentence: 'Ich brauche ___ Stuhl. (der)',
        answer: 'den',
        translation: 'Necesito la silla.',
      },
      {
        sentence: 'Trinkst du ___ Kaffee? (der)',
        answer: 'den',
        translation: '¿Te tomas el café?',
      },
      { sentence: 'Sie liest ___ Buch. (das)', answer: 'das', translation: 'Ella lee el libro.' },
      {
        sentence: 'Ich kenne ___ Lehrer. (der)',
        answer: 'den',
        translation: 'Conozco al profesor.',
      },
    ],
  },
  {
    skillId: 'de.a2.case.dativ',
    explanation:
      'En Dativ cambian los tres: der → dem, die → der, das → dem, y el plural die → den (además el sustantivo suma una -n). Lo pide el objeto indirecto y verbos como helfen, danken y gehören.',
    variations: [
      {
        sentence: 'Ich gebe ___ Mann das Buch. (der)',
        answer: 'dem',
        translation: 'Le doy el libro al hombre.',
      },
      {
        sentence: 'Sie hilft ___ Frau. (die)',
        answer: 'der',
        translation: 'Ella ayuda a la mujer.',
      },
      {
        sentence: 'Wir danken ___ Kind. (das)',
        answer: 'dem',
        translation: 'Le damos las gracias al niño.',
      },
      {
        sentence: 'Er spricht mit ___ Lehrerin. (die)',
        answer: 'der',
        translation: 'Él habla con la profesora.',
      },
      {
        sentence: 'Das Buch gehört ___ Studenten. (der)',
        answer: 'dem',
        translation: 'El libro es del estudiante.',
      },
      { sentence: 'Ich fahre mit ___ Bus. (der)', answer: 'dem', translation: 'Voy en autobús.' },
      {
        sentence: 'Sie schreibt ___ Kindern einen Brief. (die, plural)',
        answer: 'den',
        translation: 'Ella les escribe una carta a los niños.',
      },
      {
        sentence: 'Nach ___ Arbeit gehe ich nach Hause. (die)',
        answer: 'der',
        translation: 'Después del trabajo me voy a casa.',
      },
    ],
  },
  {
    skillId: 'de.a2.preposition.fixed',
    explanation:
      'No se piensan, se memorizan. Siempre Akkusativ: für, durch, gegen, ohne, um. Siempre Dativ: aus, bei, mit, nach, seit, von, zu.',
    variations: [
      {
        sentence: 'Das Geschenk ist für ___ Vater. (der)',
        answer: 'den',
        translation: 'El regalo es para el padre.',
      },
      { sentence: 'Ich fahre mit ___ Zug. (der)', answer: 'dem', translation: 'Viajo en tren.' },
      {
        sentence: 'Wir gehen ohne ___ Hund spazieren. (der)',
        answer: 'den',
        translation: 'Salimos a pasear sin el perro.',
      },
      {
        sentence: 'Sie kommt aus ___ Schweiz. (die)',
        answer: 'der',
        translation: 'Ella viene de Suiza.',
      },
      {
        sentence: 'Nach ___ Kurs trinken wir Kaffee. (der)',
        answer: 'dem',
        translation: 'Después del curso tomamos café.',
      },
      {
        sentence: 'Er arbeitet bei ___ Firma. (die)',
        answer: 'der',
        translation: 'Él trabaja en la empresa.',
      },
      {
        sentence: 'Das Buch ist von ___ Lehrer. (der)',
        answer: 'dem',
        translation: 'El libro es del profesor.',
      },
      {
        sentence: 'Ich gehe durch ___ Park. (der)',
        answer: 'den',
        translation: 'Paso por el parque.',
      },
    ],
  },
  {
    skillId: 'de.a2.preposition.wechsel',
    explanation:
      'Las nueve de doble régimen se deciden con una pregunta: ¿wohin? (hay movimiento hacia un sitio) pide Akkusativ; ¿wo? (algo está quieto en un sitio) pide Dativ.',
    variations: [
      {
        sentence: 'Ich gehe in ___ Park. (der, hay movimiento)',
        answer: 'den',
        translation: 'Voy al parque. → wohin, Akkusativ',
      },
      {
        sentence: 'Ich bin in ___ Park. (der, estoy quieto)',
        answer: 'dem',
        translation: 'Estoy en el parque. → wo, Dativ',
      },
      {
        sentence: 'Das Buch liegt auf ___ Tisch. (der, está quieto)',
        answer: 'dem',
        translation: 'El libro está sobre la mesa.',
      },
      {
        sentence: 'Ich lege das Buch auf ___ Tisch. (der, hay movimiento)',
        answer: 'den',
        translation: 'Pongo el libro sobre la mesa.',
      },
      {
        sentence: 'Wir hängen das Bild an ___ Wand. (die, hay movimiento)',
        answer: 'die',
        translation: 'Colgamos el cuadro en la pared.',
      },
      {
        sentence: 'Das Bild hängt an ___ Wand. (die, está quieto)',
        answer: 'der',
        translation: 'El cuadro está colgado en la pared.',
      },
      {
        sentence: 'Die Katze springt unter ___ Bett. (das, hay movimiento)',
        answer: 'das',
        translation: 'El gato salta debajo de la cama.',
      },
      {
        sentence: 'Die Katze schläft unter ___ Bett. (das, está quieto)',
        answer: 'dem',
        translation: 'El gato duerme debajo de la cama.',
      },
    ],
  },
  {
    skillId: 'de.a2.verb.reflexive',
    explanation:
      'El pronombre reflexivo cambia con la persona: mich, dich, sich, uns, euch, sich. Solo la tercera persona y el usted usan sich, que es el que se dice de memoria.',
    variations: [
      {
        sentence: 'Ich freue ___ auf das Wochenende.',
        answer: 'mich',
        translation: 'Tengo ganas de que llegue el fin de semana.',
      },
      {
        sentence: 'Er interessiert ___ für Musik.',
        answer: 'sich',
        translation: 'A él le interesa la música.',
      },
      { sentence: 'Wir treffen ___ um acht.', answer: 'uns', translation: 'Nos vemos a las ocho.' },
      {
        sentence: 'Ihr setzt ___ auf das Sofa.',
        answer: 'euch',
        translation: 'Os sentáis en el sofá.',
      },
      {
        sentence: 'Sie erinnern ___ an den Film.',
        answer: 'sich',
        translation: 'Ellos se acuerdan de la película.',
      },
      { sentence: 'Ich ziehe ___ schnell an.', answer: 'mich', translation: 'Me visto rápido.' },
      {
        sentence: 'Wie fühlst du ___ heute?',
        answer: 'dich',
        translation: '¿Cómo te sientes hoy?',
      },
      {
        sentence: 'Das Kind wäscht ___ allein.',
        answer: 'sich',
        translation: 'El niño se lava solo.',
      },
    ],
  },
  {
    skillId: 'de.a2.pronoun.akkusativ',
    explanation:
      'Los pronombres en Akkusativ son mich, dich, ihn, sie, es, uns, euch, sie/Sie. El que más cuesta es ihn: der Mann → ihn, porque el pronombre sigue al género de la palabra.',
    variations: [
      {
        sentence: 'Kennst du Peter? — Ja, ich kenne ___.',
        answer: 'ihn',
        translation: '¿Conoces a Peter? — Sí, lo conozco.',
      },
      {
        sentence: 'Siehst du Anna? — Ja, ich sehe ___.',
        answer: 'sie',
        translation: '¿Ves a Anna? — Sí, la veo.',
      },
      {
        sentence: 'Wo ist das Buch? Ich suche ___.',
        answer: 'es',
        translation: '¿Dónde está el libro? Lo estoy buscando.',
      },
      { sentence: 'Ruf ___ bitte an! (a mí)', answer: 'mich', translation: '¡Llámame, por favor!' },
      {
        sentence: 'Ich besuche ___ morgen. (a ti)',
        answer: 'dich',
        translation: 'Mañana te visito.',
      },
      {
        sentence: 'Der Lehrer fragt ___. (a nosotros)',
        answer: 'uns',
        translation: 'El profesor nos pregunta.',
      },
      {
        sentence: 'Ich verstehe ___ nicht. (a vosotros)',
        answer: 'euch',
        translation: 'No os entiendo.',
      },
      {
        sentence: 'Die Kinder? Ich hole ___ um drei ab.',
        answer: 'sie',
        translation: '¿Los niños? Los recojo a las tres.',
      },
    ],
  },
  {
    skillId: 'de.a2.pronoun.possessive',
    explanation:
      'El posesivo se comporta como ein: sin terminación en masculino y neutro nominativo (mein Bruder, mein Auto), con -e en femenino y plural (meine Schwester), y con -en en el masculino de Akkusativ (meinen Vater).',
    variations: [
      { sentence: 'Das ist ___ Bruder. (mi)', answer: 'mein', translation: 'Este es mi hermano.' },
      {
        sentence: 'Das ist ___ Schwester. (mi)',
        answer: 'meine',
        translation: 'Esta es mi hermana.',
      },
      {
        sentence: 'Ich sehe ___ Vater. (tu, Akkusativ)',
        answer: 'deinen',
        translation: 'Veo a tu padre.',
      },
      {
        sentence: 'Wo ist ___ Auto? (su, de él)',
        answer: 'sein',
        translation: '¿Dónde está su coche?',
      },
      {
        sentence: 'Ich fahre mit ___ Mutter. (mi, Dativ)',
        answer: 'meiner',
        translation: 'Voy con mi madre.',
      },
      {
        sentence: 'Das sind ___ Kinder. (nuestros)',
        answer: 'unsere',
        translation: 'Estos son nuestros hijos.',
      },
      {
        sentence: 'Sie liebt ___ Hund. (su, de ella, Akkusativ)',
        answer: 'ihren',
        translation: 'Ella quiere a su perro.',
      },
      {
        sentence: 'Wie heißt ___ Lehrerin? (vuestra)',
        answer: 'eure',
        translation: '¿Cómo se llama vuestra profesora?',
      },
    ],
  },
  {
    skillId: 'de.a2.time.past-future',
    explanation:
      'Con el Perfekt para el pasado y el presente para el futuro alcanza para el alemán del día a día: «Morgen fahre ich nach Berlin» es futuro aunque el verbo esté en presente. Lo que marca el tiempo es la expresión temporal.',
    variations: [
      {
        sentence: '___ habe ich Deutsch gelernt. (ayer)',
        answer: 'Gestern',
        translation: 'Ayer estudié alemán.',
      },
      {
        sentence: '___ fahre ich nach Berlin. (mañana)',
        answer: 'Morgen',
        translation: 'Mañana voy a Berlín.',
      },
      {
        sentence: 'Nächste Woche ___ ich meine Familie. (besuchen)',
        answer: 'besuche',
        translation: 'La semana que viene visito a mi familia.',
      },
      {
        sentence: 'Letzten Sommer ___ wir in Italien. (sein)',
        answer: 'waren',
        translation: 'El verano pasado estuvimos en Italia.',
      },
      {
        sentence: '___ Jahr habe ich Deutsch angefangen. (el año pasado)',
        answer: 'Letztes',
        translation: 'El año pasado empecé con el alemán.',
      },
      {
        sentence: '___ Woche war ich krank. (la semana pasada)',
        answer: 'Letzte',
        translation: 'La semana pasada estuve enfermo.',
      },
      {
        sentence: 'In zwei Tagen ___ der Kurs. (beginnen)',
        answer: 'beginnt',
        translation: 'El curso empieza en dos días.',
      },
      {
        sentence: 'Heute Abend ___ ich einen Film. (sehen)',
        answer: 'sehe',
        translation: 'Esta noche veo una película.',
      },
    ],
  },

  // ══ B1 ═══════════════════════════════════════════════════════════════════

  {
    skillId: 'de.b1.wordorder.subordinate',
    explanation:
      'Toda conjunción subordinante (weil, dass, obwohl, wenn) manda el verbo conjugado al FINAL de su parte de la frase. Si hay dos verbos, el conjugado va el último de todos: «…weil sie arbeiten muss».',
    variations: [
      {
        kind: 'order',
        sentence: 'Ich bleibe zu Hause, weil ich krank bin',
        answer: 'Ich bleibe zu Hause, weil ich krank bin',
        translation: 'Me quedo en casa porque estoy enfermo.',
      },
      {
        kind: 'order',
        sentence: 'Er sagt, dass er morgen kommt',
        answer: 'Er sagt, dass er morgen kommt',
        translation: 'Dice que viene mañana.',
      },
      {
        kind: 'order',
        sentence: 'Obwohl es regnet, gehen wir spazieren',
        answer: 'Obwohl es regnet, gehen wir spazieren',
        translation: 'Aunque llueve, salimos a pasear.',
      },
      {
        kind: 'order',
        sentence: 'Wenn ich Zeit habe, lese ich ein Buch',
        answer: 'Wenn ich Zeit habe, lese ich ein Buch',
        translation: 'Cuando tengo tiempo, leo un libro.',
      },
      {
        kind: 'order',
        sentence: 'Ich weiß, dass du Recht hast',
        answer: 'Ich weiß, dass du Recht hast',
        translation: 'Sé que tienes razón.',
      },
      {
        kind: 'order',
        sentence: 'Sie kommt nicht, weil sie arbeiten muss',
        answer: 'Sie kommt nicht, weil sie arbeiten muss',
        translation: 'No viene porque tiene que trabajar.',
      },
    ],
  },
  {
    skillId: 'de.b1.conjunction.subordinating',
    explanation:
      'weil = porque (la causa), dass = que (el contenido), obwohl = aunque (el contraste), wenn = cuando o si (la condición). Las cuatro mandan el verbo al final; ojo con denn, que también significa «porque» pero NO lo manda.',
    variations: [
      {
        sentence: 'Ich lerne Deutsch, ___ ich in Berlin arbeiten will.',
        answer: 'weil',
        translation: 'Aprendo alemán porque quiero trabajar en Berlín.',
      },
      {
        sentence: 'Ich glaube, ___ er Recht hat.',
        answer: 'dass',
        translation: 'Creo que tiene razón.',
      },
      {
        sentence: '___ es regnet, gehen wir spazieren.',
        answer: 'Obwohl',
        translation: 'Aunque llueve, salimos a pasear.',
      },
      {
        sentence: '___ ich Zeit habe, rufe ich dich an.',
        answer: 'Wenn',
        translation: 'Cuando tenga tiempo, te llamo.',
      },
      {
        sentence: 'Sie ist müde, ___ sie viel gearbeitet hat.',
        answer: 'weil',
        translation: 'Está cansada porque ha trabajado mucho.',
      },
      {
        sentence: 'Es ist schade, ___ du nicht kommen kannst.',
        answer: 'dass',
        translation: 'Es una pena que no puedas venir.',
      },
      {
        sentence: '___ er krank ist, geht er zur Arbeit.',
        answer: 'Obwohl',
        translation: 'Aunque está enfermo, va a trabajar.',
      },
      {
        sentence: '___ du fertig bist, sag mir Bescheid.',
        answer: 'Wenn',
        translation: 'Cuando termines, avísame.',
      },
    ],
  },
  {
    skillId: 'de.b1.verb.praeteritum',
    explanation:
      'El Präteritum es el pasado de los libros y las noticias, pero sein, haben y los modales lo usan también al hablar. Regulares: raíz + -te (machen → machte). Irregulares: cambian la vocal y no llevan -te (gehen → ging).',
    variations: [
      {
        sentence: 'Gestern ___ ich krank. (sein)',
        answer: 'war',
        translation: 'Ayer estuve enfermo.',
      },
      {
        sentence: 'Wir ___ keine Zeit. (haben)',
        answer: 'hatten',
        translation: 'No teníamos tiempo.',
      },
      { sentence: 'Er ___ nach Hause. (gehen)', answer: 'ging', translation: 'Él se fue a casa.' },
      {
        sentence: 'Sie ___ das ganze Buch. (lesen)',
        answer: 'las',
        translation: 'Ella leyó el libro entero.',
      },
      { sentence: 'Ich ___ das nicht. (können)', answer: 'konnte', translation: 'Yo no podía.' },
      {
        sentence: 'Das Kind ___ die Aufgabe. (machen)',
        answer: 'machte',
        translation: 'El niño hizo la tarea.',
      },
      {
        sentence: 'Wir ___ nach Berlin. (fahren)',
        answer: 'fuhren',
        translation: 'Fuimos a Berlín.',
      },
      {
        sentence: 'Er ___ mir einen Brief. (schreiben)',
        answer: 'schrieb',
        translation: 'Él me escribió una carta.',
      },
    ],
  },
  {
    skillId: 'de.b1.clause.relative',
    explanation:
      'El pronombre relativo toma el GÉNERO de la palabra a la que se refiere, pero el CASO de su función dentro de la subordinada: der Mann, **der** hier arbeitet (sujeto) frente a der Mann, **den** ich sehe (objeto).',
    variations: [
      {
        sentence: 'Das ist der Mann, ___ hier arbeitet.',
        answer: 'der',
        translation: 'Ese es el hombre que trabaja aquí. (sujeto)',
      },
      {
        sentence: 'Das ist der Mann, ___ ich gestern gesehen habe.',
        answer: 'den',
        translation: 'Ese es el hombre al que vi ayer. (objeto → Akkusativ)',
      },
      {
        sentence: 'Das ist die Frau, ___ mir geholfen hat.',
        answer: 'die',
        translation: 'Esa es la mujer que me ayudó.',
      },
      {
        sentence: 'Das ist das Buch, ___ ich gerade lese.',
        answer: 'das',
        translation: 'Ese es el libro que estoy leyendo.',
      },
      {
        sentence: 'Das ist der Freund, ___ ich das Buch gegeben habe.',
        answer: 'dem',
        translation: 'Ese es el amigo al que le di el libro. (Dativ)',
      },
      {
        sentence: 'Kennst du die Leute, ___ dort stehen?',
        answer: 'die',
        translation: '¿Conoces a la gente que está ahí?',
      },
      {
        sentence: 'Das ist die Stadt, in ___ ich wohne.',
        answer: 'der',
        translation: 'Esa es la ciudad en la que vivo.',
      },
      {
        sentence: 'Das ist das Auto, ___ meinem Bruder gehört.',
        answer: 'das',
        translation: 'Ese es el coche que es de mi hermano.',
      },
    ],
  },
  {
    skillId: 'de.b1.clause.indirect-question',
    explanation:
      'La pregunta indirecta pierde la inversión y manda el verbo al final. Si la directa era de sí o no, se introduce con ob; si tenía palabra W, esa misma palabra hace de conjunción.',
    variations: [
      {
        sentence: 'Weißt du, ___ er heute kommt? (sí/no)',
        answer: 'ob',
        translation: '¿Sabes si viene hoy?',
      },
      {
        sentence: 'Ich weiß nicht, ___ er wohnt. (dónde)',
        answer: 'wo',
        translation: 'No sé dónde vive.',
      },
      {
        sentence: 'Kannst du mir sagen, ___ der Zug fährt? (cuándo)',
        answer: 'wann',
        translation: '¿Puedes decirme cuándo sale el tren?',
      },
      {
        sentence: 'Sie fragt, ___ wir Zeit haben. (sí/no)',
        answer: 'ob',
        translation: 'Ella pregunta si tenemos tiempo.',
      },
      {
        sentence: 'Weißt du, ___ das Buch gehört? (a quién)',
        answer: 'wem',
        translation: '¿Sabes de quién es el libro?',
      },
      {
        sentence: 'Er will wissen, ___ du heißt. (cómo)',
        answer: 'wie',
        translation: 'Él quiere saber cómo te llamas.',
      },
      {
        sentence: 'Ich habe keine Ahnung, ___ er das gemacht hat. (por qué)',
        answer: 'warum',
        translation: 'No tengo ni idea de por qué lo hizo.',
      },
      {
        sentence: 'Sag mir bitte, ___ du am Wochenende machst. (qué)',
        answer: 'was',
        translation: 'Dime qué haces el fin de semana.',
      },
    ],
  },
  {
    skillId: 'de.b1.clause.final',
    explanation:
      'um…zu cuando el sujeto es el MISMO en las dos partes; damit cuando cambia. «Ich lerne, um zu arbeiten» (yo y yo) frente a «Ich spreche langsam, damit du mich verstehst» (yo y vos).',
    variations: [
      {
        sentence: 'Ich lerne Deutsch, ___ in Berlin zu arbeiten.',
        answer: 'um',
        translation: 'Aprendo alemán para trabajar en Berlín. (mismo sujeto)',
      },
      {
        sentence: 'Ich spreche langsam, ___ du mich verstehst.',
        answer: 'damit',
        translation: 'Hablo despacio para que me entiendas. (cambia el sujeto)',
      },
      {
        sentence: 'Sie geht früh los, ___ pünktlich zu sein.',
        answer: 'um',
        translation: 'Sale temprano para llegar puntual.',
      },
      {
        sentence: 'Er erklärt es noch einmal, ___ alle es verstehen.',
        answer: 'damit',
        translation: 'Lo explica otra vez para que todos lo entiendan.',
      },
      {
        sentence: 'Wir sparen Geld, ___ eine Reise zu machen.',
        answer: 'um',
        translation: 'Ahorramos dinero para hacer un viaje.',
      },
      {
        sentence: 'Ich schreibe es auf, ___ ich es nicht vergesse.',
        answer: 'damit',
        translation: 'Lo apunto para no olvidarlo.',
      },
      {
        sentence: 'Sie ruft an, ___ einen Termin zu vereinbaren.',
        answer: 'um',
        translation: 'Llama para concertar una cita.',
      },
      {
        sentence: 'Ich mache das Fenster auf, ___ es nicht so warm ist.',
        answer: 'damit',
        translation: 'Abro la ventana para que no haga tanto calor.',
      },
    ],
  },
  {
    skillId: 'de.b1.case.genitiv',
    explanation:
      'El Genitiv es la posesión formal. Masculino y neutro: des + una -(e)s en el sustantivo (des Mannes). Femenino y plural: der. Al hablar se sustituye casi siempre por von + Dativ.',
    variations: [
      {
        sentence: 'Das Auto ___ Mannes ist neu. (der Mann)',
        answer: 'des',
        translation: 'El coche del hombre es nuevo.',
      },
      {
        sentence: 'Die Farbe ___ Hauses gefällt mir. (das Haus)',
        answer: 'des',
        translation: 'Me gusta el color de la casa.',
      },
      {
        sentence: 'Das Ende ___ Geschichte war traurig. (die Geschichte)',
        answer: 'der',
        translation: 'El final de la historia fue triste.',
      },
      {
        sentence: 'Die Meinung ___ Leute ist wichtig. (die Leute)',
        answer: 'der',
        translation: 'La opinión de la gente es importante.',
      },
      {
        sentence: 'Trotz ___ Regens gehe ich spazieren. (der Regen)',
        answer: 'des',
        translation: 'A pesar de la lluvia salgo a pasear.',
      },
      {
        sentence: 'Während ___ Woche arbeite ich. (die Woche)',
        answer: 'der',
        translation: 'Durante la semana trabajo.',
      },
      {
        sentence: 'Wegen ___ Wetters bleiben wir zu Hause. (das Wetter)',
        answer: 'des',
        translation: 'Por el tiempo nos quedamos en casa.',
      },
      {
        sentence: 'Das ist das Büro ___ Chefin. (die Chefin)',
        answer: 'der',
        translation: 'Esa es la oficina de la jefa.',
      },
    ],
  },
  {
    skillId: 'de.b1.adjective.declension',
    explanation:
      'La terminación depende de si el artículo ya marca el género. Con der/die/das ya está marcado y el adjetivo se relaja (-e o -en); con ein/kein/mein el adjetivo tiene que marcarlo él: ein gut**er** Mann, ein gut**es** Kind.',
    variations: [
      {
        sentence: 'Der ___ Mann kommt. (gut)',
        answer: 'gute',
        translation: 'El hombre bueno viene.',
      },
      {
        sentence: 'Ein ___ Mann kommt. (gut)',
        answer: 'guter',
        translation: 'Un hombre bueno viene. (ein no marca el masculino: lo marca el adjetivo)',
      },
      {
        sentence: 'Das ___ Kind spielt. (klein)',
        answer: 'kleine',
        translation: 'El niño pequeño juega.',
      },
      {
        sentence: 'Ein ___ Kind spielt. (klein)',
        answer: 'kleines',
        translation: 'Un niño pequeño juega.',
      },
      {
        sentence: 'Ich sehe den ___ Hund. (groß)',
        answer: 'großen',
        translation: 'Veo al perro grande.',
      },
      {
        sentence: 'Sie hat eine ___ Wohnung. (schön)',
        answer: 'schöne',
        translation: 'Ella tiene un piso bonito.',
      },
      {
        sentence: 'Wir wohnen in einem ___ Haus. (alt)',
        answer: 'alten',
        translation: 'Vivimos en una casa vieja.',
      },
      {
        sentence: 'Die ___ Bücher sind teuer. (neu)',
        answer: 'neuen',
        translation: 'Los libros nuevos son caros.',
      },
    ],
  },
  {
    skillId: 'de.b1.verb.konjunktiv2',
    explanation:
      'wäre, hätte y könnte son la versión educada de sein, haben y können. No son pasado: sirven para pedir sin sonar brusco y para hablar de lo hipotético.',
    variations: [
      {
        sentence: '___ Sie so nett, mir zu helfen? (sein)',
        answer: 'Wären',
        translation: '¿Sería tan amable de ayudarme?',
      },
      {
        sentence: '___ ich bitte die Rechnung? (haben)',
        answer: 'Hätte',
        translation: '¿Me trae la cuenta, por favor?',
      },
      {
        sentence: '___ Sie mir bitte helfen? (können)',
        answer: 'Könnten',
        translation: '¿Podría ayudarme, por favor?',
      },
      {
        sentence: 'Das ___ sehr nett. (sein)',
        answer: 'wäre',
        translation: 'Eso sería muy amable.',
      },
      {
        sentence: 'Ich ___ gern ein Zimmer mit Blick. (haben)',
        answer: 'hätte',
        translation: 'Querría una habitación con vistas.',
      },
      {
        sentence: '___ du mir kurz helfen? (können)',
        answer: 'Könntest',
        translation: '¿Me echarías una mano un momento?',
      },
      {
        sentence: 'Es ___ schön, wenn du kommst. (sein)',
        answer: 'wäre',
        translation: 'Sería bonito que vinieras.',
      },
      {
        sentence: 'Wir ___ gern reserviert. (haben)',
        answer: 'hätten',
        translation: 'Nos gustaría haber reservado.',
      },
    ],
  },
  {
    skillId: 'de.b1.verb.konjunktiv2-wuerde',
    explanation:
      'Para casi todos los verbos el Konjunktiv II se arma con würde + infinitivo al final. Solo sein, haben y los modales tienen forma propia (wäre, hätte, könnte); con el resto, würde.',
    variations: [
      {
        sentence: 'Ich ___ mich über eine Lösung freuen.',
        answer: 'würde',
        translation: 'Me alegraría que hubiera una solución.',
      },
      {
        sentence: '___ Sie mir bitte eine Antwort geben?',
        answer: 'Würden',
        translation: '¿Me daría una respuesta, por favor?',
      },
      {
        sentence: 'Wir ___ gern ein anderes Zimmer bekommen.',
        answer: 'würden',
        translation: 'Nos gustaría que nos dieran otra habitación.',
      },
      {
        sentence: '___ du das für mich machen?',
        answer: 'Würdest',
        translation: '¿Harías eso por mí?',
      },
      {
        sentence: 'Er ___ nie so etwas sagen.',
        answer: 'würde',
        translation: 'Él nunca diría algo así.',
      },
      {
        sentence: 'Ich ___ lieber morgen kommen.',
        answer: 'würde',
        translation: 'Preferiría venir mañana.',
      },
      {
        sentence: 'Die Gäste ___ sich sehr freuen.',
        answer: 'würden',
        translation: 'Los huéspedes se alegrarían mucho.',
      },
      {
        sentence: '___ ihr mir bitte helfen?',
        answer: 'Würdet',
        translation: '¿Me ayudaríais, por favor?',
      },
    ],
  },
  {
    skillId: 'de.b1.verb.perfekt-zustand',
    explanation:
      'haben + participio cuenta la ACCIÓN: «ich habe das Fenster geöffnet». sein + participio describe el ESTADO que quedó: «das Fenster ist geöffnet». La forma es casi la misma; lo que cambia es de qué se está hablando.',
    variations: [
      {
        sentence: 'Ich ___ das Fenster geöffnet. (la acción)',
        answer: 'habe',
        translation: 'He abierto la ventana.',
      },
      {
        sentence: 'Das Fenster ___ geöffnet. (el estado)',
        answer: 'ist',
        translation: 'La ventana está abierta.',
      },
      {
        sentence: 'Wir ___ das Problem gelöst. (la acción)',
        answer: 'haben',
        translation: 'Hemos resuelto el problema.',
      },
      {
        sentence: 'Das Problem ___ gelöst. (el estado)',
        answer: 'ist',
        translation: 'El problema está resuelto.',
      },
      {
        sentence: 'Der Kellner ___ den Tisch reserviert. (la acción)',
        answer: 'hat',
        translation: 'El camarero ha reservado la mesa.',
      },
      {
        sentence: 'Der Tisch ___ reserviert. (el estado)',
        answer: 'ist',
        translation: 'La mesa está reservada.',
      },
      {
        sentence: 'Sie ___ die Tür geschlossen. (la acción)',
        answer: 'hat',
        translation: 'Ella ha cerrado la puerta.',
      },
      {
        sentence: 'Die Tür ___ geschlossen. (el estado)',
        answer: 'ist',
        translation: 'La puerta está cerrada.',
      },
    ],
  },
  {
    skillId: 'de.b1.adverb.direction',
    explanation:
      'hin = allá (el movimiento se aleja del que habla), her = acá (se acerca). Y da- + preposición sustituye a «preposición + eso»: dahinter es «detrás de eso». Si la preposición empieza por vocal, entre medio va una -r-: darüber, darunter.',
    variations: [
      {
        sentence: 'Komm ___! Hier ist es warm. (quien habla está adentro)',
        answer: 'herein',
        translation: '¡Entrá! Acá hace calor.',
      },
      {
        sentence: 'Geh ___! Ich warte draußen. (quien habla está afuera)',
        answer: 'hinein',
        translation: '¡Entrá! Yo espero afuera.',
      },
      {
        sentence: 'Ich gehe die Treppe ___. (subo alejándome)',
        answer: 'hinauf',
        translation: 'Subo la escalera.',
      },
      {
        sentence: 'Das Haus ist schön, der Garten liegt ___. (detrás de eso)',
        answer: 'dahinter',
        translation: 'La casa es bonita, el jardín está detrás.',
      },
      {
        sentence: 'Ein Bild hängt ___. (encima de eso)',
        answer: 'darüber',
        translation: 'Hay un cuadro colgado encima.',
      },
      {
        sentence: 'Die Schuhe sind ___. (debajo de eso)',
        answer: 'darunter',
        translation: 'Los zapatos están debajo.',
      },
      {
        sentence: 'Komm ___! Ich bin auf dieser Seite. (hacia este lado)',
        answer: 'herüber',
        translation: '¡Vení para acá! Estoy de este lado.',
      },
      {
        sentence: 'Stelle die Tasche ___. (al lado de eso)',
        answer: 'daneben',
        translation: 'Poné la bolsa al lado.',
      },
    ],
  },
  {
    skillId: 'de.b1.verb.with-preposition',
    explanation:
      'Cada verbo se casa con una preposición y hay que memorizar la pareja entera: warten auf, denken an, sich freuen über, sich interessieren für, Angst haben vor. La preposición no se deduce de la del español.',
    variations: [
      { sentence: 'Ich warte ___ den Bus.', answer: 'auf', translation: 'Espero el autobús.' },
      { sentence: 'Denkst du ___ mich?', answer: 'an', translation: '¿Piensas en mí?' },
      {
        sentence: 'Sie freut sich ___ das Geschenk.',
        answer: 'über',
        translation: 'Ella se alegra por el regalo.',
      },
      {
        sentence: 'Er interessiert sich ___ Musik.',
        answer: 'für',
        translation: 'A él le interesa la música.',
      },
      {
        sentence: 'Ich spreche ___ meinem Chef.',
        answer: 'mit',
        translation: 'Hablo con mi jefe.',
      },
      {
        sentence: 'Wir hoffen ___ gutes Wetter.',
        answer: 'auf',
        translation: 'Esperamos que haga buen tiempo.',
      },
      {
        sentence: 'Sie hat Angst ___ Hunden.',
        answer: 'vor',
        translation: 'Ella tiene miedo a los perros.',
      },
      {
        sentence: 'Ich bedanke mich ___ deine Hilfe.',
        answer: 'für',
        translation: 'Te doy las gracias por tu ayuda.',
      },
    ],
  },

  // ══ B2 ═══════════════════════════════════════════════════════════════════

  {
    skillId: 'de.b2.verb.futur',
    explanation:
      'Futur I: werden + infinitivo al final. Futur II: werden + participio + haben/sein, para suponer algo que ya pasó. En el día a día el futuro se dice con presente; el Futur I sirve sobre todo para promesas y pronósticos.',
    variations: [
      {
        sentence: 'Ich ___ dich morgen anrufen.',
        answer: 'werde',
        translation: 'Te llamaré mañana.',
      },
      { sentence: '___ du mir helfen?', answer: 'Wirst', translation: '¿Me ayudarás?' },
      { sentence: 'Es ___ morgen regnen.', answer: 'wird', translation: 'Mañana lloverá.' },
      {
        sentence: 'Wir ___ nächstes Jahr umziehen.',
        answer: 'werden',
        translation: 'El año que viene nos mudaremos.',
      },
      {
        sentence: 'Sie ___ das sicher schaffen.',
        answer: 'wird',
        translation: 'Seguro que lo consigue.',
      },
      {
        sentence: 'Ihr ___ euch bestimmt freuen.',
        answer: 'werdet',
        translation: 'Seguro que os alegraréis.',
      },
      {
        sentence: 'Er wird den Termin vergessen ___. (Futur II)',
        answer: 'haben',
        translation: 'Se habrá olvidado de la cita.',
      },
      {
        sentence: 'Sie wird schon nach Hause gegangen ___. (Futur II)',
        answer: 'sein',
        translation: 'Ya se habrá ido a casa.',
      },
    ],
  },
  {
    skillId: 'de.b2.clause.conditional-irreal',
    explanation:
      'El condicional irreal lleva Konjunktiv II en las DOS partes: «Wenn ich Zeit hätte, würde ich kommen». Para lo que ya no tiene arreglo se arma con hätte o wäre + participio: «Wenn ich Zeit gehabt hätte, wäre ich gekommen».',
    variations: [
      {
        sentence: 'Wenn ich Zeit ___, würde ich kommen. (haben)',
        answer: 'hätte',
        translation: 'Si tuviera tiempo, iría.',
      },
      {
        sentence: 'Wenn ich reich ___, würde ich viel reisen. (sein)',
        answer: 'wäre',
        translation: 'Si fuera rico, viajaría mucho.',
      },
      {
        sentence: 'Wenn du früher gekommen ___, hättest du ihn getroffen. (sein)',
        answer: 'wärst',
        translation: 'Si hubieras venido antes, lo habrías visto.',
      },
      {
        sentence: 'Wenn wir mehr Geld ___, würden wir ein Haus kaufen. (haben)',
        answer: 'hätten',
        translation: 'Si tuviéramos más dinero, compraríamos una casa.',
      },
      {
        sentence: 'Ich ___ dir helfen, wenn ich könnte. (werden)',
        answer: 'würde',
        translation: 'Te ayudaría si pudiera.',
      },
      {
        sentence: 'Wenn ich das gewusst ___, hätte ich nichts gesagt. (haben)',
        answer: 'hätte',
        translation: 'Si lo hubiera sabido, no habría dicho nada.',
      },
      {
        sentence: 'An deiner Stelle ___ ich das nicht machen. (werden)',
        answer: 'würde',
        translation: 'Yo en tu lugar no lo haría.',
      },
      {
        sentence: 'Wenn er nicht krank ___, wäre er gekommen. (sein)',
        answer: 'wäre',
        translation: 'Si no hubiera estado enfermo, habría venido.',
      },
    ],
  },
  {
    skillId: 'de.b2.voice.passive',
    explanation:
      'La pasiva se arma con werden + participio al final: «Das Haus wird gebaut». En pasado, wurde; en Perfekt, ist + participio + worden. Quien hace la acción, si aparece, va con von.',
    variations: [
      {
        sentence: 'Das Haus ___ gerade gebaut.',
        answer: 'wird',
        translation: 'La casa se está construyendo.',
      },
      {
        sentence: 'Die Briefe ___ jeden Tag geschrieben.',
        answer: 'werden',
        translation: 'Las cartas se escriben todos los días.',
      },
      {
        sentence: 'Das Auto ___ gestern repariert. (pasado)',
        answer: 'wurde',
        translation: 'El coche se reparó ayer.',
      },
      {
        sentence: 'Die Fenster ___ letzte Woche geputzt. (pasado)',
        answer: 'wurden',
        translation: 'Las ventanas se limpiaron la semana pasada.',
      },
      {
        sentence: 'Der Vertrag ist gestern unterschrieben ___. (Perfekt)',
        answer: 'worden',
        translation: 'El contrato se firmó ayer.',
      },
      { sentence: 'Hier ___ nicht geraucht.', answer: 'wird', translation: 'Aquí no se fuma.' },
      {
        sentence: 'Das Problem ___ von den Technikern gelöst.',
        answer: 'wird',
        translation: 'El problema lo resuelven los técnicos.',
      },
      {
        sentence: 'Die Rechnung ___ schon bezahlt. (pasado)',
        answer: 'wurde',
        translation: 'La factura ya se pagó.',
      },
    ],
  },
  {
    skillId: 'de.b2.voice.zustandspassiv',
    explanation:
      'werden + participio es el PROCESO (das Fenster wird geöffnet: lo están abriendo); sein + participio es el ESTADO que queda (das Fenster ist geöffnet: está abierto). La frase se parece; lo que cambia es de qué se habla.',
    variations: [
      {
        sentence: 'Das Geschäft ___ um acht geöffnet. (el proceso)',
        answer: 'wird',
        translation: 'La tienda se abre a las ocho.',
      },
      {
        sentence: 'Das Geschäft ___ jetzt geöffnet. (el estado)',
        answer: 'ist',
        translation: 'La tienda está abierta ahora.',
      },
      {
        sentence: 'Der Brief ___ gerade geschrieben. (el proceso)',
        answer: 'wird',
        translation: 'La carta se está escribiendo.',
      },
      {
        sentence: 'Der Brief ___ schon geschrieben. (el estado)',
        answer: 'ist',
        translation: 'La carta ya está escrita.',
      },
      {
        sentence: 'Die Tür ___ abgeschlossen. (el estado)',
        answer: 'ist',
        translation: 'La puerta está cerrada con llave.',
      },
      {
        sentence: 'Die Tür ___ jeden Abend abgeschlossen. (el proceso)',
        answer: 'wird',
        translation: 'La puerta se cierra con llave cada noche.',
      },
      {
        sentence: 'Das Essen ___ schon vorbereitet. (el estado)',
        answer: 'ist',
        translation: 'La comida ya está lista.',
      },
      {
        sentence: 'Das Essen ___ gerade vorbereitet. (el proceso)',
        answer: 'wird',
        translation: 'La comida se está preparando.',
      },
    ],
  },
  {
    skillId: 'de.b2.connector.discourse',
    explanation:
      'deshalb, deswegen, trotzdem y allerdings NO son subordinantes: van primeros y el verbo se queda segundo. «Es regnet. Deshalb bleibe ich zu Hause» — nunca «deshalb ich bleibe».',
    variations: [
      {
        sentence: 'Es regnet. ___ bleibe ich zu Hause. (por eso)',
        answer: 'Deshalb',
        translation: 'Llueve. Por eso me quedo en casa.',
      },
      {
        sentence: 'Er hat viel gelernt. ___ hat er bestanden. (por eso)',
        answer: 'Deswegen',
        translation: 'Estudió mucho. Por eso aprobó.',
      },
      {
        sentence: 'Es war kalt. ___ sind wir spazieren gegangen. (aun así)',
        answer: 'Trotzdem',
        translation: 'Hacía frío. Aun así salimos a pasear.',
      },
      {
        sentence: 'Das Hotel war gut. ___ war es zu teuer. (sin embargo)',
        answer: 'Allerdings',
        translation: 'El hotel estaba bien. Sin embargo, era caro.',
      },
      {
        sentence: 'Ich habe keine Zeit. ___ helfe ich dir. (aun así)',
        answer: 'Trotzdem',
        translation: 'No tengo tiempo. Aun así te ayudo.',
      },
      {
        sentence: 'Sie ist krank. ___ kommt sie nicht. (por eso)',
        answer: 'Deshalb',
        translation: 'Está enferma. Por eso no viene.',
      },
      {
        sentence: 'Zuerst essen wir. ___ gehen wir ins Kino. (después)',
        answer: 'Danach',
        translation: 'Primero comemos. Después vamos al cine.',
      },
      {
        sentence: 'Der Zug hatte Verspätung. ___ kam ich zu spät. (por eso)',
        answer: 'Deswegen',
        translation: 'El tren llegó tarde. Por eso llegué tarde.',
      },
    ],
  },
  {
    skillId: 'de.b2.conjunction.double',
    explanation:
      'Van en pareja y hay que poner las dos mitades: sowohl…als auch (tanto… como), entweder…oder (o… o), weder…noch (ni… ni), je…desto (cuanto más… más), nicht nur…sondern auch (no solo… sino también).',
    variations: [
      {
        sentence: '___ Anna als auch Peter kommen.',
        answer: 'Sowohl',
        translation: 'Vienen tanto Anna como Peter.',
      },
      {
        sentence: 'Sowohl Anna ___ auch Peter kommen.',
        answer: 'als',
        translation: 'Vienen tanto Anna como Peter.',
      },
      {
        sentence: 'Entweder gehen wir ins Kino ___ wir bleiben zu Hause.',
        answer: 'oder',
        translation: 'O vamos al cine o nos quedamos en casa.',
      },
      {
        sentence: 'Er spricht ___ Deutsch noch Englisch.',
        answer: 'weder',
        translation: 'No habla ni alemán ni inglés.',
      },
      {
        sentence: 'Je mehr ich lerne, ___ besser verstehe ich.',
        answer: 'desto',
        translation: 'Cuanto más estudio, mejor entiendo.',
      },
      {
        sentence: '___ mehr ich lerne, desto besser verstehe ich.',
        answer: 'Je',
        translation: 'Cuanto más estudio, mejor entiendo.',
      },
      {
        sentence: 'Sie ist nicht nur klug, ___ auch nett.',
        answer: 'sondern',
        translation: 'No solo es lista, sino también simpática.',
      },
      {
        sentence: 'Weder er ___ sie hat angerufen.',
        answer: 'noch',
        translation: 'Ni él ni ella han llamado.',
      },
    ],
  },
  {
    skillId: 'de.b2.preposition.genitiv',
    explanation:
      'trotz, wegen, während, aufgrund, statt e innerhalb rigen Genitiv: des en masculino y neutro, der en femenino y plural.',
    variations: [
      {
        sentence: 'Trotz ___ Regens gehen wir raus. (der Regen)',
        answer: 'des',
        translation: 'A pesar de la lluvia salimos.',
      },
      {
        sentence: 'Wegen ___ Wetters bleiben wir hier. (das Wetter)',
        answer: 'des',
        translation: 'Por el tiempo nos quedamos aquí.',
      },
      {
        sentence: 'Während ___ Woche arbeite ich viel. (die Woche)',
        answer: 'der',
        translation: 'Durante la semana trabajo mucho.',
      },
      {
        sentence: 'Aufgrund ___ Streiks fährt kein Zug. (der Streik)',
        answer: 'des',
        translation: 'A causa de la huelga no circula ningún tren.',
      },
      {
        sentence: 'Statt ___ Autos nehme ich das Fahrrad. (das Auto)',
        answer: 'des',
        translation: 'En vez del coche cojo la bici.',
      },
      {
        sentence: 'Innerhalb ___ Stadt gilt Tempo 50. (die Stadt)',
        answer: 'der',
        translation: 'Dentro de la ciudad el límite es 50.',
      },
      {
        sentence: 'Während ___ Ferien lese ich viel. (die Ferien, plural)',
        answer: 'der',
        translation: 'Durante las vacaciones leo mucho.',
      },
      {
        sentence: 'Trotz ___ Probleme war es schön. (die Probleme, plural)',
        answer: 'der',
        translation: 'A pesar de los problemas estuvo bien.',
      },
    ],
  },

  // ══ C1 ═══════════════════════════════════════════════════════════════════

  {
    skillId: 'de.c1.verb.konjunktiv1',
    explanation:
      'El Konjunktiv I marca que estás citando a alguien sin hacerte cargo de lo que dice: «Er sagt, er sei krank». Se forma con la raíz del infinitivo + -e (sei, habe, komme); cuando coincidiría con el indicativo se usa el Konjunktiv II (hätten en vez de haben).',
    variations: [
      {
        sentence: 'Er sagt, er ___ krank. (sein)',
        answer: 'sei',
        translation: 'Dice que está enfermo.',
      },
      {
        sentence: 'Sie behauptet, sie ___ keine Zeit. (haben)',
        answer: 'habe',
        translation: 'Afirma que no tiene tiempo.',
      },
      {
        sentence: 'Der Minister erklärt, er ___ nichts gewusst. (haben)',
        answer: 'habe',
        translation: 'El ministro declara que no sabía nada.',
      },
      {
        sentence: 'Man sagt, das Wetter ___ besser. (werden)',
        answer: 'werde',
        translation: 'Dicen que el tiempo va a mejorar.',
      },
      {
        sentence: 'Sie sagt, sie ___ morgen. (kommen)',
        answer: 'komme',
        translation: 'Dice que viene mañana.',
      },
      {
        sentence: 'Er meint, die Preise ___ gestiegen. (sein)',
        answer: 'seien',
        translation: 'Opina que los precios han subido.',
      },
      {
        sentence: 'Die Zeitung schreibt, die Firma ___ Verluste. (machen)',
        answer: 'mache',
        translation: 'El periódico escribe que la empresa tiene pérdidas.',
      },
      {
        sentence: 'Sie sagen, sie ___ keine Zeit. (haben, plural)',
        answer: 'hätten',
        translation:
          'Dicen que no tienen tiempo. (haben coincidiría con el indicativo → Konjunktiv II)',
      },
    ],
  },
  {
    skillId: 'de.c1.verb.modal-subjective',
    explanation:
      'Los modales también dicen cuánta seguridad tenés: müssen = casi seguro, dürfte = probable, können/könnte = posible, wollen = él lo afirma (y vos dudás), sollen = se dice por ahí.',
    variations: [
      {
        sentence: 'Er ___ krank sein, er sieht schlecht aus. (casi seguro)',
        answer: 'muss',
        translation: 'Tiene que estar enfermo, tiene mala cara.',
      },
      {
        sentence: 'Das ___ etwa 20 Euro kosten. (probable)',
        answer: 'dürfte',
        translation: 'Eso costará unos 20 euros.',
      },
      {
        sentence: 'Sie ___ recht haben, sicher bin ich nicht. (posible)',
        answer: 'könnte',
        translation: 'Podría tener razón, no estoy seguro.',
      },
      {
        sentence: 'Er ___ Millionär sein — das behauptet er. (él lo afirma)',
        answer: 'will',
        translation: 'Dice ser millonario.',
      },
      {
        sentence: 'Das Restaurant ___ sehr gut sein. (se dice)',
        answer: 'soll',
        translation: 'Dicen que el restaurante es muy bueno.',
      },
      {
        sentence: 'Sie ___ schon zu Hause sein, das Licht brennt. (casi seguro)',
        answer: 'muss',
        translation: 'Tiene que estar ya en casa, la luz está encendida.',
      },
      {
        sentence: 'Das ___ ein Fehler gewesen sein. (posible)',
        answer: 'kann',
        translation: 'Puede que haya sido un error.',
      },
      {
        sentence: 'Er ___ den Rekord gebrochen haben. (se dice)',
        answer: 'soll',
        translation: 'Dicen que batió el récord.',
      },
    ],
  },
  {
    skillId: 'de.c1.construction.participial',
    explanation:
      'El participio se coloca delante del sustantivo y se declina como un adjetivo: «die spielenden Kinder» (Partizip I, acción en curso), «das gelesene Buch» (Partizip II, acción terminada y sentido pasivo).',
    variations: [
      {
        sentence: 'die ___ Kinder (spielen, Partizip I)',
        answer: 'spielenden',
        translation: 'los niños que juegan',
      },
      {
        sentence: 'das ___ Buch (lesen, Partizip II)',
        answer: 'gelesene',
        translation: 'el libro leído',
      },
      {
        sentence: 'der ___ Zug (ankommen, Partizip I)',
        answer: 'ankommende',
        translation: 'el tren que llega',
      },
      {
        sentence: 'die ___ Tür (schließen, Partizip II)',
        answer: 'geschlossene',
        translation: 'la puerta cerrada',
      },
      {
        sentence: 'ein ___ Problem (wachsen, Partizip I)',
        answer: 'wachsendes',
        translation: 'un problema creciente',
      },
      {
        sentence: 'die ___ Ergebnisse (erwarten, Partizip II)',
        answer: 'erwarteten',
        translation: 'los resultados esperados',
      },
      {
        sentence: 'der ___ Mann (schlafen, Partizip I)',
        answer: 'schlafende',
        translation: 'el hombre que duerme',
      },
      {
        sentence: 'die ___ Frage (stellen, Partizip II)',
        answer: 'gestellte',
        translation: 'la pregunta planteada',
      },
    ],
  },
  {
    skillId: 'de.c1.construction.funktionsverb',
    explanation:
      'Son parejas fijas de verbo + sustantivo que sustituyen a un verbo simple: «in Frage stellen» (cuestionar), «zur Verfügung stehen» (estar a disposición). El verbo pierde su significado propio y lo aporta el sustantivo.',
    variations: [
      {
        sentence: 'Das stelle ich ___ Frage. (cuestionar)',
        answer: 'in',
        translation: 'Eso lo cuestiono.',
      },
      {
        sentence: 'Die Unterlagen stehen Ihnen ___ Verfügung. (estar a disposición)',
        answer: 'zur',
        translation: 'La documentación está a su disposición.',
      },
      {
        sentence: 'Wir nehmen Bezug ___ die Ergebnisse. (hacer referencia a)',
        answer: 'auf',
        translation: 'Nos remitimos a los resultados.',
      },
      {
        sentence: 'Er bringt den Vorschlag ___ Sprache. (sacar el tema)',
        answer: 'zur',
        translation: 'Él saca el tema de la propuesta.',
      },
      {
        sentence: 'Das Projekt kommt ___ Abschluss. (concluirse)',
        answer: 'zum',
        translation: 'El proyecto llega a su fin.',
      },
      {
        sentence: 'Sie zieht die Aussage ___ Zweifel. (poner en duda)',
        answer: 'in',
        translation: 'Ella pone en duda la declaración.',
      },
      {
        sentence: 'Wir setzen den Plan ___ die Tat um. (llevar a cabo)',
        answer: 'in',
        translation: 'Llevamos el plan a la práctica.',
      },
      {
        sentence: 'Die Sache gerät ___ Vergessenheit. (caer en el olvido)',
        answer: 'in',
        translation: 'El asunto cae en el olvido.',
      },
    ],
  },
  {
    skillId: 'de.c1.style.nominal',
    explanation:
      'El estilo nominal convierte el verbo en sustantivo y la conjunción en preposición: «Weil es regnete, blieben wir» → «Wegen des Regens blieben wir». Es el registro de los textos formales.',
    variations: [
      {
        sentence: 'Weil es regnete → ___ des Regens',
        answer: 'wegen',
        translation: 'porque llovía → a causa de la lluvia',
      },
      {
        sentence: 'Nachdem er angekommen war → ___ seiner Ankunft',
        answer: 'nach',
        translation: 'después de que llegara → tras su llegada',
      },
      {
        sentence: 'Bevor wir abfahren → ___ der Abfahrt',
        answer: 'vor',
        translation: 'antes de salir → antes de la salida',
      },
      {
        sentence: 'Während er studierte → ___ des Studiums',
        answer: 'während',
        translation: 'mientras estudiaba → durante la carrera',
      },
      {
        sentence: 'Obwohl es Probleme gab → ___ der Probleme',
        answer: 'trotz',
        translation: 'aunque hubo problemas → a pesar de los problemas',
      },
      {
        sentence: 'Wenn es nötig ist → ___ Bedarf',
        answer: 'bei',
        translation: 'si hace falta → en caso necesario',
      },
      {
        sentence: 'Weil sie krank war → ___ ihrer Krankheit',
        answer: 'wegen',
        translation: 'porque estaba enferma → a causa de su enfermedad',
      },
      {
        sentence: 'Seit er hier arbeitet → ___ seinem Arbeitsbeginn',
        answer: 'seit',
        translation: 'desde que trabaja aquí → desde que empezó a trabajar',
      },
    ],
  },
  {
    skillId: 'de.c1.connector.causal',
    explanation:
      'weil responde a la pregunta «¿por qué?» y manda el verbo al final; denn coordina y deja el verbo segundo; da presenta una causa que ya se conoce y suele ir delante; zumal añade una razón de peso.',
    variations: [
      {
        sentence: 'Ich bleibe zu Hause, ___ ich krank bin. (subordinada)',
        answer: 'weil',
        translation: 'Me quedo en casa porque estoy enfermo.',
      },
      {
        sentence: 'Ich bleibe zu Hause, ___ ich bin krank. (coordinante)',
        answer: 'denn',
        translation: 'Me quedo en casa, pues estoy enfermo.',
      },
      {
        sentence: '___ es schon spät ist, gehen wir nach Hause. (causa conocida)',
        answer: 'Da',
        translation: 'Como ya es tarde, nos vamos a casa.',
      },
      {
        sentence: 'Wir sollten fahren, ___ das Wetter schlecht wird. (razón de peso)',
        answer: 'zumal',
        translation: 'Deberíamos irnos, sobre todo porque el tiempo va a empeorar.',
      },
      {
        sentence: 'Er kam nicht, ___ er keine Zeit hatte.',
        answer: 'weil',
        translation: 'No vino porque no tenía tiempo.',
      },
      {
        sentence: '___ du krank bist, bleib im Bett.',
        answer: 'Da',
        translation: 'Como estás enfermo, quédate en cama.',
      },
      {
        sentence: 'Ich nehme das Fahrrad, ___ das Auto ist kaputt.',
        answer: 'denn',
        translation: 'Cojo la bici, pues el coche está roto.',
      },
      {
        sentence: 'Das Projekt lohnt sich, ___ die Kosten niedrig sind.',
        answer: 'zumal',
        translation: 'El proyecto vale la pena, sobre todo porque los costes son bajos.',
      },
    ],
  },
  {
    skillId: 'de.c1.wordformation.affixes',
    explanation:
      'Los afijos productivos multiplican el vocabulario sin memorizar palabras nuevas: un- niega, -bar hace adjetivos de posibilidad, -lich hace adjetivos, -ung y -heit hacen sustantivos, -los quita algo.',
    variations: [
      {
        sentence: 'möglich → ___möglich (imposible)',
        answer: 'un',
        translation: 'posible → imposible',
      },
      { sentence: 'lesen → les___ (legible)', answer: 'bar', translation: 'leer → legible' },
      { sentence: 'Kind → Kind___ (infancia)', answer: 'heit', translation: 'niño → infancia' },
      {
        sentence: 'Hoffnung → hoffnungs___ (desesperanzado)',
        answer: 'los',
        translation: 'esperanza → sin esperanza',
      },
      {
        sentence: 'bilden → Bild___ (formación)',
        answer: 'ung',
        translation: 'formar → formación',
      },
      { sentence: 'Freund → freund___ (amable)', answer: 'lich', translation: 'amigo → amable' },
      {
        sentence: 'zufrieden → ___zufrieden (insatisfecho)',
        answer: 'un',
        translation: 'satisfecho → insatisfecho',
      },
      { sentence: 'trinken → trink___ (potable)', answer: 'bar', translation: 'beber → potable' },
    ],
  },
  {
    skillId: 'de.c1.preposition.academic',
    explanation:
      'El registro académico tiene sus propias preposiciones: anhand (a partir de), hinsichtlich (respecto a), bezüglich (en cuanto a), gemäß (según), infolge (a consecuencia de), im Hinblick auf (con vistas a).',
    variations: [
      {
        sentence: '___ der Ergebnisse lässt sich sagen, dass… (a partir de)',
        answer: 'Anhand',
        translation: 'A partir de los resultados puede decirse que…',
      },
      {
        sentence: '___ der Kosten gibt es Bedenken. (respecto a)',
        answer: 'Hinsichtlich',
        translation: 'Respecto a los costes hay reparos.',
      },
      {
        sentence: '___ Ihrer Anfrage teilen wir mit… (en cuanto a)',
        answer: 'Bezüglich',
        translation: 'En cuanto a su consulta, le comunicamos…',
      },
      {
        sentence: '___ den Vorschriften ist das verboten. (según)',
        answer: 'Gemäß',
        translation: 'Según la normativa, eso está prohibido.',
      },
      {
        sentence: '___ des Streiks fiel der Unterricht aus. (a consecuencia de)',
        answer: 'Infolge',
        translation: 'A consecuencia de la huelga se suspendieron las clases.',
      },
      {
        sentence: 'Im ___ auf die Zukunft ist das wichtig. (con vistas a)',
        answer: 'Hinblick',
        translation: 'Con vistas al futuro, eso es importante.',
      },
      {
        sentence: '___ der Studie steigt die Zahl weiter. (según)',
        answer: 'Laut',
        translation: 'Según el estudio, la cifra sigue subiendo.',
      },
      {
        sentence: '___ dieser Daten argumentiert der Autor. (a partir de)',
        answer: 'Anhand',
        translation: 'A partir de estos datos argumenta el autor.',
      },
    ],
  },

  // ══ C2 ═══════════════════════════════════════════════════════════════════

  {
    skillId: 'de.c2.particle.modal',
    explanation:
      'Las partículas modales no se traducen, colorean: doch insiste o contradice, mal suaviza un pedido, ja da algo por sabido entre los dos, wohl marca suposición, denn muestra interés en una pregunta y halt suena a resignación.',
    variations: [
      { sentence: 'Komm ___ her! (insistencia)', answer: 'doch', translation: '¡Pero ven aquí!' },
      {
        sentence: 'Mach ___ das Fenster auf. (suaviza el pedido)',
        answer: 'mal',
        translation: 'Abre la ventana, anda.',
      },
      {
        sentence: 'Das ist ___ klar! (los dos lo sabemos)',
        answer: 'ja',
        translation: '¡Pero si está clarísimo!',
      },
      { sentence: 'Er ist ___ krank. (supongo)', answer: 'wohl', translation: 'Estará enfermo.' },
      {
        sentence: 'Was machst du ___ hier? (interés)',
        answer: 'denn',
        translation: '¿Y tú qué haces aquí?',
      },
      { sentence: 'Das ist ___ so. (resignación)', answer: 'halt', translation: 'Es lo que hay.' },
      {
        sentence: 'Sag ___ endlich die Wahrheit! (insistencia)',
        answer: 'doch',
        translation: '¡Di de una vez la verdad!',
      },
      {
        sentence: 'Wie heißt du ___? (interés)',
        answer: 'denn',
        translation: 'Y tú, ¿cómo te llamas?',
      },
    ],
  },
  {
    skillId: 'de.c2.idiom.prepositional',
    explanation:
      'Expresiones fijas en las que la preposición no se deduce de nada: auf Anhieb (a la primera), im Großen und Ganzen (en general), unter Umständen (según el caso), von Haus aus (de origen). Se memorizan enteras.',
    variations: [
      {
        sentence: '___ Anhieb hat es geklappt. (a la primera)',
        answer: 'Auf',
        translation: 'Salió a la primera.',
      },
      {
        sentence: '___ Großen und Ganzen war es gut. (en general)',
        answer: 'Im',
        translation: 'En general estuvo bien.',
      },
      {
        sentence: '___ Umständen komme ich später. (según el caso)',
        answer: 'Unter',
        translation: 'Según cómo, llego más tarde.',
      },
      {
        sentence: 'Er ist ___ Haus aus Musiker. (de origen)',
        answer: 'von',
        translation: 'Él es músico de formación.',
      },
      {
        sentence: '___ jeden Fall rufe ich an. (en todo caso)',
        answer: 'Auf',
        translation: 'En todo caso, llamo.',
      },
      {
        sentence: 'Das kommt nicht ___ Frage! (ni hablar)',
        answer: 'in',
        translation: '¡Ni hablar!',
      },
      {
        sentence: 'Die Lösung liegt ___ der Hand. (es evidente)',
        answer: 'auf',
        translation: 'La solución es evidente.',
      },
      {
        sentence: 'Er hat sich das ___ Herzen genommen. (tomárselo a pecho)',
        answer: 'zu',
        translation: 'Se lo tomó a pecho.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // INGLÉS · A1
  // ══════════════════════════════════════════════════════════════════════════

  {
    skillId: 'en.a1.verb.to-be',
    explanation:
      'to be tiene tres formas y no hay más: I am, he/she/it is, you/we/they are. Es el único verbo inglés con tres formas en presente, y por eso el que más se usa.',
    variations: [
      { sentence: 'I ___ from Spain.', answer: 'am', translation: 'Soy de España.' },
      { sentence: 'She ___ a teacher.', answer: 'is', translation: 'Ella es profesora.' },
      { sentence: 'They ___ my friends.', answer: 'are', translation: 'Son mis amigos.' },
      { sentence: 'It ___ very cold today.', answer: 'is', translation: 'Hoy hace mucho frío.' },
      { sentence: 'You ___ right.', answer: 'are', translation: 'Tienes razón.' },
      { sentence: 'We ___ ready.', answer: 'are', translation: 'Estamos listos.' },
      {
        sentence: 'My brother ___ twenty.',
        answer: 'is',
        translation: 'Mi hermano tiene veinte años.',
      },
      { sentence: '___ you tired?', answer: 'Are', translation: '¿Estás cansado?' },
    ],
  },
  {
    skillId: 'en.a1.verb.simple-present',
    explanation:
      'El presente simple es el infinitivo tal cual, salvo en he/she/it. Y detrás de do, does, don’t o doesn’t el verbo vuelve SIEMPRE a su forma base: la marca la lleva el auxiliar, no el verbo.',
    variations: [
      {
        sentence: 'I ___ coffee every morning. (drink)',
        answer: 'drink',
        translation: 'Tomo café cada mañana.',
      },
      { sentence: 'We ___ in Madrid. (live)', answer: 'live', translation: 'Vivimos en Madrid.' },
      {
        sentence: 'They ___ football on Sundays. (play)',
        answer: 'play',
        translation: 'Juegan al fútbol los domingos.',
      },
      {
        sentence: "I don't ___ meat. (eat)",
        answer: 'eat',
        translation: 'No como carne. (tras don’t, forma base)',
      },
      {
        sentence: "She doesn't ___ TV. (watch)",
        answer: 'watch',
        translation: 'Ella no ve la tele. (tras doesn’t, sin -s)',
      },
      { sentence: 'Do you ___ English? (speak)', answer: 'speak', translation: '¿Hablas inglés?' },
      {
        sentence: 'My parents ___ early. (get up)',
        answer: 'get up',
        translation: 'Mis padres se levantan temprano.',
      },
      {
        sentence: 'I ___ to work by bus. (go)',
        answer: 'go',
        translation: 'Voy al trabajo en autobús.',
      },
    ],
  },
  {
    skillId: 'en.a1.verb.third-person-s',
    explanation:
      'he, she e it suman -s (works), -es tras -ch, -sh, -s, -x u -o (watches, goes) y -ies si el verbo acaba en consonante + y (studies). Pero la -s desaparece detrás de does y doesn’t.',
    variations: [
      {
        sentence: 'He ___ in a bank. (work)',
        answer: 'works',
        translation: 'Él trabaja en un banco.',
      },
      {
        sentence: 'She ___ TV every night. (watch)',
        answer: 'watches',
        translation: 'Ella ve la tele cada noche.',
      },
      {
        sentence: 'My sister ___ medicine. (study)',
        answer: 'studies',
        translation: 'Mi hermana estudia medicina.',
      },
      {
        sentence: 'It ___ a lot in winter. (rain)',
        answer: 'rains',
        translation: 'Llueve mucho en invierno.',
      },
      {
        sentence: 'He ___ to school by bike. (go)',
        answer: 'goes',
        translation: 'Va al colegio en bici.',
      },
      {
        sentence: "She doesn't ___ coffee. (drink)",
        answer: 'drink',
        translation: 'Ella no toma café. (doesn’t ya lleva la marca)',
      },
      {
        sentence: 'Does he ___ here? (live)',
        answer: 'live',
        translation: '¿Vive aquí? (does ya lleva la marca)',
      },
      {
        sentence: 'My dog ___ the postman. (hate)',
        answer: 'hates',
        translation: 'Mi perro odia al cartero.',
      },
    ],
  },
  {
    skillId: 'en.a1.article.a-an-the',
    explanation:
      'a/an es «uno cualquiera», the es «ese que los dos sabemos». an va antes de SONIDO vocálico, no de letra vocal: an hour (la h es muda), pero a university (suena «yu»).',
    variations: [
      { sentence: 'I have ___ dog.', answer: 'a', translation: 'Tengo un perro.' },
      { sentence: 'She is ___ engineer.', answer: 'an', translation: 'Es ingeniera.' },
      {
        sentence: 'We waited ___ hour.',
        answer: 'an',
        translation: 'Esperamos una hora. (la h es muda: suena a vocal)',
      },
      {
        sentence: '___ sun is very bright today.',
        answer: 'The',
        translation: 'El sol brilla mucho hoy.',
      },
      {
        sentence: 'He is ___ university student.',
        answer: 'a',
        translation: 'Es estudiante universitario. (university suena «yu»)',
      },
      {
        sentence: 'Can you close ___ door, please?',
        answer: 'the',
        translation: '¿Puedes cerrar la puerta?',
      },
      {
        sentence: 'There is ___ apple on the table.',
        answer: 'an',
        translation: 'Hay una manzana en la mesa.',
      },
      {
        sentence: 'I bought a shirt. ___ shirt was expensive.',
        answer: 'The',
        translation: 'Compré una camisa. La camisa era cara.',
      },
    ],
  },
  {
    skillId: 'en.a1.noun.plural',
    explanation:
      'Casi siempre -s. Con -es tras -ch, -sh, -s o -x; con -ies si acaba en consonante + y; con -ves en varios acabados en -f. Y un puñado que no sigue nada: man/men, child/children, foot/feet.',
    variations: [
      { sentence: 'one book → two ___', answer: 'books', translation: 'un libro → dos libros' },
      { sentence: 'one box → two ___', answer: 'boxes', translation: 'una caja → dos cajas' },
      {
        sentence: 'one city → two ___',
        answer: 'cities',
        translation: 'una ciudad → dos ciudades',
      },
      {
        sentence: 'one knife → two ___',
        answer: 'knives',
        translation: 'un cuchillo → dos cuchillos',
      },
      {
        sentence: 'one man → two ___',
        answer: 'men',
        translation: 'un hombre → dos hombres (irregular)',
      },
      {
        sentence: 'one child → two ___',
        answer: 'children',
        translation: 'un niño → dos niños (irregular)',
      },
      {
        sentence: 'one foot → two ___',
        answer: 'feet',
        translation: 'un pie → dos pies (irregular)',
      },
      { sentence: 'one watch → two ___', answer: 'watches', translation: 'un reloj → dos relojes' },
    ],
  },
  {
    skillId: 'en.a1.possessive.forms',
    explanation:
      'El ’s se le pone al POSEEDOR (Ana’s car). Los adjetivos posesivos van delante del sustantivo y nunca cambian con el número: my books, no «mys». Y ojo: its es «de ello», it’s es «it is».',
    variations: [
      { sentence: 'This is ___ book. (de mí)', answer: 'my', translation: 'Este es mi libro.' },
      { sentence: "That's ___ car. (de él)", answer: 'his', translation: 'Ese es su coche.' },
      { sentence: '___ name is Ana. (de ella)', answer: 'Her', translation: 'Se llama Ana.' },
      { sentence: 'This is Ana___ bag.', answer: "'s", translation: 'Esta es la bolsa de Ana.' },
      {
        sentence: 'These are ___ friends. (de nosotros)',
        answer: 'our',
        translation: 'Estos son nuestros amigos.',
      },
      {
        sentence: 'The dog wagged ___ tail. (de ello)',
        answer: 'its',
        translation: 'El perro movió la cola. (its, sin apóstrofo)',
      },
      {
        sentence: 'Is this ___ jacket? (de ti)',
        answer: 'your',
        translation: '¿Es tuya esta chaqueta?',
      },
      {
        sentence: 'The ___ toys are here. (de los niños)',
        answer: "children's",
        translation: 'Los juguetes de los niños están aquí.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // INGLÉS · A2
  // ══════════════════════════════════════════════════════════════════════════

  {
    skillId: 'en.a2.verb.past-simple',
    explanation:
      'El pasado regular es -ed para todas las personas, sin excepción. Escritura: -d si ya acaba en e (liked), consonante doble si acaba en consonante + vocal + consonante (stopped) y -ied tras consonante + y (studied). Tras did o didn’t, el verbo vuelve a su forma base.',
    variations: [
      {
        sentence: 'I ___ to the cinema yesterday. (walk)',
        answer: 'walked',
        translation: 'Ayer fui andando al cine.',
      },
      {
        sentence: 'She ___ the film. (like)',
        answer: 'liked',
        translation: 'Le gustó la película.',
      },
      {
        sentence: 'The bus ___ suddenly. (stop)',
        answer: 'stopped',
        translation: 'El autobús frenó de golpe.',
      },
      {
        sentence: 'We ___ all night. (study)',
        answer: 'studied',
        translation: 'Estudiamos toda la noche.',
      },
      {
        sentence: 'They ___ in London last year. (live)',
        answer: 'lived',
        translation: 'Vivieron en Londres el año pasado.',
      },
      {
        sentence: "I didn't ___ him. (call)",
        answer: 'call',
        translation: 'No lo llamé. (didn’t ya lleva el pasado)',
      },
      {
        sentence: 'Did you ___ the door? (close)',
        answer: 'close',
        translation: '¿Cerraste la puerta? (did ya lleva el pasado)',
      },
      {
        sentence: 'He ___ football when he was young. (play)',
        answer: 'played',
        translation: 'Jugaba al fútbol de joven.',
      },
    ],
  },
  {
    skillId: 'en.a2.verb.past-irregular',
    explanation:
      'No siguen ninguna regla: se aprenden de a poco. La buena noticia es que los veinte más frecuentes cubren casi todo lo que vas a decir en el día a día.',
    variations: [
      { sentence: 'go → I ___ to Paris.', answer: 'went', translation: 'ir → Fui a París.' },
      {
        sentence: 'see → I ___ a good film.',
        answer: 'saw',
        translation: 'ver → Vi una buena película.',
      },
      {
        sentence: 'have → I ___ a great time.',
        answer: 'had',
        translation: 'tener → Lo pasé genial.',
      },
      {
        sentence: 'make → She ___ a cake.',
        answer: 'made',
        translation: 'hacer → Hizo un pastel.',
      },
      {
        sentence: 'take → We ___ the train.',
        answer: 'took',
        translation: 'tomar → Tomamos el tren.',
      },
      {
        sentence: 'buy → He ___ a new phone.',
        answer: 'bought',
        translation: 'comprar → Se compró un móvil nuevo.',
      },
      { sentence: 'think → I ___ about it.', answer: 'thought', translation: 'pensar → Lo pensé.' },
      { sentence: 'come → They ___ late.', answer: 'came', translation: 'venir → Llegaron tarde.' },
    ],
  },
  {
    skillId: 'en.a2.verb.modal',
    explanation:
      'Los modales no llevan -s en he/she/it y van seguidos del infinitivo SIN to: she can swim. La excepción es have to, que no es un modal de verdad y sí se conjuga: he has to.',
    variations: [
      {
        sentence: 'She ___ swim very well. (saber, poder)',
        answer: 'can',
        translation: 'Nada muy bien.',
      },
      {
        sentence: 'You ___ wear a helmet. (obligación)',
        answer: 'must',
        translation: 'Tienes que llevar casco.',
      },
      {
        sentence: "You ___ see that film, it's great. (consejo)",
        answer: 'should',
        translation: 'Deberías ver esa película.',
      },
      {
        sentence: 'I ___ work tomorrow. (obligación externa)',
        answer: 'have to',
        translation: 'Tengo que trabajar mañana.',
      },
      {
        sentence: 'He ___ work tomorrow. (obligación externa)',
        answer: 'has to',
        translation: 'Él tiene que trabajar mañana. (have to sí se conjuga)',
      },
      {
        sentence: 'We ___ not smoke here. (prohibición)',
        answer: 'must',
        translation: 'Aquí no se puede fumar.',
      },
      {
        sentence: '___ you help me, please? (petición)',
        answer: 'Can',
        translation: '¿Me ayudas, por favor?',
      },
      {
        sentence: 'She ___ speak three languages. (saber)',
        answer: 'can',
        translation: 'Habla tres idiomas.',
      },
    ],
  },
  {
    skillId: 'en.a2.existential.there-is',
    explanation:
      'there is con singular e incontable, there are con plural. Lo que manda es la palabra que viene DETRÁS, no la que hay delante.',
    variations: [
      {
        sentence: '___ a book on the table.',
        answer: 'There is',
        translation: 'Hay un libro en la mesa.',
      },
      {
        sentence: '___ two books on the table.',
        answer: 'There are',
        translation: 'Hay dos libros en la mesa.',
      },
      {
        sentence: '___ some milk in the fridge.',
        answer: 'There is',
        translation: 'Hay leche en la nevera. (incontable → is)',
      },
      {
        sentence: '___ many people here.',
        answer: 'There are',
        translation: 'Hay mucha gente aquí.',
      },
      { sentence: '___ a problem.', answer: 'There is', translation: 'Hay un problema.' },
      {
        sentence: '___ any chairs in the room?',
        answer: 'Are there',
        translation: '¿Hay sillas en la habitación?',
      },
      { sentence: '___ some water left.', answer: 'There is', translation: 'Queda algo de agua.' },
      {
        sentence: 'How many students ___ in the class?',
        answer: 'are there',
        translation: '¿Cuántos alumnos hay en clase?',
      },
    ],
  },
  {
    skillId: 'en.a2.quantifier.some-any',
    explanation:
      'some en afirmativas, any en negativas y preguntas. La excepción que hay que saberse: some vuelve en las preguntas que son un ofrecimiento o una petición — Would you like some tea?',
    variations: [
      {
        sentence: 'There are ___ apples in the kitchen.',
        answer: 'some',
        translation: 'Hay manzanas en la cocina.',
      },
      {
        sentence: "There aren't ___ apples left.",
        answer: 'any',
        translation: 'No queda ninguna manzana.',
      },
      {
        sentence: 'Do you have ___ questions?',
        answer: 'any',
        translation: '¿Tienes alguna pregunta?',
      },
      {
        sentence: 'Would you like ___ tea? (ofrecimiento)',
        answer: 'some',
        translation: '¿Quieres un té? (ofrecer → some, aunque sea pregunta)',
      },
      { sentence: "I don't have ___ money.", answer: 'any', translation: 'No tengo dinero.' },
      { sentence: 'I bought ___ bread.', answer: 'some', translation: 'Compré pan.' },
      { sentence: 'Is there ___ milk?', answer: 'any', translation: '¿Hay leche?' },
      {
        sentence: 'Can I have ___ water, please? (petición)',
        answer: 'some',
        translation: '¿Me das agua, por favor? (pedir → some)',
      },
    ],
  },
  {
    skillId: 'en.a2.adjective.comparative',
    explanation:
      'Adjetivos cortos: -er y the -est (taller, the tallest). Largos: more y the most (more expensive). Irregulares que hay que saberse: good → better → the best, bad → worse → the worst.',
    variations: [
      {
        sentence: 'My brother is ___ than me. (tall)',
        answer: 'taller',
        translation: 'Mi hermano es más alto que yo.',
      },
      {
        sentence: 'This book is ___ than that one. (interesting)',
        answer: 'more interesting',
        translation: 'Este libro es más interesante que ese.',
      },
      {
        sentence: 'She is the ___ student in the class. (good)',
        answer: 'best',
        translation: 'Es la mejor alumna de la clase.',
      },
      {
        sentence: 'Today is ___ than yesterday. (hot)',
        answer: 'hotter',
        translation: 'Hoy hace más calor que ayer.',
      },
      {
        sentence: "This is the ___ film I've seen. (bad)",
        answer: 'worst',
        translation: 'Es la peor película que he visto.',
      },
      {
        sentence: 'My car is ___ than yours. (expensive)',
        answer: 'more expensive',
        translation: 'Mi coche es más caro que el tuyo.',
      },
      {
        sentence: 'He runs ___ than me. (fast)',
        answer: 'faster',
        translation: 'Corre más rápido que yo.',
      },
      {
        sentence: "It's the ___ day of the year. (long)",
        answer: 'longest',
        translation: 'Es el día más largo del año.',
      },
    ],
  },
  {
    skillId: 'en.a2.noun.countable',
    explanation:
      'many y few con contables (many books), much y little con incontables (much water). a lot of vale para los dos, y por eso es la salida segura al hablar. Los incontables no tienen plural: information, nunca «informations».',
    variations: [
      {
        sentence: 'How ___ books do you have?',
        answer: 'many',
        translation: '¿Cuántos libros tienes?',
      },
      {
        sentence: 'How ___ water do you drink?',
        answer: 'much',
        translation: '¿Cuánta agua bebes?',
      },
      {
        sentence: "There isn't ___ time left.",
        answer: 'much',
        translation: 'No queda mucho tiempo.',
      },
      {
        sentence: "There aren't ___ people here.",
        answer: 'many',
        translation: 'No hay mucha gente aquí.',
      },
      {
        sentence: 'She gave me a lot of ___. (información)',
        answer: 'information',
        translation: 'Me dio mucha información. (incontable, sin -s)',
      },
      {
        sentence: 'I have too ___ work today.',
        answer: 'much',
        translation: 'Hoy tengo demasiado trabajo.',
      },
      {
        sentence: 'There are a ___ apples in the bowl. (unas pocas)',
        answer: 'few',
        translation: 'Hay unas pocas manzanas en el bol.',
      },
      {
        sentence: 'There is a ___ milk left. (un poco)',
        answer: 'little',
        translation: 'Queda un poco de leche.',
      },
    ],
  },
  {
    skillId: 'en.a2.wordorder.questions',
    explanation:
      'El orden es (palabra W) + auxiliar + sujeto + verbo base. El auxiliar —do, does, did— lleva el tiempo y la persona, así que el verbo principal se queda sin -s y sin -ed.',
    variations: [
      {
        kind: 'order',
        sentence: 'Where do you live',
        answer: 'Where do you live',
        translation: '¿Dónde vives?',
      },
      {
        kind: 'order',
        sentence: 'Does she speak English',
        answer: 'Does she speak English',
        translation: '¿Habla inglés?',
      },
      {
        kind: 'order',
        sentence: 'What did you do yesterday',
        answer: 'What did you do yesterday',
        translation: '¿Qué hiciste ayer?',
      },
      {
        kind: 'order',
        sentence: 'When does the film start',
        answer: 'When does the film start',
        translation: '¿Cuándo empieza la película?',
      },
      {
        kind: 'order',
        sentence: 'Do you like coffee',
        answer: 'Do you like coffee',
        translation: '¿Te gusta el café?',
      },
      {
        kind: 'order',
        sentence: 'Why did they leave early',
        answer: 'Why did they leave early',
        translation: '¿Por qué se fueron temprano?',
      },
    ],
  },
  {
    skillId: 'en.a2.preposition.time-place',
    explanation:
      'La regla del embudo: in para lo grande (in 2020, in Madrid), on para lo intermedio (on Monday, on the table) y at para el punto exacto (at 5 o’clock, at the door).',
    variations: [
      {
        sentence: 'The meeting is ___ Monday.',
        answer: 'on',
        translation: 'La reunión es el lunes.',
      },
      { sentence: 'I was born ___ 1995.', answer: 'in', translation: 'Nací en 1995.' },
      {
        sentence: "The film starts ___ eight o'clock.",
        answer: 'at',
        translation: 'La película empieza a las ocho.',
      },
      { sentence: 'She lives ___ London.', answer: 'in', translation: 'Vive en Londres.' },
      {
        sentence: 'The book is ___ the table.',
        answer: 'on',
        translation: 'El libro está sobre la mesa.',
      },
      {
        sentence: "I'll see you ___ the weekend.",
        answer: 'at',
        translation: 'Nos vemos el fin de semana.',
      },
      {
        sentence: 'We go on holiday ___ August.',
        answer: 'in',
        translation: 'Nos vamos de vacaciones en agosto.',
      },
      {
        sentence: 'Wait for me ___ the bus stop.',
        answer: 'at',
        translation: 'Espérame en la parada.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // INGLÉS · B1
  // ══════════════════════════════════════════════════════════════════════════

  {
    skillId: 'en.b1.verb.present-perfect',
    explanation:
      'Present perfect para lo que sigue conectado con el ahora (I’ve lost my keys — siguen perdidas); past simple para lo terminado y fechado (I lost them yesterday). La pista está en el tiempo: si aparece yesterday, last week o in 2010, es past simple.',
    variations: [
      {
        sentence: 'I ___ never been to Japan.',
        answer: 'have',
        translation: 'Nunca he estado en Japón.',
      },
      {
        sentence: 'She ___ just finished her homework.',
        answer: 'has',
        translation: 'Acaba de terminar los deberes.',
      },
      {
        sentence: 'I ___ my keys yesterday. (lose)',
        answer: 'lost',
        translation: 'Ayer perdí las llaves. (yesterday → past simple)',
      },
      {
        sentence: 'We ___ lived here since 2010.',
        answer: 'have',
        translation: 'Vivimos aquí desde 2010.',
      },
      {
        sentence: '___ you ever eaten sushi?',
        answer: 'Have',
        translation: '¿Has comido sushi alguna vez?',
      },
      {
        sentence: 'He ___ to Paris last summer. (go)',
        answer: 'went',
        translation: 'Fue a París el verano pasado. (fechado → past simple)',
      },
      { sentence: 'They ___ already left.', answer: 'have', translation: 'Ya se han ido.' },
      {
        sentence: 'I ___ known her for ten years.',
        answer: 'have',
        translation: 'La conozco desde hace diez años.',
      },
    ],
  },
  {
    skillId: 'en.b1.verb.past-continuous',
    explanation:
      'El past continuous pinta el fondo (was/were + -ing) y el past simple es lo que pasa encima e interrumpe: «I was cooking when she called».',
    variations: [
      {
        sentence: 'I ___ dinner when she called. (cook)',
        answer: 'was cooking',
        translation: 'Estaba cocinando cuando llamó.',
      },
      {
        sentence: 'While we ___, it started to rain. (walk)',
        answer: 'were walking',
        translation: 'Mientras caminábamos, empezó a llover.',
      },
      {
        sentence: 'She ___ TV when the phone rang. (watch)',
        answer: 'was watching',
        translation: 'Veía la tele cuando sonó el teléfono.',
      },
      {
        sentence: 'They ___ at 8 pm yesterday. (study)',
        answer: 'were studying',
        translation: 'Ayer a las 8 estaban estudiando.',
      },
      {
        sentence: 'I was reading when the lights ___. (go out)',
        answer: 'went out',
        translation: 'Leía cuando se fue la luz. (lo breve va en past simple)',
      },
      {
        sentence: 'What were you ___ at midnight? (do)',
        answer: 'doing',
        translation: '¿Qué hacías a medianoche?',
      },
      {
        sentence: 'The sun ___ when we left. (shine)',
        answer: 'was shining',
        translation: 'Brillaba el sol cuando salimos.',
      },
      {
        sentence: 'He ___ the door when I arrived. (open)',
        answer: 'was opening',
        translation: 'Estaba abriendo la puerta cuando llegué.',
      },
    ],
  },
  {
    skillId: 'en.b1.verb.future-forms',
    explanation:
      'will para decisiones del momento y predicciones sin pruebas; going to para planes ya decididos y predicciones con pruebas delante; present continuous para citas ya cerradas con alguien.',
    variations: [
      {
        sentence: 'Look at those clouds — it ___ rain.',
        answer: 'is going to',
        translation: 'Mira esas nubes: va a llover. (hay pruebas)',
      },
      {
        sentence: "The phone's ringing. I ___ get it.",
        answer: 'will',
        translation: 'Suena el teléfono. Lo cojo yo. (decisión del momento)',
      },
      {
        sentence: 'I ___ dinner with Ana tomorrow at 8. (have)',
        answer: 'am having',
        translation: 'Ceno con Ana mañana a las 8. (cita cerrada)',
      },
      {
        sentence: 'We ___ buy a house next year.',
        answer: 'are going to',
        translation: 'Vamos a comprar una casa el año que viene.',
      },
      {
        sentence: 'I think it ___ be a good year.',
        answer: 'will',
        translation: 'Creo que será un buen año.',
      },
      {
        sentence: 'She ___ the doctor on Monday. (see)',
        answer: 'is seeing',
        translation: 'Tiene médico el lunes.',
      },
      {
        sentence: "Don't worry, I ___ help you.",
        answer: 'will',
        translation: 'No te preocupes, te ayudo.',
      },
      {
        sentence: 'They ___ get married in June.',
        answer: 'are going to',
        translation: 'Se van a casar en junio.',
      },
    ],
  },
  {
    skillId: 'en.b1.verb.gerund-infinitive',
    explanation:
      'Unos verbos piden -ing (enjoy, avoid, finish, mind, suggest) y otros to + infinitivo (want, decide, hope, promise, need). No hay lógica: la lista se aprende. Lo que sí es regla: detrás de una preposición, siempre -ing.',
    variations: [
      {
        sentence: 'I enjoy ___ books. (read)',
        answer: 'reading',
        translation: 'Me gusta leer libros.',
      },
      {
        sentence: 'She wants ___ a doctor. (be)',
        answer: 'to be',
        translation: 'Quiere ser médica.',
      },
      {
        sentence: 'We decided ___ early. (leave)',
        answer: 'to leave',
        translation: 'Decidimos irnos temprano.',
      },
      {
        sentence: 'He avoided ___ the question. (answer)',
        answer: 'answering',
        translation: 'Evitó responder la pregunta.',
      },
      {
        sentence: "I'm interested in ___ Spanish. (learn)",
        answer: 'learning',
        translation: 'Me interesa aprender español. (tras preposición, -ing)',
      },
      {
        sentence: 'They finished ___ at six. (work)',
        answer: 'working',
        translation: 'Terminaron de trabajar a las seis.',
      },
      {
        sentence: 'I promised ___ her. (call)',
        answer: 'to call',
        translation: 'Prometí llamarla.',
      },
      {
        sentence: 'Do you mind ___ the window? (open)',
        answer: 'opening',
        translation: '¿Te importa abrir la ventana?',
      },
    ],
  },
  {
    skillId: 'en.b1.verb.used-to',
    explanation:
      'used to + infinitivo para hábitos del pasado que ya no existen. En negativa y pregunta pierde la -d: didn’t use to, did you use to. Y no confundir con be used to + -ing, que es «estar acostumbrado a».',
    variations: [
      {
        sentence: 'I ___ play football every weekend.',
        answer: 'used to',
        translation: 'Antes jugaba al fútbol todos los fines de semana.',
      },
      {
        sentence: 'She ___ live in London.',
        answer: 'used to',
        translation: 'Antes vivía en Londres.',
      },
      {
        sentence: "I didn't ___ like coffee.",
        answer: 'use to',
        translation: 'Antes no me gustaba el café. (en negativa pierde la -d)',
      },
      { sentence: '___ you use to smoke?', answer: 'Did', translation: '¿Antes fumabas?' },
      {
        sentence: 'We ___ have a dog when I was a child.',
        answer: 'used to',
        translation: 'Teníamos un perro cuando yo era niño.',
      },
      { sentence: 'He ___ be very shy.', answer: 'used to', translation: 'Antes era muy tímido.' },
      {
        sentence: "I'm used to ___ up early. (get)",
        answer: 'getting',
        translation: 'Estoy acostumbrado a levantarme temprano. (be used to + -ing)',
      },
      {
        sentence: "They didn't ___ travel much.",
        answer: 'use to',
        translation: 'Antes no viajaban mucho.',
      },
    ],
  },
  {
    skillId: 'en.b1.clause.relative',
    explanation:
      'who para personas, which para cosas, that para las dos, whose para «cuyo» y where para lugares. Y una que ahorra palabras: el relativo se puede omitir cuando es el OBJETO — «the film (that) I saw».',
    variations: [
      {
        sentence: 'The man ___ lives next door is a doctor.',
        answer: 'who',
        translation: 'El hombre que vive al lado es médico.',
      },
      {
        sentence: 'The book ___ I bought is great.',
        answer: 'that',
        translation: 'El libro que compré es genial.',
      },
      {
        sentence: "That's the house ___ we visited.",
        answer: 'which',
        translation: 'Esa es la casa que visitamos.',
      },
      {
        sentence: 'The woman ___ car was stolen called the police.',
        answer: 'whose',
        translation: 'La mujer cuyo coche robaron llamó a la policía.',
      },
      {
        sentence: 'I know a girl ___ speaks five languages.',
        answer: 'who',
        translation: 'Conozco a una chica que habla cinco idiomas.',
      },
      {
        sentence: 'The film ___ won the Oscar was Spanish.',
        answer: 'that',
        translation: 'La película que ganó el Óscar era española.',
      },
      {
        sentence: 'This is the restaurant ___ we met.',
        answer: 'where',
        translation: 'Este es el restaurante donde nos conocimos.',
      },
      {
        sentence: 'The people ___ I work with are nice.',
        answer: 'who',
        translation: 'La gente con la que trabajo es maja.',
      },
    ],
  },
  {
    skillId: 'en.b1.question.tags',
    explanation:
      'La coletilla va siempre al revés que la frase: afirmativa → tag negativa, y al revés. Repite el auxiliar de la frase; si no hay ninguno, usa do, does o did.',
    variations: [
      {
        sentence: "You're Spanish, ___?",
        answer: "aren't you",
        translation: 'Eres español, ¿verdad?',
      },
      { sentence: "She isn't coming, ___?", answer: 'is she', translation: 'No viene, ¿verdad?' },
      {
        sentence: 'You like coffee, ___?',
        answer: "don't you",
        translation: 'Te gusta el café, ¿no?',
      },
      { sentence: "He didn't call, ___?", answer: 'did he', translation: 'No llamó, ¿verdad?' },
      { sentence: 'They can swim, ___?', answer: "can't they", translation: 'Saben nadar, ¿no?' },
      {
        sentence: "It's cold today, ___?",
        answer: "isn't it",
        translation: 'Hace frío hoy, ¿verdad?',
      },
      { sentence: 'You went there, ___?', answer: "didn't you", translation: 'Fuiste allí, ¿no?' },
      {
        sentence: "We haven't met, ___?",
        answer: 'have we',
        translation: 'No nos conocemos, ¿verdad?',
      },
    ],
  },
  {
    skillId: 'en.b1.quantifier.few-little',
    explanation:
      'El artículo cambia el sentido entero: few y little son negativos («casi ninguno»), a few y a little son positivos («unos pocos, y alcanzan»). few va con contables, little con incontables.',
    variations: [
      {
        sentence: 'I have ___ friends here, so I feel lonely.',
        answer: 'few',
        translation: 'Tengo pocos amigos aquí, me siento solo. (sin artículo → negativo)',
      },
      {
        sentence: "I have ___ friends here, so I'm never bored.",
        answer: 'a few',
        translation: 'Tengo unos cuantos amigos aquí, nunca me aburro.',
      },
      {
        sentence: "There's ___ milk left — enough for coffee.",
        answer: 'a little',
        translation: 'Queda un poco de leche, suficiente para el café.',
      },
      { sentence: "There's ___ hope.", answer: 'little', translation: 'Hay pocas esperanzas.' },
      {
        sentence: "She speaks ___ words of English, we can't talk.",
        answer: 'few',
        translation: 'Dice pocas palabras en inglés, no podemos hablar.',
      },
      {
        sentence: 'Give me ___ time, please.',
        answer: 'a little',
        translation: 'Dame un poco de tiempo, por favor.',
      },
      {
        sentence: '___ people came to the party, it was empty.',
        answer: 'Few',
        translation: 'Vino poca gente a la fiesta, estaba vacía.',
      },
      { sentence: 'I need ___ minutes.', answer: 'a few', translation: 'Necesito unos minutos.' },
    ],
  },
  {
    skillId: 'en.b1.intensifier.so-such',
    explanation:
      'so va con adjetivo o adverbio solo (so nice); such va cuando detrás hay un sustantivo (such a nice day). La regla corta: si hay sustantivo, such.',
    variations: [
      {
        sentence: 'It was ___ a good film!',
        answer: 'such',
        translation: '¡Fue una película tan buena!',
      },
      { sentence: 'She is ___ kind.', answer: 'so', translation: 'Es tan amable.' },
      {
        sentence: 'They were ___ nice people.',
        answer: 'such',
        translation: 'Eran gente tan agradable.',
      },
      {
        sentence: 'The exam was ___ difficult.',
        answer: 'so',
        translation: 'El examen fue tan difícil.',
      },
      {
        sentence: "It's ___ a beautiful day.",
        answer: 'such',
        translation: 'Hace un día tan bonito.',
      },
      { sentence: 'He drives ___ fast.', answer: 'so', translation: 'Conduce tan rápido.' },
      { sentence: 'We had ___ a great time.', answer: 'such', translation: 'Lo pasamos tan bien.' },
      { sentence: "I'm ___ tired.", answer: 'so', translation: 'Estoy tan cansado.' },
    ],
  },
  {
    skillId: 'en.b1.conditional.second',
    explanation:
      'if + past simple, would + infinitivo. Habla de lo irreal o improbable. Con to be, el registro cuidado usa were para todas las personas: «If I were you».',
    variations: [
      {
        sentence: 'If I ___ rich, I would travel. (be)',
        answer: 'were',
        translation: 'Si fuera rico, viajaría.',
      },
      {
        sentence: 'If I had time, I ___ help you.',
        answer: 'would',
        translation: 'Si tuviera tiempo, te ayudaría.',
      },
      {
        sentence: 'If she ___ harder, she would pass. (study)',
        answer: 'studied',
        translation: 'Si estudiara más, aprobaría.',
      },
      {
        sentence: 'What would you do if you ___ me? (be)',
        answer: 'were',
        translation: '¿Qué harías en mi lugar?',
      },
      {
        sentence: 'If we ___ a car, we would drive. (have)',
        answer: 'had',
        translation: 'Si tuviéramos coche, iríamos conduciendo.',
      },
      {
        sentence: 'I would call him if I ___ his number. (know)',
        answer: 'knew',
        translation: 'Lo llamaría si supiera su número.',
      },
      {
        sentence: 'If it ___ raining, we would go out. (not be)',
        answer: "weren't",
        translation: 'Si no estuviera lloviendo, saldríamos.',
      },
      {
        sentence: 'They would come if you ___ them. (invite)',
        answer: 'invited',
        translation: 'Vendrían si los invitaras.',
      },
    ],
  },
  {
    skillId: 'en.b1.modal.would-polite',
    explanation:
      'would suaviza cualquier petición o queja: «I would like» en vez de «I want», «Would you mind…?» en vez de un imperativo. Es la diferencia entre sonar exigente y sonar razonable.',
    variations: [
      {
        sentence: 'I ___ like to speak to the manager.',
        answer: 'would',
        translation: 'Querría hablar con el encargado.',
      },
      {
        sentence: '___ you mind waiting a moment?',
        answer: 'Would',
        translation: '¿Le importaría esperar un momento?',
      },
      {
        sentence: 'I ___ appreciate a refund.',
        answer: 'would',
        translation: 'Agradecería un reembolso.',
      },
      {
        sentence: '___ it be possible to change rooms?',
        answer: 'Would',
        translation: '¿Sería posible cambiar de habitación?',
      },
      {
        sentence: 'We ___ prefer a quieter table.',
        answer: 'would',
        translation: 'Preferiríamos una mesa más tranquila.',
      },
      {
        sentence: 'I ___ expect a better service.',
        answer: 'would',
        translation: 'Esperaría un mejor servicio.',
      },
      {
        sentence: '___ you be able to help me?',
        answer: 'Would',
        translation: '¿Podría ayudarme?',
      },
      {
        sentence: 'That ___ be very kind of you.',
        answer: 'would',
        translation: 'Sería muy amable de su parte.',
      },
    ],
  },
  {
    skillId: 'en.b1.voice.perfect-vs-passive',
    explanation:
      'have + participio cuenta la ACCIÓN («we have fixed the problem»); be + participio describe el ESTADO que quedó («the problem is fixed»). La forma se parece; lo que cambia es de qué estás hablando.',
    variations: [
      {
        sentence: 'We ___ fixed the problem. (la acción)',
        answer: 'have',
        translation: 'Hemos arreglado el problema.',
      },
      {
        sentence: 'The problem ___ fixed. (el estado)',
        answer: 'is',
        translation: 'El problema está arreglado.',
      },
      {
        sentence: 'They ___ cleaned the room. (la acción)',
        answer: 'have',
        translation: 'Han limpiado la habitación.',
      },
      {
        sentence: 'The room ___ clean now. (el estado)',
        answer: 'is',
        translation: 'La habitación está limpia ahora.',
      },
      {
        sentence: 'I ___ booked a table. (la acción)',
        answer: 'have',
        translation: 'He reservado mesa.',
      },
      {
        sentence: 'The table ___ booked. (el estado)',
        answer: 'is',
        translation: 'La mesa está reservada.',
      },
      {
        sentence: 'She ___ closed the account. (la acción)',
        answer: 'has',
        translation: 'Ha cerrado la cuenta.',
      },
      {
        sentence: 'The account ___ closed. (el estado)',
        answer: 'is',
        translation: 'La cuenta está cerrada.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // INGLÉS · B2
  // ══════════════════════════════════════════════════════════════════════════

  {
    skillId: 'en.b2.voice.passive',
    explanation:
      'be + participio, y el tiempo lo lleva be: is made, was made, has been made, will be made. Quien hace la acción, si importa, va detrás con by.',
    variations: [
      {
        sentence: 'The house ___ built in 1990.',
        answer: 'was',
        translation: 'La casa se construyó en 1990.',
      },
      {
        sentence: 'These cars ___ made in Japan.',
        answer: 'are',
        translation: 'Estos coches se fabrican en Japón.',
      },
      {
        sentence: 'The letter has ___ sent.',
        answer: 'been',
        translation: 'La carta ha sido enviada.',
      },
      {
        sentence: 'The work will ___ finished tomorrow.',
        answer: 'be',
        translation: 'El trabajo estará terminado mañana.',
      },
      { sentence: 'English ___ spoken here.', answer: 'is', translation: 'Aquí se habla inglés.' },
      {
        sentence: 'The windows ___ cleaned last week.',
        answer: 'were',
        translation: 'Las ventanas se limpiaron la semana pasada.',
      },
      {
        sentence: 'This song ___ written by Lennon.',
        answer: 'was',
        translation: 'Esta canción la escribió Lennon.',
      },
      {
        sentence: 'The report is ___ reviewed right now.',
        answer: 'being',
        translation: 'El informe se está revisando ahora mismo.',
      },
    ],
  },
  {
    skillId: 'en.b2.conditional.first',
    explanation:
      'if + presente, will + infinitivo. Habla de lo probable. El fallo más repetido es meter will en la parte del if: ahí nunca va.',
    variations: [
      {
        sentence: "If it ___ tomorrow, we'll stay home. (rain)",
        answer: 'rains',
        translation: 'Si llueve mañana, nos quedamos en casa.',
      },
      {
        sentence: 'If you study, you ___ pass.',
        answer: 'will',
        translation: 'Si estudias, aprobarás.',
      },
      {
        sentence: "I'll call you if I ___ time. (have)",
        answer: 'have',
        translation: 'Te llamo si tengo tiempo.',
      },
      {
        sentence: "If she ___ late, we'll start without her. (be)",
        answer: 'is',
        translation: 'Si llega tarde, empezamos sin ella.',
      },
      {
        sentence: "We won't go if it ___ cold. (be)",
        answer: 'is',
        translation: 'No iremos si hace frío.',
      },
      {
        sentence: "If they ___ early, they'll get tickets. (arrive)",
        answer: 'arrive',
        translation: 'Si llegan temprano, conseguirán entradas.',
      },
      {
        sentence: "You'll be tired if you ___ to bed late. (go)",
        answer: 'go',
        translation: 'Estarás cansado si te acuestas tarde.',
      },
      {
        sentence: "If I ___ him, I'll tell him. (see)",
        answer: 'see',
        translation: 'Si lo veo, se lo digo.',
      },
    ],
  },
  {
    skillId: 'en.b2.conditional.third',
    explanation:
      'if + had + participio, would have + participio. Es el condicional del arrepentimiento: habla del pasado que ya no se puede cambiar.',
    variations: [
      {
        sentence: 'If I had known, I ___ have come.',
        answer: 'would',
        translation: 'Si lo hubiera sabido, habría venido.',
      },
      {
        sentence: 'If she ___ studied, she would have passed.',
        answer: 'had',
        translation: 'Si hubiera estudiado, habría aprobado.',
      },
      {
        sentence: 'We would have won if we ___ played better.',
        answer: 'had',
        translation: 'Habríamos ganado si hubiéramos jugado mejor.',
      },
      {
        sentence: 'If they had left earlier, they ___ have missed the train.',
        answer: "wouldn't",
        translation: 'Si hubieran salido antes, no habrían perdido el tren.',
      },
      {
        sentence: 'I would have called if I ___ had your number.',
        answer: 'had',
        translation: 'Habría llamado si hubiera tenido tu número.',
      },
      {
        sentence: "If it hadn't rained, we ___ have gone out.",
        answer: 'would',
        translation: 'Si no hubiera llovido, habríamos salido.',
      },
      {
        sentence: 'She ___ have got the job if she had applied.',
        answer: 'would',
        translation: 'Habría conseguido el trabajo si hubiera echado la solicitud.',
      },
      {
        sentence: 'If you had asked, I ___ have helped.',
        answer: 'would',
        translation: 'Si me lo hubieras pedido, te habría ayudado.',
      },
    ],
  },
  {
    skillId: 'en.b2.conditional.mixed',
    explanation:
      'Mezcla los tiempos porque la causa y la consecuencia están en momentos distintos. Pasado → presente: «If I had studied, I would be a doctor now». Presente → pasado: «If I were braver, I would have said something».',
    variations: [
      {
        sentence: 'If I had studied medicine, I ___ be a doctor now.',
        answer: 'would',
        translation: 'Si hubiera estudiado medicina, ahora sería médico.',
      },
      {
        sentence: "If she hadn't missed the train, she ___ be here.",
        answer: 'would',
        translation: 'Si no hubiera perdido el tren, estaría aquí.',
      },
      {
        sentence: "If I ___ more organised, I wouldn't have lost it. (be)",
        answer: 'were',
        translation: 'Si fuera más ordenado, no lo habría perdido.',
      },
      {
        sentence: "If he weren't so shy, he ___ have asked her out.",
        answer: 'would',
        translation: 'Si no fuera tan tímido, la habría invitado a salir.',
      },
      {
        sentence: 'If we had saved money, we ___ be worried now.',
        answer: "wouldn't",
        translation: 'Si hubiéramos ahorrado, ahora no estaríamos preocupados.',
      },
      {
        sentence: 'If I ___ afraid of flying, I would have visited you. (not be)',
        answer: "weren't",
        translation: 'Si no tuviera miedo a volar, te habría visitado.',
      },
      {
        sentence: 'If they had left earlier, they ___ be here already.',
        answer: 'would',
        translation: 'Si hubieran salido antes, ya estarían aquí.',
      },
      {
        sentence: 'If you were more careful, you ___ have broken it.',
        answer: "wouldn't",
        translation: 'Si fueras más cuidadoso, no lo habrías roto.',
      },
    ],
  },
  {
    skillId: 'en.b2.verb.causative',
    explanation:
      'have o get + objeto + participio significa que lo hizo otro por vos: «I had my car repaired» no dice que lo arreglaras vos. El participio va al final, detrás del objeto.',
    variations: [
      {
        sentence: 'I had my car ___. (repair)',
        answer: 'repaired',
        translation: 'Me arreglaron el coche.',
      },
      {
        sentence: 'She got her hair ___. (cut)',
        answer: 'cut',
        translation: 'Se cortó el pelo (se lo cortaron).',
      },
      {
        sentence: "We're having the kitchen ___. (paint)",
        answer: 'painted',
        translation: 'Nos están pintando la cocina.',
      },
      {
        sentence: 'He had his wallet ___. (steal)',
        answer: 'stolen',
        translation: 'Le robaron la cartera.',
      },
      {
        sentence: 'I need to get my eyes ___. (test)',
        answer: 'tested',
        translation: 'Necesito que me revisen la vista.',
      },
      {
        sentence: 'They had the documents ___. (translate)',
        answer: 'translated',
        translation: 'Les tradujeron los documentos.',
      },
      {
        sentence: 'We got the photos ___. (print)',
        answer: 'printed',
        translation: 'Nos revelaron las fotos.',
      },
      {
        sentence: "She's having a dress ___. (make)",
        answer: 'made',
        translation: 'Le están haciendo un vestido.',
      },
    ],
  },
  {
    skillId: 'en.b2.modal.deduction-present',
    explanation:
      'must para lo que das por seguro, might o could para lo posible, can’t para lo que descartás. Ojo con la negativa: lo contrario de «must be» aquí no es «mustn’t be», es «can’t be».',
    variations: [
      {
        sentence: 'He ___ be tired, he worked all night. (casi seguro)',
        answer: 'must',
        translation: 'Debe de estar cansado, trabajó toda la noche.',
      },
      {
        sentence: "She ___ be at home, her car isn't here. (descartado)",
        answer: "can't",
        translation: 'No puede estar en casa, su coche no está.',
      },
      {
        sentence: "It ___ rain later, I'm not sure. (posible)",
        answer: 'might',
        translation: 'Puede que llueva luego, no estoy seguro.',
      },
      {
        sentence: 'They ___ be rich, look at that house. (casi seguro)',
        answer: 'must',
        translation: 'Deben de ser ricos, mira esa casa.',
      },
      {
        sentence: "That ___ be true, it's impossible. (descartado)",
        answer: "can't",
        translation: 'Eso no puede ser verdad, es imposible.',
      },
      {
        sentence: 'He ___ be in the garden. (posible)',
        answer: 'could',
        translation: 'Podría estar en el jardín.',
      },
      {
        sentence: 'You ___ be hungry after that walk. (casi seguro)',
        answer: 'must',
        translation: 'Debes de tener hambre después de esa caminata.',
      },
      {
        sentence: 'She ___ know the answer, but I doubt it. (posible)',
        answer: 'might',
        translation: 'Puede que sepa la respuesta, pero lo dudo.',
      },
    ],
  },
  {
    skillId: 'en.b2.reported.questions',
    explanation:
      'La pregunta reportada pierde la inversión y el auxiliar: vuelve al orden de una frase normal. «Where do you live?» → «She asked where I lived». Y no lleva signo de interrogación.',
    variations: [
      {
        kind: 'order',
        sentence: 'She asked where I lived',
        answer: 'She asked where I lived',
        translation: 'Me preguntó dónde vivía.',
      },
      {
        kind: 'order',
        sentence: 'He wanted to know if I was ready',
        answer: 'He wanted to know if I was ready',
        translation: 'Quería saber si estaba listo.',
      },
      {
        kind: 'order',
        sentence: 'They asked what time the film started',
        answer: 'They asked what time the film started',
        translation: 'Preguntaron a qué hora empezaba la película.',
      },
      {
        kind: 'order',
        sentence: 'I asked her why she was late',
        answer: 'I asked her why she was late',
        translation: 'Le pregunté por qué llegaba tarde.',
      },
      {
        kind: 'order',
        sentence: 'She asked if I had seen the news',
        answer: 'She asked if I had seen the news',
        translation: 'Me preguntó si había visto las noticias.',
      },
      {
        kind: 'order',
        sentence: 'He asked me where I had been',
        answer: 'He asked me where I had been',
        translation: 'Me preguntó dónde había estado.',
      },
    ],
  },
  {
    skillId: 'en.b2.verb.wish',
    explanation:
      'wish + past simple para el presente que te gustaría distinto; wish + had + participio para el pasado que lamentás; wish + would para lo que te molesta de lo que hacen otros.',
    variations: [
      {
        sentence: 'I wish I ___ more time. (have)',
        answer: 'had',
        translation: 'Ojalá tuviera más tiempo.',
      },
      {
        sentence: 'I wish I ___ studied harder. (have)',
        answer: 'had',
        translation: 'Ojalá hubiera estudiado más.',
      },
      {
        sentence: 'I wish it ___ raining. (not be)',
        answer: "weren't",
        translation: 'Ojalá no estuviera lloviendo.',
      },
      {
        sentence: 'She wishes she ___ told him. (have)',
        answer: 'had',
        translation: 'Ojalá se lo hubiera dicho.',
      },
      {
        sentence: 'I wish you ___ stop shouting.',
        answer: 'would',
        translation: 'Ojalá dejaras de gritar.',
      },
      {
        sentence: 'If only I ___ speak French. (can)',
        answer: 'could',
        translation: 'Ojalá supiera hablar francés.',
      },
      {
        sentence: 'I wish I ___ taller. (be)',
        answer: 'were',
        translation: 'Ojalá fuera más alto.',
      },
      {
        sentence: 'He wishes he ___ bought the tickets. (have)',
        answer: 'had',
        translation: 'Ojalá hubiera comprado las entradas.',
      },
    ],
  },
  {
    skillId: 'en.b2.connector.discourse',
    explanation:
      'despite e in spite of van seguidos de sustantivo o de -ing, nunca de una frase con verbo conjugado — para eso está although. however y moreover conectan dos frases y llevan coma detrás.',
    variations: [
      {
        sentence: '___ the rain, we went out.',
        answer: 'Despite',
        translation: 'A pesar de la lluvia, salimos. (+ sustantivo)',
      },
      {
        sentence: '___ it was raining, we went out.',
        answer: 'Although',
        translation: 'Aunque llovía, salimos. (+ frase con verbo)',
      },
      {
        sentence: 'It was expensive. ___, it was worth it.',
        answer: 'However',
        translation: 'Era caro. Sin embargo, mereció la pena.',
      },
      {
        sentence: 'The plan is cheap. ___, it is fast.',
        answer: 'Moreover',
        translation: 'El plan es barato. Además, es rápido.',
      },
      {
        sentence: '___ being tired, she finished.',
        answer: 'Despite',
        translation: 'A pesar de estar cansada, terminó. (+ -ing)',
      },
      {
        sentence: 'He studied hard. ___, he failed.',
        answer: 'However',
        translation: 'Estudió mucho. Sin embargo, suspendió.',
      },
      {
        sentence: '___ the traffic, we arrived on time.',
        answer: 'Despite',
        translation: 'A pesar del tráfico, llegamos a tiempo.',
      },
      {
        sentence: "___ he tried hard, he didn't win.",
        answer: 'Although',
        translation: 'Aunque se esforzó, no ganó.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // INGLÉS · C1 y C2
  // ══════════════════════════════════════════════════════════════════════════

  {
    skillId: 'en.c1.reported.speech',
    explanation:
      'Al reportar, los tiempos retroceden un paso —present → past, past → past perfect, will → would— y con ellos cambian los pronombres y las marcas de tiempo: today → that day, tomorrow → the next day.',
    variations: [
      {
        sentence: '«I am tired» → He said he ___ tired.',
        answer: 'was',
        translation: 'Dijo que estaba cansado.',
      },
      {
        sentence: '«I live in Rome» → She said she ___ in Rome.',
        answer: 'lived',
        translation: 'Dijo que vivía en Roma.',
      },
      {
        sentence: '«I saw him» → He said he ___ seen him.',
        answer: 'had',
        translation: 'Dijo que lo había visto.',
      },
      {
        sentence: '«I will call» → She said she ___ call.',
        answer: 'would',
        translation: 'Dijo que llamaría.',
      },
      {
        sentence: '«I can swim» → He said he ___ swim.',
        answer: 'could',
        translation: 'Dijo que sabía nadar.',
      },
      {
        sentence: "«I'm working now» → She said she ___ working then.",
        answer: 'was',
        translation: 'Dijo que estaba trabajando en ese momento.',
      },
      {
        sentence: '«We have finished» → They said they ___ finished.',
        answer: 'had',
        translation: 'Dijeron que habían terminado.',
      },
      {
        sentence: "«I'll do it tomorrow» → He said he'd do it the ___ day.",
        answer: 'next',
        translation: 'Dijo que lo haría al día siguiente. (tomorrow → the next day)',
      },
    ],
  },
  {
    skillId: 'en.c1.modal.deduction-past',
    explanation:
      'Para deducir sobre el pasado el modal no cambia: lo que cambia es lo que va detrás. must have + participio (casi seguro), might o could have (posible), can’t have (descartado).',
    variations: [
      {
        sentence: "He ___ have missed the train, he's never late. (casi seguro)",
        answer: 'must',
        translation: 'Debe de haber perdido el tren.',
      },
      {
        sentence: 'She ___ have forgotten, she has a great memory. (descartado)',
        answer: "can't",
        translation: 'No puede habérsele olvidado.',
      },
      {
        sentence: "They ___ have left already, I'm not sure. (posible)",
        answer: 'might',
        translation: 'Puede que ya se hayan ido.',
      },
      {
        sentence: 'You ___ have seen him, he was abroad. (descartado)',
        answer: "can't",
        translation: 'No puedes haberlo visto, estaba fuera.',
      },
      {
        sentence: 'It ___ have been the wind. (posible)',
        answer: 'could',
        translation: 'Podría haber sido el viento.',
      },
      {
        sentence: 'The road is wet — it ___ have rained. (casi seguro)',
        answer: 'must',
        translation: 'La carretera está mojada: debe de haber llovido.',
      },
      {
        sentence: 'I ___ have left my keys at home. (posible)',
        answer: 'might',
        translation: 'Puede que me haya dejado las llaves en casa.',
      },
      {
        sentence: 'She ___ have known, nobody told her. (descartado)',
        answer: "can't",
        translation: 'No puede haberlo sabido, nadie se lo dijo.',
      },
    ],
  },
  {
    skillId: 'en.c1.clause.participle',
    explanation:
      'La cláusula de participio recorta una subordinada quitando el sujeto y el auxiliar: -ing para lo activo (Walking home, I saw…) y participio pasado para lo pasivo (Written in 1920, the book…).',
    variations: [
      {
        sentence: '___ home, I saw an accident. (walk)',
        answer: 'Walking',
        translation: 'Yendo a casa, vi un accidente.',
      },
      {
        sentence: '___ in 1920, the book is still popular. (write)',
        answer: 'Written',
        translation: 'Escrito en 1920, el libro sigue siendo popular.',
      },
      {
        sentence: '___ the news, she called me. (hear)',
        answer: 'Hearing',
        translation: 'Al oír la noticia, me llamó.',
      },
      {
        sentence: '___ by the noise, he woke up. (wake)',
        answer: 'Woken',
        translation: 'Despertado por el ruido, se levantó.',
      },
      {
        sentence: '___ tired, they went to bed early. (feel)',
        answer: 'Feeling',
        translation: 'Sintiéndose cansados, se acostaron temprano.',
      },
      {
        sentence: '___ in Spain, the wine is excellent. (produce)',
        answer: 'Produced',
        translation: 'Producido en España, el vino es excelente.',
      },
      {
        sentence: '___ the door, he went out. (open)',
        answer: 'Opening',
        translation: 'Abriendo la puerta, salió.',
      },
      {
        sentence: '___ properly, the machine lasts years. (use)',
        answer: 'Used',
        translation: 'Usada correctamente, la máquina dura años.',
      },
    ],
  },
  {
    skillId: 'en.c1.structure.cleft',
    explanation:
      'La cleft parte la frase en dos para poner el foco donde vos querés: «It was John who broke it» señala a John, «What I need is a holiday» señala lo que necesitás. Es énfasis hecho con orden, no con voz.',
    variations: [
      {
        kind: 'order',
        sentence: 'It was John who broke the window',
        answer: 'It was John who broke the window',
        translation: 'Fue John quien rompió la ventana.',
      },
      {
        kind: 'order',
        sentence: 'What I need is a holiday',
        answer: 'What I need is a holiday',
        translation: 'Lo que necesito son unas vacaciones.',
      },
      {
        kind: 'order',
        sentence: 'It is the price that worries me',
        answer: 'It is the price that worries me',
        translation: 'Es el precio lo que me preocupa.',
      },
      {
        kind: 'order',
        sentence: 'What she did was call the police',
        answer: 'What she did was call the police',
        translation: 'Lo que hizo fue llamar a la policía.',
      },
      {
        kind: 'order',
        sentence: 'It was in Paris that we met',
        answer: 'It was in Paris that we met',
        translation: 'Fue en París donde nos conocimos.',
      },
      {
        kind: 'order',
        sentence: 'All I want is the truth',
        answer: 'All I want is the truth',
        translation: 'Todo lo que quiero es la verdad.',
      },
    ],
  },
  {
    skillId: 'en.c1.structure.ellipsis',
    explanation:
      'so y neither evitan repetir la frase entera: «I’m tired» → «So am I». so responde a las afirmativas, neither a las negativas, y detrás va el auxiliar delante del sujeto, como en una pregunta.',
    variations: [
      {
        sentence: "«I'm tired.» «___ am I.»",
        answer: 'So',
        translation: '—Estoy cansado. —Yo también.',
      },
      {
        sentence: "«I don't like it.» «___ do I.»",
        answer: 'Neither',
        translation: '—No me gusta. —A mí tampoco.',
      },
      {
        sentence: '«She can swim.» «___ can he.»',
        answer: 'So',
        translation: '—Ella sabe nadar. —Él también.',
      },
      {
        sentence: "«I haven't seen it.» «___ have I.»",
        answer: 'Neither',
        translation: '—No lo he visto. —Yo tampoco.',
      },
      {
        sentence: '«They went home.» «___ did we.»',
        answer: 'So',
        translation: '—Se fueron a casa. —Nosotros también.',
      },
      {
        sentence: 'Do you want the red one or the blue ___?',
        answer: 'one',
        translation: '¿Quieres el rojo o el azul?',
      },
      {
        sentence: "«I've never been there.» «___ have I.»",
        answer: 'Neither',
        translation: '—Nunca he estado allí. —Yo tampoco.',
      },
      {
        sentence: 'I asked him to help and he agreed to do ___.',
        answer: 'so',
        translation: 'Le pedí que ayudara y accedió a hacerlo.',
      },
    ],
  },
  {
    skillId: 'en.c1.verb.subjunctive',
    explanation:
      'Tras suggest, recommend, insist, demand y en «it is essential that», el verbo va en forma BASE para todas las personas: he go, no he goes. Suena raro al oído y es exactamente lo correcto.',
    variations: [
      {
        sentence: 'I suggest that he ___ early. (leave)',
        answer: 'leave',
        translation: 'Sugiero que se vaya temprano.',
      },
      {
        sentence: 'They demanded that she ___ present. (be)',
        answer: 'be',
        translation: 'Exigieron que estuviera presente.',
      },
      {
        sentence: 'It is essential that everyone ___ on time. (be)',
        answer: 'be',
        translation: 'Es esencial que todos lleguen a tiempo.',
      },
      {
        sentence: 'The doctor recommended that he ___ smoking. (stop)',
        answer: 'stop',
        translation: 'El médico recomendó que dejara de fumar.',
      },
      {
        sentence: 'I insist that she ___ us. (join)',
        answer: 'join',
        translation: 'Insisto en que se una a nosotros.',
      },
      {
        sentence: 'We propose that the meeting ___ postponed. (be)',
        answer: 'be',
        translation: 'Proponemos que se posponga la reunión.',
      },
      {
        sentence: 'He asked that we ___ him informed. (keep)',
        answer: 'keep',
        translation: 'Pidió que lo mantuviéramos informado.',
      },
      {
        sentence: 'It is vital that the report ___ ready. (be)',
        answer: 'be',
        translation: 'Es vital que el informe esté listo.',
      },
    ],
  },
  {
    skillId: 'en.c1.connector.academic',
    explanation:
      'whereas contrasta dos cosas dentro de la misma frase; thus, hence y therefore introducen la consecuencia; thereby une la causa con su efecto y va seguido de -ing; nevertheless concede.',
    variations: [
      {
        sentence: 'Sales rose in Spain, ___ they fell in Italy. (contraste)',
        answer: 'whereas',
        translation: 'Las ventas subieron en España, mientras que cayeron en Italia.',
      },
      {
        sentence: 'The data was incomplete; ___, the study was repeated.',
        answer: 'thus',
        translation: 'Los datos estaban incompletos; así pues, se repitió el estudio.',
      },
      {
        sentence: 'He cut costs, ___ increasing profits. (con lo cual)',
        answer: 'thereby',
        translation: 'Recortó costes, aumentando así los beneficios.',
      },
      {
        sentence: 'The results were poor. ___, the project continued.',
        answer: 'Nevertheless',
        translation: 'Los resultados fueron malos. Aun así, el proyecto siguió.',
      },
      {
        sentence: 'The sample was small and ___ unreliable. (por tanto)',
        answer: 'hence',
        translation: 'La muestra era pequeña y, por tanto, poco fiable.',
      },
      {
        sentence: 'Some prefer speed, ___ others value accuracy.',
        answer: 'whereas',
        translation: 'Unos prefieren la rapidez, mientras que otros valoran la precisión.',
      },
      {
        sentence: 'The evidence is clear; ___, action is needed.',
        answer: 'therefore',
        translation: 'La evidencia es clara; por tanto, hace falta actuar.',
      },
      {
        sentence: 'It rained heavily; ___, the match went on.',
        answer: 'nevertheless',
        translation: 'Llovió mucho; aun así, el partido continuó.',
      },
    ],
  },
  {
    skillId: 'en.c1.collocation.make-do',
    explanation:
      'Son parejas fijas y no hay lógica que deducir: make a decision pero do homework, take a photo pero have a shower. Se aprenden en bloque, igual que los verbos con preposición.',
    variations: [
      { sentence: '___ a decision', answer: 'make', translation: 'tomar una decisión' },
      { sentence: '___ your homework', answer: 'do', translation: 'hacer los deberes' },
      { sentence: '___ a photo', answer: 'take', translation: 'sacar una foto' },
      { sentence: '___ a shower', answer: 'have', translation: 'ducharse' },
      { sentence: '___ a mistake', answer: 'make', translation: 'cometer un error' },
      {
        sentence: '___ business with someone',
        answer: 'do',
        translation: 'hacer negocios con alguien',
      },
      { sentence: '___ a break', answer: 'take', translation: 'tomarse un descanso' },
      { sentence: '___ a good time', answer: 'have', translation: 'pasarlo bien' },
    ],
  },
  {
    skillId: 'en.c2.structure.inversion',
    explanation:
      'Al poner delante una expresión negativa o restrictiva —never, rarely, not only, no sooner, only then— la frase invierte como si fuera una pregunta: «Never have I seen…».',
    variations: [
      {
        kind: 'order',
        sentence: 'Never have I seen such a mess',
        answer: 'Never have I seen such a mess',
        translation: 'Nunca había visto semejante desastre.',
      },
      {
        kind: 'order',
        sentence: 'Rarely does he complain',
        answer: 'Rarely does he complain',
        translation: 'Rara vez se queja.',
      },
      {
        kind: 'order',
        sentence: 'Not only did she win but she broke the record',
        answer: 'Not only did she win but she broke the record',
        translation: 'No solo ganó, sino que batió el récord.',
      },
      {
        kind: 'order',
        sentence: 'Only then did I understand',
        answer: 'Only then did I understand',
        translation: 'Solo entonces lo entendí.',
      },
      {
        kind: 'order',
        sentence: 'No sooner had we arrived than it started raining',
        answer: 'No sooner had we arrived than it started raining',
        translation: 'Nada más llegar, empezó a llover.',
      },
      {
        kind: 'order',
        sentence: 'Little did they know the truth',
        answer: 'Little did they know the truth',
        translation: 'Poco sabían de la verdad.',
      },
    ],
  },
  {
    skillId: 'en.c2.verb.phrasal',
    explanation:
      'El significado no sale de las partes: put off es aplazar y put up with es aguantar. Por eso no se traducen, se aprenden enteros, con su preposición pegada.',
    variations: [
      {
        sentence: 'We had to ___ off the meeting. (aplazar)',
        answer: 'put',
        translation: 'Tuvimos que aplazar la reunión.',
      },
      {
        sentence: "I can't ___ up with the noise. (aguantar)",
        answer: 'put',
        translation: 'No aguanto el ruido.',
      },
      {
        sentence: 'She ___ up smoking last year. (dejar)',
        answer: 'gave',
        translation: 'Dejó de fumar el año pasado.',
      },
      {
        sentence: 'The plane ___ off on time. (despegar)',
        answer: 'took',
        translation: 'El avión despegó a su hora.',
      },
      {
        sentence: 'Can you ___ out the light? (apagar)',
        answer: 'turn',
        translation: '¿Puedes apagar la luz?',
      },
      {
        sentence: 'He ___ across as arrogant. (dar la impresión)',
        answer: 'comes',
        translation: 'Da la impresión de ser arrogante.',
      },
      {
        sentence: 'They ___ down the old cinema. (derribar)',
        answer: 'pulled',
        translation: 'Derribaron el viejo cine.',
      },
      {
        sentence: 'I ___ into an old friend yesterday. (encontrarse por casualidad)',
        answer: 'ran',
        translation: 'Ayer me encontré con un viejo amigo.',
      },
    ],
  },
  {
    skillId: 'en.c2.style.nominalization',
    explanation:
      'El registro académico convierte los verbos en sustantivos: «they decided» → «their decision». La frase se vuelve más densa y más impersonal, que es justo lo que ese registro pide.',
    variations: [
      {
        sentence: 'they decided → their ___',
        answer: 'decision',
        translation: 'decidieron → su decisión',
      },
      {
        sentence: 'he analysed → his ___',
        answer: 'analysis',
        translation: 'analizó → su análisis',
      },
      {
        sentence: 'we assume → our ___',
        answer: 'assumption',
        translation: 'asumimos → nuestra suposición',
      },
      {
        sentence: 'they failed → their ___',
        answer: 'failure',
        translation: 'fracasaron → su fracaso',
      },
      {
        sentence: 'she argued → her ___',
        answer: 'argument',
        translation: 'argumentó → su argumento',
      },
      {
        sentence: 'we conclude → our ___',
        answer: 'conclusion',
        translation: 'concluimos → nuestra conclusión',
      },
      {
        sentence: 'they grew → their ___',
        answer: 'growth',
        translation: 'crecieron → su crecimiento',
      },
      {
        sentence: 'he described → his ___',
        answer: 'description',
        translation: 'describió → su descripción',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // FRANCÉS — A1 y A2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'fr.a1.article.gender',
    explanation:
      'En francés el artículo lleva el género pegado: **le/un** para masculino, **la/une** para femenino. No coincide con el español —*la table* es femenino, *le livre* masculino— así que el género se aprende CON la palabra, no después.',
    variations: [
      { sentence: 'Je cherche ___ gare.', answer: 'la', translation: 'Busco la estación.' },
      { sentence: 'Il lit ___ livre.', answer: 'le', translation: 'Él lee el libro.' },
      {
        sentence: "Je voudrais ___ café, s'il vous plaît.",
        answer: 'un',
        translation: 'Quisiera un café, por favor.',
      },
      {
        sentence: 'Elle achète ___ voiture rouge.',
        answer: 'une',
        translation: 'Ella compra un coche rojo.',
      },
      { sentence: 'Nous ouvrons ___ fenêtre.', answer: 'la', translation: 'Abrimos la ventana.' },
      {
        sentence: "C'est ___ problème difficile.",
        answer: 'un',
        translation: 'Es un problema difícil.',
      },
      {
        sentence: 'Tu prends ___ bus ou le métro ?',
        answer: 'le',
        translation: '¿Tomás el autobús o el metro?',
      },
    ],
  },
  {
    skillId: 'fr.a1.verb.present-er',
    explanation:
      'Los verbos en **-er** son el grupo más grande y el más regular: se quita la -er y se añade **-e, -es, -e, -ons, -ez, -ent**. Las tres primeras personas y la tercera del plural suenan igual, pero se escriben distinto.',
    variations: [
      {
        sentence: 'Je ___ le français. (parler)',
        answer: 'parle',
        translation: 'Yo hablo francés.',
      },
      {
        sentence: 'Tu ___ à Paris. (habiter)',
        answer: 'habites',
        translation: 'Vos vivís en París.',
      },
      {
        sentence: 'Elle ___ la musique. (aimer)',
        answer: 'aime',
        translation: 'A ella le gusta la música.',
      },
      {
        sentence: 'Nous ___ le bus. (chercher)',
        answer: 'cherchons',
        translation: 'Buscamos el autobús.',
      },
      {
        sentence: 'Vous ___ beaucoup. (travailler)',
        answer: 'travaillez',
        translation: 'Ustedes trabajan mucho.',
      },
      {
        sentence: 'Ils ___ la porte. (fermer)',
        answer: 'ferment',
        translation: 'Ellos cierran la puerta.',
      },
    ],
  },
  {
    skillId: 'fr.a1.verb.etre-avoir',
    explanation:
      '**être** y **avoir** son irregulares y hay que sabérselos de memoria, porque además sirven para construir el pasado. Ojo: la edad va con *avoir* (*j’ai vingt ans*), no con *ser*.',
    variations: [
      { sentence: 'Je ___ étudiant. (être)', answer: 'suis', translation: 'Soy estudiante.' },
      { sentence: 'Tu ___ vingt ans. (avoir)', answer: 'as', translation: 'Tenés veinte años.' },
      { sentence: 'Elle ___ française. (être)', answer: 'est', translation: 'Ella es francesa.' },
      {
        sentence: 'Nous ___ une voiture. (avoir)',
        answer: 'avons',
        translation: 'Tenemos un coche.',
      },
      {
        sentence: 'Vous ___ en retard. (être)',
        answer: 'êtes',
        translation: 'Ustedes llegan tarde.',
      },
      { sentence: 'Ils ___ faim. (avoir)', answer: 'ont', translation: 'Ellos tienen hambre.' },
    ],
  },
  {
    skillId: 'fr.a1.noun.plural',
    explanation:
      'El plural normal es una **-s** que no se pronuncia: lo que avisa de que hay plural es el artículo (*les*, *des*). Las terminaciones **-al** hacen **-aux** y **-eau** hace **-eaux**.',
    variations: [
      { sentence: 'Je vois deux ___. (chat)', answer: 'chats', translation: 'Veo dos gatos.' },
      {
        sentence: 'Il y a trois ___ sur la table. (livre)',
        answer: 'livres',
        translation: 'Hay tres libros sobre la mesa.',
      },
      {
        sentence: 'Elle achète des ___. (journal)',
        answer: 'journaux',
        translation: 'Ella compra periódicos.',
      },
      {
        sentence: 'Nous avons deux ___. (bureau)',
        answer: 'bureaux',
        translation: 'Tenemos dos escritorios.',
      },
      { sentence: 'Ce sont mes ___. (ami)', answer: 'amis', translation: 'Son mis amigos.' },
      {
        sentence: 'Les ___ sont ouverts. (hôpital)',
        answer: 'hôpitaux',
        translation: 'Los hospitales están abiertos.',
      },
    ],
  },
  {
    skillId: 'fr.a1.negation.ne-pas',
    explanation:
      'La negación francesa es un **sándwich**: *ne* delante del verbo y *pas* detrás. El verbo queda en medio. Delante de vocal, *ne* se convierte en **n’**.',
    variations: [
      {
        sentence: 'Je ne ___ pas le russe. (parler)',
        answer: 'parle',
        translation: 'No hablo ruso.',
      },
      {
        sentence: "Elle n'___ pas de voiture. (avoir)",
        answer: 'a',
        translation: 'Ella no tiene coche.',
      },
      {
        sentence: 'Nous ne ___ pas ce film. (aimer)',
        answer: 'aimons',
        translation: 'No nos gusta esta película.',
      },
      {
        sentence: "Tu n'___ pas à Madrid. (habiter)",
        answer: 'habites',
        translation: 'No vivís en Madrid.',
      },
      {
        sentence: 'Ils ne ___ pas le dimanche. (travailler)',
        answer: 'travaillent',
        translation: 'Ellos no trabajan el domingo.',
      },
      {
        sentence: "Vous n'___ pas français. (être)",
        answer: 'êtes',
        translation: 'Ustedes no son franceses.',
      },
    ],
  },
  {
    skillId: 'fr.a1.possessive.adjectives',
    explanation:
      'El posesivo concuerda con **lo poseído**, no con quien posee: *son frère* es «su hermano» sea de él o de ella. Y delante de vocal, *ma* se vuelve **mon**: *mon école*, aunque *école* sea femenino.',
    variations: [
      { sentence: "C'est ___ frère.", answer: 'mon', translation: 'Es mi hermano.' },
      { sentence: 'Voici ___ sœur.', answer: 'ma', translation: 'Esta es mi hermana.' },
      { sentence: 'Ce sont ___ parents.', answer: 'mes', translation: 'Son mis padres.' },
      { sentence: "J'aime ___ école.", answer: 'mon', translation: 'Me gusta mi escuela.' },
      { sentence: 'Il cherche ___ clés.', answer: 'ses', translation: 'Él busca sus llaves.' },
      {
        sentence: 'Nous invitons ___ amis.',
        answer: 'nos',
        translation: 'Invitamos a nuestros amigos.',
      },
      {
        sentence: "C'est ___ voiture, madame ?",
        answer: 'votre',
        translation: '¿Es su coche, señora?',
      },
    ],
  },
  {
    skillId: 'fr.a1.question.formation',
    explanation:
      'Con **est-ce que** no hay que tocar el orden de la frase: se pone delante y ya. La palabra interrogativa va antes: *Où est-ce que tu habites ?*',
    variations: [
      {
        sentence: '— ___ est-ce que tu habites ? — À Lyon.',
        answer: 'Où',
        translation: '—¿Dónde vivís? —En Lyon.',
      },
      {
        sentence: '— ___ est-ce que vous partez ? — Demain.',
        answer: 'Quand',
        translation: '—¿Cuándo se van? —Mañana.',
      },
      {
        sentence: "— ___ est-ce qu'elle s'appelle ? — Marie.",
        answer: 'Comment',
        translation: '—¿Cómo se llama? —Marie.',
      },
      {
        sentence: "— ___ est-ce qu'il pleure ? — Il est triste.",
        answer: 'Pourquoi',
        translation: '—¿Por qué llora? —Está triste.',
      },
      {
        sentence: '— ___ coûte ce livre ? — Douze euros.',
        answer: 'Combien',
        translation: '—¿Cuánto cuesta este libro? —Doce euros.',
      },
      {
        sentence: '— Avec ___ est-ce que tu viens ? — Avec Marie.',
        answer: 'qui',
        translation: '—¿Con quién venís? —Con Marie.',
      },
    ],
  },
  {
    skillId: 'fr.a1.pronoun.subject',
    explanation:
      'En francés el sujeto **no se puede omitir**: al revés que en español, *hablo* es siempre *je parle*. Y **on** es el comodín: significa «uno», «la gente» y, en la calle, «nosotros».',
    variations: [
      { sentence: '___ suis argentin.', answer: 'Je', translation: 'Soy argentino.' },
      { sentence: '___ es étudiante.', answer: 'Tu', translation: 'Vos sos estudiante.' },
      { sentence: '___ est professeur.', answer: 'Il', translation: 'Él es profesor.' },
      { sentence: '___ sommes à Paris.', answer: 'Nous', translation: 'Estamos en París.' },
      { sentence: '___ êtes en retard.', answer: 'Vous', translation: 'Ustedes llegan tarde.' },
      { sentence: '___ sont français.', answer: 'Ils', translation: 'Ellos son franceses.' },
      {
        sentence: 'En France, ___ dîne à vingt heures.',
        answer: 'on',
        translation: 'En Francia se cena a las ocho.',
      },
    ],
  },
  {
    skillId: 'fr.a1.verb.imperative',
    explanation:
      'El imperativo es el presente **sin el pronombre**. En los verbos en -er, la forma de *tu* pierde la -s: *tu parles* → **parle !** *être* y *avoir* son irregulares: *sois*, *soyez*, *aie*, *ayez*.',
    variations: [
      {
        sentence: "___ la porte, s'il te plaît ! (fermer)",
        answer: 'Ferme',
        translation: '¡Cerrá la puerta, por favor!',
      },
      {
        sentence: '___ plus lentement ! (parler)',
        answer: 'Parle',
        translation: '¡Hablá más despacio!',
      },
      {
        sentence: '___ vos livres à la page 10 ! (ouvrir)',
        answer: 'Ouvrez',
        translation: '¡Abran los libros en la página 10!',
      },
      {
        sentence: '___ ici, les enfants ! (venir)',
        answer: 'Venez',
        translation: '¡Vengan aquí, chicos!',
      },
      { sentence: '___ attention ! (faire)', answer: 'Fais', translation: '¡Prestá atención!' },
      { sentence: '___ patients ! (être)', answer: 'Soyez', translation: '¡Tengan paciencia!' },
      { sentence: "N'___ pas peur ! (avoir)", answer: 'aie', translation: '¡No tengas miedo!' },
    ],
  },
  {
    skillId: 'fr.a2.verb.passe-compose',
    explanation:
      'El passé composé se arma con **avoir o être** + participio. La mayoría va con *avoir*; los verbos de movimiento y cambio de estado (aller, venir, partir, arriver, rester, naître, mourir) van con **être**, y entonces el participio concuerda: *elle est allée*.',
    variations: [
      {
        sentence: "J'___ mangé une pomme. (avoir)",
        answer: 'ai',
        translation: 'Comí una manzana.',
      },
      {
        sentence: 'Elle ___ allée à Paris. (être)',
        answer: 'est',
        translation: 'Ella fue a París.',
      },
      {
        sentence: 'Nous ___ fini le travail. (avoir)',
        answer: 'avons',
        translation: 'Terminamos el trabajo.',
      },
      {
        sentence: 'Ils ___ partis hier. (être)',
        answer: 'sont',
        translation: 'Ellos se fueron ayer.',
      },
      {
        sentence: 'Tu ___ vu ce film ? (avoir)',
        answer: 'as',
        translation: '¿Viste esta película?',
      },
      {
        sentence: 'Vous ___ arrivés tard. (être)',
        answer: 'êtes',
        translation: 'Ustedes llegaron tarde.',
      },
    ],
  },
  {
    skillId: 'fr.a2.verb.semi-modals',
    explanation:
      '**vouloir** (querer), **pouvoir** (poder) y **devoir** (deber) van seguidos de **infinitivo**, sin preposición en medio: *je dois partir*, nunca «je dois à partir».',
    variations: [
      {
        sentence: 'Je ___ partir maintenant. (devoir)',
        answer: 'dois',
        translation: 'Tengo que irme ahora.',
      },
      {
        sentence: 'Tu ___ venir avec nous ? (pouvoir)',
        answer: 'peux',
        translation: '¿Podés venir con nosotros?',
      },
      {
        sentence: 'Elle ___ un café. (vouloir)',
        answer: 'veut',
        translation: 'Ella quiere un café.',
      },
      {
        sentence: 'Nous ___ étudier ce soir. (devoir)',
        answer: 'devons',
        translation: 'Tenemos que estudiar esta noche.',
      },
      {
        sentence: "Vous ___ m'aider ? (pouvoir)",
        answer: 'pouvez',
        translation: '¿Pueden ayudarme?',
      },
      {
        sentence: 'Ils ___ visiter le musée. (vouloir)',
        answer: 'veulent',
        translation: 'Ellos quieren visitar el museo.',
      },
    ],
  },
  {
    skillId: 'fr.a2.verb.futur-proche',
    explanation:
      'El futuro más usado al hablar es **aller + infinitivo**, igual que el «voy a…» español. Solo hay que conjugar *aller*: vais, vas, va, allons, allez, vont.',
    variations: [
      {
        sentence: 'Je ___ manger dans une heure. (aller)',
        answer: 'vais',
        translation: 'Voy a comer dentro de una hora.',
      },
      {
        sentence: 'Tu ___ partir demain. (aller)',
        answer: 'vas',
        translation: 'Vas a irte mañana.',
      },
      {
        sentence: 'Elle ___ appeler ce soir. (aller)',
        answer: 'va',
        translation: 'Ella va a llamar esta noche.',
      },
      {
        sentence: 'Nous ___ visiter Paris. (aller)',
        answer: 'allons',
        translation: 'Vamos a visitar París.',
      },
      {
        sentence: 'Vous ___ adorer ce film. (aller)',
        answer: 'allez',
        translation: 'Van a adorar esta película.',
      },
      {
        sentence: 'Ils ___ arriver bientôt. (aller)',
        answer: 'vont',
        translation: 'Van a llegar pronto.',
      },
    ],
  },
  {
    skillId: 'fr.a2.comparison',
    explanation:
      'Comparar es **plus / moins / aussi** + adjetivo + **que**. Las dos excepciones son las de siempre: *bon* hace **meilleur** y *bien* hace **mieux** — nunca «plus bon».',
    variations: [
      {
        sentence: 'Marie est ___ grande que Paul.',
        answer: 'plus',
        translation: 'Marie es más alta que Paul.',
      },
      {
        sentence: "Ce livre est ___ cher que l'autre.",
        answer: 'moins',
        translation: 'Este libro es menos caro que el otro.',
      },
      {
        sentence: 'Il court ___ vite que moi.',
        answer: 'aussi',
        translation: 'Él corre tan rápido como yo.',
      },
      {
        sentence: 'C’est le ___ grand musée de la ville.',
        answer: 'plus',
        translation: 'Es el museo más grande de la ciudad.',
      },
      {
        sentence: "Cette solution est ___ que l'autre. (bon)",
        answer: 'meilleure',
        translation: 'Esta solución es mejor que la otra.',
      },
      {
        sentence: 'Il chante ___ que son frère. (bien)',
        answer: 'mieux',
        translation: 'Él canta mejor que su hermano.',
      },
    ],
  },
  {
    skillId: 'fr.a2.pronoun.cod-coi',
    explanation:
      'La pregunta es si el verbo lleva **à** delante de la persona. Sin *à* es COD (**le, la, les**); con *à* es COI (**lui, leur**). *Voir quelqu’un* → *je la vois*. *Parler à quelqu’un* → *je lui parle*.',
    variations: [
      {
        sentence: 'Tu vois Marie ? — Oui, je ___ vois.',
        answer: 'la',
        translation: '¿Ves a Marie? —Sí, la veo.',
      },
      {
        sentence: 'Tu parles à Marie ? — Oui, je ___ parle.',
        answer: 'lui',
        translation: '¿Le hablás a Marie? —Sí, le hablo.',
      },
      {
        sentence: 'Vous achetez les livres ? — Oui, nous ___ achetons.',
        answer: 'les',
        translation: '¿Compran los libros? —Sí, los compramos.',
      },
      {
        sentence: 'Tu écris à tes parents ? — Oui, je ___ écris.',
        answer: 'leur',
        translation: '¿Les escribís a tus padres? —Sí, les escribo.',
      },
      {
        sentence: 'Il regarde le film ? — Oui, il ___ regarde.',
        answer: 'le',
        translation: '¿Él mira la película? —Sí, la mira.',
      },
      {
        sentence: 'Elle téléphone à Paul ? — Oui, elle ___ téléphone.',
        answer: 'lui',
        translation: '¿Ella llama a Paul? —Sí, lo llama.',
      },
    ],
  },
  {
    skillId: 'fr.a2.impersonal.il-faut',
    explanation:
      'Las dos se traducen con un impersonal español, pero no son intercambiables: **il y a** dice que algo EXISTE («hay»), **il faut** dice que algo es NECESARIO («hay que»). El *il* no es nadie: es de relleno, y no se puede quitar.',
    variations: [
      {
        sentence: 'Sur la table, ___ trois livres.',
        answer: 'il y a',
        translation: 'Sobre la mesa hay tres libros.',
      },
      {
        sentence: 'Pour entrer, ___ un billet.',
        answer: 'il faut',
        translation: 'Para entrar hace falta una entrada.',
      },
      {
        sentence: 'Dans ce quartier, ___ deux écoles.',
        answer: 'il y a',
        translation: 'En este barrio hay dos escuelas.',
      },
      {
        sentence: '___ partir tout de suite, on est en retard.',
        answer: 'Il faut',
        translation: 'Hay que salir enseguida, llegamos tarde.',
      },
      {
        sentence: 'Au frigo, ___ du lait.',
        answer: 'il y a',
        translation: 'En la heladera hay leche.',
      },
      {
        sentence: 'Pour conduire, ___ avoir dix-huit ans.',
        answer: 'il faut',
        translation: 'Para conducir hay que tener dieciocho años.',
      },
    ],
  },
  {
    skillId: 'fr.a2.preposition.place-time',
    explanation:
      'Con países femeninos va **en** (*en France*), con masculinos **au** (*au Portugal*), y con ciudades **à** (*à Paris*). En el tiempo, **depuis** mira hacia atrás («desde hace») y **dans** hacia adelante («dentro de»).',
    variations: [
      {
        sentence: 'Je vais ___ France cet été.',
        answer: 'en',
        translation: 'Voy a Francia este verano.',
      },
      { sentence: 'Il habite ___ Portugal.', answer: 'au', translation: 'Él vive en Portugal.' },
      {
        sentence: 'Nous partons ___ Paris demain.',
        answer: 'à',
        translation: 'Salimos hacia París mañana.',
      },
      {
        sentence: 'Le magasin ouvre ___ 9 heures.',
        answer: 'à',
        translation: 'La tienda abre a las 9.',
      },
      {
        sentence: 'Je travaille ici ___ trois ans.',
        answer: 'depuis',
        translation: 'Trabajo aquí desde hace tres años.',
      },
      {
        sentence: 'Ils reviennent ___ deux semaines.',
        answer: 'dans',
        translation: 'Vuelven dentro de dos semanas.',
      },
    ],
  },
  {
    skillId: 'fr.a2.adjective.position',
    explanation:
      'En francés el adjetivo va **detrás** del sustantivo casi siempre: *une voiture rouge*. Solo un grupo corto y muy frecuente va delante —**beau, joli, petit, grand, vieux, bon, nouveau**— y cuando hay dos, cada uno se queda en su sitio.',
    variations: [
      {
        kind: 'order',
        sentence: 'C’est une grande maison blanche',
        answer: 'C’est une grande maison blanche',
        translation: 'Es una casa grande y blanca.',
      },
      {
        kind: 'order',
        sentence: 'J’ai acheté une jolie robe rouge',
        answer: 'J’ai acheté une jolie robe rouge',
        translation: 'Compré un vestido bonito y rojo.',
      },
      {
        kind: 'order',
        sentence: 'Il porte un vieux pull noir',
        answer: 'Il porte un vieux pull noir',
        translation: 'Él lleva un pulóver viejo y negro.',
      },
      {
        kind: 'order',
        sentence: 'Nous avons visité un petit village italien',
        answer: 'Nous avons visité un petit village italien',
        translation: 'Visitamos un pueblito italiano.',
      },
      {
        kind: 'order',
        sentence: 'C’est un bon restaurant japonais',
        answer: 'C’est un bon restaurant japonais',
        translation: 'Es un buen restaurante japonés.',
      },
      {
        kind: 'order',
        sentence: 'Ils habitent dans un bel appartement moderne',
        answer: 'Ils habitent dans un bel appartement moderne',
        translation: 'Viven en un departamento lindo y moderno.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // FRANCÉS — B1 y B2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'fr.b1.verb.imparfait',
    explanation:
      'El imparfait se saca de la forma **nous** del presente: *nous parlons* → **parl-** + ais, ais, ait, ions, iez, aient. La única excepción es *être*, que hace **ét-**.',
    variations: [
      {
        sentence: 'Quand j’étais petit, je ___ au parc. (aller)',
        answer: 'allais',
        translation: 'De chico iba al parque.',
      },
      {
        sentence: 'Il ___ toujours en retard. (être)',
        answer: 'était',
        translation: 'Él siempre llegaba tarde.',
      },
      {
        sentence: 'Nous ___ la télé tous les soirs. (regarder)',
        answer: 'regardions',
        translation: 'Mirábamos la tele todas las noches.',
      },
      {
        sentence: 'Vous ___ beaucoup à cette époque. (voyager)',
        answer: 'voyagiez',
        translation: 'Ustedes viajaban mucho en esa época.',
      },
      {
        sentence: 'Elles ___ à Paris avant. (habiter)',
        answer: 'habitaient',
        translation: 'Ellas vivían en París antes.',
      },
      {
        sentence: 'Tu ___ faim tous les matins. (avoir)',
        answer: 'avais',
        translation: 'Tenías hambre todas las mañanas.',
      },
    ],
  },
  {
    skillId: 'fr.b1.aspect.imparfait-vs-pc',
    explanation:
      'No es cuestión de cuánto duró: es de **qué papel juega**. El imparfait pinta el decorado (cómo estaban las cosas, lo que se repetía); el passé composé cuenta lo que **pasó** y empujó la historia. En la misma frase suelen convivir: *je dormais quand le téléphone a sonné*.',
    variations: [
      {
        sentence: 'Je ___ quand le téléphone a sonné. (dormir)',
        answer: 'dormais',
        translation: 'Dormía cuando sonó el teléfono.',
      },
      {
        sentence: 'Hier, j’___ un très bon film. (voir)',
        answer: 'ai vu',
        translation: 'Ayer vi una película muy buena.',
      },
      {
        sentence: 'Il faisait beau, alors nous ___ à la plage. (aller)',
        answer: 'sommes allés',
        translation: 'Hacía buen tiempo, así que fuimos a la playa.',
      },
      {
        sentence: 'Tous les étés, on ___ chez ma grand-mère. (aller)',
        answer: 'allait',
        translation: 'Todos los veranos íbamos a casa de mi abuela.',
      },
      {
        sentence: 'Elle lisait tranquillement quand quelqu’un ___ à la porte. (frapper)',
        answer: 'a frappé',
        translation: 'Leía tranquila cuando alguien golpeó la puerta.',
      },
      {
        sentence: 'Avant, je ne ___ pas le café. (aimer)',
        answer: 'aimais',
        translation: 'Antes no me gustaba el café.',
      },
    ],
  },
  {
    skillId: 'fr.b1.verb.futur-simple',
    explanation:
      'El futur simple se arma sobre el **infinitivo entero** + ai, as, a, ons, ez, ont. Los -re pierden la e final: *prendre* → **prendr-**. Los irregulares son pocos y muy usados: *être* → ser-, *avoir* → aur-, *aller* → ir-, *faire* → fer-.',
    variations: [
      {
        sentence: 'Demain je ___ mes amis. (visiter)',
        answer: 'visiterai',
        translation: 'Mañana visitaré a mis amigos.',
      },
      {
        sentence: 'Tu ___ ce livre la semaine prochaine. (finir)',
        answer: 'finiras',
        translation: 'Terminarás este libro la semana que viene.',
      },
      {
        sentence: 'Il ___ médecin un jour. (être)',
        answer: 'sera',
        translation: 'Él será médico algún día.',
      },
      {
        sentence: 'Nous ___ le temps demain. (avoir)',
        answer: 'aurons',
        translation: 'Tendremos tiempo mañana.',
      },
      {
        sentence: 'Vous ___ en Italie cet été. (aller)',
        answer: 'irez',
        translation: 'Ustedes irán a Italia este verano.',
      },
      {
        sentence: 'Ils ___ le train de 8 heures. (prendre)',
        answer: 'prendront',
        translation: 'Tomarán el tren de las 8.',
      },
    ],
  },
  {
    skillId: 'fr.b1.verb.conditionnel',
    explanation:
      'El condicional es la **raíz del futuro** con las terminaciones del imparfait: *je ferai* (haré) → *je ferais* (haría). Una sola letra los separa al escribir, y en el habla la diferencia también es mínima: hay que fijarse.',
    variations: [
      {
        sentence: 'Je ___ un café, s’il vous plaît. (vouloir)',
        answer: 'voudrais',
        translation: 'Querría un café, por favor.',
      },
      {
        sentence: 'Tu ___ m’aider ? (pouvoir)',
        answer: 'pourrais',
        translation: '¿Podrías ayudarme?',
      },
      {
        sentence: 'À ta place, je ___ le train. (prendre)',
        answer: 'prendrais',
        translation: 'En tu lugar, tomaría el tren.',
      },
      {
        sentence: 'Nous ___ partir plus tôt. (devoir)',
        answer: 'devrions',
        translation: 'Deberíamos irnos más temprano.',
      },
      {
        sentence: 'Ce ___ une bonne idée. (être)',
        answer: 'serait',
        translation: 'Sería una buena idea.',
      },
      {
        sentence: 'Ils ___ venir avec nous. (aimer)',
        answer: 'aimeraient',
        translation: 'A ellos les gustaría venir con nosotros.',
      },
    ],
  },
  {
    skillId: 'fr.b1.clause.subordinate',
    explanation:
      'La subordinada va con **que** y el verbo se queda en su sitio: *je pense que tu as raison*. Al revés que en español, *que* **no se puede omitir** nunca: «je pense tu as raison» no existe.',
    variations: [
      {
        sentence: 'Je pense ___ tu as raison.',
        answer: 'que',
        translation: 'Creo que tenés razón.',
      },
      {
        sentence: 'Il est parti ___ il était fatigué.',
        answer: 'parce qu’',
        translation: 'Se fue porque estaba cansado.',
      },
      {
        sentence: 'Elle dit ___ elle viendra demain.',
        answer: 'qu’',
        translation: 'Dice que vendrá mañana.',
      },
      {
        sentence: 'Nous savons ___ le magasin est fermé.',
        answer: 'que',
        translation: 'Sabemos que la tienda está cerrada.',
      },
      {
        sentence: '___ il pleuvait, nous sommes sortis.',
        answer: 'Bien qu’',
        translation: 'Aunque llovía, salimos.',
      },
      {
        sentence: 'J’espère ___ tout ira bien.',
        answer: 'que',
        translation: 'Espero que todo vaya bien.',
      },
    ],
  },
  {
    skillId: 'fr.b1.subjunctive.intro',
    explanation:
      'El subjuntivo no lo decide el significado, lo decide **la palabra que lo introduce**. *Bien que*, *pour que*, *avant que* y *il faut que* lo piden siempre; *parce que*, *pendant que* y *je pense que* (afirmativo) piden indicativo. Hay que aprender la lista, no razonarla.',
    variations: [
      {
        sentence: 'Il faut que tu ___ tout de suite. (partir)',
        answer: 'partes',
        translation: 'Hace falta que te vayas enseguida.',
      },
      {
        sentence: 'Bien qu’il ___ fatigué, il continue. (être)',
        answer: 'soit',
        translation: 'Aunque esté cansado, sigue.',
      },
      {
        sentence: 'Je pense qu’elle ___ raison. (avoir)',
        answer: 'a',
        translation: 'Creo que ella tiene razón.',
      },
      {
        sentence: 'Pour que vous ___ comprendre, je répète. (pouvoir)',
        answer: 'puissiez',
        translation: 'Para que puedan entender, repito.',
      },
      {
        sentence: 'Il est parti parce qu’il ___ tard. (être)',
        answer: 'était',
        translation: 'Se fue porque era tarde.',
      },
      {
        sentence: 'Je veux que tu ___ avec moi. (venir)',
        answer: 'viennes',
        translation: 'Quiero que vengas conmigo.',
      },
    ],
  },
  {
    skillId: 'fr.b1.pronoun.y-en',
    explanation:
      'La pregunta no es qué significan, sino **qué preposición había**. Lo que iba con **à** o con un lugar se sustituye por **y**; lo que iba con **de** o con una cantidad, por **en**. *Je pense à Paris* → *j’y pense*. *Je parle de mon travail* → *j’en parle*.',
    variations: [
      {
        sentence: 'Tu vas à Paris ? — Oui, j’___ vais demain.',
        answer: 'y',
        translation: '¿Vas a París? —Sí, voy mañana.',
      },
      {
        sentence: 'Tu parles de ton travail ? — Oui, j’___ parle souvent.',
        answer: 'en',
        translation: '¿Hablás de tu trabajo? —Sí, hablo seguido de eso.',
      },
      {
        sentence: 'Tu as du pain ? — Oui, j’___ ai.',
        answer: 'en',
        translation: '¿Tenés pan? —Sí, tengo.',
      },
      {
        sentence: 'Vous pensez à ce problème ? — Oui, nous ___ pensons.',
        answer: 'y',
        translation: '¿Piensan en ese problema? —Sí, pensamos en eso.',
      },
      {
        sentence: 'Elle revient du marché ? — Oui, elle ___ revient.',
        answer: 'en',
        translation: '¿Vuelve del mercado? —Sí, vuelve de ahí.',
      },
      {
        sentence: 'Il joue au tennis ? — Oui, il ___ joue le samedi.',
        answer: 'y',
        translation: '¿Juega al tenis? —Sí, juega los sábados.',
      },
    ],
  },
  {
    skillId: 'fr.b1.conjunction.time',
    explanation:
      'Con **quand**, **lorsque** y **dès que**, el francés pone el **futuro** donde el español pone presente o subjuntivo: *quand tu **arriveras**, appelle-moi* («cuando llegues»). Es de los errores que más delatan al hispanohablante.',
    variations: [
      {
        sentence: 'Quand tu ___, appelle-moi. (arriver)',
        answer: 'arriveras',
        translation: 'Cuando llegues, llamame.',
      },
      {
        sentence: 'Dès que je ___ le temps, je t’écrirai. (avoir)',
        answer: 'aurai',
        translation: 'En cuanto tenga tiempo, te escribo.',
      },
      {
        sentence: 'Lorsqu’il ___ prêt, nous partirons. (être)',
        answer: 'sera',
        translation: 'Cuando esté listo, saldremos.',
      },
      {
        sentence: 'Quand nous ___ à Paris, il fera froid. (arriver)',
        answer: 'arriverons',
        translation: 'Cuando lleguemos a París, hará frío.',
      },
      {
        sentence: 'Pendant que tu ___, je préparerai le dîner. (travailler)',
        answer: 'travailleras',
        translation: 'Mientras trabajes, prepararé la cena.',
      },
      {
        sentence: 'Dès qu’elle ___, préviens-moi. (finir)',
        answer: 'finira',
        translation: 'En cuanto termine, avisame.',
      },
    ],
  },
  {
    skillId: 'fr.b1.negation.advanced',
    explanation:
      'El *pas* se cambia por otra palabra, pero el **ne se queda**: *ne… jamais* (nunca), *ne… rien* (nada), *ne… personne* (nadie), *ne… plus* (ya no). Nunca se ponen los dos: «ne pas jamais» no existe.',
    variations: [
      {
        sentence: 'Je ne mange ___ de viande.',
        answer: 'jamais',
        translation: 'Nunca como carne.',
      },
      {
        sentence: 'Il n’y a ___ dans le frigo.',
        answer: 'rien',
        translation: 'No hay nada en la heladera.',
      },
      {
        sentence: 'Je ne connais ___ ici.',
        answer: 'personne',
        translation: 'No conozco a nadie acá.',
      },
      {
        sentence: 'Elle ne fume ___ depuis un an.',
        answer: 'plus',
        translation: 'Ya no fuma desde hace un año.',
      },
      {
        sentence: 'Nous n’avons ___ vu ce film.',
        answer: 'jamais',
        translation: 'Nunca vimos esa película.',
      },
      {
        sentence: 'Il ne reste ___ à faire.',
        answer: 'rien',
        translation: 'No queda nada por hacer.',
      },
    ],
  },
  {
    skillId: 'fr.b1.pronoun.indefinite',
    explanation:
      '**quelqu’un** y **quelque chose** son los positivos; sus negativos son **personne** y **rien**, y arrastran el *ne* al verbo. En una respuesta corta van solos: *— Qui est là ? — Personne.*',
    variations: [
      {
        sentence: '___ a sonné à la porte.',
        answer: 'Quelqu’un',
        translation: 'Alguien tocó el timbre.',
      },
      {
        sentence: 'J’ai acheté ___ pour toi.',
        answer: 'quelque chose',
        translation: 'Compré algo para vos.',
      },
      {
        sentence: 'Il n’y a ___ dans la salle.',
        answer: 'personne',
        translation: 'No hay nadie en la sala.',
      },
      { sentence: 'Je ne veux ___ manger.', answer: 'rien', translation: 'No quiero comer nada.' },
      {
        sentence: 'Est-ce que ___ peut m’aider ?',
        answer: 'quelqu’un',
        translation: '¿Alguien puede ayudarme?',
      },
      {
        sentence: '___ ne comprend cette règle.',
        answer: 'Personne',
        translation: 'Nadie entiende esta regla.',
      },
    ],
  },
  {
    skillId: 'fr.b1.time.depuis-pendant',
    explanation:
      'En español casi todas son «hace», y ahí está la trampa. **depuis**: empezó antes y **sigue** (*depuis trois ans*). **il y a**: terminado, cuándo pasó (*il y a trois ans*). **pendant**: cuánto duró, cerrado. **dans**: cuánto falta para que empiece.',
    variations: [
      {
        sentence: 'Je travaille ici ___ trois ans.',
        answer: 'depuis',
        translation: 'Trabajo aquí desde hace tres años.',
      },
      {
        sentence: 'Il est parti ___ deux heures.',
        answer: 'il y a',
        translation: 'Se fue hace dos horas.',
      },
      {
        sentence: 'J’ai étudié ___ six mois, puis j’ai arrêté.',
        answer: 'pendant',
        translation: 'Estudié durante seis meses y después dejé.',
      },
      {
        sentence: 'Le train arrive ___ dix minutes.',
        answer: 'dans',
        translation: 'El tren llega dentro de diez minutos.',
      },
      {
        sentence: 'Elle habite à Lyon ___ 2019.',
        answer: 'depuis',
        translation: 'Vive en Lyon desde 2019.',
      },
      {
        sentence: 'Nous nous sommes rencontrés ___ un an.',
        answer: 'il y a',
        translation: 'Nos conocimos hace un año.',
      },
    ],
  },
  {
    skillId: 'fr.b1.conditional.si-imparfait',
    explanation:
      'Detrás de **si** nunca va condicional: va **imparfait**, y el condicional se queda en la otra mitad. *Si j’**avais** le temps, je **viendrais***. Sirve igual para hipótesis y para pedir algo con educación.',
    variations: [
      {
        sentence: 'Si j’___ le temps, je viendrais. (avoir)',
        answer: 'avais',
        translation: 'Si tuviera tiempo, iría.',
      },
      {
        sentence: 'Si tu ___ plus tôt, tu ne serais pas fatigué. (dormir)',
        answer: 'dormais',
        translation: 'Si durmieras más temprano, no estarías cansado.',
      },
      {
        sentence: 'Si nous ___ riches, nous voyagerions. (être)',
        answer: 'étions',
        translation: 'Si fuéramos ricos, viajaríamos.',
      },
      {
        sentence: 'Ce serait bien si vous ___ nous aider. (pouvoir)',
        answer: 'pouviez',
        translation: 'Estaría bien si pudieran ayudarnos.',
      },
      {
        sentence: 'Si elle ___ ici, elle comprendrait. (habiter)',
        answer: 'habitait',
        translation: 'Si viviera aquí, entendería.',
      },
      {
        sentence: 'Je serais content si tu ___. (venir)',
        answer: 'venais',
        translation: 'Estaría contento si vinieras.',
      },
    ],
  },
  {
    skillId: 'fr.b1.subjunctive.expectation',
    explanation:
      'Cuando reclamás o esperás algo de alguien, el francés formal pide **subjuntivo**: *j’aimerais que vous **fassiez** un geste*, *je m’attends à ce que ce **soit** réglé*. Es la fórmula de una reclamación educada.',
    variations: [
      {
        sentence: 'J’aimerais que vous ___ un geste commercial. (faire)',
        answer: 'fassiez',
        translation: 'Me gustaría que hicieran un gesto comercial.',
      },
      {
        sentence: 'Je voudrais que ce problème ___ réglé aujourd’hui. (être)',
        answer: 'soit',
        translation: 'Querría que este problema quede resuelto hoy.',
      },
      {
        sentence: 'Il faudrait que quelqu’un ___ vérifier. (venir)',
        answer: 'vienne',
        translation: 'Haría falta que alguien viniera a verificar.',
      },
      {
        sentence: 'J’attends que vous me ___ une réponse. (donner)',
        answer: 'donniez',
        translation: 'Espero que me den una respuesta.',
      },
      {
        sentence: 'Je souhaite que la chambre ___ changée. (être)',
        answer: 'soit',
        translation: 'Deseo que cambien la habitación.',
      },
      {
        sentence: 'Il est important que vous ___ la facture. (garder)',
        answer: 'gardiez',
        translation: 'Es importante que guarden la factura.',
      },
    ],
  },
  {
    skillId: 'fr.b1.aspect.action-vs-result',
    explanation:
      'El passé composé cuenta **lo que se hizo**; el presente describe **cómo está ahora**. *On a réparé la douche* (se arregló) vs. *la douche est réparée* (está arreglada). Confundirlos hace que una reclamación suene a que todavía no pasó nada.',
    variations: [
      {
        sentence: 'Le technicien ___ la douche ce matin. (réparer)',
        answer: 'a réparé',
        translation: 'El técnico arregló la ducha esta mañana.',
      },
      {
        sentence: 'La douche ___ maintenant. (être réparé)',
        answer: 'est réparée',
        translation: 'La ducha ya está arreglada.',
      },
      {
        sentence: 'Nous ___ votre dossier hier. (recevoir)',
        answer: 'avons reçu',
        translation: 'Recibimos su expediente ayer.',
      },
      {
        sentence: 'Le problème ___ depuis ce matin. (être résolu)',
        answer: 'est résolu',
        translation: 'El problema está resuelto desde esta mañana.',
      },
      {
        sentence: 'Ils ___ la chambre à midi. (changer)',
        answer: 'ont changé',
        translation: 'Cambiaron la habitación al mediodía.',
      },
      {
        sentence: 'La facture ___ hier soir. (être envoyé)',
        answer: 'est envoyée',
        translation: 'La factura está enviada desde anoche.',
      },
    ],
  },
  {
    skillId: 'fr.b2.voice.passive',
    explanation:
      'La pasiva es **être + participio**, y el participio concuerda con el sujeto: *la lettre **est écrite***, *les lettres **sont écrites***. El agente entra con **par**. Ojo: *être* marca el tiempo, así que el pasado es *a été*.',
    variations: [
      {
        sentence: 'La lettre ___ par le directeur. (être écrit)',
        answer: 'est écrite',
        translation: 'La carta la escribe el director.',
      },
      {
        sentence: 'Les documents ___ hier. (être envoyé)',
        answer: 'ont été envoyés',
        translation: 'Los documentos fueron enviados ayer.',
      },
      {
        sentence: 'Ce musée ___ en 1850. (être construit)',
        answer: 'a été construit',
        translation: 'Este museo fue construido en 1850.',
      },
      {
        sentence: 'La décision ___ demain. (être prise)',
        answer: 'sera prise',
        translation: 'La decisión se tomará mañana.',
      },
      {
        sentence: 'Les résultats ___ par le jury. (être annoncé)',
        answer: 'sont annoncés',
        translation: 'Los resultados los anuncia el jurado.',
      },
      {
        sentence: 'Cette chanson ___ par des millions de gens. (être écouté)',
        answer: 'est écoutée',
        translation: 'Esta canción la escuchan millones de personas.',
      },
    ],
  },
  {
    skillId: 'fr.b2.pronoun.relative',
    explanation:
      'El relativo lo elige **su función en la subordinada**, no lo que va antes. **qui** = sujeto, **que** = objeto directo, **dont** = lo que llevaba *de*, **où** = lugar o tiempo. Truco: si detrás viene un verbo, *qui*; si viene un sujeto, *que*.',
    variations: [
      {
        sentence: 'C’est le livre ___ m’a plu.',
        answer: 'qui',
        translation: 'Es el libro que me gustó.',
      },
      {
        sentence: 'C’est le livre ___ j’ai lu hier.',
        answer: 'que',
        translation: 'Es el libro que leí ayer.',
      },
      {
        sentence: 'Voici l’ami ___ je t’ai parlé.',
        answer: 'dont',
        translation: 'Este es el amigo del que te hablé.',
      },
      {
        sentence: 'C’est la ville ___ je suis né.',
        answer: 'où',
        translation: 'Es la ciudad donde nací.',
      },
      {
        sentence: 'La femme ___ travaille ici est ma sœur.',
        answer: 'qui',
        translation: 'La mujer que trabaja aquí es mi hermana.',
      },
      {
        sentence: 'Le film ___ tu as besoin est à la bibliothèque.',
        answer: 'dont',
        translation: 'La película que necesitás está en la biblioteca.',
      },
    ],
  },
  {
    skillId: 'fr.b2.verb.plus-que-parfait',
    explanation:
      'Es el pasado **anterior a otro pasado**: *quand je suis arrivé, il **était** déjà **parti***. Se arma con avoir/être en imparfait + participio, y elige auxiliar con las mismas reglas del passé composé.',
    variations: [
      {
        sentence: 'Quand je suis arrivé, il ___ déjà parti. (être)',
        answer: 'était',
        translation: 'Cuando llegué, él ya se había ido.',
      },
      {
        sentence: 'Elle ___ fini son travail avant midi. (avoir)',
        answer: 'avait',
        translation: 'Ella había terminado su trabajo antes del mediodía.',
      },
      {
        sentence: 'Nous ___ vu ce film deux fois. (avoir)',
        answer: 'avions',
        translation: 'Habíamos visto esa película dos veces.',
      },
      {
        sentence: 'Ils ___ sortis quand il a commencé à pleuvoir. (être)',
        answer: 'étaient',
        translation: 'Habían salido cuando empezó a llover.',
      },
      {
        sentence: 'Tu ___ oublié tes clés encore une fois. (avoir)',
        answer: 'avais',
        translation: 'Te habías olvidado las llaves otra vez.',
      },
      {
        sentence: 'Vous ___ arrivés avant nous. (être)',
        answer: 'étiez',
        translation: 'Ustedes habían llegado antes que nosotros.',
      },
    ],
  },
  {
    skillId: 'fr.b2.verb.conditionnel-passe',
    explanation:
      'Es el «habría»: **avoir/être en condicional + participio**. Sirve para el reproche y el arrepentimiento (*j’aurais dû*), y para lo que no pasó: *si j’avais su, je serais venu*.',
    variations: [
      {
        sentence: 'J’___ dû te prévenir. (avoir)',
        answer: 'aurais',
        translation: 'Debería haberte avisado.',
      },
      {
        sentence: 'Elle ___ venue si elle avait pu. (être)',
        answer: 'serait',
        translation: 'Habría venido si hubiera podido.',
      },
      {
        sentence: 'Nous ___ aimé rester plus longtemps. (avoir)',
        answer: 'aurions',
        translation: 'Nos habría gustado quedarnos más tiempo.',
      },
      {
        sentence: 'Tu ___ pu me le dire avant. (avoir)',
        answer: 'aurais',
        translation: 'Podrías habérmelo dicho antes.',
      },
      {
        sentence: 'Ils ___ partis plus tôt avec un peu d’organisation. (être)',
        answer: 'seraient',
        translation: 'Se habrían ido más temprano con un poco de organización.',
      },
      {
        sentence: 'Vous ___ préféré une autre chambre ? (avoir)',
        answer: 'auriez',
        translation: '¿Habrían preferido otra habitación?',
      },
    ],
  },
  {
    skillId: 'fr.b2.verb.gerondif',
    explanation:
      'El gérondif es **en + participio presente** y dice cómo o cuándo: *il travaille **en écoutant** de la musique*. Condición dura: el sujeto de las dos acciones tiene que ser **el mismo**, si no hay que usar otra construcción.',
    variations: [
      {
        sentence: 'Il travaille en ___ de la musique. (écouter)',
        answer: 'écoutant',
        translation: 'Trabaja escuchando música.',
      },
      {
        sentence: 'Elle est tombée en ___ dans l’escalier. (courir)',
        answer: 'courant',
        translation: 'Se cayó corriendo por la escalera.',
      },
      {
        sentence: 'On apprend en ___ des erreurs. (faire)',
        answer: 'faisant',
        translation: 'Se aprende cometiendo errores.',
      },
      {
        sentence: 'Je l’ai vu en ___ du bureau. (sortir)',
        answer: 'sortant',
        translation: 'Lo vi al salir de la oficina.',
      },
      {
        sentence: 'Ils discutent en ___. (manger)',
        answer: 'mangeant',
        translation: 'Charlan mientras comen.',
      },
      {
        sentence: 'En ___ ce chemin, tu arriveras plus vite. (prendre)',
        answer: 'prenant',
        translation: 'Tomando este camino llegarás más rápido.',
      },
    ],
  },
  {
    skillId: 'fr.b2.connector.cause-consequence',
    explanation:
      'La causa cambia de palabra según dónde va: **parce que** responde a un porqué, **car** encadena en registro escrito, **puisque** presenta la causa como sabida, **grâce à** es positiva y **à cause de** negativa. La consecuencia va con **donc**, **alors** o **c’est pourquoi**.',
    variations: [
      {
        sentence: 'Il est resté chez lui ___ il pleuvait.',
        answer: 'parce qu’',
        translation: 'Se quedó en casa porque llovía.',
      },
      {
        sentence: '___ tu le sais déjà, je ne répète pas.',
        answer: 'Puisque',
        translation: 'Ya que lo sabés, no repito.',
      },
      {
        sentence: 'Le train a du retard, ___ nous arriverons tard.',
        answer: 'donc',
        translation: 'El tren viene con retraso, así que llegaremos tarde.',
      },
      {
        sentence: 'J’ai réussi ___ ton aide.',
        answer: 'grâce à',
        translation: 'Lo logré gracias a tu ayuda.',
      },
      {
        sentence: 'Le vol est annulé ___ la tempête.',
        answer: 'à cause de',
        translation: 'El vuelo está cancelado a causa de la tormenta.',
      },
      {
        sentence: 'Il n’a pas étudié, ___ il a échoué.',
        answer: 'c’est pourquoi',
        translation: 'No estudió, por eso reprobó.',
      },
    ],
  },
  {
    skillId: 'fr.b2.connector.logical',
    explanation:
      'Los conectores de argumentación ordenan un texto: **d’abord / ensuite / enfin** para las etapas, **cependant** y **en revanche** para oponer, **en effet** para confirmar, **par ailleurs** para sumar otro punto. No son adorno: son lo que hace seguible un texto B2.',
    variations: [
      {
        sentence: '___, je voudrais présenter le contexte.',
        answer: 'D’abord',
        translation: 'En primer lugar, quisiera presentar el contexto.',
      },
      {
        sentence: 'Le plan est ambitieux ; ___, il reste réalisable.',
        answer: 'cependant',
        translation: 'El plan es ambicioso; sin embargo, sigue siendo realizable.',
      },
      {
        sentence: 'Les ventes ont chuté. ___, les coûts ont augmenté.',
        answer: 'Par ailleurs',
        translation: 'Las ventas cayeron. Además, los costos subieron.',
      },
      {
        sentence: 'Il a refusé. ___, il n’avait pas le choix.',
        answer: 'En effet',
        translation: 'Se negó. En efecto, no tenía opción.',
      },
      {
        sentence: 'Le premier projet a échoué ; ___, le second a réussi.',
        answer: 'en revanche',
        translation: 'El primer proyecto fracasó; en cambio, el segundo funcionó.',
      },
      {
        sentence: '___, je tiens à vous remercier.',
        answer: 'Enfin',
        translation: 'Por último, quiero agradecerles.',
      },
    ],
  },
  {
    skillId: 'fr.b2.pronoun.possessive',
    explanation:
      'El posesivo **sustituye** al sustantivo y se lleva el artículo pegado: *ma voiture* → **la mienne**. Concuerda con lo poseído, no con el dueño, así que «su coche» de una mujer sigue siendo *le sien*.',
    variations: [
      {
        sentence: 'Ma voiture est rouge ; ___ est bleue.',
        answer: 'la tienne',
        translation: 'Mi coche es rojo; el tuyo es azul.',
      },
      {
        sentence: 'Ton appartement est grand, ___ est petit.',
        answer: 'le mien',
        translation: 'Tu departamento es grande, el mío es chico.',
      },
      {
        sentence: 'Ce sont mes clés, pas ___.',
        answer: 'les tiennes',
        translation: 'Son mis llaves, no las tuyas.',
      },
      {
        sentence: 'Notre maison est ancienne ; ___ est moderne.',
        answer: 'la leur',
        translation: 'Nuestra casa es antigua; la de ellos es moderna.',
      },
      {
        sentence: 'J’ai perdu mon stylo, tu me prêtes ___ ?',
        answer: 'le tien',
        translation: 'Perdí mi lapicera, ¿me prestás la tuya?',
      },
      {
        sentence: 'Vos résultats sont bons, ___ aussi.',
        answer: 'les nôtres',
        translation: 'Sus resultados son buenos, los nuestros también.',
      },
    ],
  },
  {
    skillId: 'fr.b2.pronoun.demonstrative',
    explanation:
      '**celui / celle / ceux / celles** sustituyen al sustantivo y nunca van solos: piden **-ci**, **-là**, un **de** o una relativa. *Quel livre ? — **Celui que** j’ai lu hier.*',
    variations: [
      {
        sentence: 'Quel livre ? — ___ que j’ai lu hier.',
        answer: 'Celui',
        translation: '¿Qué libro? —El que leí ayer.',
      },
      {
        sentence: 'Ces photos sont belles, surtout ___ de Paris.',
        answer: 'celles',
        translation: 'Estas fotos son lindas, sobre todo las de París.',
      },
      {
        sentence: 'Je préfère cette veste à ___ -là.',
        answer: 'celle',
        translation: 'Prefiero esta campera a aquella.',
      },
      {
        sentence: 'Parmi les candidats, ___ qui parlent français sont prioritaires.',
        answer: 'ceux',
        translation: 'Entre los candidatos, los que hablan francés tienen prioridad.',
      },
      {
        sentence: 'Mon vélo est cassé, je prends ___ de mon frère.',
        answer: 'celui',
        translation: 'Mi bici está rota, tomo la de mi hermano.',
      },
      {
        sentence: 'De toutes ces solutions, ___ -ci est la meilleure.',
        answer: 'celle',
        translation: 'De todas estas soluciones, esta es la mejor.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // FRANCÉS — C1 y C2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'fr.c1.subjunctive.full',
    explanation:
      'En C1 ya no basta con reconocer el disparador: hay que producir las formas irregulares. **faire → fasse**, **pouvoir → puisse**, **savoir → sache**, **aller → aille**, **valoir → vaille**. Y sigue siendo la palabra de delante la que manda, no el significado.',
    variations: [
      {
        sentence: 'Il faut que tu ___ un effort. (faire)',
        answer: 'fasses',
        translation: 'Hace falta que hagas un esfuerzo.',
      },
      {
        sentence: 'Je doute qu’il ___ la réponse. (savoir)',
        answer: 'sache',
        translation: 'Dudo que él sepa la respuesta.',
      },
      {
        sentence: 'Bien que nous ___ fatigués, continuons. (être)',
        answer: 'soyons',
        translation: 'Aunque estemos cansados, sigamos.',
      },
      {
        sentence: 'Il vaut mieux que vous ___ tôt. (partir)',
        answer: 'partiez',
        translation: 'Es mejor que se vayan temprano.',
      },
      {
        sentence: 'Je ne crois pas qu’elle ___ venir. (pouvoir)',
        answer: 'puisse',
        translation: 'No creo que ella pueda venir.',
      },
      {
        sentence: 'Il est possible qu’ils ___ au musée. (aller)',
        answer: 'aillent',
        translation: 'Es posible que vayan al museo.',
      },
    ],
  },
  {
    skillId: 'fr.c1.subjunctive.past',
    explanation:
      'El subjonctif passé es **subjuntivo de avoir/être + participio**, y sirve para lo ya ocurrido: *je regrette qu’il **soit parti***. La elección entre presente y pasado no depende del verbo principal, sino de si la acción de la subordinada es anterior.',
    variations: [
      {
        sentence: 'Je regrette qu’il ___ si tôt. (partir)',
        answer: 'soit parti',
        translation: 'Lamento que se haya ido tan temprano.',
      },
      {
        sentence: 'Je suis content que tu ___ ce livre. (lire)',
        answer: 'aies lu',
        translation: 'Me alegra que hayas leído este libro.',
      },
      {
        sentence: 'Bien qu’elle ___ tout, elle a échoué. (faire)',
        answer: 'ait fait',
        translation: 'Aunque lo hizo todo, fracasó.',
      },
      {
        sentence: 'Il est possible qu’ils ___ hier. (arriver)',
        answer: 'soient arrivés',
        translation: 'Es posible que hayan llegado ayer.',
      },
      {
        sentence: 'Je doute que vous ___ le message. (recevoir)',
        answer: 'ayez reçu',
        translation: 'Dudo que hayan recibido el mensaje.',
      },
      {
        sentence: 'C’est dommage que nous ___ le début. (manquer)',
        answer: 'ayons manqué',
        translation: 'Es una pena que nos hayamos perdido el comienzo.',
      },
    ],
  },
  {
    skillId: 'fr.c1.speech.indirect',
    explanation:
      'Al pasar a estilo indirecto en pasado, cada tiempo **retrocede uno**: presente → imparfait, passé composé → plus-que-parfait, futur → conditionnel. Y las preguntas pierden la inversión: *«Où vas-tu ?»* → *il m’a demandé **où j’allais***.',
    variations: [
      {
        sentence: '«Je suis fatigué» → Il a dit qu’il ___ fatigué.',
        answer: 'était',
        translation: 'Dijo que estaba cansado.',
      },
      {
        sentence: '«J’ai fini» → Elle a dit qu’elle ___ fini.',
        answer: 'avait',
        translation: 'Dijo que había terminado.',
      },
      {
        sentence: '«Je viendrai» → Il a promis qu’il ___.',
        answer: 'viendrait',
        translation: 'Prometió que vendría.',
      },
      {
        sentence: '«Où vas-tu ?» → Il m’a demandé où j’___.',
        answer: 'allais',
        translation: 'Me preguntó adónde iba.',
      },
      {
        sentence: '«Nous partons demain» → Ils ont annoncé qu’ils ___ le lendemain.',
        answer: 'partaient',
        translation: 'Anunciaron que se iban al día siguiente.',
      },
      {
        sentence: '«Tu as raison» → Elle a reconnu que j’___ raison.',
        answer: 'avais',
        translation: 'Reconoció que yo tenía razón.',
      },
    ],
  },
  {
    skillId: 'fr.c1.emphasis.cleft',
    explanation:
      'La mise en relief saca al frente lo que importa: **c’est… qui** si lo destacado es el sujeto, **c’est… que** si es cualquier otra cosa. *C’est **Marie qui** a appelé* (ella llamó) frente a *C’est **Marie que** j’ai appelée* (yo la llamé a ella).',
    variations: [
      {
        sentence: 'C’est Marie ___ a téléphoné.',
        answer: 'qui',
        translation: 'Fue Marie la que llamó.',
      },
      {
        sentence: 'C’est ce livre ___ je cherchais.',
        answer: 'que',
        translation: 'Era este libro el que buscaba.',
      },
      {
        sentence: 'C’est à Lyon ___ nous nous sommes rencontrés.',
        answer: 'que',
        translation: 'Fue en Lyon donde nos conocimos.',
      },
      {
        sentence: 'C’est toi ___ as eu l’idée.',
        answer: 'qui',
        translation: 'Fuiste vos quien tuvo la idea.',
      },
      {
        sentence: 'C’est demain ___ tout se décide.',
        answer: 'que',
        translation: 'Es mañana cuando todo se decide.',
      },
      {
        sentence: 'Ce sont les enfants ___ ont tout préparé.',
        answer: 'qui',
        translation: 'Fueron los chicos los que prepararon todo.',
      },
    ],
  },
  {
    skillId: 'fr.c1.verb.passe-simple',
    explanation:
      'El passé simple **no se habla**: se lee. Es el pasado de la novela y del ensayo histórico, donde ocupa el sitio del passé composé. Hay que reconocerlo más que producirlo: *il **fut***, *il **eut***, *il **fit***, *ils **allèrent***.',
    variations: [
      { sentence: 'Il ___ roi en 1515. (être)', answer: 'fut', translation: 'Fue rey en 1515.' },
      {
        sentence: 'Elle ___ une idée géniale. (avoir)',
        answer: 'eut',
        translation: 'Tuvo una idea genial.',
      },
      {
        sentence: 'Ils ___ la ville au petit matin. (quitter)',
        answer: 'quittèrent',
        translation: 'Dejaron la ciudad de madrugada.',
      },
      {
        sentence: 'Le roi ___ construire le château. (faire)',
        answer: 'fit',
        translation: 'El rey mandó construir el castillo.',
      },
      {
        sentence: 'Nous ___ à Paris le lendemain. (arriver)',
        answer: 'arrivâmes',
        translation: 'Llegamos a París al día siguiente.',
      },
      {
        sentence: 'Il ___ la lettre sans un mot. (prendre)',
        answer: 'prit',
        translation: 'Tomó la carta sin decir palabra.',
      },
    ],
  },
  {
    skillId: 'fr.c1.pronoun.relative-complex',
    explanation:
      'Cuando no hay sustantivo al que referirse, entra **ce** delante: *ce **qui** m’intéresse* (sujeto), *ce **que** je veux* (objeto), *ce **dont** j’ai besoin* (verbo con *de*), *ce **à quoi** je pense* (verbo con *à*). La preposición del verbo sigue mandando.',
    variations: [
      {
        sentence: '___ m’intéresse, c’est la musique.',
        answer: 'Ce qui',
        translation: 'Lo que me interesa es la música.',
      },
      {
        sentence: 'Je ne comprends pas ___ tu dis.',
        answer: 'ce que',
        translation: 'No entiendo lo que decís.',
      },
      {
        sentence: 'Voilà ___ j’ai besoin.',
        answer: 'ce dont',
        translation: 'Esto es lo que necesito.',
      },
      {
        sentence: 'C’est exactement ___ je pensais.',
        answer: 'ce à quoi',
        translation: 'Es exactamente en lo que estaba pensando.',
      },
      {
        sentence: 'Dis-moi ___ te ferait plaisir.',
        answer: 'ce qui',
        translation: 'Decime qué te gustaría.',
      },
      {
        sentence: 'Je me souviens de ___ tu m’as parlé.',
        answer: 'ce dont',
        translation: 'Me acuerdo de lo que me hablaste.',
      },
    ],
  },
  {
    skillId: 'fr.c1.verb.futur-anterieur',
    explanation:
      'Es el futuro que se cierra **antes que otro**: *quand tu arriveras, j’**aurai fini***. Se arma con avoir/être en futur simple + participio, y también sirve para suponer sobre el pasado: *il **aura oublié*** («se habrá olvidado»).',
    variations: [
      {
        sentence: 'Quand tu arriveras, j’___ fini. (avoir)',
        answer: 'aurai',
        translation: 'Cuando llegues, habré terminado.',
      },
      {
        sentence: 'Dans un an, ils ___ déménagé. (avoir)',
        answer: 'auront',
        translation: 'Dentro de un año se habrán mudado.',
      },
      {
        sentence: 'Elle ___ partie avant midi. (être)',
        answer: 'sera',
        translation: 'Se habrá ido antes del mediodía.',
      },
      {
        sentence: 'Il n’a pas répondu : il ___ oublié. (avoir)',
        answer: 'aura',
        translation: 'No contestó: se habrá olvidado.',
      },
      {
        sentence: 'Nous ___ terminé le projet en juin. (avoir)',
        answer: 'aurons',
        translation: 'Habremos terminado el proyecto en junio.',
      },
      {
        sentence: 'Dès que vous ___ arrivés, on commencera. (être)',
        answer: 'serez',
        translation: 'En cuanto hayan llegado, empezamos.',
      },
    ],
  },
  {
    skillId: 'fr.c2.style.nominalisation',
    explanation:
      'El registro elevado prefiere el **sustantivo al verbo**: *le prix a augmenté* → *l’**augmentation** du prix*. No es adorno: es lo que permite condensar una idea entera en un sintagma y encadenar argumentos sin subordinadas.',
    variations: [
      {
        sentence: 'Le prix a augmenté → l’___ du prix. (augmenter)',
        answer: 'augmentation',
        translation: 'El aumento del precio.',
      },
      {
        sentence: 'On a construit le pont → la ___ du pont. (construire)',
        answer: 'construction',
        translation: 'La construcción del puente.',
      },
      {
        sentence: 'Le projet a échoué → l’___ du projet. (échouer)',
        answer: 'échec',
        translation: 'El fracaso del proyecto.',
      },
      {
        sentence: 'Les ventes ont diminué → la ___ des ventes. (diminuer)',
        answer: 'diminution',
        translation: 'La disminución de las ventas.',
      },
      {
        sentence: 'Il a démissionné → sa ___. (démissionner)',
        answer: 'démission',
        translation: 'Su dimisión.',
      },
      {
        sentence: 'On a supprimé le poste → la ___ du poste. (supprimer)',
        answer: 'suppression',
        translation: 'La supresión del puesto.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // ITALIANO — A1
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'it.a1.article.definite',
    explanation:
      'El italiano no elige el artículo solo por el género, sino por **cómo empieza la palabra**. Masculino normal → **il**; si empieza por s+consonante, z, ps, gn, y o x → **lo**; ante vocal → **l’**. Femenino → **la**, y **l’** ante vocal.',
    variations: [
      {
        sentence: '___ libro è sul tavolo.',
        answer: 'Il',
        translation: 'El libro está sobre la mesa.',
      },
      {
        sentence: '___ studente arriva tardi.',
        answer: 'Lo',
        translation: 'El estudiante llega tarde.',
      },
      {
        sentence: '___ amica di Marco è simpatica.',
        answer: 'L’',
        translation: 'La amiga de Marco es simpática.',
      },
      { sentence: '___ zaino è pesante.', answer: 'Lo', translation: 'La mochila es pesada.' },
      {
        sentence: '___ casa dei miei nonni è grande.',
        answer: 'La',
        translation: 'La casa de mis abuelos es grande.',
      },
      {
        sentence: '___ albergo si trova in centro.',
        answer: 'L’',
        translation: 'El hotel está en el centro.',
      },
    ],
  },
  {
    skillId: 'it.a1.article.indefinite',
    explanation:
      'Los indeterminados siguen la MISMA lógica que los determinados: **un** para el masculino normal, **uno** donde iría *lo* (s+consonante, z, ps, gn), **una** para el femenino y **un’** ante vocal femenina. Ojo: *un* masculino ante vocal NO lleva apóstrofo.',
    variations: [
      {
        sentence: 'Ho comprato ___ libro nuovo.',
        answer: 'un',
        translation: 'Compré un libro nuevo.',
      },
      {
        sentence: 'C’è ___ studente alla porta.',
        answer: 'uno',
        translation: 'Hay un estudiante en la puerta.',
      },
      {
        sentence: 'Vorrei ___ acqua minerale.',
        answer: 'un’',
        translation: 'Quisiera un agua mineral.',
      },
      {
        sentence: 'Marco è ___ amico di mia sorella.',
        answer: 'un',
        translation: 'Marco es un amigo de mi hermana.',
      },
      {
        sentence: 'Abbiamo visto ___ zebra allo zoo.',
        answer: 'una',
        translation: 'Vimos una cebra en el zoo.',
      },
      {
        sentence: 'Mi serve ___ zaino per il viaggio.',
        answer: 'uno',
        translation: 'Necesito una mochila para el viaje.',
      },
    ],
  },
  {
    skillId: 'it.a1.noun.plural',
    explanation:
      'Tres reglas y ninguna excepción que valga la pena a este nivel: **-o → -i**, **-a → -e**, **-e → -i** (venga de donde venga el género). Lo que cuesta es la tercera: *il fiore* y *la chiave* hacen las dos **-i**.',
    variations: [
      { sentence: 'Un libro, due ___.', answer: 'libri', translation: 'Un libro, dos libros.' },
      { sentence: 'Una casa, tre ___.', answer: 'case', translation: 'Una casa, tres casas.' },
      {
        sentence: 'Un fiore, molti ___.',
        answer: 'fiori',
        translation: 'Una flor, muchas flores.',
      },
      { sentence: 'Una chiave, due ___.', answer: 'chiavi', translation: 'Una llave, dos llaves.' },
      {
        sentence: 'Un ragazzo, dieci ___.',
        answer: 'ragazzi',
        translation: 'Un chico, diez chicos.',
      },
      { sentence: 'Una notte, due ___.', answer: 'notti', translation: 'Una noche, dos noches.' },
    ],
  },
  {
    skillId: 'it.a1.verb.present-regular',
    explanation:
      'Tres conjugaciones: **-are** (parlo, parli, parla), **-ere** (prendo, prendi, prende) e **-ire** (dormo, dormi, dorme). La primera persona termina siempre en **-o**; la diferencia real aparece en *noi* y *voi*: parl**iamo**/parl**ate**, prend**iamo**/prend**ete**.',
    variations: [
      {
        sentence: 'Io ___ italiano ogni giorno. (parlare)',
        answer: 'parlo',
        translation: 'Yo hablo italiano todos los días.',
      },
      {
        sentence: 'Tu ___ il treno delle otto. (prendere)',
        answer: 'prendi',
        translation: 'Tomas el tren de las ocho.',
      },
      {
        sentence: 'Marco ___ otto ore. (dormire)',
        answer: 'dorme',
        translation: 'Marco duerme ocho horas.',
      },
      {
        sentence: 'Noi ___ a Roma. (abitare)',
        answer: 'abitiamo',
        translation: 'Vivimos en Roma.',
      },
      {
        sentence: 'Voi ___ troppo in fretta. (scrivere)',
        answer: 'scrivete',
        translation: 'Escribís demasiado deprisa.',
      },
      {
        sentence: 'Loro ___ la porta. (aprire)',
        answer: 'aprono',
        translation: 'Ellos abren la puerta.',
      },
    ],
  },
  {
    skillId: 'it.a1.verb.essere-avere',
    explanation:
      'Los dos verbos que hay que saber antes que ninguno. **Essere**: sono, sei, è, siamo, siete, sono. **Avere**: ho, hai, ha, abbiamo, avete, hanno. La trampa para un hispanohablante: la edad y el hambre van con **avere**, no con *essere* — *ho vent’anni*, *ho fame*.',
    variations: [
      { sentence: 'Io ___ italiano. (essere)', answer: 'sono', translation: 'Soy italiano.' },
      {
        sentence: 'Tu ___ due fratelli. (avere)',
        answer: 'hai',
        translation: 'Tienes dos hermanos.',
      },
      {
        sentence: 'Anna ___ vent’anni. (avere)',
        answer: 'ha',
        translation: 'Anna tiene veinte años.',
      },
      { sentence: 'Noi ___ in ritardo. (essere)', answer: 'siamo', translation: 'Llegamos tarde.' },
      { sentence: 'Voi ___ fame? (avere)', answer: 'avete', translation: '¿Tenéis hambre?' },
      {
        sentence: 'Loro ___ molto stanchi. (essere)',
        answer: 'sono',
        translation: 'Ellos están muy cansados.',
      },
    ],
  },
  {
    skillId: 'it.a1.pronoun.subject',
    explanation:
      'Son **io, tu, lui/lei, noi, voi, loro**, y como en español **se omiten casi siempre**: la terminación del verbo ya dice quién habla. Se ponen solo para contrastar (*io lavoro, lui no*) o para deshacer una ambigüedad.',
    variations: [
      {
        sentence: '___ sono Marco, piacere.',
        answer: 'Io',
        translation: 'Yo soy Marco, encantado.',
      },
      { sentence: 'E ___, come ti chiami?', answer: 'tu', translation: '¿Y tú, cómo te llamas?' },
      {
        sentence: '___ è la sorella di Anna.',
        answer: 'Lei',
        translation: 'Ella es la hermana de Anna.',
      },
      {
        sentence: '___ andiamo al cinema stasera.',
        answer: 'Noi',
        translation: 'Nosotros vamos al cine esta noche.',
      },
      { sentence: 'Dove abitate ___?', answer: 'voi', translation: '¿Dónde vivís vosotros?' },
      {
        sentence: '___ arrivano domani mattina.',
        answer: 'Loro',
        translation: 'Ellos llegan mañana por la mañana.',
      },
    ],
  },
  {
    skillId: 'it.a1.negation.non',
    explanation:
      'Una sola palabra, **non**, y va siempre **delante del verbo**: *non parlo*, *non ho capito*. Y algo que al hispanohablante le sale solo pero conviene notar: el italiano también dobla la negación, *non vedo **niente***, igual que «no veo nada».',
    variations: [
      { sentence: 'Io ___ parlo tedesco.', answer: 'non', translation: 'No hablo alemán.' },
      {
        sentence: 'Marco ___ abita più a Milano.',
        answer: 'non',
        translation: 'Marco ya no vive en Milán.',
      },
      {
        sentence: '___ ho capito la domanda.',
        answer: 'Non',
        translation: 'No he entendido la pregunta.',
      },
      {
        sentence: 'Oggi ___ c’è nessuno in ufficio.',
        answer: 'non',
        translation: 'Hoy no hay nadie en la oficina.',
      },
      {
        sentence: 'Loro ___ vengono alla festa.',
        answer: 'non',
        translation: 'Ellos no vienen a la fiesta.',
      },
      {
        sentence: 'Perché ___ mangi niente?',
        answer: 'non',
        translation: '¿Por qué no comes nada?',
      },
    ],
  },
  {
    skillId: 'it.a1.question.words',
    explanation:
      'En italiano la pregunta suele tener **el mismo orden que la afirmación**: lo que cambia es la entonación. Con palabra interrogativa —**chi, che cosa, dove, quando, perché, come, quanto**— esa palabra va delante y el sujeto se suele posponer.',
    variations: [
      {
        kind: 'order',
        sentence: 'Dove abiti tu',
        answer: 'Dove abiti tu',
        translation: '¿Dónde vives?',
      },
      {
        kind: 'order',
        sentence: 'Quando arriva il treno',
        answer: 'Quando arriva il treno',
        translation: '¿Cuándo llega el tren?',
      },
      {
        kind: 'order',
        sentence: 'Come si chiama tua sorella',
        answer: 'Come si chiama tua sorella',
        translation: '¿Cómo se llama tu hermana?',
      },
      {
        kind: 'order',
        sentence: 'Quanto costa questo libro',
        answer: 'Quanto costa questo libro',
        translation: '¿Cuánto cuesta este libro?',
      },
      {
        kind: 'order',
        sentence: 'Perché non vieni con noi',
        answer: 'Perché non vieni con noi',
        translation: '¿Por qué no vienes con nosotros?',
      },
      {
        kind: 'order',
        sentence: 'Che cosa fai domani',
        answer: 'Che cosa fai domani',
        translation: '¿Qué haces mañana?',
      },
    ],
  },
  {
    skillId: 'it.a1.verb.imperative',
    explanation:
      'El imperativo de *tú* cruza las terminaciones: los **-are** hacen **-a** (*parla!*) y los **-ere/-ire** hacen **-i** (*prendi!*, *dormi!*) — justo al revés de lo que sugiere el presente. Para *noi* y *voi* se usan las formas del presente tal cual.',
    variations: [
      {
        sentence: '___ più lentamente, per favore! (parlare, tu)',
        answer: 'Parla',
        translation: '¡Habla más despacio, por favor!',
      },
      {
        sentence: '___ il treno delle nove! (prendere, tu)',
        answer: 'Prendi',
        translation: '¡Toma el tren de las nueve!',
      },
      {
        sentence: '___ la finestra, fa caldo. (aprire, tu)',
        answer: 'Apri',
        translation: 'Abre la ventana, hace calor.',
      },
      {
        sentence: '___ a casa mia stasera! (venire, voi)',
        answer: 'Venite',
        translation: '¡Venid a mi casa esta noche!',
      },
      {
        sentence: '___ subito, siamo in ritardo! (andare, noi)',
        answer: 'Andiamo',
        translation: '¡Vámonos ya, llegamos tarde!',
      },
      {
        sentence: '___ attenzione al gradino! (fare, voi)',
        answer: 'Fate',
        translation: '¡Tened cuidado con el escalón!',
      },
    ],
  },
  {
    skillId: 'it.a1.possessive.article',
    explanation:
      'La diferencia grande con el español: el posesivo italiano **lleva artículo delante** — *il mio libro*, no «mio libro». La excepción son los familiares **en singular**: *mio fratello*, *mia madre*, sin artículo. En plural vuelve: *i miei fratelli*.',
    variations: [
      {
        sentence: '___ mio libro è sul tavolo.',
        answer: 'Il',
        translation: 'Mi libro está sobre la mesa.',
      },
      { sentence: 'Dov’è ___ tua borsa?', answer: 'la', translation: '¿Dónde está tu bolso?' },
      {
        sentence: '___ fratello lavora a Torino.',
        answer: 'Mio',
        translation: 'Mi hermano trabaja en Turín.',
      },
      {
        sentence: '___ miei genitori abitano a Bari.',
        answer: 'I',
        translation: 'Mis padres viven en Bari.',
      },
      {
        sentence: '___ nostra casa è piccola.',
        answer: 'La',
        translation: 'Nuestra casa es pequeña.',
      },
      {
        sentence: '___ sorella studia medicina.',
        answer: 'Mia',
        translation: 'Mi hermana estudia medicina.',
      },
    ],
  },
  {
    skillId: 'it.a1.number.cardinal',
    explanation:
      'Del 11 al 16 el italiano pone la unidad delante (**undici, dodici… sedici**) y a partir del 17 la invierte (**diciassette, diciotto, diciannove**). Las decenas pierden la vocal ante *uno* y *otto*: vent**u**no, vent**o**tto.',
    variations: [
      { sentence: 'Ho ___ anni. (15)', answer: 'quindici', translation: 'Tengo quince años.' },
      {
        sentence: 'Il libro costa ___ euro. (17)',
        answer: 'diciassette',
        translation: 'El libro cuesta diecisiete euros.',
      },
      {
        sentence: 'Siamo in ___ persone. (21)',
        answer: 'ventuno',
        translation: 'Somos veintiuna personas.',
      },
      {
        sentence: 'Mia nonna ha ___ anni. (78)',
        answer: 'settantotto',
        translation: 'Mi abuela tiene setenta y ocho años.',
      },
      {
        sentence: 'Ci sono ___ studenti in classe. (30)',
        answer: 'trenta',
        translation: 'Hay treinta estudiantes en clase.',
      },
      {
        sentence: 'Il biglietto costa ___ euro. (12)',
        answer: 'dodici',
        translation: 'El billete cuesta doce euros.',
      },
    ],
  },
  {
    skillId: 'it.a1.time.telling',
    explanation:
      'La hora va en **plural** porque se sobreentiende *le ore*: **sono le** tre, **sono le** dieci. Solo tres excepciones van en singular: **è l’una**, **è mezzogiorno** y **è mezzanotte**.',
    variations: [
      {
        sentence: '___ le tre del pomeriggio.',
        answer: 'Sono',
        translation: 'Son las tres de la tarde.',
      },
      { sentence: '___ l’una e mezza.', answer: 'È', translation: 'Es la una y media.' },
      {
        sentence: '___ le nove di sera.',
        answer: 'Sono',
        translation: 'Son las nueve de la noche.',
      },
      {
        sentence: '___ mezzogiorno, andiamo a pranzo.',
        answer: 'È',
        translation: 'Es mediodía, vamos a comer.',
      },
      {
        sentence: '___ le sette meno un quarto.',
        answer: 'Sono',
        translation: 'Son las siete menos cuarto.',
      },
      {
        sentence: '___ mezzanotte e tutti dormono.',
        answer: 'È',
        translation: 'Es medianoche y todos duermen.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // ITALIANO — A2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'it.a2.verb.passato-prossimo',
    explanation:
      'El punto de decisión es **avere o essere**, y no se elige por el significado sino por el verbo: los de **movimiento y cambio de estado** —andare, venire, uscire, entrare, restare, nascere— van con **essere**, y entonces **el participio concuerda**: *Anna è andat**a***. Con *avere* no concuerda nunca: *Anna ha mangiat**o***.',
    variations: [
      {
        sentence: 'Ieri ___ mangiato una pizza. (io, avere)',
        answer: 'ho',
        translation: 'Ayer comí una pizza.',
      },
      {
        sentence: 'Anna ___ andata al cinema. (essere)',
        answer: 'è',
        translation: 'Anna fue al cine.',
      },
      {
        sentence: 'Noi ___ visto un bel film. (avere)',
        answer: 'abbiamo',
        translation: 'Vimos una buena película.',
      },
      {
        sentence: 'I ragazzi ___ usciti presto. (essere)',
        answer: 'sono',
        translation: 'Los chicos salieron temprano.',
      },
      {
        sentence: 'Tu ___ già finito i compiti? (avere)',
        answer: 'hai',
        translation: '¿Ya has terminado los deberes?',
      },
      {
        sentence: 'Mia sorella ___ nata a Napoli. (essere)',
        answer: 'è',
        translation: 'Mi hermana nació en Nápoles.',
      },
    ],
  },
  {
    skillId: 'it.a2.verb.modal',
    explanation:
      'Los tres son irregulares y hay que producirlos, no reconocerlos: **dovere** (devo, devi, deve, dobbiamo, dovete, devono), **potere** (posso, puoi, può, possiamo, potete, possono) y **volere** (voglio, vuoi, vuole, vogliamo, volete, vogliono). Detrás va siempre **infinitivo**.',
    variations: [
      {
        sentence: 'Io ___ studiare per l’esame. (dovere)',
        answer: 'devo',
        translation: 'Tengo que estudiar para el examen.',
      },
      {
        sentence: 'Tu ___ venire con noi? (potere)',
        answer: 'puoi',
        translation: '¿Puedes venir con nosotros?',
      },
      {
        sentence: 'Marco ___ un caffè. (volere)',
        answer: 'vuole',
        translation: 'Marco quiere un café.',
      },
      {
        sentence: 'Noi ___ partire alle sei. (dovere)',
        answer: 'dobbiamo',
        translation: 'Tenemos que salir a las seis.',
      },
      {
        sentence: 'Voi ___ aiutarmi, per favore? (potere)',
        answer: 'potete',
        translation: '¿Podéis ayudarme, por favor?',
      },
      {
        sentence: 'Loro ___ andare al mare. (volere)',
        answer: 'vogliono',
        translation: 'Ellos quieren ir a la playa.',
      },
    ],
  },
  {
    skillId: 'it.a2.pronoun.direct-indirect',
    explanation:
      'La decisión está en si el verbo lleva **a** delante del complemento. Sin *a* → **directo** (lo, la, li, le): *vedo Marco → **lo** vedo*. Con *a* → **indirecto** (gli, le, gli): *telefono a Marco → **gli** telefono*. Y todos van **delante del verbo conjugado**.',
    variations: [
      {
        sentence: 'Vedi Marco? Sì, ___ vedo ogni giorno.',
        answer: 'lo',
        translation: '¿Ves a Marco? Sí, lo veo todos los días.',
      },
      {
        sentence: 'Telefoni ad Anna? Sì, ___ telefono stasera.',
        answer: 'le',
        translation: '¿Llamas a Anna? Sí, la llamo esta noche.',
      },
      {
        sentence: 'Compri i biglietti? Sì, ___ compro domani.',
        answer: 'li',
        translation: '¿Compras las entradas? Sí, las compro mañana.',
      },
      {
        sentence: 'Scrivi a tuo fratello? Sì, ___ scrivo spesso.',
        answer: 'gli',
        translation: '¿Le escribes a tu hermano? Sí, le escribo a menudo.',
      },
      {
        sentence: 'Conosci le mie amiche? Sì, ___ conosco bene.',
        answer: 'le',
        translation: '¿Conoces a mis amigas? Sí, las conozco bien.',
      },
      {
        sentence: 'Dai il libro a Marco? Sì, ___ do il libro.',
        answer: 'gli',
        translation: '¿Le das el libro a Marco? Sí, le doy el libro.',
      },
    ],
  },
  {
    skillId: 'it.a2.adjective.position',
    explanation:
      'El adjetivo italiano va **detrás** del sustantivo por defecto: *una macchina rossa*. Delante van los cortos y frecuentes —**bello, brutto, buono, cattivo, grande, piccolo, giovane, vecchio, nuovo**— y ahí cambia el matiz: *un **grande** uomo* (un gran hombre) frente a *un uomo **grande*** (un hombre corpulento).',
    variations: [
      {
        kind: 'order',
        sentence: 'È una macchina rossa',
        answer: 'È una macchina rossa',
        translation: 'Es un coche rojo.',
      },
      {
        kind: 'order',
        sentence: 'Ho comprato un vestito elegante',
        answer: 'Ho comprato un vestito elegante',
        translation: 'Compré un vestido elegante.',
      },
      {
        kind: 'order',
        sentence: 'Abbiamo visitato un piccolo paese',
        answer: 'Abbiamo visitato un piccolo paese',
        translation: 'Visitamos un pueblecito.',
      },
      {
        kind: 'order',
        sentence: 'È un buon ristorante giapponese',
        answer: 'È un buon ristorante giapponese',
        translation: 'Es un buen restaurante japonés.',
      },
      {
        kind: 'order',
        sentence: 'Vivono in una bella casa moderna',
        answer: 'Vivono in una bella casa moderna',
        translation: 'Viven en una casa bonita y moderna.',
      },
      {
        kind: 'order',
        sentence: 'Marco porta un vecchio maglione nero',
        answer: 'Marco porta un vecchio maglione nero',
        translation: 'Marco lleva un jersey viejo y negro.',
      },
    ],
  },
  {
    skillId: 'it.a2.comparative.superlative',
    explanation:
      'Comparativo: **più… di** o **meno… di** ante nombre o pronombre, pero **che** cuando se comparan dos adjetivos, dos verbos o algo con preposición. Superlativo absoluto: **-issimo** (*bellissimo*), que es mucho más frecuente en italiano que «muy» en español.',
    variations: [
      {
        sentence: 'Marco è più alto ___ me.',
        answer: 'di',
        translation: 'Marco es más alto que yo.',
      },
      {
        sentence: 'Questo libro è meno caro ___ quello.',
        answer: 'di',
        translation: 'Este libro es menos caro que aquel.',
      },
      {
        sentence: 'È più simpatico ___ intelligente.',
        answer: 'che',
        translation: 'Es más simpático que inteligente.',
      },
      {
        sentence: 'Il caffè è buon___! (superlativo)',
        answer: 'issimo',
        translation: '¡El café está buenísimo!',
      },
      {
        sentence: 'Preferisco leggere ___ guardare la TV.',
        answer: 'che',
        translation: 'Prefiero leer que ver la tele.',
      },
      {
        sentence: 'Roma è la città più bella ___ Italia.',
        answer: 'd’',
        translation: 'Roma es la ciudad más bonita de Italia.',
      },
    ],
  },
  {
    skillId: 'it.a2.preposition.place-time',
    explanation:
      'La regla que más rinde: con ciudades va **a** (*a Roma*), con países y regiones va **in** (*in Italia*). Y **da** marca el origen o la casa de alguien: *vengo **da** Milano*, *vado **dal** medico*.',
    variations: [
      {
        sentence: 'Abito ___ Roma da tre anni.',
        answer: 'a',
        translation: 'Vivo en Roma desde hace tres años.',
      },
      {
        sentence: 'Quest’estate andiamo ___ Sicilia.',
        answer: 'in',
        translation: 'Este verano vamos a Sicilia.',
      },
      {
        sentence: 'Vengo ___ Napoli, sono napoletano.',
        answer: 'da',
        translation: 'Vengo de Nápoles, soy napolitano.',
      },
      { sentence: 'Domani vado ___ medico.', answer: 'dal', translation: 'Mañana voy al médico.' },
      {
        sentence: 'Il treno parte ___ le otto.',
        answer: 'alle',
        translation: 'El tren sale a las ocho.',
      },
      {
        sentence: 'Studio italiano ___ Italia da settembre.',
        answer: 'in',
        translation: 'Estudio italiano en Italia desde septiembre.',
      },
    ],
  },
  {
    skillId: 'it.a2.verb.futuro-immediato',
    explanation:
      '**Stare per + infinitivo** es lo que en español decimos con «estar a punto de»: *sto per uscire*. No es el futuro general —para eso está el futuro simple—: marca algo inminente, que pasa en los próximos minutos.',
    variations: [
      {
        sentence: 'Io ___ per uscire, ti richiamo dopo. (stare)',
        answer: 'sto',
        translation: 'Estoy a punto de salir, te llamo luego.',
      },
      {
        sentence: 'Il treno ___ per partire. (stare)',
        answer: 'sta',
        translation: 'El tren está a punto de salir.',
      },
      {
        sentence: 'Noi ___ per cenare, vuoi restare? (stare)',
        answer: 'stiamo',
        translation: 'Estamos a punto de cenar, ¿quieres quedarte?',
      },
      {
        sentence: 'Tu ___ per commettere un errore. (stare)',
        answer: 'stai',
        translation: 'Estás a punto de cometer un error.',
      },
      {
        sentence: 'Loro ___ per arrivare all’aeroporto. (stare)',
        answer: 'stanno',
        translation: 'Están a punto de llegar al aeropuerto.',
      },
      {
        sentence: 'Voi ___ per finire il lavoro? (stare)',
        answer: 'state',
        translation: '¿Estáis a punto de terminar el trabajo?',
      },
    ],
  },
  {
    skillId: 'it.a2.impersonal.bisogna',
    explanation:
      'Tres formas que en español serían casi la misma. **Bisogna** + infinitivo es una necesidad general: *bisogna studiare*. **Ci vuole / ci vogliono** mide tiempo o cantidad, y concuerda con lo que sigue: *ci vuol**e** un’ora*, *ci vogli**ono** due ore*.',
    variations: [
      {
        sentence: '___ studiare tutti i giorni.',
        answer: 'Bisogna',
        translation: 'Hay que estudiar todos los días.',
      },
      {
        sentence: 'Per arrivare ___ un’ora di treno.',
        answer: 'ci vuole',
        translation: 'Para llegar hace falta una hora de tren.',
      },
      {
        sentence: 'Per questa ricetta ___ tre uova.',
        answer: 'ci vogliono',
        translation: 'Para esta receta hacen falta tres huevos.',
      },
      {
        sentence: '___ prenotare in anticipo.',
        answer: 'Bisogna',
        translation: 'Hay que reservar con antelación.',
      },
      {
        sentence: 'Da qui al centro ___ venti minuti.',
        answer: 'ci vogliono',
        translation: 'De aquí al centro hacen falta veinte minutos.',
      },
      {
        sentence: 'Per il visto ___ molta pazienza.',
        answer: 'ci vuole',
        translation: 'Para el visado hace falta mucha paciencia.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // ITALIANO — B1 y B2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'it.b1.verb.imperfetto',
    explanation:
      'No se decide por cuánto duró la acción sino por **cómo se mira**. El **passato prossimo** cuenta un hecho cerrado que hace avanzar la historia; el **imperfetto** describe el decorado: costumbres, estados, edades, el tiempo que hacía. *Mentre studia**vo**, è suonat**o** il telefono*.',
    variations: [
      {
        sentence: 'Da bambino ___ sempre al parco. (andare)',
        answer: 'andavo',
        translation: 'De niño iba siempre al parque.',
      },
      {
        sentence: 'Ieri ___ un film bellissimo. (vedere)',
        answer: 'ho visto',
        translation: 'Ayer vi una película preciosa.',
      },
      {
        sentence: 'Mentre ___, è suonato il telefono. (studiare)',
        answer: 'studiavo',
        translation: 'Mientras estudiaba, sonó el teléfono.',
      },
      {
        sentence: 'L’anno scorso ___ in Sicilia. (andare, noi)',
        answer: 'siamo andati',
        translation: 'El año pasado fuimos a Sicilia.',
      },
      {
        sentence: 'Quando ___ dieci anni, vivevo a Roma. (avere)',
        answer: 'avevo',
        translation: 'Cuando tenía diez años, vivía en Roma.',
      },
      {
        sentence: 'Stamattina ___ alle sette. (svegliarsi, io)',
        answer: 'mi sono svegliato',
        translation: 'Esta mañana me desperté a las siete.',
      },
    ],
  },
  {
    skillId: 'it.b1.verb.futuro-semplice',
    explanation:
      'Las tres conjugaciones convergen: **-are** y **-ere** hacen **-erò** (*parlerò*, *prenderò*) y **-ire** hace **-irò** (*dormirò*). Y hay un uso que no existe en español: el futuro para **suponer** — *saranno le tre* es «serán las tres», o sea, «deben de ser».',
    variations: [
      {
        sentence: 'Domani ___ a Roma. (andare, io)',
        answer: 'andrò',
        translation: 'Mañana iré a Roma.',
      },
      {
        sentence: 'L’anno prossimo ___ casa. (comprare, noi)',
        answer: 'compreremo',
        translation: 'El año que viene compraremos casa.',
      },
      {
        sentence: 'Marco ___ alle otto. (partire)',
        answer: 'partirà',
        translation: 'Marco saldrá a las ocho.',
      },
      {
        sentence: 'Non risponde: ___ occupato. (essere)',
        answer: 'sarà',
        translation: 'No contesta: estará ocupado.',
      },
      {
        sentence: 'Voi ___ il treno delle sei? (prendere)',
        answer: 'prenderete',
        translation: '¿Tomaréis el tren de las seis?',
      },
      {
        sentence: 'Loro ___ la casa il mese prossimo. (vendere)',
        answer: 'venderanno',
        translation: 'Venderán la casa el mes que viene.',
      },
    ],
  },
  {
    skillId: 'it.b1.verb.condizionale',
    explanation:
      'Se construye sobre la **misma raíz que el futuro** —si sabés *andrò*, sabés *andrei*— y sirve para tres cosas: pedir con cortesía (*vorrei un caffè*), expresar un deseo (*mi piacerebbe*) y dar un consejo (*dovresti riposare*).',
    variations: [
      {
        sentence: '___ un caffè, per favore. (volere, io)',
        answer: 'Vorrei',
        translation: 'Querría un café, por favor.',
      },
      {
        sentence: '___ venire con noi? (potere, tu)',
        answer: 'Potresti',
        translation: '¿Podrías venir con nosotros?',
      },
      {
        sentence: 'Mi ___ visitare Firenze. (piacere)',
        answer: 'piacerebbe',
        translation: 'Me gustaría visitar Florencia.',
      },
      {
        sentence: '___ riposare di più. (dovere, tu)',
        answer: 'Dovresti',
        translation: 'Deberías descansar más.',
      },
      {
        sentence: 'Noi ___ volentieri, ma non possiamo. (venire)',
        answer: 'verremmo',
        translation: 'Vendríamos con gusto, pero no podemos.',
      },
      {
        sentence: 'Loro ___ una risposta entro venerdì. (dare)',
        answer: 'darebbero',
        translation: 'Darían una respuesta antes del viernes.',
      },
    ],
  },
  {
    skillId: 'it.b1.subjunctive.intro',
    explanation:
      'Lo que manda es **la palabra de delante, no el significado**. Piden congiuntivo los verbos de opinión y duda (*penso che*, *credo che*, *dubito che*), los de deseo (*voglio che*, *spero che*) y conjunciones como *benché* o *sebbene*. **No** lo piden *so che*, *è vero che* ni *perché* causal.',
    variations: [
      {
        sentence: 'Penso che Marco ___ ragione. (avere)',
        answer: 'abbia',
        translation: 'Creo que Marco tiene razón.',
      },
      {
        sentence: 'So che Marco ___ a Roma. (essere)',
        answer: 'è',
        translation: 'Sé que Marco está en Roma.',
      },
      {
        sentence: 'Spero che tu ___ presto. (guarire)',
        answer: 'guarisca',
        translation: 'Espero que te mejores pronto.',
      },
      {
        sentence: 'È vero che loro ___ partiti. (essere)',
        answer: 'sono',
        translation: 'Es verdad que se han ido.',
      },
      {
        sentence: 'Benché ___ tardi, usciamo. (essere)',
        answer: 'sia',
        translation: 'Aunque sea tarde, salimos.',
      },
      {
        sentence: 'Non esco perché ___ stanco. (essere, io)',
        answer: 'sono',
        translation: 'No salgo porque estoy cansado.',
      },
    ],
  },
  {
    skillId: 'it.b1.subjunctive.imperfetto-se',
    explanation:
      'Tras **se** hipotético el italiano usa **congiuntivo imperfetto**, y en la otra mitad va el **condizionale**: ***se avessi** tempo, **verrei***. Es el mismo reparto que en español («si tuviera… vendría»), pero hay que producir las formas: *fossi, avessi, potessi, facessi*.',
    variations: [
      {
        sentence: 'Se ___ tempo, verrei con voi. (avere, io)',
        answer: 'avessi',
        translation: 'Si tuviera tiempo, iría con vosotros.',
      },
      {
        sentence: 'Se ___ più giovane, viaggerei di più. (essere, io)',
        answer: 'fossi',
        translation: 'Si fuera más joven, viajaría más.',
      },
      {
        sentence: 'Se tu ___ aiutarmi, finirei prima. (potere)',
        answer: 'potessi',
        translation: 'Si pudieras ayudarme, terminaría antes.',
      },
      {
        sentence: 'Vorrei che tu ___ più attenzione. (fare)',
        answer: 'facessi',
        translation: 'Querría que prestaras más atención.',
      },
      {
        sentence: 'Se ___ a Roma, ci vedremmo spesso. (abitare, noi)',
        answer: 'abitassimo',
        translation: 'Si viviéramos en Roma, nos veríamos a menudo.',
      },
      {
        sentence: 'Se loro ___ prima, arriverebbero in tempo. (partire)',
        answer: 'partissero',
        translation: 'Si salieran antes, llegarían a tiempo.',
      },
    ],
  },
  {
    skillId: 'it.b1.conjunction.time',
    explanation:
      'La decisión es si hay **cambio de sujeto y anterioridad**. *Quando*, *appena* y *mentre* van con indicativo. **Prima che** pide congiuntivo, pero solo si los sujetos son distintos: con el mismo sujeto se usa **prima di + infinitivo**.',
    variations: [
      {
        sentence: 'Quando ___ a casa, ti chiamo. (arrivare, io)',
        answer: 'arrivo',
        translation: 'Cuando llegue a casa, te llamo.',
      },
      {
        sentence: 'Prima che ___ buio, torniamo. (fare)',
        answer: 'faccia',
        translation: 'Antes de que oscurezca, volvemos.',
      },
      {
        sentence: 'Appena ___ la notizia, ti avviso. (sapere, io)',
        answer: 'so',
        translation: 'En cuanto sepa la noticia, te aviso.',
      },
      {
        sentence: 'Mentre ___, ascolto la musica. (cucinare, io)',
        answer: 'cucino',
        translation: 'Mientras cocino, escucho música.',
      },
      {
        sentence: 'Prima di ___, controlla le luci. (uscire)',
        answer: 'uscire',
        translation: 'Antes de salir, revisa las luces.',
      },
      {
        sentence: 'Prima che loro ___, prepariamo tutto. (arrivare)',
        answer: 'arrivino',
        translation: 'Antes de que lleguen, lo preparamos todo.',
      },
    ],
  },
  {
    skillId: 'it.b1.pronoun.ci-ne',
    explanation:
      'Sustituyen a un complemento entero y se eligen por la preposición: **ci** reemplaza lo que va con *a* o un lugar (*penso **a**l lavoro → **ci** penso*), y **ne** reemplaza lo que va con *di* o una cantidad (*parlo **del** film → **ne** parlo*; *quanti ne vuoi?*).',
    variations: [
      {
        sentence: 'Vai a Roma? Sì, ___ vado domani.',
        answer: 'ci',
        translation: '¿Vas a Roma? Sí, voy mañana.',
      },
      {
        sentence: 'Parli del progetto? Sì, ___ parlo spesso.',
        answer: 'ne',
        translation: '¿Hablas del proyecto? Sí, hablo de él a menudo.',
      },
      {
        sentence: 'Quante mele vuoi? ___ voglio tre.',
        answer: 'Ne',
        translation: '¿Cuántas manzanas quieres? Quiero tres.',
      },
      {
        sentence: 'Pensi all’esame? Sì, ___ penso sempre.',
        answer: 'ci',
        translation: '¿Piensas en el examen? Sí, pienso siempre en él.',
      },
      {
        sentence: 'Hai bisogno di aiuto? Sì, ___ ho bisogno.',
        answer: 'ne',
        translation: '¿Necesitas ayuda? Sí, la necesito.',
      },
      {
        sentence: 'Credi a questa storia? No, non ___ credo.',
        answer: 'ci',
        translation: '¿Te crees esta historia? No, no me la creo.',
      },
    ],
  },
  {
    skillId: 'it.b1.negation.advanced',
    explanation:
      'El italiano **dobla la negación** igual que el español: *non vedo **nessuno***. La regla es de posición: si la palabra negativa va **detrás** del verbo, hace falta *non*; si va **delante**, el *non* desaparece — ***nessuno** è venuto*, no «non nessuno è venuto».',
    variations: [
      {
        sentence: 'Non ho visto ___ alla festa.',
        answer: 'nessuno',
        translation: 'No vi a nadie en la fiesta.',
      },
      {
        sentence: '___ è venuto alla riunione.',
        answer: 'Nessuno',
        translation: 'Nadie vino a la reunión.',
      },
      {
        sentence: 'Non mangio ___ dalle otto.',
        answer: 'niente',
        translation: 'No como nada desde las ocho.',
      },
      { sentence: 'Marco non fuma ___.', answer: 'più', translation: 'Marco ya no fuma.' },
      {
        sentence: 'Non sono ___ stato in Giappone.',
        answer: 'mai',
        translation: 'Nunca he estado en Japón.',
      },
      {
        sentence: '___ mi ha detto la verità.',
        answer: 'Niente',
        translation: 'Nada me dijo la verdad.',
      },
    ],
  },
  {
    skillId: 'it.b1.pronoun.indefinite',
    explanation:
      'Se emparejan de dos en dos: **qualcuno / nessuno** para personas y **qualcosa / niente** para cosas. Y hay una concordancia que sorprende: *qualcosa* y *niente* piden el adjetivo en **masculino singular con di** — *qualcosa **di** bello*, *niente **di** speciale*.',
    variations: [
      {
        sentence: 'C’è ___ alla porta.',
        answer: 'qualcuno',
        translation: 'Hay alguien en la puerta.',
      },
      {
        sentence: 'Non c’è ___ in ufficio.',
        answer: 'nessuno',
        translation: 'No hay nadie en la oficina.',
      },
      { sentence: 'Vuoi ___ da bere?', answer: 'qualcosa', translation: '¿Quieres algo de beber?' },
      { sentence: 'Non ho comprato ___.', answer: 'niente', translation: 'No he comprado nada.' },
      {
        sentence: 'Ho visto qualcosa ___ interessante.',
        answer: 'di',
        translation: 'He visto algo interesante.',
      },
      {
        sentence: 'Non è successo niente ___ grave.',
        answer: 'di',
        translation: 'No ha pasado nada grave.',
      },
    ],
  },
  {
    skillId: 'it.b1.preposition.da-per',
    explanation:
      '**Da** marca una duración que **sigue abierta** y va con presente: *studio italiano **da** due anni* (y sigo). **Per** marca una duración **cerrada**: *ho studiato **per** due anni* (y terminé). En español las dos serían «desde hace» y «durante».',
    variations: [
      {
        sentence: 'Studio italiano ___ due anni.',
        answer: 'da',
        translation: 'Estudio italiano desde hace dos años.',
      },
      {
        sentence: 'Ho lavorato a Milano ___ tre mesi.',
        answer: 'per',
        translation: 'Trabajé en Milán durante tres meses.',
      },
      { sentence: 'Abito qui ___ gennaio.', answer: 'da', translation: 'Vivo aquí desde enero.' },
      {
        sentence: 'Resteremo a Roma ___ una settimana.',
        answer: 'per',
        translation: 'Nos quedaremos en Roma una semana.',
      },
      {
        sentence: 'Non lo vedo ___ molto tempo.',
        answer: 'da',
        translation: 'No lo veo desde hace mucho.',
      },
      {
        sentence: 'Ha piovuto ___ tutta la notte.',
        answer: 'per',
        translation: 'Llovió durante toda la noche.',
      },
    ],
  },
  {
    skillId: 'it.b1.verb.passive-state',
    explanation:
      'La distinción que en español se hace con ser/estar. **Essere + participio** describe el **estado** en que algo quedó: *la finestra **è rotta*** (está rota). El **passato prossimo** cuenta la **acción**: *qualcuno **ha rotto** la finestra* (alguien la rompió).',
    variations: [
      {
        sentence: 'La porta ___ chiusa da ieri. (essere)',
        answer: 'è',
        translation: 'La puerta está cerrada desde ayer.',
      },
      {
        sentence: 'Il cameriere ___ chiuso la porta. (avere)',
        answer: 'ha',
        translation: 'El camarero cerró la puerta.',
      },
      {
        sentence: 'Le camere ___ già pulite. (essere)',
        answer: 'sono',
        translation: 'Las habitaciones ya están limpias.',
      },
      {
        sentence: 'La donna delle pulizie ___ pulito le camere. (avere)',
        answer: 'ha',
        translation: 'La limpiadora limpió las habitaciones.',
      },
      {
        sentence: 'Il problema ___ risolto, non preoccuparti. (essere)',
        answer: 'è',
        translation: 'El problema está resuelto, no te preocupes.',
      },
      {
        sentence: 'Il tecnico ___ risolto il problema stamattina. (avere)',
        answer: 'ha',
        translation: 'El técnico resolvió el problema esta mañana.',
      },
    ],
  },
  {
    skillId: 'it.b2.verb.passive',
    explanation:
      'Dos auxiliares con matices distintos: **essere** para el hecho (*la lettera **è** scritta da Marco*) y **venire** para insistir en la acción repetida o el procedimiento (*il museo **viene** chiuso alle sei*). En los dos, el participio **concuerda** con el sujeto y el agente va con **da**.',
    variations: [
      {
        sentence: 'La lettera ___ scritta da Marco. (essere)',
        answer: 'è',
        translation: 'La carta está escrita por Marco.',
      },
      {
        sentence: 'Il museo ___ chiuso alle sei ogni giorno. (venire)',
        answer: 'viene',
        translation: 'El museo se cierra a las seis todos los días.',
      },
      {
        sentence: 'Le case ___ costruite nel 1920. (essere)',
        answer: 'sono',
        translation: 'Las casas fueron construidas en 1920.',
      },
      {
        sentence: 'Il progetto è stato approvato ___ direttore.',
        answer: 'dal',
        translation: 'El proyecto fue aprobado por el director.',
      },
      {
        sentence: 'I documenti ___ controllati ogni mese. (venire)',
        answer: 'vengono',
        translation: 'Los documentos se revisan cada mes.',
      },
      {
        sentence: 'La cena ___ preparata da mia madre. (essere)',
        answer: 'è',
        translation: 'La cena está preparada por mi madre.',
      },
    ],
  },
  {
    skillId: 'it.b2.pronoun.relative',
    explanation:
      '**Che** vale para sujeto y objeto directo, y no cambia nunca. En cuanto aparece una **preposición**, ya no sirve: hay que usar **cui** (*la città **in cui** vivo*). *Il quale* es la variante formal de *cui*, y sí concuerda en género y número.',
    variations: [
      {
        sentence: 'Il libro ___ ho letto è bellissimo.',
        answer: 'che',
        translation: 'El libro que leí es precioso.',
      },
      {
        sentence: 'La città in ___ vivo è Bologna.',
        answer: 'cui',
        translation: 'La ciudad en la que vivo es Bolonia.',
      },
      {
        sentence: 'L’amico a ___ ho scritto non risponde.',
        answer: 'cui',
        translation: 'El amigo al que escribí no contesta.',
      },
      {
        sentence: 'La ragazza ___ parla è mia sorella.',
        answer: 'che',
        translation: 'La chica que habla es mi hermana.',
      },
      {
        sentence: 'Il motivo per ___ sono venuto è semplice.',
        answer: 'cui',
        translation: 'El motivo por el que he venido es simple.',
      },
      {
        sentence: 'I colleghi con ___ lavoro sono simpatici.',
        answer: 'cui',
        translation: 'Los compañeros con los que trabajo son simpáticos.',
      },
    ],
  },
  {
    skillId: 'it.b2.verb.condizionale-passato',
    explanation:
      'Sirve para lo que **no llegó a pasar** (*sarei venuto, ma…*) y, sobre todo, para el **futuro en el pasado**: donde el español dice «dijo que vendría», el italiano dice *ha detto che **sarebbe venuto*** — condicional compuesto, no simple. Ese es el punto que más se falla.',
    variations: [
      {
        sentence: '___ venuto, ma ero malato. (essere, io)',
        answer: 'Sarei',
        translation: 'Habría venido, pero estaba enfermo.',
      },
      {
        sentence: 'Ha detto che ___ arrivato alle otto. (essere)',
        answer: 'sarebbe',
        translation: 'Dijo que llegaría a las ocho.',
      },
      {
        sentence: '___ dovuto avvisarti prima. (avere, io)',
        answer: 'Avrei',
        translation: 'Debería haberte avisado antes.',
      },
      {
        sentence: 'Pensavo che ___ telefonato. (avere, tu)',
        answer: 'avresti',
        translation: 'Pensaba que habrías llamado.',
      },
      {
        sentence: 'Noi ___ preferito restare a casa. (avere)',
        answer: 'avremmo',
        translation: 'Habríamos preferido quedarnos en casa.',
      },
      {
        sentence: 'Sapevo che loro ___ partiti presto. (essere)',
        answer: 'sarebbero',
        translation: 'Sabía que se irían temprano.',
      },
    ],
  },
  {
    skillId: 'it.b2.verb.gerundio',
    explanation:
      'Dos usos que hay que separar. **Stare + gerundio** marca la acción en curso: *sto mangiando*. El gerundio solo expresa **modo o causa**: *sono uscito **correndo***. Lo que el italiano **no** hace es usarlo como adjetivo: «una caja conteniendo libros» es *una scatola **che contiene** libri*.',
    variations: [
      {
        sentence: 'Marco ___ mangiando. (stare)',
        answer: 'sta',
        translation: 'Marco está comiendo.',
      },
      {
        sentence: 'Che cosa ___ facendo? (stare, tu)',
        answer: 'stai',
        translation: '¿Qué estás haciendo?',
      },
      {
        sentence: 'Sono uscito ___. (correre)',
        answer: 'correndo',
        translation: 'Salí corriendo.',
      },
      {
        sentence: 'Noi ___ leggendo il giornale. (stare)',
        answer: 'stiamo',
        translation: 'Estamos leyendo el periódico.',
      },
      {
        sentence: '___ molto, ha superato l’esame. (studiare)',
        answer: 'Studiando',
        translation: 'Estudiando mucho, aprobó el examen.',
      },
      {
        sentence: 'I bambini ___ dormendo. (stare)',
        answer: 'stanno',
        translation: 'Los niños están durmiendo.',
      },
    ],
  },
  {
    skillId: 'it.b2.verb.trapassato',
    explanation:
      'Es el pasado **anterior a otro pasado**, y se arma con el **imperfetto** de avere/essere + participio: *quando sono arrivato, lui **era** già **uscito***. Elegir mal el auxiliar es el error frecuente: sigue la misma regla que el passato prossimo.',
    variations: [
      {
        sentence: 'Quando sono arrivato, lui ___ già uscito. (essere)',
        answer: 'era',
        translation: 'Cuando llegué, él ya había salido.',
      },
      {
        sentence: 'Non sapevo che ___ perso il treno. (avere, tu)',
        answer: 'avevi',
        translation: 'No sabía que habías perdido el tren.',
      },
      {
        sentence: 'Ci ___ già visti l’anno prima. (essere, noi)',
        answer: 'eravamo',
        translation: 'Ya nos habíamos visto el año anterior.',
      },
      {
        sentence: 'Mi ha detto che ___ finito il lavoro. (avere)',
        answer: 'aveva',
        translation: 'Me dijo que había terminado el trabajo.',
      },
      {
        sentence: 'Loro ___ partiti prima della telefonata. (essere)',
        answer: 'erano',
        translation: 'Se habían ido antes de la llamada.',
      },
      {
        sentence: 'Voi ___ già mangiato quando sono arrivato. (avere)',
        answer: 'avevate',
        translation: 'Ya habíais comido cuando llegué.',
      },
    ],
  },
  {
    skillId: 'it.b2.conditional.periodo-ipotetico',
    explanation:
      'Dos tipos que no se mezclan. **De la realidad**: *se + indicativo → indicativo* (*se piove, resto a casa*). **De la posibilidad**: *se + congiuntivo imperfetto → condizionale* (*se piovesse, resterei*). El error es cruzarlos y poner condicional detrás del *se*.',
    variations: [
      {
        sentence: 'Se ___, resto a casa. (piovere)',
        answer: 'piove',
        translation: 'Si llueve, me quedo en casa.',
      },
      {
        sentence: 'Se ___, resterei a casa. (piovere)',
        answer: 'piovesse',
        translation: 'Si lloviera, me quedaría en casa.',
      },
      {
        sentence: 'Se hai tempo, ___ con noi. (venire, tu)',
        answer: 'vieni',
        translation: 'Si tienes tiempo, vente con nosotros.',
      },
      {
        sentence: 'Se avessi tempo, ___ con voi. (venire, io)',
        answer: 'verrei',
        translation: 'Si tuviera tiempo, iría con vosotros.',
      },
      {
        sentence: 'Se ___ più soldi, comprerei una casa. (avere, io)',
        answer: 'avessi',
        translation: 'Si tuviera más dinero, compraría una casa.',
      },
      {
        sentence: 'Se studi, ___ l’esame. (superare, tu)',
        answer: 'superi',
        translation: 'Si estudias, apruebas el examen.',
      },
    ],
  },
  {
    skillId: 'it.b2.connector.cause',
    explanation:
      'La causa va con indicativo —**perché**, **siccome**, **poiché**— pero **affinché** y **perché final** («para que») piden **congiuntivo**. Y ojo con el orden: *siccome* solo puede ir **al principio** de la frase, nunca en medio.',
    variations: [
      { sentence: 'Non esco ___ piove.', answer: 'perché', translation: 'No salgo porque llueve.' },
      {
        sentence: '___ pioveva, siamo restati a casa.',
        answer: 'Siccome',
        translation: 'Como llovía, nos quedamos en casa.',
      },
      {
        sentence: 'Te lo spiego affinché tu ___ capire. (potere)',
        answer: 'possa',
        translation: 'Te lo explico para que puedas entender.',
      },
      {
        sentence: 'Ha piovuto molto, ___ la strada è allagata.',
        answer: 'quindi',
        translation: 'Llovió mucho, así que la calle está inundada.',
      },
      {
        sentence: 'Studio molto ___ voglio superare l’esame.',
        answer: 'perché',
        translation: 'Estudio mucho porque quiero aprobar el examen.',
      },
      {
        sentence: 'Parla piano affinché tutti ___ sentire. (potere)',
        answer: 'possano',
        translation: 'Habla despacio para que todos puedan oír.',
      },
    ],
  },
  {
    skillId: 'it.b2.connector.logical',
    explanation:
      'Los que ordenan un texto: **inoltre** añade, **tuttavia** y **eppure** contraponen, **infatti** confirma, **invece** contrasta, **anzi** corrige al alza. La trampa es *anzi*: no significa «antes» sino «al contrario, es más».',
    variations: [
      {
        sentence: 'È caro; ___, non è nemmeno buono.',
        answer: 'inoltre',
        translation: 'Es caro; además, ni siquiera está bueno.',
      },
      {
        sentence: 'Ha studiato molto; ___, non ha superato l’esame.',
        answer: 'tuttavia',
        translation: 'Estudió mucho; sin embargo, no aprobó.',
      },
      {
        sentence: 'Non è stanco; ___, è pieno di energia.',
        answer: 'anzi',
        translation: 'No está cansado; al contrario, está lleno de energía.',
      },
      {
        sentence: 'Pensavo piovesse e ___ ha piovuto.',
        answer: 'infatti',
        translation: 'Pensaba que llovería y en efecto llovió.',
      },
      {
        sentence: 'Marco è alto, sua sorella ___ è bassa.',
        answer: 'invece',
        translation: 'Marco es alto, su hermana en cambio es baja.',
      },
      {
        sentence: 'Aveva tutto per vincere; ___ ha perso.',
        answer: 'eppure',
        translation: 'Tenía todo para ganar; y sin embargo perdió.',
      },
    ],
  },
  {
    skillId: 'it.b2.pronoun.possessive',
    explanation:
      'Cuando el posesivo sustituye al nombre en vez de acompañarlo, **el artículo vuelve siempre** — incluso con familiares, donde el adjetivo lo perdía. *Mio fratello* sin artículo, pero *questo è **il mio***. Y concuerda con la cosa poseída, no con el dueño.',
    variations: [
      {
        sentence: 'Questa è la mia borsa, quella è ___ tua.',
        answer: 'la',
        translation: 'Este es mi bolso, aquel es el tuyo.',
      },
      {
        sentence: 'Mio fratello lavora; ___ tuo studia.',
        answer: 'il',
        translation: 'Mi hermano trabaja; el tuyo estudia.',
      },
      {
        sentence: 'Le nostre chiavi sono qui, ___ vostre no.',
        answer: 'le',
        translation: 'Nuestras llaves están aquí, las vuestras no.',
      },
      {
        sentence: 'Il mio libro è nuovo, ___ suo è vecchio.',
        answer: 'il',
        translation: 'Mi libro es nuevo, el suyo es viejo.',
      },
      {
        sentence: 'Questi non sono i miei occhiali, sono ___ tuoi.',
        answer: 'i',
        translation: 'Estas no son mis gafas, son las tuyas.',
      },
      {
        sentence: 'La sua idea è buona, ma preferisco ___ mia.',
        answer: 'la',
        translation: 'Su idea es buena, pero prefiero la mía.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // ITALIANO — C1 y C2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'it.c1.subjunctive.full',
    explanation:
      'En C1 ya no basta con reconocer el disparador: hay que producir los irregulares. **essere → sia**, **avere → abbia**, **fare → faccia**, **dare → dia**, **stare → stia**, **venire → venga**, **potere → possa**. Y las tres personas del singular son idénticas, así que el pronombre deja de ser opcional.',
    variations: [
      {
        sentence: 'Credo che lui ___ ragione. (avere)',
        answer: 'abbia',
        translation: 'Creo que él tiene razón.',
      },
      {
        sentence: 'Bisogna che tu ___ subito. (venire)',
        answer: 'venga',
        translation: 'Hace falta que vengas enseguida.',
      },
      {
        sentence: 'Non penso che loro ___ capito. (avere)',
        answer: 'abbiano',
        translation: 'No creo que hayan entendido.',
      },
      {
        sentence: 'È meglio che voi ___ presto. (partire)',
        answer: 'partiate',
        translation: 'Es mejor que os vayáis pronto.',
      },
      {
        sentence: 'Dubito che ___ possibile. (essere)',
        answer: 'sia',
        translation: 'Dudo que sea posible.',
      },
      {
        sentence: 'Voglio che tu ___ attenzione. (fare)',
        answer: 'faccia',
        translation: 'Quiero que prestes atención.',
      },
    ],
  },
  {
    skillId: 'it.c1.subjunctive.passato',
    explanation:
      'Es el **congiuntivo de avere/essere + participio**, y marca lo ya ocurrido: *mi dispiace che tu **sia partito***. La elección entre presente y passato no depende del verbo principal, sino de si la acción de la subordinada es **anterior**.',
    variations: [
      {
        sentence: 'Mi dispiace che tu ___ partito. (essere)',
        answer: 'sia',
        translation: 'Siento que te hayas ido.',
      },
      {
        sentence: 'Sono contento che voi ___ vinto. (avere)',
        answer: 'abbiate',
        translation: 'Me alegra que hayáis ganado.',
      },
      {
        sentence: 'Benché ___ studiato, non ha superato l’esame. (avere)',
        answer: 'abbia',
        translation: 'Aunque estudió, no aprobó el examen.',
      },
      {
        sentence: 'È possibile che loro ___ arrivati ieri. (essere)',
        answer: 'siano',
        translation: 'Es posible que llegaran ayer.',
      },
      {
        sentence: 'Dubito che noi ___ capito bene. (avere)',
        answer: 'abbiamo',
        translation: 'Dudo que hayamos entendido bien.',
      },
      {
        sentence: 'Peccato che ___ finita così. (essere)',
        answer: 'sia',
        translation: 'Qué pena que haya terminado así.',
      },
    ],
  },
  {
    skillId: 'it.c1.subjunctive.trapassato',
    explanation:
      'Congiuntivo **imperfetto** de avere/essere + participio: *se **avessi saputo**, sarei venuto*. Es la forma del arrepentimiento — la hipótesis sobre algo que ya no tiene remedio— y va emparejada con el condizionale passato.',
    variations: [
      {
        sentence: 'Se ___ saputo, sarei venuto. (avere, io)',
        answer: 'avessi',
        translation: 'Si lo hubiera sabido, habría venido.',
      },
      {
        sentence: 'Se tu ___ partito prima, non avresti perso il treno. (essere)',
        answer: 'fossi',
        translation: 'Si te hubieras ido antes, no habrías perdido el tren.',
      },
      {
        sentence: 'Pensavo che loro ___ già finito. (avere)',
        answer: 'avessero',
        translation: 'Pensaba que ya habían terminado.',
      },
      {
        sentence: 'Se noi ___ studiato, avremmo superato l’esame. (avere)',
        answer: 'avessimo',
        translation: 'Si hubiéramos estudiado, habríamos aprobado.',
      },
      {
        sentence: 'Non sapevo che voi ___ arrivati. (essere)',
        answer: 'foste',
        translation: 'No sabía que habíais llegado.',
      },
      {
        sentence: 'Se ___ piovuto, avremmo annullato la gita. (avere)',
        answer: 'avesse',
        translation: 'Si hubiera llovido, habríamos anulado la excursión.',
      },
    ],
  },
  {
    skillId: 'it.c1.speech.indirect',
    explanation:
      'Al pasar a indirecto con verbo principal en pasado, cada tiempo **retrocede uno**: presente → imperfetto, passato prossimo → trapassato, futuro → **condizionale passato**. Ese último es el que se falla: *«verrò» → ha detto che **sarebbe venuto***, no «sarebbe venire» ni el condicional simple.',
    variations: [
      {
        sentence: '«Sono stanco» → Ha detto che ___ stanco. (essere)',
        answer: 'era',
        translation: 'Dijo que estaba cansado.',
      },
      {
        sentence: '«Ho finito» → Ha detto che ___ finito. (avere)',
        answer: 'aveva',
        translation: 'Dijo que había terminado.',
      },
      {
        sentence: '«Verrò domani» → Ha promesso che ___ venuto. (essere)',
        answer: 'sarebbe',
        translation: 'Prometió que vendría.',
      },
      {
        sentence: '«Dove vai?» → Mi ha chiesto dove ___. (andare, io)',
        answer: 'andavo',
        translation: 'Me preguntó adónde iba.',
      },
      {
        sentence: '«Partiamo domani» → Hanno annunciato che ___ il giorno dopo. (partire)',
        answer: 'sarebbero partiti',
        translation: 'Anunciaron que se irían al día siguiente.',
      },
      {
        sentence: '«Hai ragione» → Ha ammesso che ___ ragione. (avere, io)',
        answer: 'avevo',
        translation: 'Admitió que yo tenía razón.',
      },
    ],
  },
  {
    skillId: 'it.c1.emphasis.cleft',
    explanation:
      'Dos recursos distintos. La **frase scissa** destaca con *è… che*: ***è Marco che** ha telefonato*. La **dislocazione** saca el objeto al principio y lo repite con un pronombre: *il libro, **l**’ho già letto* — y ese pronombre es obligatorio, no un adorno.',
    variations: [
      {
        sentence: '___ Marco che ha telefonato.',
        answer: 'È',
        translation: 'Fue Marco quien llamó.',
      },
      {
        sentence: 'Il libro, ___ ho già letto.',
        answer: 'l’',
        translation: 'El libro, ya lo he leído.',
      },
      {
        sentence: '___ a Roma che ci siamo conosciuti.',
        answer: 'È',
        translation: 'Fue en Roma donde nos conocimos.',
      },
      {
        sentence: 'Di questo, non ne ___ voglio parlare.',
        answer: 'ne',
        translation: 'De esto no quiero hablar.',
      },
      {
        sentence: 'A Marco, ___ ho detto tutto.',
        answer: 'gli',
        translation: 'A Marco le he dicho todo.',
      },
      {
        sentence: '___ domani che si decide tutto.',
        answer: 'È',
        translation: 'Es mañana cuando se decide todo.',
      },
    ],
  },
  {
    skillId: 'it.c1.verb.futuro-anteriore',
    explanation:
      'Es el futuro que **se cierra antes que otro**: *quando arriverai, avrò già finito*. Se arma con avere/essere en futuro + participio, y tiene además el uso de **suposición sobre el pasado**: *avrà dimenticato* es «se habrá olvidado».',
    variations: [
      {
        sentence: 'Quando arriverai, ___ già finito. (avere, io)',
        answer: 'avrò',
        translation: 'Cuando llegues, ya habré terminado.',
      },
      {
        sentence: 'Fra un anno ___ traslocato. (essere, loro)',
        answer: 'saranno',
        translation: 'Dentro de un año se habrán mudado.',
      },
      {
        sentence: 'Non risponde: ___ dimenticato. (avere)',
        answer: 'avrà',
        translation: 'No contesta: se habrá olvidado.',
      },
      {
        sentence: 'Lei ___ partita prima di mezzogiorno. (essere)',
        answer: 'sarà',
        translation: 'Se habrá ido antes del mediodía.',
      },
      {
        sentence: 'Noi ___ terminato il progetto a giugno. (avere)',
        answer: 'avremo',
        translation: 'Habremos terminado el proyecto en junio.',
      },
      {
        sentence: 'Appena voi ___ arrivati, cominciamo. (essere)',
        answer: 'sarete',
        translation: 'En cuanto hayáis llegado, empezamos.',
      },
    ],
  },
  {
    skillId: 'it.c1.verb.passato-remoto',
    explanation:
      'En el norte **no se habla**: se lee, en la novela y en el ensayo histórico. En el sur sí es la forma corriente para el pasado. Hay que reconocerlo más que producirlo: *fu*, *ebbe*, *fece*, *disse*, *andarono*.',
    variations: [
      {
        sentence: 'Nel 1861 l’Italia ___ unita. (essere)',
        answer: 'fu',
        translation: 'En 1861 Italia fue unificada.',
      },
      {
        sentence: 'Dante ___ la Divina Commedia. (scrivere)',
        answer: 'scrisse',
        translation: 'Dante escribió la Divina Comedia.',
      },
      {
        sentence: 'Il re ___ costruire il castello. (fare)',
        answer: 'fece',
        translation: 'El rey mandó construir el castillo.',
      },
      {
        sentence: 'Non ___ una parola e uscì. (dire, lui)',
        answer: 'disse',
        translation: 'No dijo una palabra y salió.',
      },
      {
        sentence: 'Loro ___ la città all’alba. (lasciare)',
        answer: 'lasciarono',
        translation: 'Dejaron la ciudad al amanecer.',
      },
      {
        sentence: 'Lei ___ un’idea geniale. (avere)',
        answer: 'ebbe',
        translation: 'Tuvo una idea genial.',
      },
    ],
  },
  {
    skillId: 'it.c2.style.nominalizzazione',
    explanation:
      'El registro formal prefiere el **sustantivo al verbo**: *il prezzo è aumentato* → *l’**aumento** del prezzo*. No es adorno: es lo que permite condensar una idea entera en un sintagma y encadenar argumentos sin subordinadas.',
    variations: [
      {
        sentence: 'Il prezzo è aumentato → l’___ del prezzo. (aumentare)',
        answer: 'aumento',
        translation: 'El aumento del precio.',
      },
      {
        sentence: 'Hanno costruito il ponte → la ___ del ponte. (costruire)',
        answer: 'costruzione',
        translation: 'La construcción del puente.',
      },
      {
        sentence: 'Il progetto è fallito → il ___ del progetto. (fallire)',
        answer: 'fallimento',
        translation: 'El fracaso del proyecto.',
      },
      {
        sentence: 'Le vendite sono diminuite → la ___ delle vendite. (diminuire)',
        answer: 'diminuzione',
        translation: 'La disminución de las ventas.',
      },
      {
        sentence: 'Si è dimesso → le sue ___. (dimettersi)',
        answer: 'dimissioni',
        translation: 'Su dimisión.',
      },
      {
        sentence: 'Hanno soppresso il posto → la ___ del posto. (sopprimere)',
        answer: 'soppressione',
        translation: 'La supresión del puesto.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // PORTUGUÉS — A1
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'pt.a1.article.definite',
    explanation:
      'Solo hay dos formas, **o** y **a**, así que lo difícil no es elegirlas: es saber el género. Y un puñado de palabras muy usadas **lo cambian respecto al español** — *o sangue*, *o leite*, *o nariz*, *a árvore*, *a viagem*, *a origem*. Esas hay que aprenderlas con el artículo pegado.',
    variations: [
      { sentence: '___ sangue é vermelho.', answer: 'O', translation: 'La sangre es roja.' },
      {
        sentence: '___ árvore do jardim é enorme.',
        answer: 'A',
        translation: 'El árbol del jardín es enorme.',
      },
      {
        sentence: '___ leite está na geladeira.',
        answer: 'O',
        translation: 'La leche está en la nevera.',
      },
      {
        sentence: '___ viagem foi muito longa.',
        answer: 'A',
        translation: 'El viaje fue muy largo.',
      },
      { sentence: '___ nariz dele é grande.', answer: 'O', translation: 'Su nariz es grande.' },
      {
        sentence: '___ origem do problema é clara.',
        answer: 'A',
        translation: 'El origen del problema está claro.',
      },
    ],
  },
  {
    skillId: 'pt.a1.article.indefinite',
    explanation:
      '**Um** y **uma**, y siguen el mismo género que el determinado — si es *o sangue*, es *um sangue*. En plural existen **uns** y **umas**, que en español traduciríamos por «unos/unas»: *uns amigos*.',
    variations: [
      { sentence: 'Comprei ___ livro novo.', answer: 'um', translation: 'Compré un libro nuevo.' },
      {
        sentence: 'Ela é ___ amiga da minha irmã.',
        answer: 'uma',
        translation: 'Ella es una amiga de mi hermana.',
      },
      {
        sentence: 'Preciso de ___ viagem de férias.',
        answer: 'uma',
        translation: 'Necesito un viaje de vacaciones.',
      },
      {
        sentence: 'Há ___ árvore no quintal.',
        answer: 'uma',
        translation: 'Hay un árbol en el patio.',
      },
      {
        sentence: 'Encontrei ___ amigos na praia.',
        answer: 'uns',
        translation: 'Me encontré con unos amigos en la playa.',
      },
      {
        sentence: 'Tenho ___ perguntas para você.',
        answer: 'umas',
        translation: 'Tengo unas preguntas para ti.',
      },
    ],
  },
  {
    skillId: 'pt.a1.noun.plural-ao',
    explanation:
      'Lo normal es añadir **-s**. La trampa está en **-ão**, que se reparte en tres sin una regla que lo prediga: la mayoría hace **-ões** (*coração → corações*), unas pocas **-ães** (*pão → pães*, *cão → cães*, *alemão → alemães*) y menos aún **-ãos** (*mão → mãos*, *irmão → irmãos*). Estas dos últimas se aprenden de memoria, y son pocas.',
    variations: [
      {
        sentence: 'Um coração, dois ___.',
        answer: 'corações',
        translation: 'Un corazón, dos corazones.',
      },
      { sentence: 'Um pão, três ___.', answer: 'pães', translation: 'Un pan, tres panes.' },
      { sentence: 'Uma mão, duas ___.', answer: 'mãos', translation: 'Una mano, dos manos.' },
      {
        sentence: 'Um irmão, dois ___.',
        answer: 'irmãos',
        translation: 'Un hermano, dos hermanos.',
      },
      { sentence: 'Um cão, muitos ___.', answer: 'cães', translation: 'Un perro, muchos perros.' },
      {
        sentence: 'Uma canção, várias ___.',
        answer: 'canções',
        translation: 'Una canción, varias canciones.',
      },
    ],
  },
  {
    skillId: 'pt.a1.verb.present-regular',
    explanation:
      'Tres grupos, como en español: **-ar** (falo, falas, fala, falamos, falam), **-er** (como, comes, come, comemos, comem) e **-ir** (parto, partes, parte, partimos, partem). Lo que hay que interiorizar es que **você y vocês llevan la forma de él/ellos**, no la de tú: *você fala*, no «você falas».',
    variations: [
      {
        sentence: 'Eu ___ português todos os dias. (falar)',
        answer: 'falo',
        translation: 'Hablo portugués todos los días.',
      },
      {
        sentence: 'Você ___ muito rápido. (falar)',
        answer: 'fala',
        translation: 'Hablas muy rápido.',
      },
      {
        sentence: 'Nós ___ no restaurante. (comer)',
        answer: 'comemos',
        translation: 'Comemos en el restaurante.',
      },
      {
        sentence: 'Eles ___ amanhã cedo. (partir)',
        answer: 'partem',
        translation: 'Se van mañana temprano.',
      },
      { sentence: 'Tu ___ o jornal? (ler)', answer: 'lês', translation: '¿Lees el periódico?' },
      {
        sentence: 'Vocês ___ em São Paulo. (morar)',
        answer: 'moram',
        translation: 'Vivís en São Paulo.',
      },
    ],
  },
  {
    skillId: 'pt.a1.verb.ser-estar-ter',
    explanation:
      '**Ser** (sou, és, é, somos, são) para lo permanente y **estar** (estou, estás, está, estamos, estão) para lo pasajero, igual que en español. **Ter** (tenho, tens, tem, temos, têm) es «tener», y ojo con el acento: *ele tem* / *eles **têm***, que se escribe distinto y suena distinto.',
    variations: [
      { sentence: 'Eu ___ brasileiro. (ser)', answer: 'sou', translation: 'Soy brasileño.' },
      {
        sentence: 'Nós ___ cansados hoje. (estar)',
        answer: 'estamos',
        translation: 'Estamos cansados hoy.',
      },
      {
        sentence: 'Ela ___ vinte anos. (ter)',
        answer: 'tem',
        translation: 'Ella tiene veinte años.',
      },
      {
        sentence: 'Eles ___ dois filhos. (ter)',
        answer: 'têm',
        translation: 'Ellos tienen dos hijos.',
      },
      { sentence: 'Onde vocês ___? (estar)', answer: 'estão', translation: '¿Dónde estáis?' },
      {
        sentence: 'A festa ___ no sábado. (ser)',
        answer: 'é',
        translation: 'La fiesta es el sábado.',
      },
    ],
  },
  {
    skillId: 'pt.a1.pronoun.subject',
    explanation:
      'Son **eu, tu/você, ele/ela, nós, vocês, eles/elas**, y como en español se omiten casi siempre. El punto que sí hay que decidir es **tu o você**: en Brasil domina *você* (con verbo en tercera persona), en Portugal *tu* sigue vivo para la confianza y *você* suena distante.',
    variations: [
      {
        sentence: '___ sou o Marco, muito prazer.',
        answer: 'Eu',
        translation: 'Yo soy Marco, mucho gusto.',
      },
      {
        sentence: 'E ___, como se chama?',
        answer: 'você',
        translation: '¿Y usted, cómo se llama?',
      },
      {
        sentence: '___ é a irmã da Ana.',
        answer: 'Ela',
        translation: 'Ella es la hermana de Ana.',
      },
      {
        sentence: '___ vamos ao cinema hoje.',
        answer: 'Nós',
        translation: 'Nosotros vamos al cine hoy.',
      },
      { sentence: 'Onde ___ moram?', answer: 'vocês', translation: '¿Dónde vivís?' },
      {
        sentence: '___ chegam amanhã de manhã.',
        answer: 'Eles',
        translation: 'Ellos llegan mañana por la mañana.',
      },
    ],
  },
  {
    skillId: 'pt.a1.negation.nao',
    explanation:
      'Una sola palabra, **não**, siempre **delante del verbo**. Y como en español, la negación se dobla: *não vejo **nada***, *não conheço **ninguém***. Lo que sí es propio del portugués hablado en Brasil es repetirla al final: *não sei **não***, que suena natural y no es un error.',
    variations: [
      { sentence: 'Eu ___ falo alemão.', answer: 'não', translation: 'No hablo alemán.' },
      {
        sentence: 'Ela ___ mora mais no Porto.',
        answer: 'não',
        translation: 'Ella ya no vive en Oporto.',
      },
      {
        sentence: '___ entendi a pergunta.',
        answer: 'Não',
        translation: 'No entendí la pregunta.',
      },
      {
        sentence: 'Hoje ___ há ninguém no escritório.',
        answer: 'não',
        translation: 'Hoy no hay nadie en la oficina.',
      },
      {
        sentence: 'Eles ___ vêm à festa.',
        answer: 'não',
        translation: 'Ellos no vienen a la fiesta.',
      },
      {
        sentence: 'Por que você ___ come nada?',
        answer: 'não',
        translation: '¿Por qué no comes nada?',
      },
    ],
  },
  {
    skillId: 'pt.a1.question.words',
    explanation:
      'El orden de la pregunta es **el mismo que el de la afirmación**: lo que cambia es la entonación. Con palabra interrogativa —**quem, o que, onde, quando, por que, como, quanto**— esa va delante, y muy a menudo se le añade **é que**: *onde **é que** você mora?*, que es lo más frecuente en el habla.',
    variations: [
      {
        kind: 'order',
        sentence: 'Onde você mora',
        answer: 'Onde você mora',
        translation: '¿Dónde vives?',
      },
      {
        kind: 'order',
        sentence: 'Quando chega o trem',
        answer: 'Quando chega o trem',
        translation: '¿Cuándo llega el tren?',
      },
      {
        kind: 'order',
        sentence: 'Como se chama a sua irmã',
        answer: 'Como se chama a sua irmã',
        translation: '¿Cómo se llama tu hermana?',
      },
      {
        kind: 'order',
        sentence: 'Quanto custa este livro',
        answer: 'Quanto custa este livro',
        translation: '¿Cuánto cuesta este libro?',
      },
      {
        kind: 'order',
        sentence: 'Por que você não vem conosco',
        answer: 'Por que você não vem conosco',
        translation: '¿Por qué no vienes con nosotros?',
      },
      {
        kind: 'order',
        sentence: 'O que é que você faz amanhã',
        answer: 'O que é que você faz amanhã',
        translation: '¿Qué haces mañana?',
      },
    ],
  },
  {
    skillId: 'pt.a1.verb.imperative',
    explanation:
      'Aquí hay que decidir **a quién le hablás**. Con **tu**, el imperativo sale del presente sin la -s: *falas → **fala!***. Con **você**, sale del subjuntivo y por eso cruza la vocal: *falar → **fale!***, *comer → **coma!***. En Brasil se mezclan los dos a diario, pero la forma de *você* es la segura.',
    variations: [
      {
        sentence: '___ mais devagar, por favor! (falar, você)',
        answer: 'Fale',
        translation: '¡Hable más despacio, por favor!',
      },
      {
        sentence: '___ a janela, está calor. (abrir, você)',
        answer: 'Abra',
        translation: 'Abra la ventana, hace calor.',
      },
      {
        sentence: '___ tudo, você precisa comer. (comer, você)',
        answer: 'Coma',
        translation: 'Coma todo, necesita comer.',
      },
      { sentence: '___ aqui, filho! (vir, tu)', answer: 'Vem', translation: '¡Ven aquí, hijo!' },
      {
        sentence: '___ o livro na mesa. (deixar, tu)',
        answer: 'Deixa',
        translation: 'Deja el libro en la mesa.',
      },
      {
        sentence: '___ cuidado com o degrau! (ter, você)',
        answer: 'Tenha',
        translation: '¡Tenga cuidado con el escalón!',
      },
    ],
  },
  {
    skillId: 'pt.a1.possessive.article',
    explanation:
      'Dos cosas a la vez. El **artículo delante del posesivo** es obligatorio en Portugal (*o meu livro*) y opcional en Brasil (*meu livro*). Y **seu** es ambiguo: puede ser «su de usted» o «su de él/ella», así que para desambiguar se usa **dele / dela**: *o carro **dele***.',
    variations: [
      {
        sentence: '___ meu livro está na mesa.',
        answer: 'O',
        translation: 'Mi libro está en la mesa.',
      },
      {
        sentence: 'Onde está ___ tua mochila?',
        answer: 'a',
        translation: '¿Dónde está tu mochila?',
      },
      {
        sentence: '___ nossa casa é pequena.',
        answer: 'A',
        translation: 'Nuestra casa es pequeña.',
      },
      {
        sentence: 'Este é o carro ___, não dela.',
        answer: 'dele',
        translation: 'Este es el coche de él, no de ella.',
      },
      {
        sentence: 'A bolsa ___ ficou no carro.',
        answer: 'dela',
        translation: 'El bolso de ella se quedó en el coche.',
      },
      {
        sentence: '___ meus pais moram em Lisboa.',
        answer: 'Os',
        translation: 'Mis padres viven en Lisboa.',
      },
    ],
  },
  {
    skillId: 'pt.a1.number.cardinal',
    explanation:
      'Del 16 al 19 hay **dos formas según la variedad**, y las dos son correctas: Brasil dice **dezesseis, dezessete, dezenove**; Portugal, **dezasseis, dezassete, dezanove**. Del resto, lo que más se olvida es que **dois/duas concuerda**: *duas horas*, no «dois horas».',
    variations: [
      { sentence: 'Tenho ___ anos. (15)', answer: 'quinze', translation: 'Tengo quince años.' },
      { sentence: 'São ___ horas. (2, femenino)', answer: 'duas', translation: 'Son las dos.' },
      {
        sentence: 'Somos ___ pessoas. (21)',
        answer: 'vinte e uma',
        translation: 'Somos veintiuna personas.',
      },
      {
        sentence: 'A minha avó tem ___ anos. (78)',
        answer: 'setenta e oito',
        translation: 'Mi abuela tiene setenta y ocho años.',
      },
      {
        sentence: 'Há ___ alunos na sala. (30)',
        answer: 'trinta',
        translation: 'Hay treinta alumnos en la sala.',
      },
      {
        sentence: 'O bilhete custa ___ euros. (12)',
        answer: 'doze',
        translation: 'El billete cuesta doce euros.',
      },
    ],
  },
  {
    skillId: 'pt.a1.time.telling',
    explanation:
      'La hora va en **plural** porque se sobreentiende *as horas*: **são as** três, **são as** dez. Va en singular solo con la una y con las dos partes del día: **é uma** hora, **é meio-dia**, **é meia-noite**.',
    variations: [
      {
        sentence: '___ três horas da tarde.',
        answer: 'São',
        translation: 'Son las tres de la tarde.',
      },
      { sentence: '___ uma hora e meia.', answer: 'É', translation: 'Es la una y media.' },
      {
        sentence: '___ nove horas da noite.',
        answer: 'São',
        translation: 'Son las nueve de la noche.',
      },
      {
        sentence: '___ meio-dia, vamos almoçar.',
        answer: 'É',
        translation: 'Es mediodía, vamos a comer.',
      },
      {
        sentence: '___ sete menos um quarto.',
        answer: 'São',
        translation: 'Son las siete menos cuarto.',
      },
      {
        sentence: '___ meia-noite e todos dormem.',
        answer: 'É',
        translation: 'Es medianoche y todos duermen.',
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // PORTUGUÉS — A2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'pt.a2.verb.preterito-perfeito',
    explanation:
      'Es el pasado por defecto, y ahí está la diferencia con el español: donde nosotros decimos «hoy **he hablado**», el portugués dice **hoje eu falei**. El compuesto (*tenho falado*) existe pero significa otra cosa — una acción **repetida hasta ahora**—, así que usarlo como el español lo cambia todo.',
    variations: [
      {
        sentence: 'Ontem eu ___ com o João. (falar)',
        answer: 'falei',
        translation: 'Ayer hablé con João.',
      },
      {
        sentence: 'Hoje de manhã nós ___ cedo. (chegar)',
        answer: 'chegamos',
        translation: 'Esta mañana llegamos temprano.',
      },
      {
        sentence: 'Ela ___ o filme na semana passada. (ver)',
        answer: 'viu',
        translation: 'Ella vio la película la semana pasada.',
      },
      {
        sentence: 'Eles ___ para o Porto no sábado. (ir)',
        answer: 'foram',
        translation: 'Se fueron a Oporto el sábado.',
      },
      {
        sentence: 'Você já ___ o trabalho? (fazer)',
        answer: 'fez',
        translation: '¿Ya hiciste el trabajo?',
      },
      {
        sentence: 'Eu ___ muita sorte naquele dia. (ter)',
        answer: 'tive',
        translation: 'Tuve mucha suerte aquel día.',
      },
    ],
  },
  {
    skillId: 'pt.a2.verb.modal',
    explanation:
      'Los tres son irregulares y van seguidos de **infinitivo, sin preposición**: **poder** (posso, podes, pode, podemos, podem), **dever** (devo, deves, deve...) y **querer** (quero, queres, quer, queremos, querem). Ojo con *quer*, que no lleva -e final en la tercera persona.',
    variations: [
      {
        sentence: 'Eu ___ estudar para a prova. (dever)',
        answer: 'devo',
        translation: 'Debo estudiar para el examen.',
      },
      {
        sentence: 'Você ___ vir conosco? (poder)',
        answer: 'pode',
        translation: '¿Puedes venir con nosotros?',
      },
      {
        sentence: 'O Marco ___ um café. (querer)',
        answer: 'quer',
        translation: 'Marco quiere un café.',
      },
      {
        sentence: 'Nós ___ sair às seis. (dever)',
        answer: 'devemos',
        translation: 'Debemos salir a las seis.',
      },
      {
        sentence: 'Vocês ___ me ajudar? (poder)',
        answer: 'podem',
        translation: '¿Podéis ayudarme?',
      },
      {
        sentence: 'Eles ___ ir à praia. (querer)',
        answer: 'querem',
        translation: 'Ellos quieren ir a la playa.',
      },
    ],
  },
  {
    skillId: 'pt.a2.pronoun.direct-indirect',
    explanation:
      'La decisión es si el verbo lleva **a** delante del complemento. Sin *a* → **directo** (o, a, os, as): *vejo o Marco → **o** vejo*. Con *a* → **indirecto** (lhe, lhes): *falo **ao** Marco → **lhe** falo*. En Brasil hablado se oye mucho *vi ele* y *falei pra ele*, pero al escribir se usan estas.',
    variations: [
      {
        sentence: 'Você vê o Marco? Sim, ___ vejo todo dia.',
        answer: 'o',
        translation: '¿Ves a Marco? Sí, lo veo todos los días.',
      },
      {
        sentence: 'Você telefona à Ana? Sim, ___ telefono hoje.',
        answer: 'lhe',
        translation: '¿Llamas a Ana? Sí, la llamo hoy.',
      },
      {
        sentence: 'Compra os bilhetes? Sim, ___ compro amanhã.',
        answer: 'os',
        translation: '¿Compras los billetes? Sí, los compro mañana.',
      },
      {
        sentence: 'Escreve aos seus pais? Sim, ___ escrevo sempre.',
        answer: 'lhes',
        translation: '¿Le escribes a tus padres? Sí, les escribo siempre.',
      },
      {
        sentence: 'Conhece as minhas amigas? Sim, ___ conheço bem.',
        answer: 'as',
        translation: '¿Conoces a mis amigas? Sí, las conozco bien.',
      },
      {
        sentence: 'Vê a casa nova? Sim, ___ vejo daqui.',
        answer: 'a',
        translation: '¿Ves la casa nueva? Sí, la veo desde aquí.',
      },
    ],
  },
  {
    skillId: 'pt.a2.adjective.position',
    explanation:
      'El adjetivo va **detrás** por defecto: *um carro vermelho*. Delante van unos pocos —**bom, mau, grande, pequeno, novo, velho, belo**— y ahí cambia el sentido: *um **grande** homem* (un gran hombre) frente a *um homem **grande*** (un hombre corpulento).',
    variations: [
      {
        kind: 'order',
        sentence: 'É um carro vermelho',
        answer: 'É um carro vermelho',
        translation: 'Es un coche rojo.',
      },
      {
        kind: 'order',
        sentence: 'Comprei um vestido elegante',
        answer: 'Comprei um vestido elegante',
        translation: 'Compré un vestido elegante.',
      },
      {
        kind: 'order',
        sentence: 'Visitamos uma pequena aldeia',
        answer: 'Visitamos uma pequena aldeia',
        translation: 'Visitamos un pueblecito.',
      },
      {
        kind: 'order',
        sentence: 'É um bom restaurante japonês',
        answer: 'É um bom restaurante japonês',
        translation: 'Es un buen restaurante japonés.',
      },
      {
        kind: 'order',
        sentence: 'Moram numa casa bonita e moderna',
        answer: 'Moram numa casa bonita e moderna',
        translation: 'Viven en una casa bonita y moderna.',
      },
      {
        kind: 'order',
        sentence: 'O Marco usa um velho casaco preto',
        answer: 'O Marco usa um velho casaco preto',
        translation: 'Marco lleva un abrigo viejo y negro.',
      },
    ],
  },
  {
    skillId: 'pt.a2.comparative.superlative',
    explanation:
      'Comparativo: **mais… (do) que**, **menos… (do) que**, y para la igualdad **tão… quanto** o **tão… como**. El superlativo absoluto es **-íssimo** (*bonito → bonitíssimo*), y hay cuatro irregulares que hay que saber: melhor, pior, maior, menor.',
    variations: [
      {
        sentence: 'O Marco é mais alto ___ que eu.',
        answer: 'do',
        translation: 'Marco es más alto que yo.',
      },
      {
        sentence: 'Este livro é ___ caro do que aquele.',
        answer: 'menos',
        translation: 'Este libro es menos caro que aquel.',
      },
      {
        sentence: 'Ela é ___ inteligente quanto o irmão.',
        answer: 'tão',
        translation: 'Ella es tan inteligente como su hermano.',
      },
      {
        sentence: 'O café está bon___! (superlativo)',
        answer: 'íssimo',
        translation: '¡El café está buenísimo!',
      },
      {
        sentence: 'Este restaurante é ___ do que o outro. (bom)',
        answer: 'melhor',
        translation: 'Este restaurante es mejor que el otro.',
      },
      {
        sentence: 'São Paulo é a ___ cidade do Brasil. (grande)',
        answer: 'maior',
        translation: 'São Paulo es la mayor ciudad de Brasil.',
      },
    ],
  },
  {
    skillId: 'pt.a2.preposition.contraction',
    explanation:
      'Esto es lo que más delata a un hispanohablante escribiendo portugués: **las contracciones son obligatorias**, no opcionales. *de + o = **do***, *de + a = **da***, *em + o = **no***, *em + a = **na***, *a + o = **ao***, *a + a = **à***, *por + o = **pelo***. Escribir «de o livro» no es formal: es incorrecto.',
    variations: [
      {
        sentence: 'O livro ___ professor está aqui. (de + o)',
        answer: 'do',
        translation: 'El libro del profesor está aquí.',
      },
      {
        sentence: 'Moro ___ Lisboa há três anos. (em + —)',
        answer: 'em',
        translation: 'Vivo en Lisboa desde hace tres años.',
      },
      {
        sentence: 'O leite está ___ geladeira. (em + a)',
        answer: 'na',
        translation: 'La leche está en la nevera.',
      },
      {
        sentence: 'Vou ___ mercado agora. (a + o)',
        answer: 'ao',
        translation: 'Voy al mercado ahora.',
      },
      {
        sentence: 'Passamos ___ praia todos os dias. (por + a)',
        answer: 'pela',
        translation: 'Pasamos por la playa todos los días.',
      },
      {
        sentence: 'A chave está ___ gaveta. (em + a)',
        answer: 'na',
        translation: 'La llave está en el cajón.',
      },
    ],
  },
  {
    skillId: 'pt.a2.verb.futuro-proximo',
    explanation:
      '**Ir + infinitivo**, sin ninguna preposición en el medio: *vou fazer*, no «vou a fazer». Ese «a» de más es el calco del español que más se cuela. En el habla cotidiana esta forma sustituye casi por completo al futuro simple.',
    variations: [
      {
        sentence: 'Eu ___ estudar hoje à noite. (ir)',
        answer: 'vou',
        translation: 'Voy a estudiar esta noche.',
      },
      {
        sentence: 'Você ___ viajar no verão? (ir)',
        answer: 'vai',
        translation: '¿Vas a viajar en verano?',
      },
      {
        sentence: 'Nós ___ comprar uma casa. (ir)',
        answer: 'vamos',
        translation: 'Vamos a comprar una casa.',
      },
      {
        sentence: 'Eles ___ chegar amanhã. (ir)',
        answer: 'vão',
        translation: 'Van a llegar mañana.',
      },
      {
        sentence: 'Ela ___ falar com o chefe. (ir)',
        answer: 'vai',
        translation: 'Ella va a hablar con el jefe.',
      },
      {
        sentence: 'Vocês ___ ficar até domingo? (ir)',
        answer: 'vão',
        translation: '¿Os vais a quedar hasta el domingo?',
      },
    ],
  },
  {
    skillId: 'pt.a2.impersonal.e-preciso',
    explanation:
      'Dos construcciones que en español serían la misma. **É preciso + infinitivo** es impersonal: *é preciso estudar*, «hay que estudiar». **Precisar de + sustantivo** es personal y **lleva la preposición obligatoria**: *preciso **de** ajuda*, no «preciso ajuda».',
    variations: [
      {
        sentence: '___ preciso estudar todos os dias.',
        answer: 'É',
        translation: 'Hay que estudiar todos los días.',
      },
      {
        sentence: 'Eu preciso ___ ajuda com isto.',
        answer: 'de',
        translation: 'Necesito ayuda con esto.',
      },
      {
        sentence: '___ necessário reservar com antecedência.',
        answer: 'É',
        translation: 'Es necesario reservar con antelación.',
      },
      {
        sentence: 'Ela precisa ___ mais tempo.',
        answer: 'de',
        translation: 'Ella necesita más tiempo.',
      },
      {
        sentence: '___ preciso ter paciência com o visto.',
        answer: 'É',
        translation: 'Hay que tener paciencia con el visado.',
      },
      {
        sentence: 'Nós precisamos ___ um carro maior.',
        answer: 'de',
        translation: 'Necesitamos un coche más grande.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // PORTUGUÉS — B1 y B2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'pt.b1.pronoun.colocacao',
    explanation:
      'Es lo más propio del portugués y donde más divergen Brasil y Portugal: Brasil pone el pronombre **delante** (*me diga*), Portugal **detrás con guion** (*diga-me*). Pero por encima de la variedad hay una regla que no se negocia: ciertas palabras —**não, que, quem, nunca, ninguém, todos** y los adverbios— **atraen el pronombre hacia adelante** en las dos. Tras *não* nunca va detrás.',
    variations: [
      {
        sentence: 'Não ___ diga isso, por favor.',
        answer: 'me',
        translation: 'No me digas eso, por favor.',
      },
      {
        sentence: 'Quem ___ falou sobre a reunião?',
        answer: 'te',
        translation: '¿Quién te habló de la reunión?',
      },
      { sentence: 'Nunca ___ vi tão feliz.', answer: 'a', translation: 'Nunca la vi tan feliz.' },
      {
        sentence: 'Ela disse que ___ ligaria hoje.',
        answer: 'me',
        translation: 'Ella dijo que me llamaría hoy.',
      },
      {
        sentence: 'Ninguém ___ avisou do atraso.',
        answer: 'nos',
        translation: 'Nadie nos avisó del retraso.',
      },
      {
        sentence: 'Todos ___ conhecem no bairro.',
        answer: 'o',
        translation: 'Todos lo conocen en el barrio.',
      },
    ],
  },
  {
    skillId: 'pt.b1.verb.imperfeito',
    explanation:
      'No se decide por cuánto duró sino por **cómo se mira**. El **perfecto** cuenta un hecho cerrado que hace avanzar la historia; el **imperfecto** pinta el decorado: costumbres, estados, edades, el tiempo que hacía. *Enquanto estuda**va**, o telefone toc**ou***.',
    variations: [
      {
        sentence: 'Quando era criança, ___ sempre ao parque. (ir)',
        answer: 'ia',
        translation: 'De niño iba siempre al parque.',
      },
      {
        sentence: 'Ontem ___ um filme lindíssimo. (ver, eu)',
        answer: 'vi',
        translation: 'Ayer vi una película preciosa.',
      },
      {
        sentence: 'Enquanto eu ___, o telefone tocou. (estudar)',
        answer: 'estudava',
        translation: 'Mientras estudiaba, sonó el teléfono.',
      },
      {
        sentence: 'No ano passado nós ___ ao Algarve. (ir)',
        answer: 'fomos',
        translation: 'El año pasado fuimos al Algarve.',
      },
      {
        sentence: 'Quando ___ dez anos, morava no Rio. (ter, eu)',
        answer: 'tinha',
        translation: 'Cuando tenía diez años, vivía en Río.',
      },
      {
        sentence: 'Esta manhã eu ___ às sete. (acordar)',
        answer: 'acordei',
        translation: 'Esta mañana me desperté a las siete.',
      },
    ],
  },
  {
    skillId: 'pt.b1.verb.futuro-simples',
    explanation:
      'Se forma sobre el **infinitivo entero** más la terminación: *falar + ei = **falarei***. Solo tres verbos rompen la raíz: **fazer → farei**, **dizer → direi**, **trazer → trarei**. En el habla cotidiana casi siempre gana *ir + infinitivo*, así que este vive sobre todo en lo escrito y lo formal.',
    variations: [
      {
        sentence: 'Amanhã eu ___ ao Porto. (ir)',
        answer: 'irei',
        translation: 'Mañana iré a Oporto.',
      },
      {
        sentence: 'No ano que vem nós ___ uma casa. (comprar)',
        answer: 'compraremos',
        translation: 'El año que viene compraremos una casa.',
      },
      {
        sentence: 'O Marco ___ às oito. (partir)',
        answer: 'partirá',
        translation: 'Marco saldrá a las ocho.',
      },
      {
        sentence: 'Eu ___ tudo o que puder. (fazer)',
        answer: 'farei',
        translation: 'Haré todo lo que pueda.',
      },
      {
        sentence: 'Ela ___ a verdade amanhã. (dizer)',
        answer: 'dirá',
        translation: 'Ella dirá la verdad mañana.',
      },
      {
        sentence: 'Vocês ___ o comboio das seis? (apanhar)',
        answer: 'apanharão',
        translation: '¿Cogeréis el tren de las seis?',
      },
    ],
  },
  {
    skillId: 'pt.b1.verb.condicional',
    explanation:
      'En portugués se llama **futuro do pretérito** y se arma sobre la misma raíz que el futuro: si sabés *farei*, sabés *faria*. Sirve para la cortesía (*gostaria de*), el deseo y el consejo (*devias descansar*). Los mismos tres irregulares: faria, diria, traria.',
    variations: [
      {
        sentence: 'Eu ___ de um café, por favor. (gostar)',
        answer: 'gostaria',
        translation: 'Querría un café, por favor.',
      },
      {
        sentence: 'Você ___ vir connosco? (poder)',
        answer: 'poderia',
        translation: '¿Podrías venir con nosotros?',
      },
      {
        sentence: 'Nós ___ com prazer, mas não podemos. (ir)',
        answer: 'iríamos',
        translation: 'Iríamos con gusto, pero no podemos.',
      },
      {
        sentence: 'Você ___ descansar mais. (dever)',
        answer: 'deveria',
        translation: 'Deberías descansar más.',
      },
      {
        sentence: 'Eu ___ isso de outra maneira. (fazer)',
        answer: 'faria',
        translation: 'Yo haría eso de otra manera.',
      },
      {
        sentence: 'Eles ___ uma resposta até sexta. (dar)',
        answer: 'dariam',
        translation: 'Darían una respuesta antes del viernes.',
      },
    ],
  },
  {
    skillId: 'pt.b1.subjunctive.intro',
    explanation:
      'Manda **la palabra de delante, no el significado**. Piden subjuntivo los verbos de deseo y duda (*quero que*, *espero que*, *duvido que*) y conjunciones como *embora* o *para que*. **No** lo piden *sei que*, *é verdade que* ni *porque* causal. Es el mismo reparto que en español, así que la ventaja es grande.',
    variations: [
      {
        sentence: 'Espero que você ___ bem. (estar)',
        answer: 'esteja',
        translation: 'Espero que estés bien.',
      },
      {
        sentence: 'Sei que ele ___ no Porto. (estar)',
        answer: 'está',
        translation: 'Sé que él está en Oporto.',
      },
      {
        sentence: 'Quero que tu ___ mais cedo. (chegar)',
        answer: 'chegues',
        translation: 'Quiero que llegues más temprano.',
      },
      {
        sentence: 'É verdade que eles ___ partido. (ter)',
        answer: 'têm',
        translation: 'Es verdad que se han ido.',
      },
      {
        sentence: 'Embora ___ tarde, vamos sair. (ser)',
        answer: 'seja',
        translation: 'Aunque sea tarde, vamos a salir.',
      },
      {
        sentence: 'Não saio porque ___ cansado. (estar, eu)',
        answer: 'estou',
        translation: 'No salgo porque estoy cansado.',
      },
    ],
  },
  {
    skillId: 'pt.b1.subjunctive.imperfeito-se',
    explanation:
      'Tras **se** hipotético va el **imperfecto de subjuntivo**, y en la otra mitad el condicional: ***se eu tivesse** tempo, **iria***. Igual que en español, pero hay que producir las formas, que salen de la tercera del plural del perfecto: *tiveram → **tivesse***, *foram → **fosse***, *puderam → **pudesse***.',
    variations: [
      {
        sentence: 'Se eu ___ tempo, iria com vocês. (ter)',
        answer: 'tivesse',
        translation: 'Si tuviera tiempo, iría con vosotros.',
      },
      {
        sentence: 'Se eu ___ mais novo, viajaria mais. (ser)',
        answer: 'fosse',
        translation: 'Si fuera más joven, viajaría más.',
      },
      {
        sentence: 'Se você ___ ajudar, eu acabaria antes. (poder)',
        answer: 'pudesse',
        translation: 'Si pudieras ayudar, terminaría antes.',
      },
      {
        sentence: 'Gostaria que você ___ mais atenção. (prestar)',
        answer: 'prestasse',
        translation: 'Querría que prestaras más atención.',
      },
      {
        sentence: 'Se nós ___ no Porto, ver-nos-íamos mais. (morar)',
        answer: 'morássemos',
        translation: 'Si viviéramos en Oporto, nos veríamos más.',
      },
      {
        sentence: 'Se eles ___ antes, chegariam a tempo. (sair)',
        answer: 'saíssem',
        translation: 'Si salieran antes, llegarían a tiempo.',
      },
    ],
  },
  {
    skillId: 'pt.b1.conjunction.time',
    explanation:
      'Acá aparece algo que el español no tiene: **quando** y **assim que**, mirando al futuro, piden **futuro de subjuntivo** — *quando eu **chegar***, no «quando eu chego». **Antes que** pide subjuntivo presente, y **enquanto** con indicativo.',
    variations: [
      {
        sentence: 'Quando eu ___ a casa, ligo-te. (chegar)',
        answer: 'chegar',
        translation: 'Cuando llegue a casa, te llamo.',
      },
      {
        sentence: 'Assim que eu ___ a notícia, aviso. (saber)',
        answer: 'souber',
        translation: 'En cuanto sepa la noticia, aviso.',
      },
      {
        sentence: 'Antes que ___ escuro, voltamos. (ficar)',
        answer: 'fique',
        translation: 'Antes de que oscurezca, volvemos.',
      },
      {
        sentence: 'Enquanto eu ___, ouço música. (cozinhar)',
        answer: 'cozinho',
        translation: 'Mientras cocino, escucho música.',
      },
      {
        sentence: 'Depois que vocês ___, começamos. (chegar)',
        answer: 'chegarem',
        translation: 'Después de que lleguéis, empezamos.',
      },
      {
        sentence: 'Quando eles ___, já será tarde. (vir)',
        answer: 'vierem',
        translation: 'Cuando vengan, ya será tarde.',
      },
    ],
  },
  {
    skillId: 'pt.b1.negation.advanced',
    explanation:
      'Igual que en español, la negación se dobla, y la regla es de **posición**: si la palabra negativa va **detrás** del verbo hace falta *não*; si va **delante**, el *não* sobra — ***ninguém** veio*, no «não ninguém veio».',
    variations: [
      {
        sentence: 'Não vi ___ na festa.',
        answer: 'ninguém',
        translation: 'No vi a nadie en la fiesta.',
      },
      {
        sentence: '___ veio à reunião.',
        answer: 'Ninguém',
        translation: 'Nadie vino a la reunión.',
      },
      {
        sentence: 'Não como ___ desde as oito.',
        answer: 'nada',
        translation: 'No como nada desde las ocho.',
      },
      { sentence: 'O Marco não fuma ___.', answer: 'mais', translation: 'Marco ya no fuma.' },
      {
        sentence: '___ estive no Japão.',
        answer: 'Nunca',
        translation: 'Nunca he estado en Japón.',
      },
      {
        sentence: 'Ele não disse ___ sobre isso.',
        answer: 'nada',
        translation: 'Él no dijo nada sobre eso.',
      },
    ],
  },
  {
    skillId: 'pt.b1.pronoun.indefinite',
    explanation:
      'Se emparejan de dos en dos: **alguém / ninguém** para personas y **algo (alguma coisa) / nada** para cosas. En el habla se prefiere *alguma coisa* a *algo*, que suena más escrito. Y como en español, con verbo delante hace falta *não*.',
    variations: [
      { sentence: 'Há ___ à porta.', answer: 'alguém', translation: 'Hay alguien en la puerta.' },
      {
        sentence: 'Não há ___ no escritório.',
        answer: 'ninguém',
        translation: 'No hay nadie en la oficina.',
      },
      {
        sentence: 'Queres ___ para beber?',
        answer: 'alguma coisa',
        translation: '¿Quieres algo de beber?',
      },
      { sentence: 'Não comprei ___.', answer: 'nada', translation: 'No compré nada.' },
      {
        sentence: '___ me contou o que aconteceu.',
        answer: 'Alguém',
        translation: 'Alguien me contó lo que pasó.',
      },
      {
        sentence: 'Não aconteceu ___ de grave.',
        answer: 'nada',
        translation: 'No pasó nada grave.',
      },
    ],
  },
  {
    skillId: 'pt.b1.preposition.ha-desde',
    explanation:
      'Tres formas para lo que en español casi siempre es «hace». **Há** mide el tiempo transcurrido (*moro aqui **há** três anos*). **Desde** marca el punto de partida (*desde janeiro*). **Durante** mide un periodo cerrado (*trabalhei lá **durante** três meses*).',
    variations: [
      {
        sentence: 'Estudo português ___ dois anos.',
        answer: 'há',
        translation: 'Estudio portugués desde hace dos años.',
      },
      {
        sentence: 'Trabalhei em Lisboa ___ três meses.',
        answer: 'durante',
        translation: 'Trabajé en Lisboa durante tres meses.',
      },
      {
        sentence: 'Moro aqui ___ janeiro.',
        answer: 'desde',
        translation: 'Vivo aquí desde enero.',
      },
      {
        sentence: 'Não o vejo ___ muito tempo.',
        answer: 'há',
        translation: 'No lo veo desde hace mucho.',
      },
      {
        sentence: 'Choveu ___ toda a noite.',
        answer: 'durante',
        translation: 'Llovió durante toda la noche.',
      },
      {
        sentence: 'Ele está doente ___ segunda-feira.',
        answer: 'desde',
        translation: 'Está enfermo desde el lunes.',
      },
    ],
  },
  {
    skillId: 'pt.b1.verb.passive-state',
    explanation:
      'La distinción que en español hace ser/estar. **Estar + participio** describe el **estado** en que algo quedó: *a janela **está partida***. El **perfecto** cuenta la **acción**: *alguém **partiu** a janela*.',
    variations: [
      {
        sentence: 'A porta ___ fechada desde ontem. (estar)',
        answer: 'está',
        translation: 'La puerta está cerrada desde ayer.',
      },
      {
        sentence: 'O empregado ___ a porta às dez. (fechar)',
        answer: 'fechou',
        translation: 'El empleado cerró la puerta a las diez.',
      },
      {
        sentence: 'Os quartos já ___ limpos. (estar)',
        answer: 'estão',
        translation: 'Las habitaciones ya están limpias.',
      },
      {
        sentence: 'A senhora ___ os quartos de manhã. (limpar)',
        answer: 'limpou',
        translation: 'La señora limpió las habitaciones por la mañana.',
      },
      {
        sentence: 'O problema ___ resolvido, não se preocupe. (estar)',
        answer: 'está',
        translation: 'El problema está resuelto, no se preocupe.',
      },
      {
        sentence: 'O técnico ___ o problema hoje cedo. (resolver)',
        answer: 'resolveu',
        translation: 'El técnico resolvió el problema esta mañana.',
      },
    ],
  },
  {
    skillId: 'pt.b2.verb.passive',
    explanation:
      '**Ser + participio**, y el participio **concuerda** con el sujeto: *as casas **foram construídas***. El agente va con **por**, que se contrae con el artículo: *por + o = **pelo***, *por + a = **pela***. Esa contracción es obligatoria.',
    variations: [
      {
        sentence: 'A carta ___ escrita pelo Marco. (ser)',
        answer: 'foi',
        translation: 'La carta fue escrita por Marco.',
      },
      {
        sentence: 'As casas ___ construídas em 1920. (ser)',
        answer: 'foram',
        translation: 'Las casas fueron construidas en 1920.',
      },
      {
        sentence: 'O projeto foi aprovado ___ diretor. (por + o)',
        answer: 'pelo',
        translation: 'El proyecto fue aprobado por el director.',
      },
      {
        sentence: 'A decisão foi tomada ___ comissão. (por + a)',
        answer: 'pela',
        translation: 'La decisión fue tomada por la comisión.',
      },
      {
        sentence: 'Os documentos ___ revistos todos os meses. (ser)',
        answer: 'são',
        translation: 'Los documentos son revisados cada mes.',
      },
      {
        sentence: 'O jantar ___ preparado pela minha mãe. (ser)',
        answer: 'foi',
        translation: 'La cena fue preparada por mi madre.',
      },
    ],
  },
  {
    skillId: 'pt.b2.pronoun.relative',
    explanation:
      '**Que** vale para casi todo. **Quem** solo para personas y **detrás de preposición** (*a pessoa **com quem** falei*). **Onde** para lugar. Y **cujo**, que el español apenas usa pero el portugués sí: es posesivo y **concuerda con lo poseído**, no con el dueño — *o autor **cujos** livros li*.',
    variations: [
      {
        sentence: 'O livro ___ li é ótimo.',
        answer: 'que',
        translation: 'El libro que leí es buenísimo.',
      },
      {
        sentence: 'A pessoa com ___ falei era o chefe.',
        answer: 'quem',
        translation: 'La persona con la que hablé era el jefe.',
      },
      {
        sentence: 'A cidade ___ moro é Lisboa.',
        answer: 'onde',
        translation: 'La ciudad donde vivo es Lisboa.',
      },
      {
        sentence: 'O autor ___ livros li ganhou o prémio.',
        answer: 'cujos',
        translation: 'El autor cuyos libros leí ganó el premio.',
      },
      {
        sentence: 'A empresa ___ sede é no Porto fechou.',
        answer: 'cuja',
        translation: 'La empresa cuya sede está en Oporto cerró.',
      },
      {
        sentence: 'Os colegas ___ trabalham comigo são simpáticos.',
        answer: 'que',
        translation: 'Los compañeros que trabajan conmigo son simpáticos.',
      },
    ],
  },
  {
    skillId: 'pt.b2.verb.condicional-passado',
    explanation:
      'Sirve para lo que **no llegó a pasar** (*teria ido, mas…*) y para el **futuro en el pasado**: donde el español dice «dijo que vendría», el portugués dice *disse que **teria vindo*** solo si ya no pasó; para el futuro puro basta *viria*. La forma es **ter/haver en condicional + participio**.',
    variations: [
      {
        sentence: 'Eu ___ ido, mas estava doente. (ter)',
        answer: 'teria',
        translation: 'Habría ido, pero estaba enfermo.',
      },
      {
        sentence: 'Nós ___ preferido ficar em casa. (ter)',
        answer: 'teríamos',
        translation: 'Habríamos preferido quedarnos en casa.',
      },
      {
        sentence: 'Você ___ avisado antes? (ter)',
        answer: 'teria',
        translation: '¿Habrías avisado antes?',
      },
      {
        sentence: 'Eles ___ chegado a tempo com outro voo. (ter)',
        answer: 'teriam',
        translation: 'Habrían llegado a tiempo con otro vuelo.',
      },
      {
        sentence: 'Eu ___ dito a verdade se soubesse. (ter)',
        answer: 'teria',
        translation: 'Habría dicho la verdad si lo supiera.',
      },
      {
        sentence: 'Ela ___ ficado se lhe pedissem. (ter)',
        answer: 'teria',
        translation: 'Ella se habría quedado si se lo pidieran.',
      },
    ],
  },
  {
    skillId: 'pt.b2.verb.gerundio',
    explanation:
      'Acá la variedad cambia la construcción entera. Para la acción en curso, **Brasil usa el gerundio** (*estou fazendo*) y **Portugal usa a + infinitivo** (*estou a fazer*). Las dos son correctas; lo que no se hace es mezclarlas. El gerundio solo, para modo o causa (*saí correndo*), funciona en las dos.',
    variations: [
      {
        sentence: 'O Marco está ___ agora. (comer, Brasil)',
        answer: 'comendo',
        translation: 'Marco está comiendo ahora.',
      },
      {
        sentence: 'Estou ___ trabalhar neste momento. (a + infinitivo, Portugal)',
        answer: 'a',
        translation: 'Estoy trabajando en este momento.',
      },
      {
        sentence: 'O que você está ___? (fazer, Brasil)',
        answer: 'fazendo',
        translation: '¿Qué estás haciendo?',
      },
      {
        sentence: 'Saí ___ para apanhar o comboio. (correr)',
        answer: 'correndo',
        translation: 'Salí corriendo para coger el tren.',
      },
      {
        sentence: 'Nós estamos ___ o jornal. (ler, Brasil)',
        answer: 'lendo',
        translation: 'Estamos leyendo el periódico.',
      },
      {
        sentence: '___ muito, ele passou no exame. (estudar)',
        answer: 'Estudando',
        translation: 'Estudiando mucho, aprobó el examen.',
      },
    ],
  },
  {
    skillId: 'pt.b2.verb.mais-que-perfeito',
    explanation:
      'El pasado **anterior a otro pasado**, y se arma con **tinha (o havia) + participio**: *quando cheguei, ele já **tinha saído***. En el habla se usa *tinha* casi siempre; *havia* suena más escrito.',
    variations: [
      {
        sentence: 'Quando cheguei, ele já ___ saído. (ter)',
        answer: 'tinha',
        translation: 'Cuando llegué, él ya había salido.',
      },
      {
        sentence: 'Não sabia que você ___ perdido o comboio. (ter)',
        answer: 'tinha',
        translation: 'No sabía que habías perdido el tren.',
      },
      {
        sentence: 'Nós já nos ___ visto no ano anterior. (ter)',
        answer: 'tínhamos',
        translation: 'Ya nos habíamos visto el año anterior.',
      },
      {
        sentence: 'Ele disse que ___ acabado o trabalho. (ter)',
        answer: 'tinha',
        translation: 'Dijo que había terminado el trabajo.',
      },
      {
        sentence: 'Eles ___ partido antes do telefonema. (ter)',
        answer: 'tinham',
        translation: 'Se habían ido antes de la llamada.',
      },
      {
        sentence: 'Vocês já ___ comido quando eu cheguei. (ter)',
        answer: 'tinham',
        translation: 'Ya habíais comido cuando llegué.',
      },
    ],
  },
  {
    skillId: 'pt.b2.pronoun.demonstrative',
    explanation:
      'El portugués mantiene los **tres grados** con más rigor que el español: **este** es lo que está conmigo, **esse** lo que está contigo, **aquele** lo que está lejos de los dos. Y se contraen con las preposiciones: *de + este = **deste***, *em + esse = **nesse***, *de + aquele = **daquele***.',
    variations: [
      {
        sentence: '___ livro que tenho aqui é meu.',
        answer: 'Este',
        translation: 'Este libro que tengo aquí es mío.',
      },
      {
        sentence: '___ livro que está aí contigo é teu?',
        answer: 'Esse',
        translation: '¿Ese libro que está ahí contigo es tuyo?',
      },
      {
        sentence: '___ prédio lá ao fundo é a câmara.',
        answer: 'Aquele',
        translation: 'Aquel edificio del fondo es el ayuntamiento.',
      },
      {
        sentence: 'Gosto muito ___ cidade. (de + esta)',
        answer: 'desta',
        translation: 'Me gusta mucho esta ciudad.',
      },
      {
        sentence: 'Moro ___ bairro há anos. (em + este)',
        answer: 'neste',
        translation: 'Vivo en este barrio desde hace años.',
      },
      {
        sentence: 'Lembro-me bem ___ dia. (de + aquele)',
        answer: 'daquele',
        translation: 'Me acuerdo bien de aquel día.',
      },
    ],
  },
  {
    skillId: 'pt.b2.connector.cause',
    explanation:
      'La causa va con indicativo —**porque**, **como**, **já que**, **visto que**— pero **para que** y **a fim de que** piden **subjuntivo**. Y hay una regla de posición: **como** causal solo puede ir al principio de la frase, nunca en medio.',
    variations: [
      {
        sentence: 'Não saio ___ está a chover.',
        answer: 'porque',
        translation: 'No salgo porque está lloviendo.',
      },
      {
        sentence: '___ chovia, ficámos em casa.',
        answer: 'Como',
        translation: 'Como llovía, nos quedamos en casa.',
      },
      {
        sentence: 'Explico-te para que ___ entender. (poder, tu)',
        answer: 'possas',
        translation: 'Te lo explico para que puedas entender.',
      },
      {
        sentence: 'Choveu muito, ___ a estrada está alagada.',
        answer: 'portanto',
        translation: 'Llovió mucho, por lo tanto la calle está inundada.',
      },
      {
        sentence: '___ já sabes a verdade, podemos falar.',
        answer: 'Já que',
        translation: 'Ya que sabes la verdad, podemos hablar.',
      },
      {
        sentence: 'Fala baixo a fim de que todos ___ ouvir. (poder)',
        answer: 'possam',
        translation: 'Habla bajo para que todos puedan oír.',
      },
    ],
  },
  {
    skillId: 'pt.b2.connector.logical',
    explanation:
      'Los que ordenan un texto: **além disso** añade, **no entanto** y **contudo** contraponen, **aliás** corrige al alza, **pelo contrário** invierte. Y **embora** pide **subjuntivo**, mientras que **apesar de** va con infinitivo — esa es la que más se cruza.',
    variations: [
      {
        sentence: 'É caro; ___, nem sequer é bom.',
        answer: 'além disso',
        translation: 'Es caro; además, ni siquiera es bueno.',
      },
      {
        sentence: 'Estudou muito; ___, não passou no exame.',
        answer: 'no entanto',
        translation: 'Estudió mucho; sin embargo, no aprobó.',
      },
      {
        sentence: 'Não está cansado; ___, está cheio de energia.',
        answer: 'pelo contrário',
        translation: 'No está cansado; al contrario, está lleno de energía.',
      },
      {
        sentence: 'Embora ___ tarde, vamos sair. (ser)',
        answer: 'seja',
        translation: 'Aunque sea tarde, vamos a salir.',
      },
      {
        sentence: 'Apesar de ___ tarde, vamos sair. (ser)',
        answer: 'ser',
        translation: 'A pesar de ser tarde, vamos a salir.',
      },
      {
        sentence: 'Ele é competente; ___, é o melhor da equipa.',
        answer: 'aliás',
        translation: 'Él es competente; es más, es el mejor del equipo.',
      },
    ],
  },
  {
    skillId: 'pt.b2.pronoun.possessive',
    explanation:
      'Cuando el posesivo **sustituye** al nombre en vez de acompañarlo, **el artículo vuelve siempre**, también en Brasil, donde con el adjetivo era opcional: *meu livro* pero *este é **o meu***. Y concuerda con la cosa poseída, no con el dueño.',
    variations: [
      {
        sentence: 'Esta é a minha mala, aquela é ___ tua.',
        answer: 'a',
        translation: 'Esta es mi maleta, aquella es la tuya.',
      },
      {
        sentence: 'O meu irmão trabalha; ___ teu estuda.',
        answer: 'o',
        translation: 'Mi hermano trabaja; el tuyo estudia.',
      },
      {
        sentence: 'As nossas chaves estão aqui, ___ vossas não.',
        answer: 'as',
        translation: 'Nuestras llaves están aquí, las vuestras no.',
      },
      {
        sentence: 'O meu carro é novo, ___ dele é velho.',
        answer: 'o',
        translation: 'Mi coche es nuevo, el suyo es viejo.',
      },
      {
        sentence: 'Estes não são os meus óculos, são ___ teus.',
        answer: 'os',
        translation: 'Estas no son mis gafas, son las tuyas.',
      },
      {
        sentence: 'A ideia dela é boa, mas prefiro ___ minha.',
        answer: 'a',
        translation: 'Su idea es buena, pero prefiero la mía.',
      },
    ],
  },
  // ══════════════════════════════════════════════════════════════════════════
  // PORTUGUÉS — C1 y C2
  // ══════════════════════════════════════════════════════════════════════════
  {
    skillId: 'pt.c1.subjunctive.futuro',
    explanation:
      'Es la forma más distintiva del portugués: **el español la perdió y el portugués la usa a diario**. Va tras *se*, *quando*, *assim que*, *enquanto* y *logo que* cuando miran al futuro. Se saca de la tercera persona del plural del perfecto quitando **-am**: *fizeram → **fizer***, *forem*, *tiverem*, *puderem*. En los regulares coincide con el infinitivo, y por eso pasa desapercibida.',
    variations: [
      {
        sentence: 'Se eu ___ tempo, vou ajudar. (ter)',
        answer: 'tiver',
        translation: 'Si tengo tiempo, voy a ayudar.',
      },
      {
        sentence: 'Quando você ___, avise-me. (chegar)',
        answer: 'chegar',
        translation: 'Cuando llegues, avísame.',
      },
      {
        sentence: 'Assim que eles ___, começamos. (poder)',
        answer: 'puderem',
        translation: 'En cuanto puedan, empezamos.',
      },
      {
        sentence: 'Se ___ necessário, ligo para ti. (ser)',
        answer: 'for',
        translation: 'Si es necesario, te llamo.',
      },
      {
        sentence: 'Enquanto nós ___ aqui, tudo bem. (estar)',
        answer: 'estivermos',
        translation: 'Mientras estemos aquí, todo bien.',
      },
      {
        sentence: 'Logo que tu ___ o trabalho, descansa. (fazer)',
        answer: 'fizeres',
        translation: 'En cuanto hagas el trabajo, descansa.',
      },
    ],
  },
  {
    skillId: 'pt.c1.verb.infinitivo-pessoal',
    explanation:
      'Un infinitivo **que se conjuga**, y tampoco existe en español: *para **eu fazer***, *antes de **eles chegarem***. Se usa cuando el infinitivo tiene sujeto propio, distinto del de la frase principal. Las terminaciones son **-, -es, -, -mos, -em**, las mismas del futuro de subjuntivo en los regulares.',
    variations: [
      {
        sentence: 'É importante ___ cedo. (nós, chegar)',
        answer: 'chegarmos',
        translation: 'Es importante que lleguemos temprano.',
      },
      {
        sentence: 'Antes de ___, feche a janela. (você, sair)',
        answer: 'sair',
        translation: 'Antes de salir, cierre la ventana.',
      },
      {
        sentence: 'Antes de ___, avisem-me. (eles, partir)',
        answer: 'partirem',
        translation: 'Antes de que se vayan, avísenme.',
      },
      {
        sentence: 'Trouxe o livro para ___ ler. (tu)',
        answer: 'leres',
        translation: 'Traje el libro para que lo leas.',
      },
      {
        sentence: 'É difícil ___ isto sozinhos. (vocês, fazer)',
        answer: 'fazerem',
        translation: 'Es difícil que hagáis esto solos.',
      },
      {
        sentence: 'Depois de ___ tudo, saímos. (nós, arrumar)',
        answer: 'arrumarmos',
        translation: 'Después de ordenarlo todo, salimos.',
      },
    ],
  },
  {
    skillId: 'pt.c1.subjunctive.imperfeito',
    explanation:
      'La misma raíz que el futuro de subjuntivo —la tercera del plural del perfecto— pero con **-sse**: *fizeram → **fizesse***, *fosse*, *tivesse*, *pudesse*. Aparece tras verbos de deseo y duda **en pasado**, y en la hipótesis irreal con *se*.',
    variations: [
      {
        sentence: 'Queria que você ___ mais cedo. (chegar)',
        answer: 'chegasse',
        translation: 'Quería que llegaras más temprano.',
      },
      {
        sentence: 'Se eu ___ isso, teria falado. (saber)',
        answer: 'soubesse',
        translation: 'Si supiera eso, habría hablado.',
      },
      {
        sentence: 'Duvidava que eles ___ a verdade. (dizer)',
        answer: 'dissessem',
        translation: 'Dudaba que dijeran la verdad.',
      },
      {
        sentence: 'Era preciso que nós ___ juntos. (ir)',
        answer: 'fôssemos',
        translation: 'Hacía falta que fuéramos juntos.',
      },
      {
        sentence: 'Ele pediu que tu ___ com ele. (ficar)',
        answer: 'ficasses',
        translation: 'Él pidió que te quedaras con él.',
      },
      {
        sentence: 'Se ela ___ mais tempo, viria. (ter)',
        answer: 'tivesse',
        translation: 'Si tuviera más tiempo, vendría.',
      },
    ],
  },
  {
    skillId: 'pt.c1.speech.indirect',
    explanation:
      'Cada tiempo **retrocede uno**: presente → imperfecto, perfecto → pluscuamperfecto, futuro → futuro del pretérito. Y las preguntas pierden la inversión y el *é que*: *«Onde moras?»* → *perguntou onde eu **morava***.',
    variations: [
      {
        sentence: '«Estou cansado» → Disse que ___ cansado. (estar)',
        answer: 'estava',
        translation: 'Dijo que estaba cansado.',
      },
      {
        sentence: '«Acabei» → Disse que ___ acabado. (ter)',
        answer: 'tinha',
        translation: 'Dijo que había terminado.',
      },
      {
        sentence: '«Virei amanhã» → Prometeu que ___. (vir)',
        answer: 'viria',
        translation: 'Prometió que vendría.',
      },
      {
        sentence: '«Onde moras?» → Perguntou onde eu ___. (morar)',
        answer: 'morava',
        translation: 'Preguntó dónde vivía yo.',
      },
      {
        sentence: '«Partimos amanhã» → Anunciaram que ___ no dia seguinte. (partir)',
        answer: 'partiriam',
        translation: 'Anunciaron que se irían al día siguiente.',
      },
      {
        sentence: '«Tens razão» → Admitiu que eu ___ razão. (ter)',
        answer: 'tinha',
        translation: 'Admitió que yo tenía razón.',
      },
    ],
  },
  {
    skillId: 'pt.c1.emphasis.cleft',
    explanation:
      'El portugués destaca con **é que**, y es tan corriente que en la pregunta casi no se nota: *onde **é que** moras?*. Para señalar un elemento se usa **é… que** (*foi o Marco **que** ligou*), y el verbo *ser* **concuerda en tiempo** con el de la frase.',
    variations: [
      {
        sentence: '___ o Marco que telefonou. (ser, pasado)',
        answer: 'Foi',
        translation: 'Fue Marco quien llamó.',
      },
      {
        sentence: '___ este livro que eu procurava. (ser, pasado)',
        answer: 'Era',
        translation: 'Era este libro el que buscaba.',
      },
      { sentence: 'Onde ___ que você mora?', answer: 'é', translation: '¿Dónde vives?' },
      {
        sentence: '___ em Lisboa que nos conhecemos. (ser, pasado)',
        answer: 'Foi',
        translation: 'Fue en Lisboa donde nos conocimos.',
      },
      {
        sentence: '___ amanhã que tudo se decide. (ser, presente)',
        answer: 'É',
        translation: 'Es mañana cuando todo se decide.',
      },
      {
        sentence: 'Quando ___ que eles chegam?',
        answer: 'é',
        translation: '¿Cuándo llegan ellos?',
      },
    ],
  },
  {
    skillId: 'pt.c1.verb.passive-se',
    explanation:
      'La pasiva sin agente: ***vendem-se** casas*. Lo que hay que decidir es la **concordancia**, y es donde más se falla: el verbo concuerda con lo vendido, no con quien vende. *Vende-**se** casa* pero *vende**m**-se casas*. Con verbo impersonal (*precisa-se de*) queda en singular.',
    variations: [
      {
        sentence: '___-se casas nesta rua. (vender, plural)',
        answer: 'Vendem',
        translation: 'Se venden casas en esta calle.',
      },
      {
        sentence: '___-se apartamento no centro. (alugar, singular)',
        answer: 'Aluga',
        translation: 'Se alquila apartamento en el centro.',
      },
      {
        sentence: '___-se de empregados. (precisar)',
        answer: 'Precisa',
        translation: 'Se necesitan empleados.',
      },
      {
        sentence: '___-se muitas línguas neste país. (falar, plural)',
        answer: 'Falam',
        translation: 'Se hablan muchas lenguas en este país.',
      },
      {
        sentence: '___-se português aqui. (falar, singular)',
        answer: 'Fala',
        translation: 'Se habla portugués aquí.',
      },
      {
        sentence: '___-se os documentos na receção. (entregar, plural)',
        answer: 'Entregam',
        translation: 'Se entregan los documentos en recepción.',
      },
    ],
  },
  {
    skillId: 'pt.c1.verb.mais-que-perfeito-simples',
    explanation:
      'La forma simple —*falara*, *fizera*, *dissera*— dice lo mismo que *tinha falado*, pero **no se habla**: vive en la novela y el ensayo. Se reconoce por parecerse al perfecto con la vocal cambiada, y conviene no confundirla con el imperfecto de subjuntivo: *falara* frente a *falasse*.',
    variations: [
      {
        sentence: 'Quando cheguei, ele já ___. (sair)',
        answer: 'saíra',
        translation: 'Cuando llegué, él ya había salido.',
      },
      {
        sentence: 'Ela ___ a carta na véspera. (escrever)',
        answer: 'escrevera',
        translation: 'Ella había escrito la carta la víspera.',
      },
      {
        sentence: 'Nunca lhe ___ aquilo antes. (dizer, eu)',
        answer: 'dissera',
        translation: 'Nunca le había dicho aquello antes.',
      },
      {
        sentence: 'Eles ___ a cidade ao amanhecer. (deixar)',
        answer: 'deixaram',
        translation: 'Dejaron la ciudad al amanecer.',
      },
      {
        sentence: 'O rei ___ construir o palácio. (mandar)',
        answer: 'mandara',
        translation: 'El rey había mandado construir el palacio.',
      },
      {
        sentence: 'Ninguém ___ tal coisa até então. (ver)',
        answer: 'vira',
        translation: 'Nadie había visto tal cosa hasta entonces.',
      },
    ],
  },
  {
    skillId: 'pt.c2.style.nominalizacao',
    explanation:
      'El registro formal prefiere el **sustantivo al verbo**: *o preço aumentou* → *o **aumento** do preço*. No es adorno: permite condensar una idea entera en un sintagma y encadenar argumentos sin subordinadas.',
    variations: [
      {
        sentence: 'O preço aumentou → o ___ do preço. (aumentar)',
        answer: 'aumento',
        translation: 'El aumento del precio.',
      },
      {
        sentence: 'Construíram a ponte → a ___ da ponte. (construir)',
        answer: 'construção',
        translation: 'La construcción del puente.',
      },
      {
        sentence: 'O projeto fracassou → o ___ do projeto. (fracassar)',
        answer: 'fracasso',
        translation: 'El fracaso del proyecto.',
      },
      {
        sentence: 'As vendas diminuíram → a ___ das vendas. (diminuir)',
        answer: 'diminuição',
        translation: 'La disminución de las ventas.',
      },
      {
        sentence: 'Ele demitiu-se → a ___ dele. (demitir-se)',
        answer: 'demissão',
        translation: 'Su dimisión.',
      },
      {
        sentence: 'Suprimiram o cargo → a ___ do cargo. (suprimir)',
        answer: 'supressão',
        translation: 'La supresión del puesto.',
      },
    ],
  },
  {
    skillId: 'pt.c2.morphology.diminutive',
    explanation:
      'La forma **no se elige, se deduce**. Va **-inho** tras vocal átona (*casa → casinha*, *livro → livrinho*) y **-zinho** tras vocal tónica, diptongo o consonante (*café → cafezinho*, *pai → paizinho*, *mulher → mulherzinha*). El plural rompe la palabra: *pão → **pãezinhos***. El matiz —cariño, ironía, atenuación— va aparte; la forma es regla.',
    variations: [
      {
        sentence: 'Uma casa pequena é uma ___.',
        answer: 'casinha',
        translation: 'Una casa pequeña es una casita.',
      },
      {
        sentence: 'Um café rápido é um ___.',
        answer: 'cafezinho',
        translation: 'Un café rápido es un cafecito.',
      },
      {
        sentence: 'Um livro pequeno é um ___.',
        answer: 'livrinho',
        translation: 'Un libro pequeño es un librito.',
      },
      {
        sentence: 'Uma mulher, com carinho: uma ___.',
        answer: 'mulherzinha',
        translation: 'Una mujer, con cariño: una mujercita.',
      },
      {
        sentence: 'Dois pães pequenos são dois ___.',
        answer: 'pãezinhos',
        translation: 'Dos panes pequeños son dos panecillos.',
      },
      {
        sentence: 'Um pé pequeno é um ___.',
        answer: 'pezinho',
        translation: 'Un pie pequeño es un piecito.',
      },
    ],
  },
{"skillId": "es.a1.animales", "explanation": "Wiederhole in Ruhe: Wortschatz: die Tiere. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ un perro y un gato. (tener, ich-Form)", "answer": "Tengo"}, {"sentence": "Mi hermana tiene una ___. (weibliche Form von gato)", "answer": "gata"}, {"sentence": "Wie heißt „der Hund“ auf Spanisch? ___", "answer": "el perro"}, {"sentence": "Wie heißt „der Kater / die Katze (allgemein)“ auf Spanisch? ___", "answer": "el gato"}, {"sentence": "Wie heißt „der Vogel“ auf Spanisch? ___", "answer": "el pájaro"}, {"sentence": "Wie heißt „das Pferd“ auf Spanisch? ___", "answer": "el caballo"}, {"sentence": "Wie heißt „die Kuh“ auf Spanisch? ___", "answer": "la vaca"}, {"sentence": "Wie heißt „der Fisch“ auf Spanisch? ___", "answer": "el pez"}]},
{"skillId": "es.a1.articulos-genero", "explanation": "Wiederhole in Ruhe: Artikel und Genus (el/la, un/una). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ mapa de España es muy grande.", "answer": "El"}, {"sentence": "___ mano derecha me duele.", "answer": "La"}, {"sentence": "Wie heißt „das Buch“ auf Spanisch? ___", "answer": "el libro"}, {"sentence": "Wie heißt „das Haus“ auf Spanisch? ___", "answer": "la casa"}, {"sentence": "Wie heißt „die Karte“ auf Spanisch? ___", "answer": "el mapa"}, {"sentence": "Wie heißt „die Hand“ auf Spanisch? ___", "answer": "la mano"}, {"sentence": "Wie heißt „das Problem“ auf Spanisch? ___", "answer": "el problema"}, {"sentence": "Wie heißt „der Tisch“ auf Spanisch? ___", "answer": "la mesa"}]},
{"skillId": "es.a1.casa", "explanation": "Wiederhole in Ruhe: Wortschatz: das Zuhause. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ una mesa en la cocina.", "answer": "Hay"}, {"sentence": "Hay dos ___ en el salón.", "answer": "sillas"}, {"sentence": "Wie heißt „das Haus“ auf Spanisch? ___", "answer": "la casa"}, {"sentence": "Wie heißt „die Küche“ auf Spanisch? ___", "answer": "la cocina"}, {"sentence": "Wie heißt „das Schlafzimmer“ auf Spanisch? ___", "answer": "el dormitorio"}, {"sentence": "Wie heißt „das Badezimmer“ auf Spanisch? ___", "answer": "el baño"}, {"sentence": "Wie heißt „das Wohnzimmer“ auf Spanisch? ___", "answer": "el salón"}, {"sentence": "Wie heißt „das Bett“ auf Spanisch? ___", "answer": "la cama"}]},
{"skillId": "es.a1.compras", "explanation": "Wiederhole in Ruhe: Wortschatz: Einkaufen. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿___ cuesta esto? (wie viel)", "answer": "Cuánto"}, {"sentence": "___ comprar pan. (höflich: ich möchte kaufen)", "answer": "Quisiera"}, {"sentence": "Wie heißt „kaufen“ auf Spanisch? ___", "answer": "comprar"}, {"sentence": "Wie heißt „der Supermarkt“ auf Spanisch? ___", "answer": "el supermercado"}, {"sentence": "Wie heißt „das Geschäft“ auf Spanisch? ___", "answer": "la tienda"}, {"sentence": "Wie heißt „die Kasse“ auf Spanisch? ___", "answer": "la caja"}, {"sentence": "Wie heißt „der Preis“ auf Spanisch? ___", "answer": "el precio"}, {"sentence": "Wie heißt „das Geld“ auf Spanisch? ___", "answer": "el dinero"}]},
{"skillId": "es.a1.familia", "explanation": "Wiederhole in Ruhe: La familia. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Mi ___ se llama Ana. (Mutter)", "answer": "madre"}, {"sentence": "Tengo dos ___: Pedro y Luis. (Brüder)", "answer": "hermanos"}, {"sentence": "Wie heißt „die Familie“ auf Spanisch? ___", "answer": "la familia"}, {"sentence": "Wie heißt „der Vater“ auf Spanisch? ___", "answer": "el padre"}, {"sentence": "Wie heißt „die Mutter“ auf Spanisch? ___", "answer": "la madre"}, {"sentence": "Wie heißt „die Eltern“ auf Spanisch? ___", "answer": "los padres"}, {"sentence": "Wie heißt „der Bruder / die Schwester“ auf Spanisch? ___", "answer": "el hermano / la hermana"}, {"sentence": "Wie heißt „der Sohn / die Tochter“ auf Spanisch? ___", "answer": "el hijo / la hija"}]},
{"skillId": "es.a1.hora", "explanation": "Wiederhole in Ruhe: Uhrzeit (la hora): es la una / son las dos. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ la una de la tarde.", "answer": "Es"}, {"sentence": "___ las tres y media.", "answer": "Son"}, {"sentence": "Wie heißt „die Uhrzeit“ auf Spanisch? ___", "answer": "la hora"}, {"sentence": "Wie heißt „es ist ein Uhr“ auf Spanisch? ___", "answer": "es la una"}, {"sentence": "Wie heißt „es ist zwei Uhr“ auf Spanisch? ___", "answer": "son las dos"}, {"sentence": "Wie heißt „Viertel nach“ auf Spanisch? ___", "answer": "y cuarto"}, {"sentence": "Wie heißt „halb (30 Minuten nach)“ auf Spanisch? ___", "answer": "y media"}, {"sentence": "Wie heißt „Viertel vor“ auf Spanisch? ___", "answer": "menos cuarto"}]},
{"skillId": "es.a1.imperativo", "explanation": "Wiederhole in Ruhe: Der Imperativ (bejaht). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¡___ despacio, por favor! (hablar, tú-Form)", "answer": "Habla"}, {"sentence": "Por favor, ___ la puerta. (abrir, usted-Form)", "answer": "abra"}, {"sentence": "Wie heißt „sprich! (tú)“ auf Spanisch? ___", "answer": "¡habla!"}, {"sentence": "Wie heißt „sprechen Sie! (usted)“ auf Spanisch? ___", "answer": "¡hable!"}, {"sentence": "Wie heißt „sprecht! (vosotros)“ auf Spanisch? ___", "answer": "¡hablad!"}, {"sentence": "Wie heißt „sprechen Sie! (ustedes)“ auf Spanisch? ___", "answer": "¡hablen!"}, {"sentence": "Wie heißt „iss! (tú)“ auf Spanisch? ___", "answer": "¡come!"}, {"sentence": "Wie heißt „öffnen Sie! (usted)“ auf Spanisch? ___", "answer": "¡abra!"}]},
{"skillId": "es.a1.negacion", "explanation": "Wiederhole in Ruhe: La negación. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ hablo francés. (Verneinung)", "answer": "No"}, {"sentence": "No ___ un coche. (haben)", "answer": "tengo"}, {"sentence": "Wie heißt „nicht / kein (Verneinung)“ auf Spanisch? ___", "answer": "no"}, {"sentence": "Wie heißt „ja“ auf Spanisch? ___", "answer": "sí"}, {"sentence": "Wie heißt „sprechen“ auf Spanisch? ___", "answer": "hablar"}, {"sentence": "Wie heißt „haben“ auf Spanisch? ___", "answer": "tener"}, {"sentence": "Wie heißt „verstehen“ auf Spanisch? ___", "answer": "entender"}, {"sentence": "Wie heißt „müde“ auf Spanisch? ___", "answer": "cansado / cansada"}]},
{"skillId": "es.a1.numeros", "explanation": "Wiederhole in Ruhe: Kardinalzahlen (números cardinales) 0-100. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Tengo ___ años. (16)", "answer": "dieciséis"}, {"sentence": "El libro cuesta ___ euros. (31)", "answer": "treinta y uno"}, {"sentence": "Wie heißt „sechzehn“ auf Spanisch? ___", "answer": "dieciséis"}, {"sentence": "Wie heißt „einundzwanzig“ auf Spanisch? ___", "answer": "veintiuno"}, {"sentence": "Wie heißt „dreißig“ auf Spanisch? ___", "answer": "treinta"}, {"sentence": "Wie heißt „einunddreißig“ auf Spanisch? ___", "answer": "treinta y uno"}, {"sentence": "Wie heißt „vierzig“ auf Spanisch? ___", "answer": "cuarenta"}, {"sentence": "Wie heißt „hundert“ auf Spanisch? ___", "answer": "cien"}]},
{"skillId": "es.a1.plural", "explanation": "Wiederhole in Ruhe: Die Pluralbildung. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Hay tres libros y dos ___. (mesa, Plural)", "answer": "mesas"}, {"sentence": "En la clase hay muchos ___. (profesor, Plural)", "answer": "profesores"}, {"sentence": "Wie heißt „das Buch / die Bücher“ auf Spanisch? ___", "answer": "el libro / los libros"}, {"sentence": "Wie heißt „der Tisch / die Tische“ auf Spanisch? ___", "answer": "la mesa / las mesas"}, {"sentence": "Wie heißt „der Lehrer / die Lehrer“ auf Spanisch? ___", "answer": "el profesor / los profesores"}, {"sentence": "Wie heißt „die Stadt / die Städte“ auf Spanisch? ___", "answer": "la ciudad / las ciudades"}, {"sentence": "Wie heißt „das Papier / die Papiere“ auf Spanisch? ___", "answer": "el papel / los papeles"}, {"sentence": "Wie heißt „der Bleistift / die Bleistifte“ auf Spanisch? ___", "answer": "el lápiz / los lápices"}]},
{"skillId": "es.a1.posesivos", "explanation": "Wiederhole in Ruhe: Los posesivos. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ madre se llama Ana. (meine)", "answer": "Mi"}, {"sentence": "Tengo dos ___ hermanos. (meine, Plural)", "answer": "mis"}, {"sentence": "Wie heißt „mein / meine“ auf Spanisch? ___", "answer": "mi / mis"}, {"sentence": "Wie heißt „dein / deine“ auf Spanisch? ___", "answer": "tu / tus"}, {"sentence": "Wie heißt „sein, ihr, Ihr (formell) / seine, ihre“ auf Spanisch? ___", "answer": "su / sus"}, {"sentence": "Wie heißt „unser / unsere“ auf Spanisch? ___", "answer": "nuestro / nuestra"}, {"sentence": "Wie heißt „euer / eure (Spanien)“ auf Spanisch? ___", "answer": "vuestro / vuestra"}, {"sentence": "Wie heißt „wohnen, leben“ auf Spanisch? ___", "answer": "vivir"}]},
{"skillId": "es.a1.preguntas", "explanation": "Wiederhole in Ruhe: Fragebildung im Spanischen. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿___ te llamas? (Wie heißt du?)", "answer": "Cómo"}, {"sentence": "¿___ vives, en Madrid o en Barcelona? (Wo wohnst du?)", "answer": "Dónde"}, {"sentence": "Wie heißt „was“ auf Spanisch? ___", "answer": "qué"}, {"sentence": "Wie heißt „wer“ auf Spanisch? ___", "answer": "quién"}, {"sentence": "Wie heißt „wann“ auf Spanisch? ___", "answer": "cuándo"}, {"sentence": "Wie heißt „wo“ auf Spanisch? ___", "answer": "dónde"}, {"sentence": "Wie heißt „wie“ auf Spanisch? ___", "answer": "cómo"}, {"sentence": "Wie heißt „warum“ auf Spanisch? ___", "answer": "por qué"}]},
{"skillId": "es.a1.presente-indicativo", "explanation": "Wiederhole in Ruhe: Präsens (presente de indicativo) der regelmäßigen Verben. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Yo ___ español. (hablar)", "answer": "hablo"}, {"sentence": "Ella ___ en Madrid. (vivir)", "answer": "vive"}, {"sentence": "Wie heißt „sprechen“ auf Spanisch? ___", "answer": "hablar"}, {"sentence": "Wie heißt „essen“ auf Spanisch? ___", "answer": "comer"}, {"sentence": "Wie heißt „leben, wohnen“ auf Spanisch? ___", "answer": "vivir"}, {"sentence": "Wie heißt „Sie (formell)“ auf Spanisch? ___", "answer": "usted"}, {"sentence": "Wie heißt „Spanisch“ auf Spanisch? ___", "answer": "español"}, {"sentence": "Wie heißt „Madrid“ auf Spanisch? ___", "answer": "Madrid"}]},
{"skillId": "es.a1.pronombres-personales", "explanation": "Wiederhole in Ruhe: Personalpronomen und Pro-Drop. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ vengo de Alemania. (ich, betont)", "answer": "Yo"}, {"sentence": "___ hablan español muy bien. (sie, Plural)", "answer": "Ellos"}, {"sentence": "Wie heißt „ich“ auf Spanisch? ___", "answer": "yo"}, {"sentence": "Wie heißt „du“ auf Spanisch? ___", "answer": "tú"}, {"sentence": "Wie heißt „er / sie“ auf Spanisch? ___", "answer": "él / ella"}, {"sentence": "Wie heißt „wir“ auf Spanisch? ___", "answer": "nosotros / nosotras"}, {"sentence": "Wie heißt „ihr (Spanien, informell)“ auf Spanisch? ___", "answer": "vosotros / vosotras"}, {"sentence": "Wie heißt „sie (Plural)“ auf Spanisch? ___", "answer": "ellos / ellas"}]},
{"skillId": "es.a1.saludos", "explanation": "Wiederhole in Ruhe: Begrüßungen und Vorstellung. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___, ¿cómo está usted? (Guten Tag, wie geht es Ihnen? – am Vormittag)", "answer": "Buenos días"}, {"sentence": "Mucho ___, soy Miguel. (sehr erfreut, ich bin Miguel)", "answer": "gusto"}, {"sentence": "Wie heißt „guten Morgen / guten Tag“ auf Spanisch? ___", "answer": "buenos días"}, {"sentence": "Wie heißt „guten Nachmittag“ auf Spanisch? ___", "answer": "buenas tardes"}, {"sentence": "Wie heißt „guten Abend / gute Nacht“ auf Spanisch? ___", "answer": "buenas noches"}, {"sentence": "Wie heißt „hallo“ auf Spanisch? ___", "answer": "hola"}, {"sentence": "Wie heißt „sehr erfreut“ auf Spanisch? ___", "answer": "mucho gusto"}, {"sentence": "Wie heißt „ich heiße“ auf Spanisch? ___", "answer": "me llamo"}]},
{"skillId": "es.a1.ser-estar", "explanation": "Wiederhole in Ruhe: Ser vs. estar. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Yo ___ de Alemania. (ser, Herkunft)", "answer": "soy"}, {"sentence": "El café ___ caliente ahora. (estar, temporärer Zustand)", "answer": "está"}, {"sentence": "Wie heißt „ich bin (ser)“ auf Spanisch? ___", "answer": "soy"}, {"sentence": "Wie heißt „ich bin (estar)“ auf Spanisch? ___", "answer": "estoy"}, {"sentence": "Wie heißt „er/sie/es ist (ser)“ auf Spanisch? ___", "answer": "es"}, {"sentence": "Wie heißt „er/sie/es ist (estar)“ auf Spanisch? ___", "answer": "está"}, {"sentence": "Wie heißt „woher“ auf Spanisch? ___", "answer": "de dónde"}, {"sentence": "Wie heißt „jetzt“ auf Spanisch? ___", "answer": "ahora"}]},
{"skillId": "es.a1.tiempo-libre", "explanation": "Wiederhole in Ruhe: Wortschatz: die Freizeit. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Me ___ el fútbol. (gustar, Singular)", "answer": "gusta"}, {"sentence": "Me ___ los libros. (gustar, Plural)", "answer": "gustan"}, {"sentence": "Wie heißt „gefallen“ auf Spanisch? ___", "answer": "gustar"}, {"sentence": "Wie heißt „der Fußball“ auf Spanisch? ___", "answer": "el fútbol"}, {"sentence": "Wie heißt „lesen“ auf Spanisch? ___", "answer": "leer"}, {"sentence": "Wie heißt „schwimmen“ auf Spanisch? ___", "answer": "nadar"}, {"sentence": "Wie heißt „spielen“ auf Spanisch? ___", "answer": "jugar"}, {"sentence": "Wie heißt „die Musik“ auf Spanisch? ___", "answer": "la música"}]},
{"skillId": "es.a1.trabajo-cotidiano", "explanation": "Wiederhole in Ruhe: Wortschatz: die Arbeit. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ en una oficina. (trabajar, ich-Form)", "answer": "Trabajo"}, {"sentence": "Mi madre es ___. (Ärztin)", "answer": "médica"}, {"sentence": "Wie heißt „arbeiten“ auf Spanisch? ___", "answer": "trabajar"}, {"sentence": "Wie heißt „der Lehrer / die Lehrerin“ auf Spanisch? ___", "answer": "el profesor / la profesora"}, {"sentence": "Wie heißt „der Arzt / die Ärztin“ auf Spanisch? ___", "answer": "el médico / la médica"}, {"sentence": "Wie heißt „der Kellner / die Kellnerin“ auf Spanisch? ___", "answer": "el camarero / la camarera"}, {"sentence": "Wie heißt „das Büro“ auf Spanisch? ___", "answer": "la oficina"}, {"sentence": "Wie heißt „die Firma“ auf Spanisch? ___", "answer": "la empresa"}]},
{"skillId": "es.a2.ayer-y-manana", "explanation": "Wiederhole in Ruhe: Vokabular: ayer und mañana (Zeitausdrücke). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ fui al médico, hoy me siento mejor.", "answer": "Ayer"}, {"sentence": "Nos vemos ___, no hoy.", "answer": "mañana"}, {"sentence": "La fiesta es ___ mañana, no mañana.", "answer": "pasado"}, {"sentence": "Wie heißt „gestern“ auf Spanisch? ___", "answer": "ayer"}, {"sentence": "Wie heißt „vorgestern“ auf Spanisch? ___", "answer": "anteayer"}, {"sentence": "Wie heißt „heute“ auf Spanisch? ___", "answer": "hoy"}, {"sentence": "Wie heißt „morgen“ auf Spanisch? ___", "answer": "mañana"}, {"sentence": "Wie heißt „übermorgen“ auf Spanisch? ___", "answer": "pasado mañana"}]},
{"skillId": "es.a2.comida", "explanation": "Wiederhole in Ruhe: Vocabulario: comida y restaurante. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___, ¿me trae la carta, por favor?", "answer": "Camarero"}, {"sentence": "De primero quiero una ensalada, y de ___ quiero pollo.", "answer": "segundo"}, {"sentence": "La ___, por favor. ¿Cuánto es?", "answer": "cuenta"}, {"sentence": "Wie heißt „die Speisekarte“ auf Spanisch? ___", "answer": "la carta"}, {"sentence": "Wie heißt „die Rechnung“ auf Spanisch? ___", "answer": "la cuenta"}, {"sentence": "Wie heißt „der Kellner / die Kellnerin“ auf Spanisch? ___", "answer": "el camarero / la camarera"}, {"sentence": "Wie heißt „als Vorspeise“ auf Spanisch? ___", "answer": "de primero"}, {"sentence": "Wie heißt „als Hauptgericht“ auf Spanisch? ___", "answer": "de segundo"}]},
{"skillId": "es.a2.comparativo-superlativo", "explanation": "Wiederhole in Ruhe: Comparativo y superlativo (más...que, el/la más...de). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Mi hermano es ___ alto que yo.", "answer": "más"}, {"sentence": "Ana es la ___ inteligente de la clase.", "answer": "más"}, {"sentence": "Este libro es ___ que aquel.", "answer": "mejor"}, {"sentence": "Wie heißt „mehr...als“ auf Spanisch? ___", "answer": "más...que"}, {"sentence": "Wie heißt „weniger...als“ auf Spanisch? ___", "answer": "menos...que"}, {"sentence": "Wie heißt „so...wie“ auf Spanisch? ___", "answer": "tan...como"}, {"sentence": "Wie heißt „der/die meiste...von“ auf Spanisch? ___", "answer": "el/la más...de"}, {"sentence": "Wie heißt „besser“ auf Spanisch? ___", "answer": "mejor"}]},
{"skillId": "es.a2.dinero", "explanation": "Wiederhole in Ruhe: Vokabular: das Geld. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿Cuánto ___ este libro?", "answer": "cuesta"}, {"sentence": "Prefiero pagar en ___, no con tarjeta.", "answer": "efectivo"}, {"sentence": "La ___, por favor.", "answer": "cuenta"}, {"sentence": "Wie heißt „Wie viel kostet das?“ auf Spanisch? ___", "answer": "¿Cuánto cuesta?"}, {"sentence": "Wie heißt „bezahlen“ auf Spanisch? ___", "answer": "pagar"}, {"sentence": "Wie heißt „bar“ auf Spanisch? ___", "answer": "en efectivo"}, {"sentence": "Wie heißt „mit Karte“ auf Spanisch? ___", "answer": "con tarjeta"}, {"sentence": "Wie heißt „die Rechnung“ auf Spanisch? ___", "answer": "la cuenta"}]},
{"skillId": "es.a2.futuro-proximo", "explanation": "Wiederhole in Ruhe: Futuro próximo (ir a + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Mañana ___ a estudiar español.", "answer": "voy"}, {"sentence": "Ellos van ___ comer en un restaurante.", "answer": "a"}, {"sentence": "Nosotros vamos a ___ (viajar) a España.", "answer": "viajar"}, {"sentence": "Wie heißt „ich werde (gleich)“ auf Spanisch? ___", "answer": "voy a"}, {"sentence": "Wie heißt „du wirst (gleich)“ auf Spanisch? ___", "answer": "vas a"}, {"sentence": "Wie heißt „er/sie wird (gleich)“ auf Spanisch? ___", "answer": "va a"}, {"sentence": "Wie heißt „wir werden (gleich)“ auf Spanisch? ___", "answer": "vamos a"}, {"sentence": "Wie heißt „sie werden (gleich)“ auf Spanisch? ___", "answer": "van a"}]},
{"skillId": "es.a2.hacer-planes", "explanation": "Wiederhole in Ruhe: Vokabular: Pläne machen. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿Te ___ ir al cine el viernes?", "answer": "apetece"}, {"sentence": "¿A qué hora ___ el sábado?", "answer": "quedamos"}, {"sentence": "Lo siento, no ___ el domingo.", "answer": "puedo"}, {"sentence": "Wie heißt „Hast du Lust auf...?“ auf Spanisch? ___", "answer": "¿Te apetece...?"}, {"sentence": "Wie heißt „sich verabreden“ auf Spanisch? ___", "answer": "quedar"}, {"sentence": "Wie heißt „sehr gerne“ auf Spanisch? ___", "answer": "con mucho gusto"}, {"sentence": "Wie heißt „es tut mir leid, ich kann nicht“ auf Spanisch? ___", "answer": "lo siento, no puedo"}, {"sentence": "Wie heißt „vielleicht“ auf Spanisch? ___", "answer": "quizás"}]},
{"skillId": "es.a2.hay-que", "explanation": "Wiederhole in Ruhe: Expresiones impersonales (hay que, es necesario). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Hay ___ estudiar mucho para el examen.", "answer": "que"}, {"sentence": "___ necesario dormir ocho horas.", "answer": "Es"}, {"sentence": "Hay que ___ (comer) verduras todos los días.", "answer": "comer"}, {"sentence": "Wie heißt „man muss (unpersönlich)“ auf Spanisch? ___", "answer": "hay que"}, {"sentence": "Wie heißt „es ist notwendig“ auf Spanisch? ___", "answer": "es necesario"}, {"sentence": "Wie heißt „lernen, studieren“ auf Spanisch? ___", "answer": "estudiar"}, {"sentence": "Wie heißt „schlafen“ auf Spanisch? ___", "answer": "dormir"}, {"sentence": "Wie heißt „Gemüse“ auf Spanisch? ___", "answer": "verduras"}]},
{"skillId": "es.a2.medico", "explanation": "Wiederhole in Ruhe: Vokabular: der Arztbesuch. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Me ___ la garganta desde ayer.", "answer": "duele"}, {"sentence": "Tengo ___ y necesito descansar.", "answer": "fiebre"}, {"sentence": "Necesito una ___ con el médico.", "answer": "cita"}, {"sentence": "Wie heißt „mir tut weh / mir tun weh“ auf Spanisch? ___", "answer": "me duele / me duelen"}, {"sentence": "Wie heißt „der Kopf“ auf Spanisch? ___", "answer": "la cabeza"}, {"sentence": "Wie heißt „der Hals“ auf Spanisch? ___", "answer": "la garganta"}, {"sentence": "Wie heißt „Fieber haben“ auf Spanisch? ___", "answer": "tener fiebre"}, {"sentence": "Wie heißt „ein Termin“ auf Spanisch? ___", "answer": "una cita"}]},
{"skillId": "es.a2.por-telefono", "explanation": "Wiederhole in Ruhe: Vokabular: am Telefon sprechen. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿Puedo ___ con el señor García?", "answer": "hablar"}, {"sentence": "Lo siento, no está. ¿Quiere dejar un ___?", "answer": "mensaje"}, {"sentence": "Un ___, por favor, le paso con ella.", "answer": "momento"}, {"sentence": "Wie heißt „Hallo? (am Telefon)“ auf Spanisch? ___", "answer": "¿Diga? / ¿Dígame?"}, {"sentence": "Wie heißt „anrufen“ auf Spanisch? ___", "answer": "llamar"}, {"sentence": "Wie heißt „auflegen“ auf Spanisch? ___", "answer": "colgar"}, {"sentence": "Wie heißt „die Nachricht“ auf Spanisch? ___", "answer": "el mensaje"}, {"sentence": "Wie heißt „die Nummer“ auf Spanisch? ___", "answer": "el número"}]},
{"skillId": "es.a2.posicion-adjetivos", "explanation": "Wiederhole in Ruhe: Posición de los adjetivos. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Tengo un coche ___ (rojo).", "answer": "rojo"}, {"sentence": "Es un ___ amigo (langjährig, vor dem Substantiv verkürzt aus grande).", "answer": "gran"}, {"sentence": "Mi abuelo es un amigo ___ (viejo, nach dem Substantiv = alt an Jahren).", "answer": "viejo"}, {"sentence": "Wie heißt „das rote Auto“ auf Spanisch? ___", "answer": "el coche rojo"}, {"sentence": "Wie heißt „ein alter Freund (an Jahren)“ auf Spanisch? ___", "answer": "un amigo viejo"}, {"sentence": "Wie heißt „ein langjähriger Freund“ auf Spanisch? ___", "answer": "un viejo amigo"}, {"sentence": "Wie heißt „ein großartiger Mann“ auf Spanisch? ___", "answer": "un gran hombre"}, {"sentence": "Wie heißt „ein großes Haus“ auf Spanisch? ___", "answer": "una casa grande"}]},
{"skillId": "es.a2.preposiciones-lugar-tiempo", "explanation": "Wiederhole in Ruhe: Präpositionen: Ort und Zeit (en, a, de, para, con, sobre, durante). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Este regalo es ___ ti.", "answer": "para"}, {"sentence": "Vamos ___ cine el sábado.", "answer": "al"}, {"sentence": "La reunión es ___ las tres.", "answer": "a"}, {"sentence": "Wie heißt „in / an“ auf Spanisch? ___", "answer": "en"}, {"sentence": "Wie heißt „zu / um“ auf Spanisch? ___", "answer": "a"}, {"sentence": "Wie heißt „von / aus“ auf Spanisch? ___", "answer": "de"}, {"sentence": "Wie heißt „für“ auf Spanisch? ___", "answer": "para"}, {"sentence": "Wie heißt „mit“ auf Spanisch? ___", "answer": "con"}]},
{"skillId": "es.a2.preterito-indefinido", "explanation": "Wiederhole in Ruhe: Pretérito indefinido (pasado simple, regelmäßige Formen). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Ayer yo ___ (hablar) con mi profesora.", "answer": "hablé"}, {"sentence": "Ella ___ (comer) una manzana.", "answer": "comió"}, {"sentence": "Nosotros ___ (vivir) en Madrid dos años.", "answer": "vivimos"}, {"sentence": "Wie heißt „ich sprach“ auf Spanisch? ___", "answer": "hablé"}, {"sentence": "Wie heißt „du aßt“ auf Spanisch? ___", "answer": "comiste"}, {"sentence": "Wie heißt „er/sie/es lebte“ auf Spanisch? ___", "answer": "vivió"}, {"sentence": "Wie heißt „wir aßen“ auf Spanisch? ___", "answer": "comimos"}, {"sentence": "Wie heißt „sie sprachen“ auf Spanisch? ___", "answer": "hablaron"}]},
{"skillId": "es.a2.problemas-cotidianos", "explanation": "Wiederhole in Ruhe: Vokabular: Alltagsprobleme. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Mi teléfono está ___, no funciona.", "answer": "roto"}, {"sentence": "He ___ las llaves de casa.", "answer": "perdido"}, {"sentence": "¿Me puede ___, por favor? Tengo un problema.", "answer": "ayudar"}, {"sentence": "Wie heißt „es ist kaputt“ auf Spanisch? ___", "answer": "está roto/a"}, {"sentence": "Wie heißt „es funktioniert nicht“ auf Spanisch? ___", "answer": "no funciona"}, {"sentence": "Wie heißt „verlieren“ auf Spanisch? ___", "answer": "perder"}, {"sentence": "Wie heißt „die Schlüssel“ auf Spanisch? ___", "answer": "las llaves"}, {"sentence": "Wie heißt „vergessen“ auf Spanisch? ___", "answer": "olvidar"}]},
{"skillId": "es.a2.pronombres-directos-indirectos", "explanation": "Wiederhole in Ruhe: Pronombres de objeto directo e indirecto (lo/la/los/las, le/les). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Compro el libro. → ___ compro.", "answer": "Lo"}, {"sentence": "Escribo una carta a mi madre. → ___ escribo una carta.", "answer": "le"}, {"sentence": "Quiero comprar___ (el regalo, angehängt).", "answer": "lo"}, {"sentence": "Wie heißt „ihn/es (Akkusativ, maskulin)“ auf Spanisch? ___", "answer": "lo"}, {"sentence": "Wie heißt „sie/es (Akkusativ, feminin)“ auf Spanisch? ___", "answer": "la"}, {"sentence": "Wie heißt „sie (Akkusativ, Plural maskulin)“ auf Spanisch? ___", "answer": "los"}, {"sentence": "Wie heißt „sie (Akkusativ, Plural feminin)“ auf Spanisch? ___", "answer": "las"}, {"sentence": "Wie heißt „ihm/ihr (Dativ)“ auf Spanisch? ___", "answer": "le"}]},
{"skillId": "es.a2.transporte-direcciones", "explanation": "Wiederhole in Ruhe: Vokabular: Verkehrsmittel und Wegbeschreibungen. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿Dónde está la ___ de autobús?", "answer": "parada"}, {"sentence": "Gira ___ la derecha en la próxima calle.", "answer": "a"}, {"sentence": "El tren sale de la ___ central.", "answer": "estación"}, {"sentence": "Wie heißt „der Zug“ auf Spanisch? ___", "answer": "el tren"}, {"sentence": "Wie heißt „der Bus“ auf Spanisch? ___", "answer": "el autobús"}, {"sentence": "Wie heißt „die U-Bahn“ auf Spanisch? ___", "answer": "el metro"}, {"sentence": "Wie heißt „der Bahnhof“ auf Spanisch? ___", "answer": "la estación"}, {"sentence": "Wie heißt „die Haltestelle“ auf Spanisch? ___", "answer": "la parada"}]},
{"skillId": "es.a2.verbos-modales", "explanation": "Wiederhole in Ruhe: Perífrasis modales (poder, deber, querer + infinitivo). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Yo ___ hablar español un poco.", "answer": "puedo"}, {"sentence": "Tú ___ estudiar más para el examen.", "answer": "debes"}, {"sentence": "Nosotros ___ ir al cine esta noche.", "answer": "queremos"}, {"sentence": "Wie heißt „können“ auf Spanisch? ___", "answer": "poder"}, {"sentence": "Wie heißt „müssen, sollen“ auf Spanisch? ___", "answer": "deber"}, {"sentence": "Wie heißt „wollen, möchten“ auf Spanisch? ___", "answer": "querer"}, {"sentence": "Wie heißt „ich kann“ auf Spanisch? ___", "answer": "puedo"}, {"sentence": "Wie heißt „ich muss“ auf Spanisch? ___", "answer": "debo"}]},
{"skillId": "es.b1.colocacion-pronombres", "explanation": "Wiederhole in Ruhe: Position der unbetonten Objektpronomen (lo, la, le, se) und Enklise. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Quiero comprar el regalo. ___ compro mañana.", "answer": "Lo"}, {"sentence": "Le doy el regalo a María. → ___ doy.", "answer": "Se lo"}, {"sentence": "Wie heißt „ihn / sie, es (direktes Objektpronomen)“ auf Spanisch? ___", "answer": "lo / la"}, {"sentence": "Wie heißt „ihm, ihr / ihnen (indirektes Objektpronomen)“ auf Spanisch? ___", "answer": "le / les"}, {"sentence": "Wie heißt „ersetzt le/les vor lo/la/los/las“ auf Spanisch? ___", "answer": "se"}, {"sentence": "Wie heißt „sagen“ auf Spanisch? ___", "answer": "decir"}, {"sentence": "Wie heißt „wollen“ auf Spanisch? ___", "answer": "querer"}, {"sentence": "Wie heißt „das Geschenk“ auf Spanisch? ___", "answer": "el regalo"}]},
{"skillId": "es.b1.condicional-simple", "explanation": "Wiederhole in Ruhe: Condicional simple: Bildung, unregelmäßige Stämme und Höflichkeitsgebrauch. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Me ___ una habitación tranquila. (gustar)", "answer": "gustaría"}, {"sentence": "¿___ ayudarme, por favor? (poder)", "answer": "Podrías"}, {"sentence": "Wie heißt „würde gefallen / hätte gerne (condicional von gustar)“ auf Spanisch? ___", "answer": "gustaría"}, {"sentence": "Wie heißt „hätte (condicional von tener)“ auf Spanisch? ___", "answer": "tendría"}, {"sentence": "Wie heißt „könnte (condicional von poder)“ auf Spanisch? ___", "answer": "podría"}, {"sentence": "Wie heißt „würde sagen (condicional von decir)“ auf Spanisch? ___", "answer": "diría"}, {"sentence": "Wie heißt „würde machen (condicional von hacer)“ auf Spanisch? ___", "answer": "haría"}, {"sentence": "Wie heißt „würde wissen (condicional von saber)“ auf Spanisch? ___", "answer": "sabría"}]},
{"skillId": "es.b1.conjunciones-tiempo", "explanation": "Wiederhole in Ruhe: Temporale Konjunktionen (cuando, mientras, en cuanto, tan pronto como) mit Subjuntivo bei Zukunftsbezug. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Cuando ___ a casa, ceno.", "answer": "llego"}, {"sentence": "Cuando ___ a casa, cenaré.", "answer": "llegue"}, {"sentence": "Wie heißt „wenn / als“ auf Spanisch? ___", "answer": "cuando"}, {"sentence": "Wie heißt „während / solange“ auf Spanisch? ___", "answer": "mientras"}, {"sentence": "Wie heißt „sobald“ auf Spanisch? ___", "answer": "en cuanto"}, {"sentence": "Wie heißt „sobald wie möglich“ auf Spanisch? ___", "answer": "tan pronto como"}, {"sentence": "Wie heißt „ankommen“ auf Spanisch? ___", "answer": "llegar"}, {"sentence": "Wie heißt „zu Abend essen“ auf Spanisch? ___", "answer": "cenar"}]},
{"skillId": "es.b1.desde-hace-durante", "explanation": "Wiederhole in Ruhe: Desde, desde hace und durante: Zeitpunkt vs. Dauer. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Vivo aquí ___ tres años.", "answer": "desde hace"}, {"sentence": "Trabajo en esta empresa ___ 2020.", "answer": "desde"}, {"sentence": "Viví en Roma ___ tres años, pero ya no vivo allí.", "answer": "durante"}, {"sentence": "Wie heißt „seit (fester Zeitpunkt)“ auf Spanisch? ___", "answer": "desde"}, {"sentence": "Wie heißt „seit (Dauer, die bis jetzt andauert) + Presente“ auf Spanisch? ___", "answer": "desde hace"}, {"sentence": "Wie heißt „während, für (Zeitspanne als Ganzes, jede Zeitform)“ auf Spanisch? ___", "answer": "durante"}, {"sentence": "Wie heißt „wohnen, leben“ auf Spanisch? ___", "answer": "vivir"}, {"sentence": "Wie heißt „arbeiten“ auf Spanisch? ___", "answer": "trabajar"}]},
{"skillId": "es.b1.futuro-simple", "explanation": "Wiederhole in Ruhe: Futuro simple (Bildung und unregelmäßige Stämme). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Mañana ___ todo el día. (trabajar)", "answer": "trabajaré"}, {"sentence": "El año que viene, ellos ___ un nuevo coche. (tener)", "answer": "tendrán"}, {"sentence": "Wie heißt „morgen“ auf Spanisch? ___", "answer": "mañana"}, {"sentence": "Wie heißt „ich werde arbeiten“ auf Spanisch? ___", "answer": "trabajaré"}, {"sentence": "Wie heißt „sie werden haben“ auf Spanisch? ___", "answer": "tendrán"}, {"sentence": "Wie heißt „ich werde kommen“ auf Spanisch? ___", "answer": "vendré"}, {"sentence": "Wie heißt „ich werde machen“ auf Spanisch? ___", "answer": "haré"}, {"sentence": "Wie heißt „ich werde sagen“ auf Spanisch? ___", "answer": "diré"}]},
{"skillId": "es.b1.imperfecto-indefinido", "explanation": "Wiederhole in Ruhe: Pretérito imperfecto vs. pretérito indefinido (Aspekt in der Vergangenheit). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Cuando ___ niño, vivía en Madrid.", "answer": "era"}, {"sentence": "Ayer ___ al cine con mis amigos.", "answer": "fui"}, {"sentence": "Wie heißt „war (Zustand, imperfecto von ser)“ auf Spanisch? ___", "answer": "era"}, {"sentence": "Wie heißt „ging / war (indefinido von ir/ser)“ auf Spanisch? ___", "answer": "fui"}, {"sentence": "Wie heißt „hatte (imperfecto)“ auf Spanisch? ___", "answer": "tenía"}, {"sentence": "Wie heißt „kam an (indefinido)“ auf Spanisch? ___", "answer": "llegué"}, {"sentence": "Wie heißt „während“ auf Spanisch? ___", "answer": "mientras"}, {"sentence": "Wie heißt „immer“ auf Spanisch? ___", "answer": "siempre"}]},
{"skillId": "es.b1.negaciones-avanzadas", "explanation": "Wiederhole in Ruhe: Erweiterte Verneinung: nunca, nada, nadie, ninguno, tampoco (doppelte Verneinung). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "No he visto a ___ en la fiesta.", "answer": "nadie"}, {"sentence": "___ he estado en Japón.", "answer": "Nunca"}, {"sentence": "No tengo ___ problema con eso.", "answer": "ningún"}, {"sentence": "Wie heißt „nie, niemals“ auf Spanisch? ___", "answer": "nunca / jamás"}, {"sentence": "Wie heißt „nichts“ auf Spanisch? ___", "answer": "nada"}, {"sentence": "Wie heißt „niemand“ auf Spanisch? ___", "answer": "nadie"}, {"sentence": "Wie heißt „kein, keiner (passt sich in Genus und Numerus an)“ auf Spanisch? ___", "answer": "ninguno / ninguna"}, {"sentence": "Wie heißt „auch nicht“ auf Spanisch? ___", "answer": "tampoco"}]},
{"skillId": "es.b1.oraciones-subordinadas", "explanation": "Wiederhole in Ruhe: Subordination (porque, aunque, cuando) und Einführung in den Subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Me quedo en casa ___ estoy enfermo.", "answer": "porque"}, {"sentence": "Aunque ___, salgo.", "answer": "llueva"}, {"sentence": "Wie heißt „weil“ auf Spanisch? ___", "answer": "porque"}, {"sentence": "Wie heißt „obwohl / auch wenn“ auf Spanisch? ___", "answer": "aunque"}, {"sentence": "Wie heißt „wenn / als“ auf Spanisch? ___", "answer": "cuando"}, {"sentence": "Wie heißt „dass“ auf Spanisch? ___", "answer": "que"}, {"sentence": "Wie heißt „dass er/sie/es sei / dass er/sie/es spreche (Subjuntivo)“ auf Spanisch? ___", "answer": "que esté / que hable"}, {"sentence": "Wie heißt „krank“ auf Spanisch? ___", "answer": "enfermo"}]},
{"skillId": "es.b1.pedir-una-compensacion", "explanation": "Wiederhole in Ruhe: Subjuntivo nach Erwartungsausdrücken (espero que, es justo que). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Espero que me ___ el dinero del vuelo cancelado. (devolver, subjuntivo)", "answer": "devuelvan"}, {"sentence": "Es justo que la empresa ___ responsabilidad. (asumir, subjuntivo)", "answer": "asuma"}, {"sentence": "Wie heißt „ich hoffe, dass“ auf Spanisch? ___", "answer": "espero que"}, {"sentence": "Wie heißt „es ist gerecht, dass“ auf Spanisch? ___", "answer": "es justo que"}, {"sentence": "Wie heißt „die Entschädigung“ auf Spanisch? ___", "answer": "la compensación"}, {"sentence": "Wie heißt „die Entschädigung (formeller, z. B. Versicherung)“ auf Spanisch? ___", "answer": "la indemnización"}, {"sentence": "Wie heißt „zurückgeben“ auf Spanisch? ___", "answer": "devolver"}, {"sentence": "Wie heißt „die Verantwortung übernehmen“ auf Spanisch? ___", "answer": "asumir la responsabilidad"}]},
{"skillId": "es.b1.pronombres-indefinidos", "explanation": "Wiederhole in Ruhe: Pronombres indefinidos: alguien, algo, nadie, nada, alguno, ninguno. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¿Hay ___ en la cocina?", "answer": "alguien"}, {"sentence": "No hay ___ solución para este problema.", "answer": "ninguna"}, {"sentence": "¿Necesitas ___ más antes de salir?", "answer": "algo"}, {"sentence": "Wie heißt „jemand (unveränderlich, für Personen)“ auf Spanisch? ___", "answer": "alguien"}, {"sentence": "Wie heißt „niemand (unveränderlich, für Personen)“ auf Spanisch? ___", "answer": "nadie"}, {"sentence": "Wie heißt „etwas (unveränderlich, für Sachen)“ auf Spanisch? ___", "answer": "algo"}, {"sentence": "Wie heißt „nichts (unveränderlich, für Sachen)“ auf Spanisch? ___", "answer": "nada"}, {"sentence": "Wie heißt „einige, mancher/manche (passt sich an)“ auf Spanisch? ___", "answer": "alguno / alguna / algunos / algunas"}]},
{"skillId": "es.b1.quejarse-en-el-hotel", "explanation": "Wiederhole in Ruhe: Pretérito imperfecto de subjuntivo nach si und ojalá (Höflichkeit und Hypothese). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Si la ducha ___, estaría más contento.", "answer": "funcionara"}, {"sentence": "Ojalá ___ una habitación más tranquila.", "answer": "tuviera"}, {"sentence": "Wie heißt „wenn, falls“ auf Spanisch? ___", "answer": "si"}, {"sentence": "Wie heißt „ich wünschte, hoffentlich“ auf Spanisch? ___", "answer": "ojalá"}, {"sentence": "Wie heißt „wäre (pretérito imperfecto de subjuntivo von ser)“ auf Spanisch? ___", "answer": "fuera / fuese"}, {"sentence": "Wie heißt „könnte (pretérito imperfecto de subjuntivo von poder)“ auf Spanisch? ___", "answer": "pudiera / pudiese"}, {"sentence": "Wie heißt „gäbe (pretérito imperfecto de subjuntivo von haber)“ auf Spanisch? ___", "answer": "hubiera / hubiese"}, {"sentence": "Wie heißt „die Rezeption“ auf Spanisch? ___", "answer": "la recepción"}]},
{"skillId": "es.b1.resolver-una-queja-en-el-hotel", "explanation": "Wiederhole in Ruhe: Pretérito perfecto compuesto vs. estar + participio (Vorgang vs. Zustand). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "El hotel ya ___ resuelto el problema de la ducha. (haber, presente)", "answer": "ha"}, {"sentence": "Ahora la queja ___ resuelta. (estar, Zustand)", "answer": "está"}, {"sentence": "Wie heißt „sie haben gelöst (Vorgang)“ auf Spanisch? ___", "answer": "han resuelto"}, {"sentence": "Wie heißt „ist gelöst (Zustand)“ auf Spanisch? ___", "answer": "está resuelto / resuelta"}, {"sentence": "Wie heißt „lösen“ auf Spanisch? ___", "answer": "solucionar"}, {"sentence": "Wie heißt „schon, bereits“ auf Spanisch? ___", "answer": "ya"}, {"sentence": "Wie heißt „endlich, schließlich“ auf Spanisch? ___", "answer": "finalmente"}, {"sentence": "Wie heißt „die Beschwerde“ auf Spanisch? ___", "answer": "la queja"}]},
{"skillId": "es.b1.trabajo", "explanation": "Wiederhole in Ruhe: Wortschatz Berufsleben + ser (dauerhafte Berufsangabe) vs. estar (temporärer Arbeitszustand). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ ingeniera desde hace cinco años. (ser)", "answer": "Soy"}, {"sentence": "Mi hermano ___ en paro desde marzo.", "answer": "está"}, {"sentence": "Wie heißt „der Lebenslauf“ auf Spanisch? ___", "answer": "el currículum"}, {"sentence": "Wie heißt „das Vorstellungsgespräch“ auf Spanisch? ___", "answer": "la entrevista de trabajo"}, {"sentence": "Wie heißt „der Arbeitsvertrag“ auf Spanisch? ___", "answer": "el contrato"}, {"sentence": "Wie heißt „das Gehalt“ auf Spanisch? ___", "answer": "el sueldo"}, {"sentence": "Wie heißt „arbeitslos sein“ auf Spanisch? ___", "answer": "estar en paro"}, {"sentence": "Wie heißt „krankgeschrieben sein“ auf Spanisch? ___", "answer": "estar de baja"}]},
{"skillId": "es.b2.causa-consecuencia", "explanation": "Wiederhole in Ruhe: Conectores de causa y consecuencia. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Me quedo en casa ___ estoy enfermo.", "answer": "porque"}, {"sentence": "Está lloviendo, ___ voy a llevar un paraguas.", "answer": "por eso"}, {"sentence": "Wie heißt „weil“ auf Spanisch? ___", "answer": "porque"}, {"sentence": "Wie heißt „da (ja) / zumal“ auf Spanisch? ___", "answer": "ya que"}, {"sentence": "Wie heißt „deshalb / also (formell)“ auf Spanisch? ___", "answer": "por tanto"}, {"sentence": "Wie heißt „deshalb / darum (alltäglich)“ auf Spanisch? ___", "answer": "por eso"}, {"sentence": "Wie heißt „da / angesichts dessen, dass“ auf Spanisch? ___", "answer": "puesto que"}, {"sentence": "Wie heißt „der Regenschirm“ auf Spanisch? ___", "answer": "paraguas"}]},
{"skillId": "es.b2.condicional-compuesto", "explanation": "Wiederhole in Ruhe: Condicional compuesto (haber + participio). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Yo ___ estudiado más, si hubiera tenido tiempo.", "answer": "habría"}, {"sentence": "Si hubiera estudiado más, ___ aprobado el examen.", "answer": "habría"}, {"sentence": "Wie heißt „ich hätte gesprochen“ auf Spanisch? ___", "answer": "habría hablado"}, {"sentence": "Wie heißt „ich hätte studiert/gelernt“ auf Spanisch? ___", "answer": "habría estudiado"}, {"sentence": "Wie heißt „ich hätte bestanden“ auf Spanisch? ___", "answer": "habría aprobado"}, {"sentence": "Wie heißt „wenn ich gehabt hätte“ auf Spanisch? ___", "answer": "si hubiera tenido"}, {"sentence": "Wie heißt „die Zeit“ auf Spanisch? ___", "answer": "tiempo"}, {"sentence": "Wie heißt „die Prüfung“ auf Spanisch? ___", "answer": "examen"}]},
{"skillId": "es.b2.conectores-logicos", "explanation": "Wiederhole in Ruhe: Conectores lógicos de contraste y concesión. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Estudié mucho; ___, suspendí el examen. (trotzdem, eigener Satz)", "answer": "sin embargo"}, {"sentence": "___ del tráfico, llegamos a tiempo. (trotz + Substantiv)", "answer": "A pesar"}, {"sentence": "Wie heißt „trotzdem, dennoch“ auf Spanisch? ___", "answer": "sin embargo"}, {"sentence": "Wie heißt „trotzdem, dennoch (formeller)“ auf Spanisch? ___", "answer": "no obstante"}, {"sentence": "Wie heißt „trotz“ auf Spanisch? ___", "answer": "a pesar de"}, {"sentence": "Wie heißt „obwohl, auch wenn“ auf Spanisch? ___", "answer": "aunque"}, {"sentence": "Wie heißt „trotz (Synonym zu a pesar de)“ auf Spanisch? ___", "answer": "pese a"}, {"sentence": "Wie heißt „dennoch, alles in allem“ auf Spanisch? ___", "answer": "con todo"}]},
{"skillId": "es.b2.gerundio", "explanation": "Wiederhole in Ruhe: Gerundio (estar + gerundio). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Estoy ___ (leer) un libro muy interesante.", "answer": "leyendo"}, {"sentence": "Hablar → ___", "answer": "hablando"}, {"sentence": "Wie heißt „sprechend (Gerundio von hablar)“ auf Spanisch? ___", "answer": "hablando"}, {"sentence": "Wie heißt „essend (Gerundio von comer)“ auf Spanisch? ___", "answer": "comiendo"}, {"sentence": "Wie heißt „lesend (Gerundio von leer, unregelmäßig)“ auf Spanisch? ___", "answer": "leyendo"}, {"sentence": "Wie heißt „schlafend (Gerundio von dormir, mit Vokalwechsel)“ auf Spanisch? ___", "answer": "durmiendo"}, {"sentence": "Wie heißt „bittend/bestellend (Gerundio von pedir, mit Vokalwechsel)“ auf Spanisch? ___", "answer": "pidiendo"}, {"sentence": "Wie heißt „gerade etwas tun (Verlaufsform)“ auf Spanisch? ___", "answer": "estar + gerundio"}]},
{"skillId": "es.b2.medio-ambiente", "explanation": "Wiederhole in Ruhe: Vocabulario: medio ambiente y sociedad. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Debemos reducir la ___ del aire en las ciudades. (die Verschmutzung)", "answer": "contaminación"}, {"sentence": "Es importante ___ el vidrio, el papel y el plástico. (recyceln, Infinitiv)", "answer": "reciclar"}, {"sentence": "Wie heißt „der Klimawandel“ auf Spanisch? ___", "answer": "el cambio climático"}, {"sentence": "Wie heißt „die Verschmutzung“ auf Spanisch? ___", "answer": "la contaminación"}, {"sentence": "Wie heißt „das Recycling“ auf Spanisch? ___", "answer": "el reciclaje"}, {"sentence": "Wie heißt „recyceln“ auf Spanisch? ___", "answer": "reciclar"}, {"sentence": "Wie heißt „die Nachhaltigkeit“ auf Spanisch? ___", "answer": "la sostenibilidad"}, {"sentence": "Wie heißt „nachhaltig“ auf Spanisch? ___", "answer": "sostenible"}]},
{"skillId": "es.b2.pluscuamperfecto", "explanation": "Wiederhole in Ruhe: Pretérito pluscuamperfecto. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Cuando llegué, ella ya ___ salido.", "answer": "había"}, {"sentence": "Nosotros ya ___ cenado cuando él llamó.", "answer": "habíamos"}, {"sentence": "Wie heißt „ich hatte gesprochen“ auf Spanisch? ___", "answer": "había hablado"}, {"sentence": "Wie heißt „ich/er/sie war gegangen“ auf Spanisch? ___", "answer": "había salido"}, {"sentence": "Wie heißt „wir hatten zu Abend gegessen“ auf Spanisch? ___", "answer": "habíamos cenado"}, {"sentence": "Wie heißt „sie hatten gegessen“ auf Spanisch? ___", "answer": "habían comido"}, {"sentence": "Wie heißt „schon“ auf Spanisch? ___", "answer": "ya"}, {"sentence": "Wie heißt „als / wenn“ auf Spanisch? ___", "answer": "cuando"}]},
{"skillId": "es.b2.pronombres-demostrativos", "explanation": "Wiederhole in Ruhe: Pronombres demostrativos (este, ese, aquel). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ libro que tengo en la mano es muy interesante.", "answer": "Este"}, {"sentence": "___ montaña a lo lejos es muy alta.", "answer": "Aquella"}, {"sentence": "Wie heißt „dieser/diese (nah beim Sprecher)“ auf Spanisch? ___", "answer": "este / esta"}, {"sentence": "Wie heißt „dieser/diese (nah beim Angesprochenen)“ auf Spanisch? ___", "answer": "ese / esa"}, {"sentence": "Wie heißt „jener/jene (weite Distanz)“ auf Spanisch? ___", "answer": "aquel / aquella"}, {"sentence": "Wie heißt „dies (neutral, beim Sprecher)“ auf Spanisch? ___", "answer": "esto"}, {"sentence": "Wie heißt „das (neutral, beim Angesprochenen)“ auf Spanisch? ___", "answer": "eso"}, {"sentence": "Wie heißt „jenes (neutral, weite Distanz)“ auf Spanisch? ___", "answer": "aquello"}]},
{"skillId": "es.b2.pronombres-posesivos-tonicos", "explanation": "Wiederhole in Ruhe: Pronombres posesivos tónicos (el mío, el tuyo...). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Este coche es ___. (mío — substantivisch mit Artikel)", "answer": "el mío"}, {"sentence": "Esta casa no es tuya, es ___. (mía — substantivisch mit Artikel)", "answer": "la mía"}, {"sentence": "Wie heißt „meiner / meine (substantivisch)“ auf Spanisch? ___", "answer": "el mío / la mía"}, {"sentence": "Wie heißt „deiner / deine (substantivisch)“ auf Spanisch? ___", "answer": "el tuyo / la tuya"}, {"sentence": "Wie heißt „seiner/ihrer / seine/ihre (substantivisch, mehrdeutig)“ auf Spanisch? ___", "answer": "el suyo / la suya"}, {"sentence": "Wie heißt „unserer / unsere (substantivisch)“ auf Spanisch? ___", "answer": "el nuestro / la nuestra"}, {"sentence": "Wie heißt „eurer / eure (substantivisch)“ auf Spanisch? ___", "answer": "el vuestro / la vuestra"}, {"sentence": "Wie heißt „meine (Plural, substantivisch)“ auf Spanisch? ___", "answer": "los míos / las mías"}]},
{"skillId": "es.b2.pronombres-relativos", "explanation": "Wiederhole in Ruhe: Pronombres relativos (que, quien, cuyo, donde). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "El libro ___ leí es muy interesante.", "answer": "que"}, {"sentence": "La persona con ___ hablé es mi profesora.", "answer": "quien"}, {"sentence": "Wie heißt „der/die/das (universell, Subjekt & Objekt)“ auf Spanisch? ___", "answer": "que"}, {"sentence": "Wie heißt „wer/den/dem (nur Personen, nach Präposition)“ auf Spanisch? ___", "answer": "quien / quienes"}, {"sentence": "Wie heißt „dessen/deren (kongruiert mit dem Besessenen)“ auf Spanisch? ___", "answer": "cuyo / cuya / cuyos / cuyas"}, {"sentence": "Wie heißt „wo“ auf Spanisch? ___", "answer": "donde"}, {"sentence": "Wie heißt „welcher/welche (formelle Variante)“ auf Spanisch? ___", "answer": "el cual / la cual"}, {"sentence": "Wie heißt „mit dem/der“ auf Spanisch? ___", "answer": "con quien"}]},
{"skillId": "es.b2.voz-pasiva", "explanation": "Wiederhole in Ruhe: Voz pasiva (ser + participio). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "El almuerzo ___ preparado por el cocinero.", "answer": "es"}, {"sentence": "La carta es ___ (escribir).", "answer": "escrita"}, {"sentence": "Wie heißt „wird gebaut“ auf Spanisch? ___", "answer": "es construida"}, {"sentence": "Wie heißt „wurde gebaut“ auf Spanisch? ___", "answer": "fue construida"}, {"sentence": "Wie heißt „wird gebaut werden“ auf Spanisch? ___", "answer": "será construida"}, {"sentence": "Wie heißt „gelesen (maskulin)“ auf Spanisch? ___", "answer": "leído"}, {"sentence": "Wie heißt „gelesen (feminin)“ auf Spanisch? ___", "answer": "leída"}, {"sentence": "Wie heißt „von (Agent im Passiv)“ auf Spanisch? ___", "answer": "por"}]},
{"skillId": "es.c1.espanol-de-negocios", "explanation": "Wiederhole in Ruhe: Registro profesional y fórmulas de negocios. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___ (Estimados señores): les escribo en relación con su oferta.", "answer": "Estimados señores"}, {"sentence": "Quedamos a la ___ (espera) de su respuesta.", "answer": "espera"}, {"sentence": "Wie heißt „sehr geehrte Damen und Herren“ auf Spanisch? ___", "answer": "estimados señores"}, {"sentence": "Wie heißt „auf etwas warten (formell)“ auf Spanisch? ___", "answer": "quedar a la espera de"}, {"sentence": "Wie heißt „zu einer Einigung kommen“ auf Spanisch? ___", "answer": "llegar a un acuerdo"}, {"sentence": "Wie heißt „der Kostenvoranschlag, das Budget“ auf Spanisch? ___", "answer": "el presupuesto"}, {"sentence": "Wie heißt „im Anhang, beigefügt“ auf Spanisch? ___", "answer": "adjunto"}, {"sentence": "Wie heißt „mit freundlichen Grüßen“ auf Spanisch? ___", "answer": "reciba un cordial saludo"}]},
{"skillId": "es.c1.estilo-indirecto", "explanation": "Wiederhole in Ruhe: Estilo indirecto (concordancia de tiempos). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "María dijo: \"Estoy cansada.\" → María dijo que ___ cansada.", "answer": "estaba"}, {"sentence": "Juan dijo: \"Iré mañana.\" → Juan dijo que ___ al día siguiente.", "answer": "iría"}, {"sentence": "Wie heißt „indirekte Rede“ auf Spanisch? ___", "answer": "estilo indirecto"}, {"sentence": "Wie heißt „Zeitenfolge“ auf Spanisch? ___", "answer": "concordancia de tiempos"}, {"sentence": "Wie heißt „am folgenden Tag“ auf Spanisch? ___", "answer": "al día siguiente"}, {"sentence": "Wie heißt „am Vortag“ auf Spanisch? ___", "answer": "el día anterior"}, {"sentence": "Wie heißt „er/sie sagte, dass“ auf Spanisch? ___", "answer": "dijo que"}, {"sentence": "Wie heißt „hatte beendet (Plusquamperfekt)“ auf Spanisch? ___", "answer": "había terminado"}]},
{"skillId": "es.c1.expresiones-idiomaticas", "explanation": "Wiederhole in Ruhe: Expresiones idiomáticas. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Ayer en la reunión metí la ___ y ofendí a mi jefe sin querer.", "answer": "pata"}, {"sentence": "No me tomes el ___, sé que estás bromeando.", "answer": "pelo"}, {"sentence": "Wie heißt „einen Fehler machen, ins Fettnäpfchen treten“ auf Spanisch? ___", "answer": "meter la pata"}, {"sentence": "Wie heißt „jemanden veräppeln, necken“ auf Spanisch? ___", "answer": "tomar el pelo"}, {"sentence": "Wie heißt „geistesabwesend sein“ auf Spanisch? ___", "answer": "estar en las nubes"}, {"sentence": "Wie heißt „ein Vermögen kosten“ auf Spanisch? ___", "answer": "costar un ojo de la cara"}, {"sentence": "Wie heißt „kein Blatt vor den Mund nehmen“ auf Spanisch? ___", "answer": "no tener pelos en la lengua"}, {"sentence": "Wie heißt „vermissen“ auf Spanisch? ___", "answer": "echar de menos"}]},
{"skillId": "es.c1.futuro-perfecto", "explanation": "Wiederhole in Ruhe: El futuro perfecto (habré hablado). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Para las ocho, yo ___ (haber) terminado el informe.", "answer": "habré"}, {"sentence": "___ (haber) llegado ya — seguramente están en casa.", "answer": "Habrán"}, {"sentence": "Wie heißt „ich werde gesprochen haben“ auf Spanisch? ___", "answer": "habré hablado"}, {"sentence": "Wie heißt „er/sie wird angekommen sein“ auf Spanisch? ___", "answer": "habrá llegado"}, {"sentence": "Wie heißt „der Bericht“ auf Spanisch? ___", "answer": "el informe"}, {"sentence": "Wie heißt „sicherlich, bestimmt“ auf Spanisch? ___", "answer": "seguramente"}, {"sentence": "Wie heißt „bis dahin“ auf Spanisch? ___", "answer": "para entonces"}, {"sentence": "Wie heißt „das Partizip“ auf Spanisch? ___", "answer": "el participio"}]},
{"skillId": "es.c1.oraciones-hendidas", "explanation": "Wiederhole in Ruhe: Oraciones hendidas / enfáticas. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Lo que me gusta ___ el chocolate.", "answer": "es"}, {"sentence": "Fue Juan ___ llamó ayer.", "answer": "quien"}, {"sentence": "Wie heißt „das, was“ auf Spanisch? ___", "answer": "lo que"}, {"sentence": "Wie heißt „...war es, der (Person)“ auf Spanisch? ___", "answer": "fue... quien"}, {"sentence": "Wie heißt „es ist so, dass“ auf Spanisch? ___", "answer": "es que"}, {"sentence": "Wie heißt „Spaltsatz, Fokussierungssatz“ auf Spanisch? ___", "answer": "oración hendida"}, {"sentence": "Wie heißt „destacar, enfatizar“ auf Spanisch? ___", "answer": "hervorheben"}, {"sentence": "Wie heißt „derjenige/diejenige, der/die“ auf Spanisch? ___", "answer": "el/la que"}]},
{"skillId": "es.c1.pluscuamperfecto-subjuntivo", "explanation": "Wiederhole in Ruhe: Pretérito pluscuamperfecto de subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Si ___ (estudiar) más, habría aprobado el examen.", "answer": "hubiera estudiado"}, {"sentence": "Ojalá ___ (venir) tú a la fiesta.", "answer": "hubieras venido"}, {"sentence": "Wie heißt „ich hätte gesprochen“ auf Spanisch? ___", "answer": "hubiera hablado"}, {"sentence": "Wie heißt „ich hätte gesprochen (austauschbar)“ auf Spanisch? ___", "answer": "hubiese hablado"}, {"sentence": "Wie heißt „wenn ich gewusst hätte“ auf Spanisch? ___", "answer": "si hubiera sabido"}, {"sentence": "Wie heißt „hätte ich dich doch dabei gehabt“ auf Spanisch? ___", "answer": "ojalá hubieras venido"}, {"sentence": "Wie heißt „ich hätte bestanden (condicional perfecto)“ auf Spanisch? ___", "answer": "habría aprobado"}, {"sentence": "Wie heißt „irreal, nicht eingetreten“ auf Spanisch? ___", "answer": "irreal"}]},
{"skillId": "es.c1.subjuntivo-perfecto", "explanation": "Wiederhole in Ruhe: El pretérito perfecto de subjuntivo. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Espero que ___ (terminar) el proyecto para mañana.", "answer": "hayas terminado"}, {"sentence": "Dudo que ellos ___ (llegar) todavía.", "answer": "hayan llegado"}, {"sentence": "Wie heißt „ich habe gesprochen (subjuntivo)“ auf Spanisch? ___", "answer": "haya hablado"}, {"sentence": "Wie heißt „ich hoffe, dass du... hast“ auf Spanisch? ___", "answer": "espero que hayas..."}, {"sentence": "Wie heißt „ich freue mich, dass“ auf Spanisch? ___", "answer": "me alegro de que"}, {"sentence": "Wie heißt „noch, bereits“ auf Spanisch? ___", "answer": "todavía"}, {"sentence": "Wie heißt „bezweifeln, dass“ auf Spanisch? ___", "answer": "dudar que"}, {"sentence": "Wie heißt „Partizip“ auf Spanisch? ___", "answer": "partizip (participio)"}]},
{"skillId": "es.c1.subjuntivo-presente", "explanation": "Wiederhole in Ruhe: El modo subjuntivo (presente). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Quiero que tú ___ (venir) a la fiesta.", "answer": "vengas"}, {"sentence": "Es posible que ___ (llover) mañana.", "answer": "llueva"}, {"sentence": "Wie heißt „es ist möglich, dass (+ subjuntivo)“ auf Spanisch? ___", "answer": "es posible que"}, {"sentence": "Wie heißt „obwohl es regnet“ auf Spanisch? ___", "answer": "aunque llueva"}, {"sentence": "Wie heißt „recht haben“ auf Spanisch? ___", "answer": "tener razón"}, {"sentence": "Wie heißt „dass du kommst“ auf Spanisch? ___", "answer": "que vengas"}, {"sentence": "Wie heißt „bezweifeln, dass (+ subjuntivo)“ auf Spanisch? ___", "answer": "dudar que"}, {"sentence": "Wie heißt „hoffentlich (+ subjuntivo)“ auf Spanisch? ___", "answer": "ojalá"}]},
{"skillId": "es.c1.vocabulario-academico", "explanation": "Wiederhole in Ruhe: Léxico y registro académico. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Los resultados, ___ (por consiguiente), confirman la hipótesis inicial.", "answer": "por consiguiente"}, {"sentence": "___ (cabe destacar) que este fenómeno no se había estudiado antes.", "answer": "Cabe destacar"}, {"sentence": "Wie heißt „folglich, daher“ auf Spanisch? ___", "answer": "por consiguiente"}, {"sentence": "Wie heißt „dennoch, jedoch (formell)“ auf Spanisch? ___", "answer": "no obstante"}, {"sentence": "Wie heißt „es sei hervorzuheben, dass“ auf Spanisch? ___", "answer": "cabe destacar que"}, {"sentence": "Wie heißt „was ... betrifft“ auf Spanisch? ___", "answer": "en cuanto a"}, {"sentence": "Wie heißt „letztendlich, im Endeffekt“ auf Spanisch? ___", "answer": "en última instancia"}, {"sentence": "Wie heißt „die Hypothese“ auf Spanisch? ___", "answer": "la hipótesis"}]},
{"skillId": "es.c1.voz-pasiva-refleja", "explanation": "Wiederhole in Ruhe: Pasiva refleja (Passiv mit \"se\"). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Aquí ___ habla español e inglés. (unpersönlich, Singular-Verb)", "answer": "se"}, {"sentence": "Se ___ casas en esta calle. (venden, Plural, weil \"casas\" Plural ist)", "answer": "venden"}, {"sentence": "Wie heißt „wird verkauft / werden verkauft“ auf Spanisch? ___", "answer": "se vende / se venden"}, {"sentence": "Wie heißt „wird benötigt / gesucht“ auf Spanisch? ___", "answer": "se necesita"}, {"sentence": "Wie heißt „ist verboten“ auf Spanisch? ___", "answer": "se prohíbe"}, {"sentence": "Wie heißt „man sagt“ auf Spanisch? ___", "answer": "se dice"}, {"sentence": "Wie heißt „gesucht (Anzeigen-Formel)“ auf Spanisch? ___", "answer": "se busca"}, {"sentence": "Wie heißt „hier“ auf Spanisch? ___", "answer": "aquí"}]},
{"skillId": "es.c2.diminutivos-aumentativos", "explanation": "Wiederhole in Ruhe: Diminutivos y aumentativos (además del tamaño). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Espera un moment___, ya vengo. (Höflichkeitsdiminutiv)", "answer": "ito"}, {"sentence": "Tiene un problem___ muy grave. (Augmentativ, Intensität)", "answer": "ón"}, {"sentence": "Wie heißt „Diminutivendung (Zuneigung, Höflichkeit, Kleinheit)“ auf Spanisch? ___", "answer": "-ito / -ita"}, {"sentence": "Wie heißt „Augmentativendung (Größe, Intensität, Charakterzug)“ auf Spanisch? ___", "answer": "-ón / -ona"}, {"sentence": "Wie heißt „ein kleiner Moment (höflich)“ auf Spanisch? ___", "answer": "un momentito"}, {"sentence": "Wie heißt „Söhnchen / Töchterchen (liebevoll)“ auf Spanisch? ___", "answer": "hijito / hijita"}, {"sentence": "Wie heißt „ein riesiges Problem“ auf Spanisch? ___", "answer": "un problemón"}, {"sentence": "Wie heißt „ein Heulsuse“ auf Spanisch? ___", "answer": "un llorón / una llorona"}]},
{"skillId": "es.c2.estilo-formal", "explanation": "Wiederhole in Ruhe: Estilo formal y nominalización (registro burocrático/académico). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Se procedió a la ___ de decisiones respecto al presupuesto.", "answer": "toma"}, {"sentence": "La ___ del contrato tuvo lugar ayer por la tarde.", "answer": "firma"}, {"sentence": "Wie heißt „die Nominalisierung“ auf Spanisch? ___", "answer": "la nominalización"}, {"sentence": "Wie heißt „die Entscheidungsfindung“ auf Spanisch? ___", "answer": "la toma de decisiones"}, {"sentence": "Wie heißt „schreiten zu / vornehmen (formell)“ auf Spanisch? ___", "answer": "proceder a"}, {"sentence": "Wie heißt „das Reflexivpassiv (mit se)“ auf Spanisch? ___", "answer": "la voz pasiva refleja"}, {"sentence": "Wie heißt „durchführen (formell)“ auf Spanisch? ___", "answer": "llevar a cabo"}, {"sentence": "Wie heißt „stattfinden“ auf Spanisch? ___", "answer": "tener lugar"}]},
{"skillId": "es.c2.estilo-literario", "explanation": "Wiederhole in Ruhe: Estilo literario y prosa elevada. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "La ___ nieve cubría todo el valle. (weiß, vorangestellt für poetischen Effekt)", "answer": "blanca"}, {"sentence": "___ conocer su opinión al respecto. (gehoben statt \"querría\", von querer)", "answer": "Quisiera"}, {"sentence": "Wie heißt „die gehobene Prosa“ auf Spanisch? ___", "answer": "la prosa elevada"}, {"sentence": "Wie heißt „hypotaktisch (verschachtelt)“ auf Spanisch? ___", "answer": "hipotáctico"}, {"sentence": "Wie heißt „parataktisch (kurze Hauptsätze)“ auf Spanisch? ___", "answer": "paratáctico"}, {"sentence": "Wie heißt „ich möchte gerne (gehoben)“ auf Spanisch? ___", "answer": "quisiera"}, {"sentence": "Wie heißt „das Geschenk (gehoben)“ auf Spanisch? ___", "answer": "el obsequio"}, {"sentence": "Wie heißt „die Wohnstätte, das Heim (gehoben)“ auf Spanisch? ___", "answer": "la morada"}]},
{"skillId": "es.c2.ironia-humor", "explanation": "Wiederhole in Ruhe: Ironía y humor en español. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "¡Qué ___, ya perdimos el autobús otra vez!", "answer": "bien"}, {"sentence": "Qué ___, son las doce y sigues en pijama.", "answer": "madrugador"}, {"sentence": "Wie heißt „die Ironie“ auf Spanisch? ___", "answer": "la ironía"}, {"sentence": "Wie heißt „der Sarkasmus“ auf Spanisch? ___", "answer": "el sarcasmo"}, {"sentence": "Wie heißt „wie schön (ironisch, \"na toll\")“ auf Spanisch? ___", "answer": "qué bien (irónico)"}, {"sentence": "Wie heißt „Frühaufsteher(in)“ auf Spanisch? ___", "answer": "madrugador/a"}, {"sentence": "Wie heißt „na so eine Überraschung“ auf Spanisch? ___", "answer": "vaya, qué sorpresa"}, {"sentence": "Wie heißt „mit spöttischem, ironischem Unterton“ auf Spanisch? ___", "answer": "con retintín"}]},
{"skillId": "es.c2.jerga-juvenil", "explanation": "Wiederhole in Ruhe: Jerga juvenil y anglicismos. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Esta fiesta está muy ___. (cool, toll)", "answer": "guay"}, {"sentence": "Voy a ___ la foto en Instagram. (posten, Infinitiv)", "answer": "postear"}, {"sentence": "Wie heißt „cool, toll“ auf Spanisch? ___", "answer": "guay"}, {"sentence": "Wie heißt „gefallen, cool sein (umgangssprachlich)“ auf Spanisch? ___", "answer": "molar"}, {"sentence": "Wie heißt „ausflippen, begeistert/überrascht sein“ auf Spanisch? ___", "answer": "flipar"}, {"sentence": "Wie heißt „posten“ auf Spanisch? ___", "answer": "postear"}, {"sentence": "Wie heißt „chatten“ auf Spanisch? ___", "answer": "chatear"}, {"sentence": "Wie heißt „ein Match haben (Dating-App)“ auf Spanisch? ___", "answer": "hacer match"}]},
{"skillId": "es.c2.juegos-de-palabras", "explanation": "Wiederhole in Ruhe: Juegos de palabras y dobles sentidos. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Se comporta como el que no quiere la ___, pero en realidad lo está buscando.", "answer": "cosa"}, {"sentence": "Wie heißt „das Wortspiel“ auf Spanisch? ___", "answer": "el juego de palabras"}, {"sentence": "Wie heißt „die Doppeldeutigkeit“ auf Spanisch? ___", "answer": "el doble sentido"}, {"sentence": "Wie heißt „der Witz“ auf Spanisch? ___", "answer": "el chiste"}, {"sentence": "Wie heißt „das Homophon“ auf Spanisch? ___", "answer": "el homófono"}, {"sentence": "Wie heißt „beiläufig, wie zufällig (aber absichtlich)“ auf Spanisch? ___", "answer": "como el que no quiere la cosa"}, {"sentence": "Wie heißt „das Wortspiel durch Umstellung (Chiasmus-artig)“ auf Spanisch? ___", "answer": "el retruécano"}, {"sentence": "Wie heißt „zweideutiger Wortwitz (v. a. Mexiko)“ auf Spanisch? ___", "answer": "el albur"}]},
{"skillId": "es.c2.muletillas-registro", "explanation": "Wiederhole in Ruhe: Muletillas coloquiales y registro (bueno, pues, o sea, vale, venga). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "___, no sé qué decirte ahora mismo.", "answer": "Pues"}, {"sentence": "Nos vemos a las cinco? ___, perfecto.", "answer": "Vale"}, {"sentence": "Wie heißt „na ja / also (Denkpause, Füllwort)“ auf Spanisch? ___", "answer": "pues"}, {"sentence": "Wie heißt „also / ich meine (Umformulierung)“ auf Spanisch? ___", "answer": "o sea"}, {"sentence": "Wie heißt „okay / einverstanden“ auf Spanisch? ___", "answer": "vale"}, {"sentence": "Wie heißt „los / na dann (antreibend, abschließend)“ auf Spanisch? ___", "answer": "venga"}, {"sentence": "Wie heißt „na gut / also (Themenwechsel, Resignation)“ auf Spanisch? ___", "answer": "bueno"}, {"sentence": "Wie heißt „mal sehen / also (Überlegungspause)“ auf Spanisch? ___", "answer": "a ver"}]},
{"skillId": "es.c2.refranes", "explanation": "Wiederhole in Ruhe: Refranes y dichos populares. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "A quien madruga, Dios le ___.", "answer": "ayuda"}, {"sentence": "No es oro todo lo que ___.", "answer": "reluce"}, {"sentence": "Wie heißt „wer früh aufsteht, dem hilft Gott“ auf Spanisch? ___", "answer": "A quien madruga, Dios le ayuda"}, {"sentence": "Wie heißt „es ist nicht alles Gold, was glänzt“ auf Spanisch? ___", "answer": "No es oro todo lo que reluce"}, {"sentence": "Wie heißt „in einen geschlossenen Mund kommen keine Fliegen“ auf Spanisch? ___", "answer": "En boca cerrada no entran moscas"}, {"sentence": "Wie heißt „Hunde, die bellen, beißen nicht“ auf Spanisch? ___", "answer": "Perro que ladra no muerde"}, {"sentence": "Wie heißt „besser spät als nie“ auf Spanisch? ___", "answer": "Más vale tarde que nunca"}, {"sentence": "Wie heißt „das Sprichwort“ auf Spanisch? ___", "answer": "el refrán"}]},
{"skillId": "es.c2.retorica", "explanation": "Wiederhole in Ruhe: Figuras retóricas. Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "Eres mi sol. → Das ist eine ___ (kein \"como\" nötig).", "answer": "metáfora"}, {"sentence": "Te lo he dicho un millón de veces. → Das ist eine bewusste Übertreibung, eine ___.", "answer": "hipérbole"}, {"sentence": "Wie heißt „die Metapher“ auf Spanisch? ___", "answer": "la metáfora"}, {"sentence": "Wie heißt „die Hyperbel, Übertreibung“ auf Spanisch? ___", "answer": "la hipérbole"}, {"sentence": "Wie heißt „die Anapher (Wiederholung am Satzanfang)“ auf Spanisch? ___", "answer": "la anáfora"}, {"sentence": "Wie heißt „die Ironie“ auf Spanisch? ___", "answer": "la ironía"}, {"sentence": "Wie heißt „der Vergleich“ auf Spanisch? ___", "answer": "el símil / la comparación"}, {"sentence": "Wie heißt „die Personifikation“ auf Spanisch? ___", "answer": "la personificación"}]},
{"skillId": "es.c2.variantes-regionales", "explanation": "Wiederhole in Ruhe: Variedades regionales del español (España, México, Río de la Plata, Caribe). Lies den Satz, denke an die Regel und fülle die Lücke.", "variations": [{"sentence": "En España se dice \"___\", pero en México se suele decir \"carro\".", "answer": "coche"}, {"sentence": "En Argentina se usa \"___ tenés\" en lugar de \"tú tienes\".", "answer": "vos"}, {"sentence": "Wie heißt „ihr (informell, nur Spanien)“ auf Spanisch? ___", "answer": "vosotros"}, {"sentence": "Wie heißt „Sie/ihr (formell in Spanien, universell in Lateinamerika)“ auf Spanisch? ___", "answer": "ustedes"}, {"sentence": "Wie heißt „die Verwendung von vos statt tú“ auf Spanisch? ___", "answer": "el voseo"}, {"sentence": "Wie heißt „die Aussprache von c/z als s“ auf Spanisch? ___", "answer": "el seseo"}, {"sentence": "Wie heißt „die Aussprache von c/z als th-Laut (Zentralspanien)“ auf Spanisch? ___", "answer": "el ceceo"}, {"sentence": "Wie heißt „das Auto (Lateinamerika / Spanien)“ auf Spanisch? ___", "answer": "el carro / el coche"}]},
];

/**
 * El idioma en el que están escritas las `explanation` y `translation` de
 * REPAIR_TEMPLATES.
 *
 * Se declara acá y no se importa de src/lib/courses.ts —donde vive el
 * `SPANISH_GLOSS_USER_LANG` equivalente— porque ese módulo importa
 * `astro:content`, y este archivo es lógica pura: lo cargan vitest y el bundle
 * de cliente. Son dos caracteres duplicados a cambio de no arrastrar Astro al
 * motor.
 */
export const DEFAULT_GLOSS_LANG = 'es';

/**
 * La plantilla de una habilidad, glosada en el idioma del usuario.
 *
 * El defecto es `'es'` sólo por compatibilidad con las llamadas que aún no
 * pasan el idioma; las del flujo real lo pasan siempre.
 *
 * NO hay fallback entre idiomas, y es la regla que importa: si falta la glosa
 * inglesa devuelve `null`, nunca la española. Enseñarle a un angloparlante una
 * explicación en castellano es peor que no reforzar — la traducción de la
 * frase alemana ES la enseñanza, así que en el idioma equivocado no enseña
 * nada. Mismo criterio que tsaFor() en src/data/tsa.ts.
 */
export function repairTemplateFor(
  skillId: string,
  userLang: string = DEFAULT_GLOSS_LANG,
): RepairTemplate | null {
  const base = REPAIR_TEMPLATES.find((t) => t.skillId === skillId) ?? null;
  if (!base) return null;
  if (skillId.startsWith('es.')) return userLang === 'de' ? base : null;
  if (userLang === DEFAULT_GLOSS_LANG) return base;

  const gloss = REPAIR_GLOSSES[userLang]?.[skillId];
  if (!gloss) return null;

  // Las frases del idioma meta se conservan tal cual; solo se sustituye lo que
  // pertenece al usuario.
  return {
    ...base,
    explanation: gloss.explanation,
    variations: base.variations.map((v, i) => ({
      ...v,
      translation: gloss.translations[i],
    })),
  };
}

/** Convierte una plantilla en ejercicios `fill-blank` listos para pintar. */
export function generateRepairSet(
  skill: Skill,
  count = 5,
  userLang: string = DEFAULT_GLOSS_LANG,
): Exercise[] {
  const plantilla = repairTemplateFor(skill.id, userLang);
  if (!plantilla) return [];
  return plantilla.variations
    .slice(0, count)
    .map((v, i) => toRepairExercise(skill, plantilla, v, i));
}

/** Una variación de plantilla convertida en ejercicio pintable. */
export function toRepairExercise(
  skill: Skill,
  plantilla: RepairTemplate,
  v: RepairVariation,
  index: number,
): Exercise {
  const esOrden = v.kind === 'order';
  return {
    id: `repair::${skill.id}::${index}`,
    skillId: skill.id,
    level: skill.level,
    difficulty: skill.difficulty,
    type: esOrden ? ('reorder' as const) : ('fill_blank' as const),
    prompt: esOrden ? (v.translation ?? v.sentence) : v.sentence,
    expectedAnswer: esOrden ? v.sentence : v.answer,
    acceptedAnswers: [esOrden ? v.sentence : v.answer],
    explanation: plantilla.explanation,
    render: esOrden
      ? {
          kind: 'order',
          data: { type: 'order', sentence: v.sentence, translation: v.translation },
        }
      : {
          kind: 'fill-blank',
          data: {
            type: 'fill-blank',
            sentence: v.sentence,
            answer: v.answer,
            translation: v.translation,
          },
        },
  };
}
