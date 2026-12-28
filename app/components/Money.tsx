import type {ComponentProps, ElementType} from 'react';
import {Money as HydrogenMoney} from '@shopify/hydrogen';

/**
 * Hydrogen's <Money>, except for currencies whose own countries write the
 * comma as the DECIMAL sign (28 Dec 2026).
 *
 * Hydrogen formats every currency the English way, so 33600 HUF showed as
 * "HUF 33,600". Google read that the Hungarian way — 33,6 — and Merchant
 * Center rejected 314 Hungarian offers as "Mismatched product price"
 * (feed 33600 HUF, page "34 HUF"). These currencies now render in their
 * own country's notation ("33 600 Ft"), which no reader can mistake. The
 * amount and the JSON-LD price are unchanged; this is display only.
 */
const NATIVE_LOCALE: Record<string, string> = {
  HUF: 'hu-HU',
  ISK: 'is-IS',
  CZK: 'cs-CZ',
  RSD: 'sr-Latn-RS',
  MKD: 'mk-MK',
  ALL: 'sq-AL',
};

export function nativeMoneyLocale(currencyCode?: string | null) {
  return currencyCode ? NATIVE_LOCALE[currencyCode] : undefined;
}

type MoneyProps = ComponentProps<typeof HydrogenMoney>;

export function Money(props: MoneyProps) {
  const {data, withoutCurrency} = props;
  const locale = nativeMoneyLocale(data?.currencyCode);
  if (!locale || data?.amount == null) return <HydrogenMoney {...props} />;

  const amount = Number(data.amount);
  let text: string;
  try {
    text = new Intl.NumberFormat(locale, {
      style: withoutCurrency ? 'decimal' : 'currency',
      currency: data.currencyCode,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return <HydrogenMoney {...props} />;
  }
  const As = ((props as {as?: ElementType}).as ?? 'div') as ElementType;
  return <As className={(props as {className?: string}).className}>{text}</As>;
}
