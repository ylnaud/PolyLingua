/**
 * Builds a `.practice-item` fieldset at runtime, matching the exact markup that
 * Practice.astro generates at build time for each exercise `kind`. This exists only
 * for the review/SRS page (src/pages/idiomas/[lang]/repasar.astro), which is the one
 * place in the app that must assemble Practice's DOM from data read out of
 * localStorage instead of from static frontmatter — a static Astro build has no way
 * to know ahead of time which items a given visitor has due for review.
 *
 * If Practice.astro's template markup for a given kind ever changes, this file must
 * be updated to match, since Practice.astro's own client script (querying via the
 * data-* attributes used here) is what actually drives interaction once these
 * fieldsets are inserted into the DOM.
 */

export interface SrsEntry {
  id: string;
  kind: string;
  data: any;
  box: number;
  due: string;
  lang: string;
  level: string;
  firstFailedAt?: string;
  lastFailedAt?: string;
  failCount?: number;
}

/**
 * Los textos, en el idioma de la página.
 *
 * Estaban escritos a mano acá, así que las sesiones dinámicas del silo inglés
 * salían con «Comprobar», «Tu respuesta» y «💡 Pista» en español. No se veía
 * barriendo el HTML publicado porque estos nodos los crea el cliente.
 *
 * Vienen de `practice` en el diccionario, por el `[data-i18n]` que ya emite
 * Practice.astro — montado en las cuatro páginas que usan este módulo. El
 * fallback es el español, que es lo que había antes y lo que se usaría si el
 * atributo faltara.
 */
const FALLBACK = {
  kinds: {
    choice: '🔘 Opción múltiple',
    fillBlank: '✏️ Completa el hueco',
    match: '🔗 Empareja',
    write: '⌨️ Escribe la respuesta',
    order: '🧩 Ordena la frase',
  },
  completaLaFrase: 'Completa la frase',
  ordenaPalabras: 'Ordena las palabras para formar la frase correcta',
  emparejaElementos: 'Empareja cada elemento con su pareja correcta',
  fraseConstruyendo: 'Frase que estás construyendo',
  escuchaYEscribe: '🔊 Escucha y escribe lo que oyes',
  tuRespuesta: 'Tu respuesta',
  comprobar: 'Comprobar',
  pista: '💡 Pista',
  escuchar: 'Escuchar',
  escucharDeNuevo: 'Escuchar de nuevo',
};

function textos(): typeof FALLBACK {
  const raw = document.querySelector<HTMLElement>('[data-i18n]')?.dataset.i18n;
  try {
    if (raw) return { ...FALLBACK, ...JSON.parse(raw) };
  } catch {}
  return FALLBACK;
}

