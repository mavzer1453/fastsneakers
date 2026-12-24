import type {I18nBase} from '@shopify/hydrogen';

export interface I18nLocale extends I18nBase {
  pathPrefix: string;
}

/**
 * A single storefront locale. Shopify localizes prices, currency and
 * translated content whenever we pass `country` + `language` to the
 * Storefront API via the `@inContext` directive.
 *
 * `currency` and `label` are only used for the UI (the country selector);
 * the actual currency shown on products always comes from Shopify based on
 * the `country` code.
 */
export interface Locale {
  label: string;
  /** Flag emoji of the language, shown in the selector. */
  flag: string;
  language: I18nLocale['language'];
  country: I18nLocale['country'];
  currency: string;
  /** URL prefix, e.g. `/de-de`. Empty string for the default locale. */
  pathPrefix: string;
}

/**
 * Language and currency are selected independently in the UI. The Storefront
 * API prices by COUNTRY, so each currency maps to a representative country;
 * a language + currency pair resolves to one locale (URL prefix
 * `/{language}-{country}`). Default: English + EUR at the un-prefixed root.
 */
export interface LanguageOption {
  code: I18nLocale['language'];
  label: string;
  flag: string;
}

export interface CurrencyOption {
  code: string;
  label: string;
  symbol: string;
  /** Representative country that Shopify prices this currency through. */
  country: I18nLocale['country'];
  flag: string;
}

/**
 * Each language is named in itself, never in English: a Turkish shopper looks
 * for "Türkçe", not "Turkish".
 *
 * These codes have to match the locales published in Shopify admin, because
 * the same value is sent to the Storefront API as `@inContext(language:)` —
 * an unpublished locale silently returns English.
 */
export const LANGUAGES: LanguageOption[] = [
  {code: 'EN', label: 'English', flag: '🇬🇧'},
  {code: 'DE', label: 'Deutsch', flag: '🇩🇪'},
  {code: 'FR', label: 'Français', flag: '🇫🇷'},
  {code: 'ES', label: 'Español', flag: '🇪🇸'},
  {code: 'IT', label: 'Italiano', flag: '🇮🇹'},
  {code: 'SV', label: 'Svenska', flag: '🇸🇪'},
  {code: 'TR', label: 'Türkçe', flag: '🇹🇷'},
];

/**
 * One entry per currency of the countries in the store's shipping zones.
 * Note: prices only actually convert for countries enabled in Shopify
 * Admin → Settings → Markets; others fall back to the store currency.
 *
 * Removed 24 Sep 2026 because Shopify charged EUR for them (the selector
 * said one currency, the product page and checkout another): NOK (Norway's
 * market is on EUR — enable NOK there, then add it back), BGN (Bulgaria is
 * on the euro since 1 Jan 2026) and BYN. Old /xx-no, /xx-bg, /xx-by URLs 301
 * to the same language's euro store via the ($locale) route guard.
 */
export const CURRENCIES: CurrencyOption[] = [
  {code: 'EUR', label: 'Euro', symbol: '€', country: 'NL', flag: '🇪🇺'},
  {code: 'USD', label: 'US Dollar', symbol: '$', country: 'US', flag: '🇺🇸'},
  {code: 'CAD', label: 'Canadian Dollar', symbol: '$', country: 'CA', flag: '🇨🇦'},
  {code: 'GBP', label: 'British Pound', symbol: '£', country: 'GB', flag: '🇬🇧'},
  {code: 'CHF', label: 'Swiss Franc', symbol: 'CHF', country: 'CH', flag: '🇨🇭'},
  {code: 'DKK', label: 'Danish Krone', symbol: 'kr', country: 'DK', flag: '🇩🇰'},
  {code: 'SEK', label: 'Swedish Krona', symbol: 'kr', country: 'SE', flag: '🇸🇪'},
  {code: 'NOK', label: 'Norwegian Krone', symbol: 'kr', country: 'NO', flag: '🇳🇴'},
  {code: 'PLN', label: 'Polish Złoty', symbol: 'zł', country: 'PL', flag: '🇵🇱'},
  {code: 'CZK', label: 'Czech Koruna', symbol: 'Kč', country: 'CZ', flag: '🇨🇿'},
  {code: 'HUF', label: 'Hungarian Forint', symbol: 'Ft', country: 'HU', flag: '🇭🇺'},
  {code: 'RON', label: 'Romanian Leu', symbol: 'lei', country: 'RO', flag: '🇷🇴'},
  {code: 'ISK', label: 'Icelandic Króna', symbol: 'kr', country: 'IS', flag: '🇮🇸'},
  {code: 'RSD', label: 'Serbian Dinar', symbol: 'дин', country: 'RS', flag: '🇷🇸'},
  {code: 'BAM', label: 'Bosnian Mark', symbol: 'KM', country: 'BA', flag: '🇧🇦'},
  {code: 'MKD', label: 'Macedonian Denar', symbol: 'ден', country: 'MK', flag: '🇲🇰'},
  {code: 'ALL', label: 'Albanian Lek', symbol: 'L', country: 'AL', flag: '🇦🇱'},
  {code: 'MDL', label: 'Moldovan Leu', symbol: 'L', country: 'MD', flag: '🇲🇩'},
  {code: 'TRY', label: 'Turkish Lira', symbol: '₺', country: 'TR', flag: '🇹🇷'},
  {code: 'AUD', label: 'Australian Dollar', symbol: '$', country: 'AU', flag: '🇦🇺'},
  {code: 'NZD', label: 'New Zealand Dollar', symbol: '$', country: 'NZ', flag: '🇳🇿'},
];

