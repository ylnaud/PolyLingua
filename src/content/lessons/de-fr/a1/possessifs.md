---
language: 'fr'
level: 'a1'
title: 'Possessivbegleiter im Französischen: mon, ma, mes'
description: 'Wie sich mon/ma/mes und son/sa/ses nach dem BESESSENEN Gegenstand richten, nicht nach dem Besitzer — ein echter Unterschied zum deutschen sein/ihr.'
order: 7
unit: 2
grammarTopic: 'Possessivbegleiter (mon/ma/mes, son/sa/ses...)'
funFact: "Größte Falle dieser Lektion: im Deutschen wählst du zwischen 'sein' (für einen männlichen Besitzer) und 'ihr' (für eine weibliche Besitzerin) — das Wort verrät also, WER besitzt. Im Französischen gibt es dafür nur EIN Wort, 'son' (bzw. sa/ses), das sich stattdessen nach dem Geschlecht des BESESSENEN Gegenstands richtet, nie nach dem Besitzer. 'son père' kann 'sein Vater' ODER 'ihr Vater' bedeuten — ohne Kontext ist das nicht zu unterscheiden."
minutes: 8
skills:
  - fr.a1.possessive.adjectives
quiz:
  - question: "Wonach richtet sich im Französischen die Wahl zwischen son, sa und ses?"
    options: [
      'Nach dem Geschlecht der besessenen Sache/Person, NIE nach dem Geschlecht des Besitzers',
      'Nach dem Geschlecht des Besitzers, wie im Deutschen sein/ihr',
      'Nach der Uhrzeit',
    ]
    answerIndex: 0
    explanation: "Das ist der Kernpunkt: son/sa/ses richten sich ausschließlich nach dem besessenen Wort. Ob der Besitzer männlich oder weiblich ist, spielt für die Wortwahl keine Rolle — anders als im Deutschen."
  - question: "Was kann 'son père' bedeuten, ohne weiteren Kontext?"
    options: [
      'Nur sein Vater',
      'Nur ihr Vater',
      'Sein Vater ODER ihr Vater — beides ist möglich, das Wort allein verrät es nicht',
    ]
    answerIndex: 2
    explanation: "'père' ist männlich, deshalb 'son père' — egal ob der Besitzer ein Mann oder eine Frau ist. Erst der Satzkontext klärt, wer gemeint ist."
  - question: "Wie lautet 'mein Buch' auf Französisch (livre ist männlich)?"
    options: ['mon livre', 'ma livre', 'mes livre']
    answerIndex: 0
    explanation: "'mon livre' — 'mon' steht vor männlichen Wörtern im Singular."
  - question: "Wie lautet 'meine Mutter' auf Französisch (mère ist weiblich)?"
    options: ['mon mère', 'ma mère', 'mes mère']
    answerIndex: 1
    explanation: "'ma mère' — 'ma' steht vor weiblichen Wörtern im Singular."
  - question: "Warum heißt es 'mon amie' (meine Freundin) und nicht 'ma amie', obwohl 'amie' weiblich ist?"
    options: [
      "Vor einem Vokal wird 'ma'/'ta'/'sa' aus Lautgründen zu 'mon'/'ton'/'son', unabhängig vom eigentlichen Genus",
      "'amie' ist eigentlich männlich",
      'Das ist ein Schreibfehler'
    ]
    answerIndex: 0
    explanation: "Vor einem Vokal (oder stummem h) wird die weibliche Form aus Aussprachegründen durch die männliche ersetzt: mon amie, ton école, son histoire — rein lautlich bedingt, das Wort bleibt trotzdem weiblich."
  - question: "Wie lautet der Possessivbegleiter im Plural, egal ob männlich oder weiblich?"
    options: ['mes', 'mos', 'mas']
    answerIndex: 0
    explanation: "Im Plural gibt es nur EINE Form: mes, tes, ses, nos, vos, leurs — die Genus-Unterscheidung verschwindet im Plural komplett, ähnlich wie beim Artikel les."
  - question: "Was ist der zentrale Unterschied zum Deutschen bei der 3. Person?"
    options: [
      'Deutsch wählt das Wort nach dem Besitzer (sein/ihr), Französisch nach dem Besitz (son/sa/ses nach dessen Genus)',
      'Es gibt keinen Unterschied',
      'Das Deutsche hat gar keine Possessivpronomen'
    ]
    answerIndex: 0
    explanation: "Deutsch: sein Auto (er besitzt) / ihr Auto (sie besitzt) — das Wort verrät den Besitzer. Französisch: son auto für BEIDE — das Wort verrät nur, dass 'auto' hier grammatisch männlich behandelt wird."