function kindLabel(kind: string): string {
  const k = textos().kinds;
  const porKind: Record<string, string> = {
    choice: k.choice,
    'fill-blank': k.fillBlank,
    match: k.match,
    write: k.write,
    order: k.order,
  };
  return porKind[kind] ?? '';
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function buildItemFieldset(entry: SrsEntry, index: number): HTMLFieldSetElement {
  const { kind, data, id } = entry;
  const fieldset = el('fieldset', {
    class: 'practice-item',
    'data-practice-item': '',
    'data-kind': kind,
    'data-index': String(index),
    'data-item-id': id,
    'data-item-json': JSON.stringify(data),
    'data-spoken-only': kind === 'write' && data.spokenOnly ? 'true' : 'false',
  });
  if (index !== 0) fieldset.hidden = true;

  fieldset.appendChild(
    el('span', { class: 'kind-tag', 'aria-hidden': 'true' }, kindLabel(kind) || kind),
  );

  if (kind === 'choice') {
    fieldset.appendChild(el('legend', { tabindex: '-1' }, data.question));
    const options = el('div', { class: 'options' });
    (data.options as string[]).forEach((opt, oi) => {
      const btn = el('button', {
        type: 'button',
        class: 'option',
        'data-option': '',
        'data-option-key': String(oi + 1),
        'data-correct': oi === data.answerIndex ? 'true' : 'false',
      });
      btn.textContent = opt;
      options.appendChild(btn);
    });
    fieldset.appendChild(options);
  }

  if (kind === 'fill-blank' || kind === 'write') {
    if (kind === 'fill-blank') {
      fieldset.appendChild(el('legend', { tabindex: '-1' }, textos().completaLaFrase));
      const idx = (data.sentence as string).indexOf('___');
      const before = idx === -1 ? data.sentence : data.sentence.slice(0, idx);
      const after = idx === -1 ? '' : data.sentence.slice(idx + 3);
      const p = el('p', { class: 'prompt-sentence' });
      p.append(before, el('span', { class: 'blank-marker', 'aria-hidden': 'true' }, '___'), after);
      fieldset.appendChild(p);
      if (data.translation)
        fieldset.appendChild(el('p', { class: 'prompt-translation' }, data.translation));
    } else {
      const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;
      fieldset.appendChild(
        el(
          'legend',
          { tabindex: '-1' },
          data.spokenOnly && speechAvailable ? textos().escuchaYEscribe : data.prompt,
        ),
      );
      if (data.spokenOnly) {
        fieldset.appendChild(
          el(
            'button',
            {
              type: 'button',
              class: 'speak-btn spoken-only-speak',
              'data-speak': '',
              'data-speak-text': data.answer,
              'aria-label': textos().escucharDeNuevo,
            },
            `🔊 ${textos().escuchar}`,
          ),
        );
      }
    }
    const inputId = `review-input-${index}`;
    const label = el('label', { class: 'visually-hidden', for: inputId }, textos().tuRespuesta);
    fieldset.appendChild(label);
    const row = el('div', { class: 'answer-row' });
    const input = el('input', {
      type: 'text',
      id: inputId,
      class: 'answer-input',
      'data-answer-input': '',
      'data-answer': data.answer,
      'data-accepted': (data.accepted ?? []).join('|'),
      ...(data.placeholder ? { placeholder: data.placeholder } : {}),
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
    });
    const checkBtn = el(
      'button',
      { type: 'button', class: 'btn btn-primary check', 'data-check': '' },
      textos().comprobar,
    );
    row.append(input, checkBtn);
    fieldset.appendChild(row);
    if (data.hint) {
      const details = el('details', { class: 'hint' });
      details.append(el('summary', {}, textos().pista), el('p', {}, data.hint));
      fieldset.appendChild(details);
    }
  }

  if (kind === 'match') {
    fieldset.appendChild(
      el('legend', { tabindex: '-1' }, data.instructions ?? textos().emparejaElementos),
    );
    const pairs = data.pairs as { left: string; right: string }[];
    const board = el('div', {
      class: 'match-board',
      'data-match-board': '',
      'data-remaining': String(pairs.length),
    });
    const leftCol = el('div', { class: 'match-col', 'data-match-col': 'left' });
    pairs.forEach((pair, pi) => {
      const row = el('div', { class: 'option-row' });
      const btn = el(
        'button',
        {
          type: 'button',
          class: 'match-item',
          'data-match-item': '',
          'data-side': 'left',
          'data-pair': String(pi),
          'data-value': pair.right,
          'aria-pressed': 'false',
        },
        pair.left,
      );
      const speakBtn = el(
        'button',
        {
          type: 'button',
          class: 'speak-btn match-speak',
          'data-speak': '',
          'data-speak-text': pair.left,
          'aria-label': `${textos().escuchar} «${pair.left}»`,
        },
        '🔊',
      );
      row.append(btn, speakBtn);
      leftCol.appendChild(row);
    });
    // Orden canónico: initPractice() en Practice.astro reordena estos
    // botones al azar cuando arma el ítem (mismo punto que usan las
    // lecciones estáticas), así el reshuffle es uno solo para toda la app.
    const rightCol = el('div', { class: 'match-col', 'data-match-col': 'right' });
    pairs.forEach((_, pi) => {
      rightCol.appendChild(
        el(
          'button',
          {
            type: 'button',
            class: 'match-item',
            'data-match-item': '',
            'data-side': 'right',
            'data-pair': String(pi),
            'data-value': pairs[pi].right,
            'aria-pressed': 'false',
          },
          pairs[pi].right,
        ),
      );
    });
    board.append(leftCol, rightCol);
    fieldset.appendChild(board);
  }

  if (kind === 'order') {
    fieldset.appendChild(el('legend', { tabindex: '-1' }, textos().ordenaPalabras));
    if (data.translation)
      fieldset.appendChild(el('p', { class: 'prompt-translation' }, data.translation));
    fieldset.appendChild(
      el('div', {
        class: 'order-assembled',
        'data-order-assembled': '',
        'data-answer': data.sentence,
        'aria-label': textos().fraseConstruyendo,
        role: 'status',
      }),
    );
    const words = (data.sentence as string).split(' ');
    const bank = el('div', { class: 'order-bank', 'data-order-bank': '' });
    words.forEach((_, wi) => {
      bank.appendChild(
        el(
          'button',
          {
            type: 'button',
            class: 'word-chip',
            'data-word-chip': '',
            'data-word-index': String(wi),
          },
          words[wi],
        ),
      );
    });
    fieldset.appendChild(bank);
    fieldset.appendChild(
      el(
        'button',
        { type: 'button', class: 'btn btn-primary check', 'data-check': '', hidden: '' },
        textos().comprobar,
      ),
    );
  }

  fieldset.appendChild(
    el('p', { class: 'feedback', 'data-feedback': '', role: 'status', 'aria-live': 'polite' }),
  );
  const explanation = el('p', { class: 'explanation', 'data-explanation': '', hidden: '' });
  if (kind === 'choice') explanation.textContent = data.explanation ?? '';
  fieldset.appendChild(explanation);
  if (kind === 'fill-blank' || kind === 'write' || kind === 'order') {
    fieldset.appendChild(
      el(
        'button',
        {
          type: 'button',
          class: 'speak-btn reveal-speak',
          'data-speak': '',
          'data-reveal-speak': '',
          hidden: '',
        },
        `🔊 ${textos().escuchar}`,
      ),
    );
    fieldset.appendChild(
      el(
        'button',
        {
          type: 'button',
          class: 'btn btn-primary shadow-confirm',
          'data-shadow-confirm': '',
          hidden: '',
        },
        '🎤 Ya lo dije en voz alta',
      ),
    );
  }
  fieldset.appendChild(
    el(
      'button',
      { type: 'button', class: 'btn btn-primary next', 'data-next': '', hidden: '' },
      'Siguiente →',
    ),
  );

  return fieldset;
}

// Deja lista la cabecera de una sesión de Practice armada dinámicamente
// (vocabulario/práctica libre/repasar): progreso "1 / N", puntaje inicial y
// el estimado de minutos que usa DailyGoal.astro al completar la sesión.
export function primePracticeCounters(practiceRoot: HTMLElement, itemCount: number): void {
  const progressEl = practiceRoot.querySelector<HTMLElement>('[data-practice-progress]');
  if (progressEl) progressEl.textContent = `1 / ${itemCount}`;
  const scoreText = practiceRoot.querySelector<HTMLElement>('[data-score-text]');
  if (scoreText) scoreText.textContent = `Acertaste 0 / ${itemCount}`;
  practiceRoot.dataset.lessonMinutes = String(Math.max(1, Math.round(itemCount * 0.5)));
}
