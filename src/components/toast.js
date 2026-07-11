let container;

function ensureContainer() {
  if (container) return container;
  container = document.createElement("div");
  container.id = "toast-container";
  container.className =
    "fixed bottom-4 right-4 z-[90] flex flex-col gap-2 items-end pointer-events-none";
  container.setAttribute("aria-live", "polite");
  document.body.appendChild(container);
  return container;
}

const ICONS = {
  success: "✅",
  info: "ℹ️",
  error: "⚠️",
};

/** Shows a small toast notification. type: 'success' | 'info' | 'error' */
export function showToast(message, type = "success") {
  const root = ensureContainer();
  const el = document.createElement("div");
  el.className =
    "pointer-events-auto flex items-center gap-2 rounded-xl border border-gold/40 bg-white/95 dark:bg-emerald-950/95 text-emerald-900 dark:text-snow-100 px-4 py-3 shadow-lg backdrop-blur text-sm font-medium translate-y-2 opacity-0 transition-all duration-300";
  el.innerHTML = `<span>${ICONS[type] || ICONS.info}</span><span>${message}</span>`;
  root.appendChild(el);

  requestAnimationFrame(() => {
    el.classList.remove("translate-y-2", "opacity-0");
  });

  setTimeout(() => {
    el.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => el.remove(), 300);
  }, 3200);
}
