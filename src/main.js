import { runFullCalculation } from "./utils/calculations.js";
import { formatCurrency, formatPercent } from "./utils/formatters.js";
import {
  getSavedCalculations,
  saveCalculation,
  deleteCalculation,
  getStoredTheme,
  setStoredTheme,
  encodeStateToParam,
  decodeStateFromParam,
} from "./utils/storage.js";
import { initSnowfall } from "./components/snowfall.js";
import { fireConfetti } from "./components/confetti.js";
import { showToast } from "./components/toast.js";
import { countUpCurrency } from "./components/countUp.js";
import { NON_TAXABLE_THRESHOLD } from "./constants/taxConfig.js";

const form = document.getElementById("calculator-form");
const fields = [
  "monthlyBasicSalary",
  "startDate",
  "endDate",
  "monthsWorkedOverride",
  "employmentType",
  "taxStatus",
  "bonus",
  "allowances",
  "otherTaxableIncome",
  "otherNonTaxableIncome",
  "computeTax",
  "includeGovernmentContributions",
  "receiveSeparationPay",
];

let lastResult = null;

/* ---------------------------- Init ---------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("footer-year").textContent = new Date().getFullYear();
  initSnowfall("snow-canvas");
  initTheme();
  initAccordion();
  hydrateFromShareLink();
  wireForm();
  wireBonusFeatures();
  updateSavedCount();
  updateProgress();
  // Run once so the ticket isn't blank on load.
  handleCalculate({ silent: true });
});

/* ---------------------------- Theme ---------------------------- */
function initTheme() {
  const stored = getStoredTheme();
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = stored ? stored === "dark" : prefersDark;
  setTheme(isDark);

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const nowDark = !document.documentElement.classList.contains("dark");
    setTheme(nowDark);
    setStoredTheme(nowDark ? "dark" : "light");
  });
}

function setTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  document.getElementById("theme-icon").textContent = isDark ? "☀️" : "🌙";
}

/* ---------------------------- Accordion ---------------------------- */
function initAccordion() {
  document.querySelectorAll(".accordion-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.closest(".accordion-item").querySelector(".accordion-panel");
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("is-open", !expanded);
    });
  });
}

/* ---------------------------- Form wiring ---------------------------- */
function wireForm() {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleCalculate({ silent: false });
  });

  fields.forEach((name) => {
    const el = form.elements[name];
    if (!el) return;
    const evt = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evt, () => {
      updateProgress();
      handleCalculate({ silent: true });
    });
  });

  document.getElementById("example-btn").addEventListener("click", () => {
    form.elements.monthlyBasicSalary.value = "32000";
    form.elements.startDate.value = `${new Date().getFullYear()}-01-01`;
    form.elements.endDate.value = "";
    form.elements.monthsWorkedOverride.value = "";
    form.elements.employmentType.value = "regular";
    form.elements.taxStatus.value = "single";
    form.elements.bonus.value = "5000";
    form.elements.allowances.value = "2000";
    form.elements.otherTaxableIncome.value = "0";
    form.elements.otherNonTaxableIncome.value = "0";
    form.elements.computeTax.checked = true;
    form.elements.includeGovernmentContributions.checked = true;
    form.elements.receiveSeparationPay.checked = false;
    updateProgress();
    handleCalculate({ silent: false });
    showToast("Loaded an example calculation 🎁", "info");
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    form.reset();
    form.elements.computeTax.checked = true;
    updateProgress();
    handleCalculate({ silent: true });
    showToast("Calculator reset", "info");
  });
}

function getFormState() {
  const state = {};
  fields.forEach((name) => {
    const el = form.elements[name];
    if (!el) return;
    state[name] = el.type === "checkbox" ? el.checked : el.value;
  });
  return state;
}

function applyFormState(state) {
  fields.forEach((name) => {
    const el = form.elements[name];
    if (!el || !(name in state)) return;
    if (el.type === "checkbox") el.checked = Boolean(state[name]);
    else el.value = state[name];
  });
}

