import {redirect} from 'react-router';
import type {Route} from './+types/($locale).pages.authenticity';
import {localizePath} from '~/lib/i18n';

/**
 * The authenticity page described a hand-check that does not happen: every
 * order ships straight from our partner warehouse. It is retired; old links
 * and anything already crawled go to the About page instead of a 404.
 */
export async function loader({context}: Route.LoaderArgs) {
  return redirect(localizePath('/pages/about', context.storefront.i18n), 301);
}