exercises:
  - type: 'fill-blank'
    sentence: '___ père travaille beaucoup. (mein Vater)'
    answer: 'Mon'
    accepted: ['mon']
    hint: "'père' ist männlich, also 'mon père'."
    translation: 'Mein Vater arbeitet viel.'
    placeholder: 'mon / ma'
  - type: 'fill-blank'
    sentence: '___ mère est professeure. (meine Mutter)'
    answer: 'Ma'
    accepted: ['ma']
    hint: "'mère' ist weiblich, also 'ma mère'."
    translation: 'Meine Mutter ist Lehrerin.'
    placeholder: 'mon / ma'
  - type: 'match'
    instructions: 'Verbinde jeden deutschen Ausdruck mit der richtigen französischen Form.'
    pairs:
      - left: 'mein Buch (livre, m.)'
        right: 'mon livre'
      - left: 'meine Mutter (mère, f.)'
        right: 'ma mère'
      - left: 'meine Bücher (Plural)'
        right: 'mes livres'
      - left: 'seine/ihre Freundin (amie, vor Vokal)'
        right: 'son amie'
      - left: 'sein/ihr Vater (père, m.)'
        right: 'son père'
  - type: 'write'
    prompt: "Schreibe 'sein/ihr Vater' auf Französisch (père ist männlich) — beachte: es gibt nur EINE Form für beide Bedeutungen."
    answer: 'son père'
    accepted: ['Son père']
    hint: "son richtet sich nach 'père' (männlich), nicht nach dem Geschlecht des Besitzers."
    placeholder: 'son / sa père'
  - type: 'write'
    prompt: "Schreibe 'meine Freunde' auf Französisch (Plural von ami/amie)."
    answer: 'mes amis'
    accepted: ['Mes amis']
    hint: 'Im Plural gibt es nur eine Form: mes, egal ob männlich oder weiblich.'
    placeholder: 'mes ...'
  - type: 'order'
    sentence: 'Mon père et ma mère aiment leurs enfants'
    translation: 'Mein Vater und meine Mutter lieben ihre Kinder.'
vocabulary:
  - term: 'mon/ma/mes'
    translation: 'mein/meine (m./f./Plural)'
  - term: 'ton/ta/tes'
    translation: 'dein/deine (m./f./Plural)'
  - term: 'son/sa/ses'
    translation: 'sein-ihr/seine-ihre (m./f./Plural)'
  - term: 'notre/nos'
    translation: 'unser/unsere (Sg./Pl.)'
  - term: 'leur/leurs'
    translation: 'ihr/ihre (Sg./Pl., mehrere Besitzer)'
---

Possessivbegleiter (mein, dein, sein...) scheinen auf den ersten Blick einfach zu
übertragen zu sein — bis du merkst, dass das Französische nach einer ganz anderen
Logik funktioniert als das Deutsche.

## Die Formen im Überblick

| Person       | männlich (Sg.) | weiblich (Sg.) | Plural (beide) |
| ------------- | -------------- | -------------- | -------------- |
| ich           | mon            | ma             | mes            |
| du            | ton            | ta             | tes            |
| er/sie/es     | son            | sa             | ses            |
| wir           | notre          | notre          | nos            |
| ihr           | votre          | votre          | vos            |
| sie (Plural)  | leur           | leur           | leurs          |

## Die zentrale Falle: son/sa/ses richten sich nach dem Besitz, nicht nach dem Besitzer

Im Deutschen wählst du das Wort danach, WER besitzt:

```
DEUTSCH:
er hat ein Auto  →  sein Auto
sie hat ein Auto →  ihr Auto
```

Im Französischen wählst du das Wort danach, WAS besessen wird:

```
FRANZÖSISCH:
il a une voiture  →  sa voiture   (voiture ist weiblich)
elle a une voiture →  sa voiture  (voiture ist weiblich — GLEICHES Wort!)
```

Das bedeutet: **"sa voiture"** kann "sein Auto" oder "ihr Auto" bedeuten — das Wort
selbst verrät es nicht. Nur der Satzkontext (oder ein vorheriger Satz) klärt, wer
gemeint ist.

| Satz                | Mögliche Bedeutungen              |
| --------------------- | ------------------------------------ |
| son père              | sein Vater ODER ihr Vater             |
| sa mère               | seine Mutter ODER ihre Mutter         |
| ses enfants           | seine Kinder ODER ihre Kinder         |

## mon/ma vor Vokal: eine reine Lautregel

Vor einem Vokal (oder stummem h) wird aus Aussprachegründen die weibliche Form durch
die männliche ersetzt, obwohl das Wort weiblich bleibt:

```
ma amie    →  mon amie    (meine Freundin)
ta école   →  ton école   (deine Schule)
sa histoire →  son histoire (seine/ihre Geschichte)
```

Das Wort bleibt grammatisch weiblich (im Plural z.B. "mes amies"), nur die
Singularform wechselt aus Lautgründen zur männlichen Variante.

## Der Plural hebt das Genus wieder auf

Genau wie beim Artikel (le/la → les) verschwindet auch bei den Possessivbegleitern
im Plural die Genus-Unterscheidung: **mes, tes, ses, nos, vos, leurs** gelten
jeweils für beide Genera gleichermaßen.

## Der praktische Trick

Frag dich beim Übersetzen aus dem Deutschen nie "wer besitzt hier — ein Mann oder
eine Frau?". Frag stattdessen: "Ist das besessene Wort männlich, weiblich oder
Plural?" — genau danach, und nur danach, richtet sich die Wahl im Französischen.