function updateProgress() {
  const state = getFormState();
  const required = ["monthlyBasicSalary"];
  const optionalFilled = fields.filter((f) => {
    const v = state[f];
    return v !== "" && v !== null && v !== undefined && v !== false;
  }).length;
  const requiredOk = required.every((f) => state[f]);
  const pct = requiredOk
    ? Math.min(100, Math.round((optionalFilled / fields.length) * 100) + 20)
    : Math.round((optionalFilled / fields.length) * 60);
  const fill = document.getElementById("progress-fill");
  const bar = document.getElementById("progress-bar");
  fill.style.width = `${Math.min(100, pct)}%`;
  bar.setAttribute("aria-valuenow", String(Math.min(100, pct)));
}

/* ---------------------------- Calculation ---------------------------- */
function handleCalculate({ silent }) {
  const state = getFormState();

  if (!state.monthlyBasicSalary || Number(state.monthlyBasicSalary) <= 0) {
    if (!silent) showToast("Please enter your monthly basic salary first.", "error");
    return;
  }

  const result = runFullCalculation({
    monthlyBasicSalary: Number(state.monthlyBasicSalary),
    startDate: state.startDate,
    endDate: state.endDate,
    monthsWorkedOverride: state.monthsWorkedOverride,
    bonus: Number(state.bonus) || 0,
    allowances: Number(state.allowances) || 0,
    otherTaxableIncome: Number(state.otherTaxableIncome) || 0,
    otherNonTaxableIncome: Number(state.otherNonTaxableIncome) || 0,
    computeTax: state.computeTax,
    includeGovernmentContributions: state.includeGovernmentContributions,
    receiveSeparationPay: state.receiveSeparationPay,
  });

  lastResult = result;
  renderResult(result);
  renderBreakdownTable(result);

  if (!silent) {
    fireConfetti(document.getElementById("result-net"));
    showToast("Calculation complete! 🎉", "success");
  }
}

function renderResult(result) {
  const tax = result.taxBreakdown;
  countUpCurrency(document.getElementById("result-gross"), result.grossThirteenthMonthPay);
  countUpCurrency(document.getElementById("result-nontaxable"), tax ? tax.nonTaxableAmount : result.grossThirteenthMonthPay);
  countUpCurrency(document.getElementById("result-taxable"), tax ? tax.taxableAmount : 0);
  countUpCurrency(document.getElementById("result-tax"), tax ? tax.estimatedWithholdingTax : 0);
  countUpCurrency(document.getElementById("result-net"), result.netTakeHome);
  document.getElementById("result-months").textContent = result.months;
  document.getElementById("result-total-basic").textContent = formatCurrency(result.totalBasicSalaryEarned);
}

function renderBreakdownTable(result) {
  const tax = result.taxBreakdown;
  const rows = [
    ["Basic Salary Earned (Total)", formatCurrency(result.totalBasicSalaryEarned)],
    ["÷ 12 Formula", `${formatCurrency(result.totalBasicSalaryEarned)} ÷ 12`],
    ["Gross 13th Month Pay", formatCurrency(result.grossThirteenthMonthPay)],
    ["Tax Exemption Ceiling", formatCurrency(NON_TAXABLE_THRESHOLD)],
    ["Non-taxable Portion", formatCurrency(tax ? tax.nonTaxableAmount : result.grossThirteenthMonthPay)],
    ["Taxable Excess", formatCurrency(tax ? tax.taxableAmount : 0)],
    [`Estimated Withholding Tax${tax ? ` (${formatPercent(tax.marginalRate)} marginal rate)` : ""}`, formatCurrency(tax ? tax.estimatedWithholdingTax : 0)],
  ];
  if (result.govContributions.total > 0) {
    rows.push(["Government Contributions (est.)", `− ${formatCurrency(result.govContributions.total)}`]);
  }
  rows.push(["Net Pay (Take-home)", formatCurrency(result.netTakeHome)]);

  const tbody = document.getElementById("breakdown-table-body");
  tbody.innerHTML = rows
    .map(
      ([label, value], i) => `
      <tr class="${i === rows.length - 1 ? "font-semibold bg-gold/10" : ""}">
        <td class="px-4 py-3">${label}</td>
        <td class="px-4 py-3 text-right font-mono-data">${value}</td>
      </tr>`
    )
    .join("");
}