/**
 * For EUR, prefer the language's own euro country so the common URLs stay
 * natural (`/nl-nl`, `/de-de`, `/fr-fr`, `/it-it`) instead of e.g. `/de-nl`.
 */
const EUR_COUNTRY_BY_LANGUAGE: Partial<
  Record<I18nLocale['language'], I18nLocale['country']>
> = {
  EN: 'NL',
  DE: 'DE',
  FR: 'FR',
  ES: 'ES',
  IT: 'IT',
  // Swedish and Turkish are deliberately ABSENT, so their euro locale falls
  // back to NL (/sv-nl, /tr-nl).
  //
  // Pinning them to their own country looked tidier — /sv-se, /tr-tr — but
  // SEK and TRY resolve to those same countries, so both language+currency
  // pairs generated the SAME URL prefix. `getLocaleFromRequest` takes the
  // first match and EUR is first in CURRENCIES, so the krona and lira
  // options were unreachable: picking SEK navigated to /sv-se and landed
  // back on euros. Anything mapped here needs a currency that resolves
  // somewhere else, which is why EN→NL is safe and SV→SE was not.
};

/** Every language × currency combination the storefront supports. */
export const SUPPORTED_LOCALES: Locale[] = LANGUAGES.flatMap((lang) =>
  CURRENCIES.map((currency) => {
    const country =
      currency.code === 'EUR'
        ? (EUR_COUNTRY_BY_LANGUAGE[lang.code] ?? currency.country)
        : currency.country;
    const isDefault = lang.code === 'EN' && currency.code === 'EUR';
    return {
      label: `${lang.label} · ${currency.code}`,
      flag: lang.flag,
      language: lang.code,
      country,
      currency: currency.code,
      pathPrefix: isDefault
        ? ''
        : `/${lang.code.toLowerCase()}-${country.toLowerCase()}`,
    };
  }),
);

/** English + EUR at the un-prefixed root. */
export const DEFAULT_LOCALE: Locale = SUPPORTED_LOCALES.find(
  (locale) => locale.pathPrefix === '',
)!;

export function getCurrency(code: string): CurrencyOption {
  return (
    CURRENCIES.find((currency) => currency.code === code) ?? CURRENCIES[0]
  );
}

/**
 * First-visit geolocation defaults: which currency a visitor's country
 * should see, and which of our languages (if any) matches how they read.
 *
 * Every country here maps to one of the currencies in `CURRENCIES` — this
 * never invents a currency we don't already support. Countries not listed
 * simply get no redirect and land on the default English/EUR store, exactly
 * as if this table didn't exist for them.
 *
 * Language defaults to English unless overridden below — a currency match
 * with no language match (e.g. Albania: ALL is supported, Albanian isn't)
 * is exactly the case that should fall back to English, not fail entirely.
 */
