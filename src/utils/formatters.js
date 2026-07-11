import { CURRENCY } from "../constants/taxConfig.js";

/** Formats a number as Philippine peso currency, e.g. ₱12,345.67 */
export function formatCurrency(value) {
  const n = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: "currency",
    currency: CURRENCY.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Formats a number with thousands separators, no currency symbol. */
export function formatNumber(value, decimals = 2) {
  const n = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(CURRENCY.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

/** Formats a percentage, e.g. 0.15 -> "15%" */
export function formatPercent(value) {
  return `${Math.round(value * 1000) / 10}%`;
}

/** Formats an ISO date string into "Mon D, YYYY". */
export function formatDate(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(CURRENCY.locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Formats a timestamp for the "saved calculations" list. */
export function formatDateTime(ms) {
  const d = new Date(ms);
  return d.toLocaleString(CURRENCY.locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
