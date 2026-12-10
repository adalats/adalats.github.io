(() => {
  const projectsPage = document.querySelector(".projects-page");
  if (!projectsPage && !document.querySelector(".about-page")) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const pageShell = document.querySelector(".page-shell");
  const projectGrid = projectsPage && projectsPage.querySelector(".project-grid");
  const reveals = [];
  const glyphs = "01<>[]{}+-=*";
  const isProjects = Boolean(projectsPage);
  let columns = [];
  let width = 0;
  let height = 0;
  let fieldLeft = 0;
  let fieldTop = 0;
  let fieldWidth = 0;
  let fieldHeight = 0;
  let pixelRatio = 1;
  let lineHeight = 16;
  let frame = 0;
  let previousFrame = 0;

  canvas.className = "matrix-rain-canvas";
  canvas.dataset.page = isProjects ? "projects" : "about";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, pageShell || document.body.firstChild);

  function drawGlyph(glyph, x, y, alpha) {
    if (y < fieldTop - lineHeight || y > fieldTop + fieldHeight + lineHeight) return;
    context.fillStyle = `rgba(61, 255, 110, ${alpha})`;
    context.fillText(glyph, x, y);
  }

  function drawStatic() {
    context.clearRect(0, 0, width, height);
    context.font = "11px ui-monospace, Consolas, monospace";
    context.textBaseline = "top";
    columns.forEach((column) => {
      for (let tail = 0; tail < 4; tail++) {
        drawGlyph(
          glyphs[Math.floor(Math.random() * glyphs.length)],
          column.x,
          column.y - tail * lineHeight,
          0.22 - tail * 0.035
        );
      }
    });
    context.globalAlpha = 1;
  }

  function drawProjectReveals(now) {
    for (let i = reveals.length - 1; i >= 0; i--) {
      const reveal = reveals[i];
      const progress = (now - reveal.born) / 1150;
      if (progress >= 1 || !reveal.card.isConnected) {
        reveals.splice(i, 1);
        continue;
      }

      const bounds = reveal.card.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > height) continue;

      context.strokeStyle = `rgba(61, 255, 110, ${(1 - progress) * 0.68})`;
      context.lineWidth = 1;
      context.strokeRect(
        bounds.left - 8,
        bounds.top - 8,
        bounds.width + 16,
        bounds.height + 16
      );

      for (let side = 0; side < 2; side++) {
        for (let stream = 0; stream < 3; stream++) {
          const x = side === 0
            ? bounds.left - 18 - stream * 12
            : bounds.right + 5 + stream * 12;
          const headY =
            bounds.top - 48 + progress * (bounds.height + 96) + stream * lineHeight;
          for (let tail = 0; tail < 5; tail++) {
            drawGlyph(
              glyphs[Math.floor((now / 120 + stream * 5 + tail) % glyphs.length)],
              x,
              headY - tail * lineHeight,
              (1 - progress) * (0.62 - tail * 0.09)
            );
          }
        }
      }
    }
  }

  function render(now) {
    frame = 0;
    if (document.hidden) return;
    if (motionPreference.matches) {
      drawStatic();
      return;
    }
    if (now - previousFrame < 48) {
      frame = requestAnimationFrame(render);
      return;
    }

    const delta = Math.min(80, previousFrame ? now - previousFrame : 48);
    previousFrame = now;
    context.clearRect(0, 0, width, height);
    context.font = "11px ui-monospace, Consolas, monospace";
    context.textBaseline = "top";

    columns.forEach((column) => {
      column.y += column.speed * delta;
      if (column.y - lineHeight * 5 > fieldTop + fieldHeight) {
        column.y = fieldTop - Math.random() * fieldHeight * 0.35;
      }
      for (let tail = 0; tail < 5; tail++) {
        const alpha = tail === 0 ? 0.48 : 0.27 - tail * 0.035;
        drawGlyph(
          glyphs[Math.floor(Math.random() * glyphs.length)],
          column.x,
          column.y - tail * lineHeight,
          alpha
        );
      }
    });

    if (isProjects) drawProjectReveals(now);
    context.globalAlpha = 1;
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
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.3);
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
    lineHeight = width < 500 ? 14 : 16;
    const columnGap = width < 500 ? 25 : 31;
    columns = Array.from({ length: Math.ceil(fieldWidth / columnGap) }, (_, index) => ({
      x: fieldLeft + index * columnGap + Math.random() * 5,
      y: fieldTop + Math.random() * fieldHeight,
      speed: 0.035 + Math.random() * 0.075
    }));
    previousFrame = 0;

    if (motionPreference.matches) drawStatic();
    else scheduleFrame();
  }

  function revealProject(event) {
    if (!isProjects || motionPreference.matches) return;
    const target = event.target instanceof Element ? event.target : null;
    const card = target && target.closest(".project-card");
    if (!card || !projectGrid.contains(card)) return;
    const previous = event.relatedTarget instanceof Element
      ? event.relatedTarget.closest(".project-card")
      : null;
    if (previous === card) return;

    reveals.push({ card, born: performance.now() });
    if (reveals.length > 3) reveals.shift();
    scheduleFrame();
  }

  if (projectGrid) {
    projectGrid.addEventListener("pointerover", revealProject, { passive: true });
    projectGrid.addEventListener("focusin", revealProject);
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
      if (motionPreference.matches) drawStatic();
      else scheduleFrame();
    });
  } else {
    motionPreference.addListener(() => {
      if (motionPreference.matches) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        drawStatic();
      } else {
        scheduleFrame();
      }
    });
  }

  resize();
})();
