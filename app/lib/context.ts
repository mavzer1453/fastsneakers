import {createHydrogenContext} from '@shopify/hydrogen';
import {AppSession} from '~/lib/session';
import {CART_QUERY_FRAGMENT} from '~/lib/fragments';
import type {CartApiQueryFragment} from 'storefrontapi.generated';
import {buyerCountryFor, getLocaleFromRequest} from '~/lib/i18n';

// Define the additional context object
const additionalContext = {
  // Additional context for custom properties, CMS clients, 3P SDKs, etc.
  // These will be available as both context.propertyName and context.get(propertyContext)
  // Example of complex objects that could be added:
  // cms: await createCMSClient(env),
  // reviews: await createReviewsClient(env),
} as const;

// Automatically augment HydrogenAdditionalContext with the additional context type
type AdditionalContextType = typeof additionalContext;

declare global {
  interface HydrogenAdditionalContext extends AdditionalContextType {}

  // Augment HydrogenCustomCartFragment with the codegen'd cart fragment type so
  // that context.cart.get() and all cart mutations return the extended cart type.
  interface HydrogenCustomCartFragment extends CartApiQueryFragment {}
}

/**
 * Creates Hydrogen context for React Router 7.9.x
 * Returns HydrogenRouterContextProvider with hybrid access patterns
 * */
export async function createHydrogenRouterContext(
  request: Request,
  env: Env,
  executionContext: ExecutionContext,
) {
  /**
   * Open a cache instance in the worker and a custom session instance.
   */
  if (!env?.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is not set');
  }

  const waitUntil = executionContext.waitUntil.bind(executionContext);
  const [cache, session] = await Promise.all([
    caches.open('hydrogen'),
    AppSession.init(request, [env.SESSION_SECRET]),
  ]);

  // Or detect from URL path based on locale subpath, cookies, or any other strategy
  const i18n = getLocaleFromRequest(request);

  const hydrogenContext = createHydrogenContext(
    {
      env,
      request,
      cache,
      waitUntil,
      session,
      i18n,
      cart: {
        queryFragment: CART_QUERY_FRAGMENT,
      },
      // Shopify locks a cart's currency to `buyerIdentity.countryCode`, and a
      // cart created without one takes the country from the shopper's IP. That
      // left visitors outside the selected market reading EUR product prices
      // beside a cart totalled in their own currency -- a shopper in Albania
      // saw "€345.95" on the grid and "ALL 32,600" in the drawer. Seeding the
      // country from the active locale keeps cart, checkout and page prices in
      // one currency. `CountrySelector` overwrites it when the shopper picks a
      // different market.
      buyerIdentity: {
        countryCode: buyerCountryFor(
          i18n.country,
          request.headers.get('oxygen-buyer-country'),
        ) as typeof i18n.country,
      },
    },
    additionalContext,
  );

  return hydrogenContext;
}
