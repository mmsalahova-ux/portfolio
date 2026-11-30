// Typography for every piece of site text (owner rule: SBOL Typograph JS for all texts).
// Engine: vendor/sbol-typograph (generated from upstream, never edit by hand).
// Built for Russian, so Russian text is used as the engine returns it («», dashes, hanging prepositions).
// For English a few conventions are adapted afterwards.
import { runTypograph } from '../vendor/sbol-typograph/typograph-core.mjs';

const NBSP = ' ';
let locale = 'en';

/** Switch the language of the text that is typographed next ('en' or 'ru'). */
export function setLocale(l) {
  locale = l;
}

function toEnglish(text) {
  return text
    .replace(/„([^“]*)“/g, '‘$1’')
    .replace(/«/g, '“')
    .replace(/»/g, '”')
    .replace(/(\p{L})'(\p{L})/gu, '$1’$2')
    .replace(/(?<=\S) - (?=\S)/g, ' — ');
}

/** Visible text. */
export function tg(input) {
  if (!input) return input;
  const clean = input.replace(/(&nbsp;|\\u00A0| )/gi, ' ');
  const out = runTypograph(clean);
  return locale === 'ru' ? out : toEnglish(out);
}

/** Meta tags, aria-labels, alt text: normal spaces. */
export function tp(input) {
  return tg(input).split(NBSP).join(' ');
}

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Visible text as safe HTML. */
export const th = (input) => esc(tg(input));
/** Plain text as safe attribute value. */
export const ta = (input) => esc(tp(input));