const EUROZONE_COUNTRIES = [
  'DE', 'FR', 'ES', 'IT', 'AT', 'BE', 'NL', 'PT', 'IE', 'GR', 'FI',
  'LU', 'MT', 'CY', 'SK', 'SI', 'EE', 'LV', 'LT', 'HR',
  // Non-EU territories that use the euro unilaterally or by agreement.
  'AD', 'MC', 'SM', 'VA', 'ME', 'XK',
  // Bulgaria joined the euro on 1 Jan 2026.
  'BG',
  // Not a euro country, but Shopify Markets prices it in EUR (its own
  // currency is not enabled). Showing BYN would promise a currency the
  // checkout never charges. Norway left this list on 24 Dec 2026: it now has
  // its own "Norway" market priced in NOK.
  'BY',
] as const;

const SINGLE_CURRENCY_COUNTRIES: Record<string, string> = {
  US: 'USD', GB: 'GBP', CH: 'CHF', DK: 'DKK', SE: 'SEK', NO: 'NOK',
  PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', IS: 'ISK',
  RS: 'RSD', BA: 'BAM', MK: 'MKD', AL: 'ALL', MD: 'MDL',
  CA: 'CAD', AU: 'AUD', NZ: 'NZD',
  TR: 'TRY',
};

/** Countries whose language should override the English default. */
const COUNTRY_LANGUAGE_OVERRIDES: Record<string, LanguageOption['code']> = {
  DE: 'DE', AT: 'DE', CH: 'DE',
  FR: 'FR',
  ES: 'ES',
  IT: 'IT',
  SE: 'SV',
  TR: 'TR',
};

/**
 * The country the cart and checkout should use. Every euro locale shares one
 * URL country (English/EUR is "NL"), but a shopper in Belgium must reach the
 * checkout as a Belgian buyer — otherwise Belgian payment methods such as
 * Bancontact are hidden and Dutch ones are offered instead. Prices do not
 * change: every eurozone country is in the same EUR market. Outside the
 * eurozone, or with no geo header, the locale's own country is used.
 */
export function buyerCountryFor(
  localeCountry: string,
  geoCountry: string | null | undefined,
): string {
  const euro = (c: string) =>
    EUROZONE_COUNTRIES.includes(c as (typeof EUROZONE_COUNTRIES)[number]);
  const geo = geoCountry?.toUpperCase();
  if (geo && euro(localeCountry) && euro(geo)) return geo;
  return localeCountry;
}

/**
 * Resolves a visitor's ISO country code (from Oxygen's `oxygen-buyer-country`
 * header) to one of our supported locales, or `null` if the country isn't
 * one we have a currency for — callers should treat `null` as "no opinion,
 * leave them on the default locale."
 */
export function resolveLocaleForCountry(
  countryCode: string | null | undefined,
): Locale | null {
  if (!countryCode) return null;
  const country = countryCode.toUpperCase();

  const currency = EUROZONE_COUNTRIES.includes(
    country as (typeof EUROZONE_COUNTRIES)[number],
  )
    ? 'EUR'
    : SINGLE_CURRENCY_COUNTRIES[country];
  if (!currency) return null;

  const language = COUNTRY_LANGUAGE_OVERRIDES[country] ?? 'EN';

  return (
    SUPPORTED_LOCALES.find(
      (locale) => locale.language === language && locale.currency === currency,
    ) ?? null
  );
}

/**
 * Euro countries whose visitors get the store in their browser language on
 * a first visit (only the language changes; it stays the euro store).
 * Belgium: French (Wallonia, Brussels) → /fr-fr, German (Ostbelgien) →
 * /de-de. There is no Dutch store yet, so a Dutch-speaking (Flemish)
 * browser keeps the English store, as before.
 */
const BROWSER_LANGUAGE_COUNTRIES: Record<string, LanguageOption['code'][]> = {
  BE: ['FR', 'DE'],
};

/**
 * First-visit guess for a real visitor: the country's store, in the
 * visitor's own language when the country has several (Switzerland:
 * German, French, Italian; Canada: English, French). The browser's
 * Accept-Language decides, in its own order of preference (English counts
 * too); a language the store doesn't offer is skipped, and without a match
 * the country's main language stays (German for Switzerland). The country
 * itself always comes from the visitor's location, never from the browser:
 * a French visitor in France gets /fr-fr in euros, never /fr-ch.
 */
