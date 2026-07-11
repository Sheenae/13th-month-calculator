const COLORS = ["#C41E3A", "#0F5132", "#D4AF37", "#FFFDF9"];

/** Fires a short confetti burst from the given element's position. */
export function fireConfetti(originEl) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const rect = originEl
    ? originEl.getBoundingClientRect()
    : { left: window.innerWidth / 2, top: window.innerHeight / 3, width: 0 };

  const originX = rect.left + rect.width / 2;
  const originY = rect.top;

  const container = document.createElement("div");
  container.setAttribute("aria-hidden", "true");
  container.className = "fixed inset-0 pointer-events-none z-[80] overflow-hidden";
  document.body.appendChild(container);

  const pieces = 36;
  for (let i = 0; i < pieces; i++) {
    const el = document.createElement("span");
    const size = Math.random() * 6 + 4;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 140 + 60;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 80;
    const rotate = Math.random() * 720 - 360;
    const duration = Math.random() * 500 + 700;

    el.style.position = "absolute";
    el.style.left = `${originX}px`;
    el.style.top = `${originY}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size * 0.4}px`;
    el.style.background = color;
    el.style.borderRadius = "1px";
    el.style.opacity = "0.95";
    el.style.transform = "translate(-50%, -50%)";
    el.style.transition = `transform ${duration}ms cubic-bezier(.2,.8,.3,1), opacity ${duration}ms ease-out`;

    container.appendChild(el);

    requestAnimationFrame(() => {
      el.style.transform = `translate(${dx - size / 2}px, ${dy - size / 2}px) rotate(${rotate}deg)`;
      el.style.opacity = "0";
    });
  }

  setTimeout(() => container.remove(), 1400);
}
