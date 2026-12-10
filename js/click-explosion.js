(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.className = "click-explosion-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const pageShell = document.querySelector(".page-shell");
  document.body.insertBefore(canvas, pageShell || document.body.firstChild);

  const bursts = [];
  let pixelRatio = 1;
  let frame = 0;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(document.documentElement.clientWidth * pixelRatio);
    canvas.height = Math.round(document.documentElement.clientHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function render(now) {
    frame = 0;
    if (document.hidden) return;
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.clientHeight;
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    for (let burstIndex = bursts.length - 1; burstIndex >= 0; burstIndex--) {
      const burst = bursts[burstIndex];
      const progress = (now - burst.born) / burst.life;
      if (progress >= 1) {
        bursts.splice(burstIndex, 1);
        continue;
      }

      burst.particles.forEach((particle) => {
        const x = burst.x + particle.vx * progress * 42;
        const y = burst.y + particle.vy * progress * 42;
        context.globalAlpha = (1 - progress) * particle.opacity;
        context.fillStyle = "#3dff6e";
        context.beginPath();
        context.arc(x, y, particle.size * (1 - progress * 0.55), 0, Math.PI * 2);
        context.fill();
      });

      context.globalAlpha = (1 - progress) * 0.36;
      context.strokeStyle = "#3dff6e";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(burst.x, burst.y, 3 + progress * 13, 0, Math.PI * 2);
      context.stroke();
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
    if (bursts.length) frame = requestAnimationFrame(render);
  }

  function scheduleFrame() {
    if (!frame && !document.hidden && bursts.length) frame = requestAnimationFrame(render);
  }

  function onPointerDown(event) {
    if (motionPreference.matches || event.button !== 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(
      "a, button, input, textarea, select, summary, [role='button'], [role='link'], [contenteditable='true'], .enhancement-dock, .enhancement-dialog, .site-header, .site-footer"
    )) {
      return;
    }
    if (!target.matches("body, .page-shell, main")) return;

    bursts.push({
      x: event.clientX,
      y: event.clientY,
      born: performance.now(),
      life: 480,
      particles: Array.from({ length: 10 }, () => {
        const angle = Math.random() * Math.PI * 2;
        return {
          vx: Math.cos(angle) * (0.55 + Math.random() * 0.7),
          vy: Math.sin(angle) * (0.55 + Math.random() * 0.7),
          size: Math.random() * 1.3 + 0.7,
          opacity: Math.random() * 0.35 + 0.35
        };
      })
    });
    if (bursts.length > 3) bursts.shift();
    scheduleFrame();
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("visibilitychange", scheduleFrame);
  window.addEventListener("pagehide", () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  window.addEventListener("pageshow", scheduleFrame);
})();
