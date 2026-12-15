---
language: 'it'
level: 'a1'
title: 'Wie spät ist es? Die Uhrzeit auf Italienisch'
description: "È l'una gegen sono le due: warum das Verb bei der Uhrzeit zwischen Singular und Plural wechselt — eine Regel, die es im Deutschen so nicht gibt."
order: 4
unit: 1
grammarTopic: 'Uhrzeit (che ora è / che ore sono)'
funFact: "Die größte Falle bei der italienischen Uhrzeit ist unsichtbar im Deutschen: das Verb wechselt zwischen è l'una (EIN Uhr, Singular) und sono le due (ZWEI Uhr, Plural) — weil 'ora/ore' (Stunde/n) implizit feminin ist und die Zahl mitzählt. Im Deutschen bleibt 'es ist' bei jeder Uhrzeit gleich, im Italienischen nicht."
minutes: 9
skills:
  - it.a1.time.telling
  - it.a1.number.cardinal
quiz:
  - question: 'Wie fragt man auf Italienisch nach der Uhrzeit?'
    options: ['Che ora è?', 'Come va?', 'Quando è?']
    answerIndex: 0
    explanation: "'Che ora è?' oder 'Che ore sono?' bedeuten beide 'Wie spät ist es?' — wörtlich 'Welche Stunde ist es?' bzw. 'Welche Stunden sind es?'."
  - question: "Wie sagt man 'Es ist ein Uhr' (1:00)?"
    options: ["È l'una", 'Sono le una', 'È una']
    answerIndex: 0
    explanation: "Bei EINS ist das Verb IMMER Singular (è), und der Artikel elidiert vor dem Vokal: è l'una — die einzige Ausnahme unter den Uhrzeiten."
  - question: "Wie sagt man 'Es ist drei Uhr' (3:00)?"
    options: ['È le tre', 'Sono le tre', 'È la tre']
    answerIndex: 1
    explanation: "Ab 2 Uhr wird das Verb PLURAL (sono) mit dem femininen Plural-Artikel le, weil 'ore' (Stunden) implizit feminin Plural ist: sono le tre, sono le quattro."
  - question: 'Wie sagt man Mittag auf Italienisch?'
    options: ['mezzogiorno', 'mezzanotte', 'mezzora']
    answerIndex: 0
    explanation: 'mezzogiorno (Mittag) und mezzanotte (Mitternacht) sind Sonderfälle ohne Artikel: È mezzogiorno, È mezzanotte.'
  - question: "Wie sagt man 'halb vier' (3:30) auf Italienisch?"
    options: ['sono le tre e mezzo', 'sono le tre e trenta', 'beide Formen sind korrekt und gebräuchlich']
    answerIndex: 2
    explanation: "Beide Formen sind üblich. Anders als im Deutschen ('halb vier' zeigt auf die NÄCHSTE Stunde) meint das italienische e mezzo die VERGANGENE Stunde plus 30 Minuten — le tre e mezzo bleibt bei drei, nicht bei vier."
  - question: "Wie sagt man '3:50' (zehn vor vier) auf Italienisch?"
    options: ['sono le quattro meno dieci', 'sono le tre e cinquanta', 'beide Formen sind korrekt']
    answerIndex: 2
    explanation: 'Ähnlich wie im Deutschen kann man auf die NÄCHSTE Stunde zurückrechnen (meno = weniger) oder die Minuten addieren: sono le quattro meno dieci = sono le tre e cinquanta.'
  - question: "Welches Wort bedeutet 'Viertel' bei der Uhrzeit (3:15)?"
    options: ['un quarto', 'mezzo', 'meno']
    answerIndex: 0
    explanation: 'sono le tre e un quarto = es ist Viertel nach drei (3:15).'
