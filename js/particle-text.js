(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const sampler = document.createElement("canvas");
  const samplerContext = sampler.getContext("2d", { willReadFrequently: true });
  if (!context || !samplerContext) {
    throw new Error("Particle Text requires Canvas 2D support.");
  }

  canvas.className = "particle-text-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const pageShell = document.querySelector(".page-shell");
  document.body.insertBefore(canvas, pageShell || document.body.firstChild);

  const pointer = { x: -1, y: -1, active: false };
  let particles = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;
  let assembledAt = performance.now();
  let previousFrame = 0;
  let pageActive = true;

  function buildParticles() {
    if (!canvas.isConnected || !pageActive) return;
    width = Math.max(1, document.documentElement.clientWidth);
    height = Math.max(1, document.documentElement.clientHeight);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const header = document.querySelector(".site-header");
    const headerBounds = header?.getBoundingClientRect();
    const hasSidebar = headerBounds &&
      headerBounds.height >= height * 0.75 &&
      headerBounds.width < width * 0.6;
    const fieldLeft = hasSidebar ? Math.min(width, headerBounds.right) : 0;
    const fieldTop = hasSidebar ? 0 : Math.min(height, headerBounds?.bottom || 0);
    const fieldWidth = Math.max(1, width - fieldLeft);
    const fieldHeight = Math.max(1, height - fieldTop);

    samplerContext.textAlign = "center";
    samplerContext.textBaseline = "middle";

    const fontSize = Math.min(96, fieldWidth * 0.18, fieldHeight * 0.22);
    samplerContext.font = `700 ${fontSize}px Silkscreen, ui-monospace, monospace`;
    const measuredWidth = samplerContext.measureText("ADALAT.exe").width;
    const fittedSize = fontSize * Math.min(1, (fieldWidth * 0.9) / measuredWidth);
    const sampleStep = fieldWidth < 360 ? 5 : fieldWidth < 460 ? 6 : 7;
    samplerContext.font = `700 ${fittedSize}px Silkscreen, ui-monospace, monospace`;
    const textWidth = samplerContext.measureText("ADALAT.exe").width;
    sampler.width = Math.max(1, Math.min(fieldWidth, Math.ceil(textWidth + sampleStep * 2)));
    sampler.height = Math.max(1, Math.min(fieldHeight, Math.ceil(fittedSize * 1.5)));
    samplerContext.clearRect(0, 0, sampler.width, sampler.height);
    samplerContext.textAlign = "center";
    samplerContext.textBaseline = "middle";
    samplerContext.font = `700 ${fittedSize}px Silkscreen, ui-monospace, monospace`;
    samplerContext.fillStyle = "#ffffff";
    samplerContext.fillText("ADALAT.exe", sampler.width / 2, sampler.height / 2);

    const pixels = samplerContext.getImageData(0, 0, sampler.width, sampler.height).data;
    const sampleLeft = fieldLeft + (fieldWidth - sampler.width) / 2;
    const sampleTop = fieldTop + (fieldHeight - sampler.height) / 2;
    const targets = [];

    for (let y = 0; y < sampler.height; y += sampleStep) {
      for (let x = 0; x < sampler.width; x += sampleStep) {
        const alpha = pixels[(y * sampler.width + x) * 4 + 3];
        if (alpha > 100) targets.push({ x: sampleLeft + x, y: sampleTop + y });
      }
    }

    particles = targets.slice(0, 760).map((target) => ({
      x: target.x + (Math.random() - 0.5) * fieldWidth * 0.55,
      y: target.y + (Math.random() - 0.5) * fieldHeight * 0.55,
      homeX: target.x,
      homeY: target.y,
      vx: 0,
      vy: 0,
      size: Math.random() * 1.1 + 0.65,
      phase: Math.random() * Math.PI * 2
    }));
    assembledAt = performance.now();

    if (motionPreference.matches) draw(assembledAt, false);
    else scheduleFrame();
  }

  function draw(time, animate) {
    context.clearRect(0, 0, width, height);
    const assembly = animate ? Math.min(1, (time - assembledAt) / 1450) : 1;
    const pointerX = pointer.x;
    const pointerY = pointer.y;

    if (animate) context.globalCompositeOperation = "lighter";

    particles.forEach((particle) => {
      let destinationX = particle.homeX;
      let destinationY = particle.homeY;

      if (animate && pointer.active) {
        const dx = particle.x - pointerX;
        const dy = particle.y - pointerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const radius = 86;
        if (distance < radius) {
          const direction = distance || 0.01;
          const force = (1 - distance / radius) * 44;
          destinationX += (dx / direction) * force;
          destinationY += (dy / direction) * force;
        }
      }

      if (animate) {
        const spring = 0.018 + assembly * 0.045;
        particle.vx = (particle.vx + (destinationX - particle.x) * spring) * 0.78;
        particle.vy = (particle.vy + (destinationY - particle.y) * spring) * 0.78;
        particle.x += particle.vx;
        particle.y += particle.vy;
      } else {
        particle.x = particle.homeX;
        particle.y = particle.homeY;
      }

      const pulse = animate ? 0.72 + Math.sin(time * 0.002 + particle.phase) * 0.16 : 0.68;
      context.fillStyle = `rgba(96, 255, 135, ${pulse})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    context.globalCompositeOperation = "source-over";
  }

  function render(time) {
    frame = 0;
    if (!pageActive || document.hidden) return;
    if (time - previousFrame < 33) {
      scheduleFrame();
      return;
    }
    previousFrame = time;
    draw(time, !motionPreference.matches);
    if (!motionPreference.matches) scheduleFrame();
  }

  function scheduleFrame() {
    if (
      !frame &&
      pageActive &&
      !document.hidden &&
      !motionPreference.matches &&
      canvas.isConnected
    ) {
      frame = requestAnimationFrame(render);
    }
  }

  function updatePointer(event) {
    if (motionPreference.matches) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active =
      !motionPreference.matches &&
      event.clientX >= 0 &&
      event.clientX <= width &&
      event.clientY >= 0 &&
      event.clientY <= height;
    scheduleFrame();
  }

  function updateMotionPreference() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousFrame = 0;
    pointer.active = false;
    if (motionPreference.matches && canvas.isConnected) draw(performance.now(), false);
    else scheduleFrame();
  }

  function updateVisibility() {
    if (document.hidden || !pageActive) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    previousFrame = 0;
    scheduleFrame();
  }

  function onPageHide() {
    pageActive = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function onPageShow(event) {
    if (!event.persisted) return;
    pageActive = true;
    previousFrame = 0;
    buildParticles();
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      updatePointer(event);
    },
    { passive: true }
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      updatePointer(event);
    },
    { passive: true }
  );
  document.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
      if (canvas.isConnected) scheduleFrame();
    },
    { passive: true }
  );
  document.addEventListener(
    "pointerup",
    () => {
      pointer.active = false;
      if (canvas.isConnected) scheduleFrame();
    },
    { passive: true }
  );
  document.addEventListener("visibilitychange", updateVisibility);
  window.addEventListener("resize", buildParticles, { passive: true });
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("pageshow", onPageShow);

  if (motionPreference.addEventListener) {
    motionPreference.addEventListener("change", updateMotionPreference);
  } else {
    motionPreference.addListener(updateMotionPreference);
  }

  if (document.fonts?.ready) document.fonts.ready.then(buildParticles);
  buildParticles();
})();
