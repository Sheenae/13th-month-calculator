/**
 * taxConfig.js
 * ------------------------------------------------------------------
 * Single source of truth for every Philippine payroll/tax number the
 * app relies on. Nothing outside this file should hardcode a rate,
 * a threshold, or a peso amount — update it here and the whole app
 * follows.
 *
 * Sources (verify before relying on this for real payroll decisions):
 *  - NIRC Sec. 32(B)(7)(e), as amended by TRAIN Law (RA 10963)
 *  - BIR Revenue Regulations No. 8-2018 (revised withholding tax table)
 *  - Labor Code of the Philippines, Presidential Decree No. 851
 * ------------------------------------------------------------------
 */

export const APP_META = {
  name: "13th Month Pay Calculator",
  region: "Philippines",
  lastConfigReview: "2026-01-01",
};

/** ₱90,000 combined ceiling on 13th month pay + other benefits (TRAIN Law). */
export const NON_TAXABLE_THRESHOLD = 90000;

export const CURRENCY = {
  code: "PHP",
  symbol: "₱",
  locale: "en-PH",
};

/**
 * Simplified ANNUAL withholding tax table (BIR RR 8-2018, in effect
 * since Jan 1, 2023). Used only to estimate the marginal rate that
 * would apply to the taxable excess of 13th month pay — a real
 * payslip depends on the employee's full annual tax computation,
 * so this is deliberately labelled an estimate everywhere it surfaces.
 */
export const ANNUAL_TAX_BRACKETS = [
  { min: 0, max: 250000, rate: 0, base: 0 },
  { min: 250000, max: 400000, rate: 0.15, base: 0 },
  { min: 400000, max: 800000, rate: 0.2, base: 22500 },
  { min: 800000, max: 2000000, rate: 0.25, base: 102500 },
  { min: 2000000, max: 8000000, rate: 0.3, base: 402500 },
  { min: 8000000, max: Infinity, rate: 0.35, base: 2202500 },
];

/** Employment types recognized by the calculator. */
export const EMPLOYMENT_TYPES = [
  { value: "regular", label: "Regular" },
  { value: "probationary", label: "Probationary" },
  { value: "contractual", label: "Contractual" },
];

/** Tax status options (kept simple — used for context, not the bracket math). */
export const TAX_STATUS_OPTIONS = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married" },
  { value: "head", label: "Head of Household" },
];

/** Optional government-contribution presets (illustrative monthly figures). */
export const GOVERNMENT_CONTRIBUTIONS = {
  sss: { label: "SSS", estimateRate: 0.045, cap: 1350 },
  philhealth: { label: "PhilHealth", estimateRate: 0.025, cap: 5000 },
  pagibig: { label: "Pag-IBIG", estimateRate: 0.02, cap: 200 },
};

/** Christmas theme tokens, kept here so the palette is configurable too. */
export const THEME_COLORS = {
  christmasRed: "#C41E3A",
  emeraldGreen: "#0F5132",
  gold: "#D4AF37",
  snowWhite: "#FFFDF9",
  softGray: "#6B7280",
  midnight: "#0B1F17",
};

export const MONTHS_IN_YEAR = 12;