export function resolveLocaleForVisitor(
  countryCode: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Locale | null {
  const base = resolveLocaleForCountry(countryCode);
  if (!base || !countryCode || !acceptLanguage) return base;
  const extras =
    EXTRA_REGIONAL_LANGUAGES[countryCode.toUpperCase()] ??
    BROWSER_LANGUAGE_COUNTRIES[countryCode.toUpperCase()];
  if (!extras?.length) return base;

  // English too: an English-speaking visitor in Switzerland reads the
  // English store in francs (/en-ch) rather than the German one.
  const allowed = [...new Set([base.language, ...extras, 'EN'])];
  const preferred = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith('q='));
      return {
        language: tag.split('-')[0].toUpperCase(),
        q: q ? Number(q.slice(2)) || 0 : 1,
        index,
      };
    })
    .filter((entry) => entry.language && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  // Dutch (a Flemish browser) is a language we don't sell in yet: it ends
  // the search, so "nl, fr, en" keeps the English store instead of jumping
  // to French because French happens to be second.
  const match = preferred.find(
    (entry) =>
      entry.language === 'NL' ||
      allowed.includes(entry.language as LanguageOption['code']),
  );
  if (!match || match.language === 'NL' || match.language === base.language) {
    return base;
  }

  return (
    SUPPORTED_LOCALES.find(
      (locale) =>
        locale.language === match.language && locale.currency === base.currency,
    ) ?? base
  );
}

/**
 * The locales that are a real regional store: for every non-euro country we
 * ship to, the locale a visitor from that country lands on (/en-gb for the
 * UK, /en-us, /de-ch, /sv-se, /tr-tr ...), plus the other official
 * languages of multilingual countries (/fr-ch, /it-ch, /fr-ca). These are the pages that carry a
 * country's own currency and prices, so each is indexed on its own URL with
 * its own hreflang (en-GB, en-US, de-CH ...). Every other non-euro
 * combination (German in pounds, Turkish in dollars ...) is nobody's
 * natural store and keeps collapsing onto its language's euro page.
 */
/**
 * Countries with more than one official language we write in. Their other
 * languages are a real regional store too: a French-speaking Swiss shopper
 * who finds us on google.ch in French must land on /fr-ch in francs, not on
 * /fr-fr in euros (hreflang fr-CH, it-CH, fr-CA).
 */
const EXTRA_REGIONAL_LANGUAGES: Record<string, LanguageOption['code'][]> = {
  CH: ['FR', 'IT'],
  CA: ['FR'],
};

export const REGIONAL_LOCALES: Locale[] = Object.keys(SINGLE_CURRENCY_COUNTRIES)
  .flatMap((country) => [
    resolveLocaleForCountry(country),
    ...(EXTRA_REGIONAL_LANGUAGES[country] ?? []).map(
      (language) =>
        SUPPORTED_LOCALES.find(
          (locale) =>
            locale.language === language &&
            locale.currency === SINGLE_CURRENCY_COUNTRIES[country],
        ) ?? null,
    ),
  ])
  .filter((locale): locale is Locale => Boolean(locale && locale.pathPrefix))
  .filter(
    (locale, index, all) =>
      all.findIndex((other) => other.pathPrefix === locale.pathPrefix) === index,
  );

/** hreflang value of an indexed locale: bare language for the euro stores. */
export function hreflangOf(locale: Locale): string {
  return locale.currency === 'EUR'
    ? locale.language.toLowerCase()
    : `${locale.language.toLowerCase()}-${locale.country.toUpperCase()}`;
}

/**
 * Translates a Shopify Markets link into the matching Hydrogen locale URL.
 *
 * Google Shopping (and anything else fed by the Shopify Google & YouTube app)
 * links to the Online Store domain with Shopify's own market format:
 *   /products/x?variant=1&country=GB&currency=GBP        (English feeds)
 *   /de/products/x?variant=1&country=CH&currency=CHF     (other languages)
 * The checkout domain's theme forwards those paths unchanged to Hydrogen,
 * which knows neither the `/de/` language subfolder (→ 404, Merchant Center
 * "Product page unavailable") nor the `country`/`currency` parameters (→ the
 * page shows euros while the ad and the feed promise pounds). This maps
 * them onto our `/{language}-{country}` prefixes, e.g. `/en-gb/products/x`.
 *
 * Applies to crawlers too: the landing page Google checks must show the
 * same currency and price as the feed. Returns `null` when the URL needs no
 * change (already prefixed, or plain English/EUR without market hints).
 */
