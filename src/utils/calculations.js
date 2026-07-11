import {
  NON_TAXABLE_THRESHOLD,
  ANNUAL_TAX_BRACKETS,
  MONTHS_IN_YEAR,
  GOVERNMENT_CONTRIBUTIONS,
} from "../constants/taxConfig.js";

/**
 * Counts the number of calendar months an employee actually worked
 * within the current calendar year, given a start date and an
 * optional end date (defaults to Dec 31 of the start year, or today
 * if the start year is the current year and no end date is given).
 * Falls back to a manually supplied "monthsWorked" override if present.
 */
export function resolveMonthsWorked({ startDate, endDate, monthsWorkedOverride }) {
  if (monthsWorkedOverride && Number(monthsWorkedOverride) > 0) {
    return clamp(Number(monthsWorkedOverride), 0, 12);
  }
  if (!startDate) return 12;

  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return 12;

  const year = start.getFullYear();
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);

  let end = endDate ? new Date(endDate) : yearEnd;
  if (Number.isNaN(end.getTime())) end = yearEnd;
  if (end > yearEnd) end = yearEnd;

  const effectiveStart = start < yearStart ? yearStart : start;
  if (effectiveStart > end) return 0;

  const monthsDiff =
    (end.getFullYear() - effectiveStart.getFullYear()) * 12 +
    (end.getMonth() - effectiveStart.getMonth()) +
    1; // inclusive of the starting month

  return clamp(monthsDiff, 0, 12);
}

function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

/**
 * Core 13th month pay formula per DOLE / PD 851:
 *   13th Month Pay = Total Basic Salary Earned in the Calendar Year ÷ 12
 * Only basic salary counts — overtime, night differential, holiday
 * pay, allowances, and bonuses are excluded from the base by default.
 */
export function computeThirteenthMonthPay({ monthlyBasicSalary, monthsWorked }) {
  const basic = Math.max(0, Number(monthlyBasicSalary) || 0);
  const months = clamp(Number(monthsWorked) || 0, 0, 12);
  const totalBasicSalaryEarned = basic * months;
  const grossThirteenthMonthPay = totalBasicSalaryEarned / MONTHS_IN_YEAR;
  return { totalBasicSalaryEarned, grossThirteenthMonthPay, months };
}

/**
 * Finds the marginal annual tax bracket for a given annual income
 * estimate. Used only to approximate the rate applied to the taxable
 * excess of 13th month pay — see taxConfig.js for caveats.
 */
export function findMarginalBracket(annualIncomeEstimate) {
  const income = Math.max(0, Number(annualIncomeEstimate) || 0);
  return (
    ANNUAL_TAX_BRACKETS.find((b) => income >= b.min && income < b.max) ||
    ANNUAL_TAX_BRACKETS[ANNUAL_TAX_BRACKETS.length - 1]
  );
}

/**
 * Splits 13th month pay (plus any other "other benefits" the user
 * declares as taxable-eligible) into non-taxable and taxable portions
 * per the ₱90,000 combined ceiling, then estimates withholding tax
 * on the taxable excess using the marginal rate implied by the
 * employee's estimated annual basic salary.
 */
export function computeTaxBreakdown({
  grossThirteenthMonthPay,
  otherTaxableBenefits = 0,
  monthlyBasicSalary = 0,
}) {
  const combined = Math.max(0, grossThirteenthMonthPay) + Math.max(0, otherTaxableBenefits);
  const nonTaxableAmount = Math.min(combined, NON_TAXABLE_THRESHOLD);
  const taxableAmount = Math.max(0, combined - NON_TAXABLE_THRESHOLD);

  const estimatedAnnualIncome = Math.max(0, Number(monthlyBasicSalary) || 0) * MONTHS_IN_YEAR;
  const bracket = findMarginalBracket(estimatedAnnualIncome);
  const estimatedWithholdingTax = taxableAmount * bracket.rate;

  // Non-taxable portion is allocated first from the 13th month pay itself.
  const nonTaxableFromThirteenth = Math.min(grossThirteenthMonthPay, nonTaxableAmount);
  const taxableFromThirteenth = Math.max(0, grossThirteenthMonthPay - nonTaxableFromThirteenth);

  return {
    nonTaxableAmount,
    taxableAmount,
    nonTaxableFromThirteenth,
    taxableFromThirteenth,
    marginalRate: bracket.rate,
    estimatedWithholdingTax,
  };
}

/** Rough estimate of employee-side government contributions for context only. */
export function computeGovernmentContributions(monthlyBasicSalary) {
  const basic = Math.max(0, Number(monthlyBasicSalary) || 0);
  const entries = Object.entries(GOVERNMENT_CONTRIBUTIONS).map(([key, cfg]) => {
    const amount = Math.min(basic * cfg.estimateRate, cfg.cap);
    return { key, label: cfg.label, amount };
  });
  const total = entries.reduce((sum, e) => sum + e.amount, 0);
  return { entries, total };
}

/**
 * Runs the full calculation pipeline from raw form input to a
 * complete result object the UI can render directly.
 */
export function runFullCalculation(input) {
  const {
    monthlyBasicSalary,
    startDate,
    endDate,
    monthsWorkedOverride,
    bonus = 0,
    allowances = 0,
    otherTaxableIncome = 0,
    otherNonTaxableIncome = 0,
    computeTax = true,
    includeGovernmentContributions = false,
    receiveSeparationPay = false,
  } = input;

  const months = resolveMonthsWorked({ startDate, endDate, monthsWorkedOverride });
  const { totalBasicSalaryEarned, grossThirteenthMonthPay } = computeThirteenthMonthPay({
    monthlyBasicSalary,
    monthsWorked: months,
  });

  let taxBreakdown = null;
  if (computeTax) {
    taxBreakdown = computeTaxBreakdown({
      grossThirteenthMonthPay,
      otherTaxableBenefits: Number(otherTaxableIncome) || 0,
      monthlyBasicSalary,
    });
  }

  const govContributions = includeGovernmentContributions
    ? computeGovernmentContributions(monthlyBasicSalary)
    : { entries: [], total: 0 };

  const estimatedTax = taxBreakdown ? taxBreakdown.estimatedWithholdingTax : 0;
  const netTakeHome =
    grossThirteenthMonthPay +
    (Number(otherNonTaxableIncome) || 0) -
    estimatedTax -
    govContributions.total;

  return {
    inputs: input,
    months,
    totalBasicSalaryEarned,
    grossThirteenthMonthPay,
    bonus: Number(bonus) || 0,
    allowances: Number(allowances) || 0,
    taxBreakdown,
    govContributions,
    netTakeHome,
    receiveSeparationPay: Boolean(receiveSeparationPay),
    computedAt: Date.now(),
  };
}
