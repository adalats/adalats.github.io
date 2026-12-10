(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const pageShell = document.querySelector(".page-shell");
  const creatures = Array.from({ length: 4 }, (_, index) => ({
    startX: Math.random(),
    y: 0.18 + index * 0.2 + Math.random() * 0.08,
    speed: 0.006 + Math.random() * 0.009,
    size: 0.68 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.2
  }));
  const particles = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: Math.random() * 1.3 + 0.5,
    speed: Math.random() * 0.018 + 0.006,
    phase: Math.random() * Math.PI * 2
  }));

  let width = 0;
  let height = 0;
  let fieldLeft = 0;
  let fieldTop = 0;
  let fieldWidth = 0;
  let fieldHeight = 0;
  let pixelRatio = 1;
  let frame = 0;
  let previousFrame = 0;

  canvas.className = "digital-aquarium-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, pageShell || document.body.firstChild);

  function drawCreature(creature, now) {
    const span = fieldWidth + 84;
    const offset = (creature.startX * span + now * creature.speed) % span;
    const x = fieldLeft + offset - 42;
    const y =
      fieldTop +
      creature.y * fieldHeight +
      Math.sin(now * 0.00055 + creature.phase) * 13;
    const scale = creature.size;

    context.save();
    context.translate(x, y);
    context.rotate(Math.sin(now * 0.0003 + creature.phase) * 0.045);
    context.scale(scale, scale);
    context.globalAlpha = creature.alpha;

    const glow = context.createRadialGradient(0, 0, 1, 0, 0, 34);
    glow.addColorStop(0, "rgba(61, 255, 110, 0.12)");
    glow.addColorStop(1, "rgba(61, 255, 110, 0)");
    context.fillStyle = glow;
    context.fillRect(-34, -34, 68, 68);

    context.strokeStyle = "rgba(91, 255, 132, 0.72)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-17, 0);
    context.quadraticCurveTo(-3, -11, 12, 0);
    context.quadraticCurveTo(-3, 11, -17, 0);
    context.stroke();

    context.beginPath();
    context.moveTo(-16, 0);
    context.lineTo(-27, -8);
    context.lineTo(-24, 0);
    context.lineTo(-27, 8);
    context.closePath();
    context.stroke();

    context.beginPath();
    context.moveTo(-3, -6);
    context.lineTo(3, -13);
    context.lineTo(7, -5);
    context.stroke();

    context.fillStyle = "rgba(139, 255, 162, 0.7)";
    context.fillRect(7, -2, 1.5, 1.5);
    context.restore();
  }

  function draw(now, animate) {
    context.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      const drift = animate ? now * particle.speed : 0;
      const y = fieldTop + ((particle.y * fieldHeight - drift) % fieldHeight + fieldHeight) % fieldHeight;
      const x =
        fieldLeft +
        particle.x * fieldWidth +
        Math.sin(now * 0.0004 + particle.phase) * (animate ? 5 : 0);
      context.globalAlpha = 0.18 + Math.sin(now * 0.001 + particle.phase) * 0.05;
      context.fillStyle = "#72ff91";
      context.beginPath();
      context.arc(x, y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });

    creatures.forEach((creature) => drawCreature(creature, animate ? now : 0));
    context.globalAlpha = 1;
  }

  function render(now) {
    frame = 0;
    if (document.hidden) return;
    if (motionPreference.matches) {
      draw(0, false);
      return;
    }
    if (now - previousFrame < 42) {
      frame = requestAnimationFrame(render);
      return;
    }
    previousFrame = now;
    draw(now, true);
    frame = requestAnimationFrame(render);
  }

  function scheduleFrame() {
    if (!frame && !document.hidden && !motionPreference.matches) {
      frame = requestAnimationFrame(render);
    }
  }

  function resize() {
    width = Math.max(1, document.documentElement.clientWidth);
    height = Math.max(1, document.documentElement.clientHeight);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const header = document.querySelector(".site-header");
    const headerBounds = header && header.getBoundingClientRect();
    const hasSidebar = headerBounds &&
      headerBounds.height >= height * 0.75 &&
      headerBounds.width < width * 0.6;
    fieldLeft = hasSidebar ? Math.min(width, headerBounds.right) : 0;
    fieldTop = hasSidebar ? 0 : Math.min(height, headerBounds ? headerBounds.bottom : 0);
    fieldWidth = Math.max(1, width - fieldLeft);
    fieldHeight = Math.max(1, height - fieldTop);
    previousFrame = 0;
    if (motionPreference.matches) draw(0, false);
    else scheduleFrame();
  }

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", scheduleFrame);
  window.addEventListener("pagehide", () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  });
  window.addEventListener("pageshow", scheduleFrame);
  if (motionPreference.addEventListener) {
    motionPreference.addEventListener("change", () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousFrame = 0;
      if (motionPreference.matches) draw(0, false);
      else scheduleFrame();
    });
  } else {
    motionPreference.addListener(() => {
      if (motionPreference.matches) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        draw(0, false);
      } else {
        scheduleFrame();
      }
    });
  }

  resize();
})();
