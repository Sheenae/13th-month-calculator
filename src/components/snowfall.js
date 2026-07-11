/**
 * Lightweight canvas snowfall. Respects prefers-reduced-motion.
 */
export function initSnowfall(canvasId = "snow-canvas") {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  let flakes = [];
  let width, height, raf;

  function resize() {
    width = canvas.width = canvas.offsetWidth * devicePixelRatio;
    height = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }

  function makeFlakes(count) {
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: (Math.random() * 2 + 0.6) * devicePixelRatio,
      speed: (Math.random() * 0.6 + 0.2) * devicePixelRatio,
      drift: Math.random() * 0.6 - 0.3,
      opacity: Math.random() * 0.5 + 0.3,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#FFFDF9";
    for (const f of flakes) {
      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.y += f.speed;
      f.x += f.drift;
      if (f.y > height) {
        f.y = -5;
        f.x = Math.random() * width;
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  }

  resize();
  makeFlakes(prefersReduced ? 0 : Math.min(90, Math.floor(window.innerWidth / 14)));
  window.addEventListener("resize", () => {
    resize();
  });

  if (!prefersReduced) {
    tick();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else if (!prefersReduced) {
      tick();
    }
  });
}