/* ---------------------------- Bonus features ---------------------------- */
function wireBonusFeatures() {
  document.getElementById("print-btn").addEventListener("click", () => window.print());

  document.getElementById("export-pdf-btn").addEventListener("click", () => {
    showToast("Opening print dialog — choose “Save as PDF”.", "info");
    window.print();
  });

  document.getElementById("copy-btn").addEventListener("click", async () => {
    if (!lastResult) return;
    const text = buildSummaryText(lastResult);
    try {
      await navigator.clipboard.writeText(text);
      showToast("Results copied to clipboard", "success");
    } catch {
      showToast("Couldn't copy automatically — please copy manually.", "error");
    }
  });

  document.getElementById("share-btn").addEventListener("click", async () => {
    const state = getFormState();
    const param = encodeStateToParam(state);
    const url = `${location.origin}${location.pathname}?data=${param}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "13th Month Pay Estimate", url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast("Share link copied to clipboard", "success");
      }
    } catch {
      showToast("Couldn't create a share link right now.", "error");
    }
  });

  document.getElementById("save-btn").addEventListener("click", () => {
    if (!lastResult) return;
    saveCalculation({ state: getFormState(), result: lastResult });
    updateSavedCount();
    showToast("Calculation saved 💾", "success");
  });

  document.getElementById("view-saved-btn").addEventListener("click", openSavedModal);
  document.getElementById("close-saved-modal").addEventListener("click", closeSavedModal);
  document.getElementById("saved-modal").addEventListener("click", (e) => {
    if (e.target.id === "saved-modal") closeSavedModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSavedModal();
  });
}

function buildSummaryText(result) {
  const tax = result.taxBreakdown;
  return [
    "🎄 13th Month Pay Estimate",
    `Months Counted: ${result.months}`,
    `Total Basic Salary Earned: ${formatCurrency(result.totalBasicSalaryEarned)}`,
    `Gross 13th Month Pay: ${formatCurrency(result.grossThirteenthMonthPay)}`,
    tax ? `Non-taxable Amount: ${formatCurrency(tax.nonTaxableAmount)}` : null,
    tax ? `Taxable Amount: ${formatCurrency(tax.taxableAmount)}` : null,
    tax ? `Estimated Withholding Tax: ${formatCurrency(tax.estimatedWithholdingTax)}` : null,
    `Net Take-home Pay: ${formatCurrency(result.netTakeHome)}`,
    "",
    "Estimate only — not legal or accounting advice.",
  ]
    .filter(Boolean)
    .join("\n");
}

function updateSavedCount() {
  document.getElementById("saved-count").textContent = getSavedCalculations().length;
}

function openSavedModal() {
  const modal = document.getElementById("saved-modal");
  const list = document.getElementById("saved-list");
  const empty = document.getElementById("saved-empty");
  const saved = getSavedCalculations();

  list.innerHTML = "";
  empty.classList.toggle("hidden", saved.length > 0);

  saved.forEach((entry) => {
    const li = document.createElement("li");
    li.className = "flex items-center justify-between gap-3 rounded-xl border border-gold/20 bg-white/60 px-3 py-2 dark:bg-emerald-900/40";
    const date = new Date(entry.savedAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
    li.innerHTML = `
      <div>
        <p class="font-semibold">${formatCurrency(entry.result.netTakeHome)}</p>
        <p class="text-xs text-emerald-600 dark:text-snow-400">${date}</p>
      </div>
      <div class="flex gap-2">
        <button data-action="load" class="rounded-full border border-emerald-800/20 px-3 py-1 text-xs font-semibold hover:bg-emerald-800/5 dark:border-snow-100/20 dark:hover:bg-snow-100/10">Load</button>
        <button data-action="delete" class="rounded-full border border-christmas/30 px-3 py-1 text-xs font-semibold text-christmas hover:bg-christmas/10">Delete</button>
      </div>`;

    li.querySelector('[data-action="load"]').addEventListener("click", () => {
      applyFormState(entry.state);
      updateProgress();
      handleCalculate({ silent: false });
      closeSavedModal();
    });
    li.querySelector('[data-action="delete"]').addEventListener("click", () => {
      deleteCalculation(entry.id);
      updateSavedCount();
      openSavedModal();
    });

    list.appendChild(li);
  });

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeSavedModal() {
  const modal = document.getElementById("saved-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

/* ---------------------------- Share-link hydration ---------------------------- */
function hydrateFromShareLink() {
  const params = new URLSearchParams(location.search);
  const data = params.get("data");
  if (!data) return;
  const state = decodeStateFromParam(data);
  if (state) {
    applyFormState(state);
    showToast("Loaded calculation from shared link", "info");
  }
}