exercises:
  - type: 'fill-blank'
    sentence: 'Sono le ___. (Es ist vier Uhr.)'
    answer: 'quattro'
    accepted: ['Quattro']
    hint: 'Ab 2 Uhr braucht es die Plural-Form sono le + Zahl.'
    translation: 'Es ist vier Uhr.'
    placeholder: 'una / quattro'
  - type: 'fill-blank'
    sentence: '___ mezzogiorno.'
    answer: 'È'
    accepted: ['È']
    hint: 'mezzogiorno braucht wie mezzanotte keinen Artikel, nur das Singular-Verb È.'
    translation: 'Es ist Mittag.'
    placeholder: 'È / Sono'
  - type: 'match'
    instructions: 'Verbinde jede Uhrzeit mit ihrer italienischen Form.'
    pairs:
      - left: '1:00'
        right: "è l'una"
      - left: '3:00'
        right: 'sono le tre'
      - left: '12:00 (Mittag)'
        right: 'è mezzogiorno'
      - left: '3:30'
        right: 'sono le tre e mezzo'
      - left: '3:15'
        right: 'sono le tre e un quarto'
  - type: 'write'
    prompt: "Schreibe auf Italienisch: 'Es ist zehn Uhr.'"
    answer: 'Sono le dieci'
    accepted: ['sono le dieci']
    hint: 'Plural-Regel: sono le + Zahl, außer bei eins.'
    placeholder: 'Sono le...'
  - type: 'write'
    prompt: "Schreibe auf Italienisch: 'Viertel nach drei' (3:15)."
    answer: 'le tre e un quarto'
    accepted: ['Le tre e un quarto', 'sono le tre e un quarto', 'Sono le tre e un quarto']
    hint: 'un quarto = ein Viertel (15 Minuten).'
    placeholder: 'le tre e...'
  - type: 'order'
    sentence: 'Sono le tre e mezzo del pomeriggio'
    translation: 'Es ist halb vier nachmittags.'
vocabulary:
  - term: 'che ora è'
    translation: 'wie spät ist es'
  - term: "è l'una"
    translation: 'es ist ein Uhr'
  - term: 'sono le due'
    translation: 'es ist zwei Uhr'
  - term: 'mezzogiorno'
    translation: 'Mittag'
  - term: 'mezzanotte'
    translation: 'Mitternacht'
  - term: 'un quarto'
    translation: 'ein Viertel'
---

Im Deutschen bleibt "es ist" bei der Uhrzeit immer gleich: es ist ein Uhr, es ist zwei
Uhr, es ist drei Uhr. Im Italienischen NICHT — das Verb wechselt zwischen Singular und
Plural, je nachdem, wie viel Uhr es ist. Diese Regel ist die größte Überraschung
dieser Lektion.

## È oder sono? Die Regel

| Uhrzeit          | Verb + Artikel | Beispiel        |
| ------------------ | --------------- | ----------------- |
| 1:00 (Sonderfall)  | è l'            | è l'una            |
| 2:00 bis 12:00     | sono le         | sono le due, sono le dieci |

Der Grund: "ora/ore" (Stunde/Stunden) ist feminin, und bei EINER Stunde bleibt alles
im Singular (è l'una — wörtlich "es ist die eine [Stunde]"). Ab zwei Stunden wird
"ore" plural, und das Verb passt sich an: sono le tre — wörtlich "es sind die drei
[Stunden]".

## Mittag und Mitternacht: Sonderfälle ohne Artikel

```
È mezzogiorno.   →  Es ist Mittag.
È mezzanotte.    →  Es ist Mitternacht.
```

Beide brauchen weder Artikel noch Plural — sie funktionieren wie Eigennamen der
Uhrzeit.

## Minuten angeben

| Ausdruck                    | Bedeutung          | Beispiel                          |
| ----------------------------- | -------------------- | ------------------------------------ |
| e + Minutenzahl                | und (Minuten danach) | sono le tre e dieci (3:10)           |
| e un quarto                   | und ein Viertel      | sono le tre e un quarto (3:15)       |
| e mezzo / e mezza             | und halb              | sono le tre e mezzo (3:30)           |
| meno + Minutenzahl             | weniger (vor der nächsten Stunde) | sono le quattro meno dieci (3:50) |
| meno un quarto                | weniger ein Viertel   | sono le quattro meno un quarto (3:45) |

## Die Falle beim "halb"

Im Deutschen zeigt "halb vier" auf die NÄCHSTE Stunde (3:30, auf dem Weg zu vier). Im
Italienischen bleibt **e mezzo** dagegen bei der VERGANGENEN Stunde: le tre e mezzo
heißt wörtlich "drei Uhr und halb [eine weitere Stunde]" — das Ergebnis ist zwar
dieselbe Uhrzeit (3:30), aber die Logik dahinter ist umgekehrt zum Deutschen.

## Der praktische Trick

Präge dir die zwei Sonderfälle zuerst ein — è l'una und è mezzogiorno/è mezzanotte —
denn sie sind die einzigen, die vom sono le-Muster abweichen. Für den Rest reicht die
einfache Formel: sono le + Zahl + e/meno + Minuten.
