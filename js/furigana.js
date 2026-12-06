/**
 * KAGI (鍵) — Ruby Furigana Builder & Kanji Chip Helpers
 * Builds clean <ruby> annotations with smart okurigana trimming and tap-to-toggle support.
 */

const KANJI_RE = /[\u4e00-\u9faf]/;
const KANJI_GLOBAL_RE = /[\u4e00-\u9faf]/g;

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hasKanji(str) {
  return KANJI_RE.test(String(str || ''));
}

export function extractKanji(str) {
  const matches = String(str || '').match(KANJI_GLOBAL_RE) || [];
  return [...new Set(matches)];
}

/**
 * Renders <ruby> furigana above kanji, keeping shared leading/trailing kana (okurigana) outside <ruby>.
 * When interactive=true, tapping toggles `.rt-visible` on the ruby element.
 */
export function renderRubyHtml(jp, kana, { showByDefault = false, interactive = true } = {}) {
  const text = String(jp || '');
  const reading = String(kana || '');

  if (!text || !reading || text === reading || !hasKanji(text)) {
    return esc(text);
  }

  // Trim matching leading non-kanji characters (e.g., お願い / おねがい)
  let prefixLen = 0;
  while (
    prefixLen < text.length &&
    prefixLen < reading.length &&
    text[prefixLen] === reading[prefixLen] &&
    !KANJI_RE.test(text[prefixLen])
  ) {
    prefixLen += 1;
  }

  // Trim matching trailing non-kanji characters (okurigana, e.g., 出かけます / でかけます)
  let suffixLen = 0;
  while (
    suffixLen < text.length - prefixLen &&
    suffixLen < reading.length - prefixLen &&
    text[text.length - 1 - suffixLen] === reading[reading.length - 1 - suffixLen] &&
    !KANJI_RE.test(text[text.length - 1 - suffixLen])
  ) {
    suffixLen += 1;
  }

  const prefix = text.slice(0, prefixLen);
  const coreText = text.slice(prefixLen, text.length - suffixLen);
  const suffix = suffixLen > 0 ? text.slice(text.length - suffixLen) : '';
  const coreReading = reading.slice(prefixLen, reading.length - suffixLen);

  if (!coreText || !coreReading) {
    return esc(text);
  }

  const cls = [
    'kagi-ruby',
    showByDefault ? 'rt-visible' : '',
    interactive ? 'is-interactive' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const titleAttr = interactive ? ' title="Tap to toggle furigana"' : '';
  const dataAttr = interactive ? ' data-furigana-toggle="1"' : '';

  return `${esc(prefix)}<ruby class="${cls}"${dataAttr}${titleAttr}>${esc(coreText)}<rt>${esc(coreReading)}</rt></ruby>${esc(suffix)}`;
}

/**
 * Renders compact clickable kanji pills for inspecting radicals, components, and example words.
 */
export function renderKanjiChipsHtml(text, kanjiData) {
  const chars = extractKanji(text).filter((ch) => kanjiData && kanjiData[ch]);
  if (!chars.length) return '';
  return `
    <div class="kanji-chip-row" aria-label="Inspect kanji details">
      <span class="kanji-chip-label">Kanji</span>
      ${chars
        .map(
          (ch) =>
            `<button type="button" class="kanji-chip js-kanji-inspect" data-kanji="${esc(ch)}" title="Inspect ${esc(ch)}">${esc(ch)}</button>`
        )
        .join('')}
    </div>
  `;
}