export function marketLinkRedirect(href: string): string | null {
  const url = new URL(href);
  const pathname = url.pathname;

  const hasPrefix = SUPPORTED_LOCALES.some(
    (locale) =>
      locale.pathPrefix &&
      (pathname.toLowerCase() === locale.pathPrefix ||
        pathname.toLowerCase().startsWith(locale.pathPrefix + '/')),
  );
  if (hasPrefix) return null;

  const segments = pathname.split('/');
  const first = (segments[1] ?? '').toLowerCase();
  let language: LanguageOption['code'] | null = null;
  let rest = pathname;
  const shopifyLanguage = LANGUAGES.find(
    (lang) => lang.code.toLowerCase() === first,
  );
  if (shopifyLanguage) {
    language = shopifyLanguage.code;
    rest = '/' + segments.slice(2).join('/');
  }

  const currencyParam = url.searchParams.get('currency')?.toUpperCase() ?? null;
  const countryParam = url.searchParams.get('country')?.toUpperCase() ?? null;
  if (!language && !currencyParam && !countryParam) return null;

  let currency =
    currencyParam && CURRENCIES.some((c) => c.code === currencyParam)
      ? currencyParam
      : null;
  if (!currency && countryParam) {
    currency = resolveLocaleForCountry(countryParam)?.currency ?? null;
  }
  currency ??= 'EUR';

  const wanted = language ?? 'EN';
  const target =
    SUPPORTED_LOCALES.find(
      (locale) => locale.language === wanted && locale.currency === currency,
    ) ??
    SUPPORTED_LOCALES.find(
      (locale) => locale.language === 'EN' && locale.currency === currency,
    ) ??
    DEFAULT_LOCALE;

  // English/EUR lives at the unprefixed root: an English link that only
  // carries euro hints already shows the right store — leave it alone.
  if (!target.pathPrefix && !language) return null;

  url.searchParams.delete('country');
  url.searchParams.delete('currency');
  const search = url.searchParams.toString();

  const path = rest === '/' && target.pathPrefix ? '' : rest || '/';
  return target.pathPrefix + path + (search ? '?' + search : '');
}


/**
 * Prefixes an internal path with the active market prefix, for server-side
 * redirects in loaders/actions. Mirrors `useLocalizedHref()` on the client.
 *
 * Usage: `redirect(localizePath('/account/orders', context.storefront.i18n))`
 */
export function localizePath(
  path: string,
  i18n: I18nBase | I18nLocale,
): string {
  const prefix = ('pathPrefix' in i18n ? i18n.pathPrefix : '') ?? '';
  if (!path.startsWith('/')) return path;
  if (prefix && (path === prefix || path.startsWith(prefix + '/'))) {
    return path;
  }
  return prefix + path;
}

/**
 * Detect the active locale from the request URL.
 * The first path segment (e.g. `/de-de/products/...`) selects the market.
 * Falls back to the default locale (US / USD) when no valid prefix is present.
 */
export function getLocaleFromRequest(request: Request): I18nLocale {
  return getLocaleFromPathname(new URL(request.url).pathname);
}

/**
 * The same lookup from a bare pathname. The browser uses it before hydration
 * (entry.client) to know which language file to fetch, so it MUST resolve
 * exactly as the server did — hence one implementation, not two.
 */
export function getLocaleFromPathname(rawPathname: string): I18nLocale {
  // React Router's single-fetch appends a `.data` suffix to the pathname on
  // client-side navigations (e.g. `/nl-nl.data`). Strip it before reading the
  // locale, otherwise the first path segment (`nl-nl.data`) matches no market
  // and the `($locale)` route guard would 404 on every SPA navigation.
  const pathname = rawPathname.endsWith('.data')
    ? rawPathname.slice(0, -'.data'.length)
    : rawPathname;

  const firstPathPart = '/' + (pathname.split('/')[1]?.toLowerCase() ?? '');

  const matched = SUPPORTED_LOCALES.find(
    (locale) => locale.pathPrefix.toLowerCase() === firstPathPart,
  );

  const locale = matched ?? DEFAULT_LOCALE;

  return {
    language: locale.language,
    country: locale.country,
    pathPrefix: locale.pathPrefix,
  };
}
