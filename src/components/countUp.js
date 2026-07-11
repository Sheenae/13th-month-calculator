import { formatCurrency } from "../utils/formatters.js";

/** Animates a DOM element's text content from its current value to `to`, formatted as currency. */
export function countUpCurrency(el, to, duration = 700) {
  if (!el) return;
  const from = parseFloat(el.dataset.rawValue || "0") || 0;
  const start = performance.now();
  el.dataset.rawValue = String(to);

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = formatCurrency(to);
    return;
  }

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = from + (to - from) * eased;
    el.textContent = formatCurrency(value);
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
