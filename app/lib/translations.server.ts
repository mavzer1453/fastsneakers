/**
 * Server half of `~/lib/translations`: every language, registered up front.
 *
 * A server render cannot pause to fetch a language file, and the worker
 * serves all six languages from one process, so it simply holds them all.
 * The `.server` suffix keeps this file — and with it the static imports of
 * all six maps — out of the browser bundle, which is the entire point: the
 * browser loads one language on demand instead.
 *
 * Used by `entry.server.tsx` (it calls `registerServerLanguages`). Nothing else needs it.
 */
import {registerLanguage} from '~/lib/translations';
import {DE} from './translations/de';
import {FR} from './translations/fr';
import {ES} from './translations/es';
import {IT} from './translations/it';
import {SV} from './translations/sv';
import {TR} from './translations/tr';

/**
 * Called explicitly by entry.server. A bare side-effect import is not enough:
 * package.json declares `"sideEffects": false`, so the bundler is free to drop
 * `import '~/lib/translations.server'` entirely — which it did, and every
 * server render came out in English until the browser translated it.
 */
export function registerServerLanguages() {
  registerLanguage('DE', DE);
  registerLanguage('FR', FR);
  registerLanguage('ES', ES);
  registerLanguage('IT', IT);
  registerLanguage('SV', SV);
  registerLanguage('TR', TR);
}

registerServerLanguages();
