(() => {
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
  );

  if (!finePointer.matches) return;

  const root = document.documentElement;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.className = "cursor-particles";
  canvas.setAttribute("aria-hidden", "true");

  const aura = document.createElement("span");
  aura.className = "cursor-aura";
  aura.setAttribute("aria-hidden", "true");

  const core = document.createElement("span");
  core.className = "cursor-core";
  core.setAttribute("aria-hidden", "true");

  document.body.append(canvas, aura, core);

  const particles = [];
  const liquidTrail = [];
  const maxParticles = 64;
  const maxLiquidSegments = 28;
  let pixelRatio = 1;
  let lastTrailTime = 0;
  let lastPointer = null;
  let pendingPointer = null;
  let renderFrame = 0;
  let active = false;

  function resizeCanvas() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * pixelRatio);
    canvas.height = Math.round(window.innerHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function scheduleRender() {
    if (active && !renderFrame) renderFrame = requestAnimationFrame(renderParticles);
  }

  function addParticle(x, y, options = {}) {
    if (particles.length >= maxParticles) particles.shift();

    const angle = Math.random() * Math.PI * 2;
    const speed = options.speed ?? Math.random() * 0.7 + 0.15;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: options.radius ?? Math.random() * 1.5 + 0.7,
      born: performance.now(),
      life: options.life ?? Math.random() * 260 + 280,
      ripple: options.ripple ?? false
    });

    scheduleRender();
  }

  function processPointer(now) {
    if (!pendingPointer) return;
    const pointer = pendingPointer;
    pendingPointer = null;
    root.style.setProperty("--cursor-x", `${pointer.x}px`);
    root.style.setProperty("--cursor-y", `${pointer.y}px`);

    if (pointer.native) {
      lastPointer = null;
      return;
    }

    if (lastPointer) {
      const dx = pointer.x - lastPointer.x;
      const dy = pointer.y - lastPointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > 0.8) {
        const stretch = Math.min(1, distance / 24);
        liquidTrail.push({
          fromX: lastPointer.x,
          fromY: lastPointer.y,
          x: pointer.x,
          y: pointer.y,
          born: now,
          life: 180 + stretch * 120,
          width: 1.1 + stretch * 2.4,
          opacity: 0.12 + stretch * 0.16
        });
        if (liquidTrail.length > maxLiquidSegments) liquidTrail.shift();
      }
    }
    lastPointer = { x: pointer.x, y: pointer.y };

    if (now - lastTrailTime >= 24) {
      addParticle(pointer.x, pointer.y);
      lastTrailTime = now;
    }
  }

  function renderParticles(now) {
    renderFrame = 0;
    if (!active) return;
    processPointer(now);
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = liquidTrail.length - 1; i >= 0; i--) {
      const segment = liquidTrail[i];
      const progress = (now - segment.born) / segment.life;
      if (progress >= 1) {
        liquidTrail.splice(i, 1);
        continue;
      }

      context.globalAlpha = segment.opacity * (1 - progress);
      context.strokeStyle = "#3dff6e";
      context.lineCap = "round";
      context.lineWidth = segment.width * (1 - progress * 0.55);
      context.beginPath();
      context.moveTo(segment.fromX, segment.fromY);
      context.lineTo(segment.x, segment.y);
      context.stroke();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      const age = now - particle.born;
      const progress = age / particle.life;

      if (progress >= 1) {
        particles.splice(i, 1);
        continue;
      }

      const elapsedFrames = age / 16.67;
      const x = particle.x + particle.vx * elapsedFrames;
      const y = particle.y + particle.vy * elapsedFrames;
      const opacity = 1 - progress;

      context.globalAlpha = opacity * 0.65;
      context.strokeStyle = "#3dff6e";
      context.fillStyle = "#3dff6e";

      if (particle.ripple) {
        context.lineWidth = 1;
        context.beginPath();
        context.arc(x, y, 4 + progress * 18, 0, Math.PI * 2);
        context.stroke();
      } else {
        context.beginPath();
        context.arc(x, y, particle.radius * opacity, 0, Math.PI * 2);
        context.fill();
      }
    }

    context.globalAlpha = 1;
    if (particles.length || liquidTrail.length || pendingPointer) scheduleRender();
  }

  function onPointerMove(event) {
    if (event.pointerType !== "mouse") return;
    const target = event.target instanceof Element ? event.target : null;
    const nativeFallback = Boolean(target && target.closest("dialog[open], .portal-transition.is-covering"));
    const interactive = Boolean(target && target.closest(
      "a, button, [role='button'], input[type='button'], input[type='submit'], input[type='reset']"
    ));

    pendingPointer = { x: event.clientX, y: event.clientY, native: nativeFallback };
    root.classList.add("cursor-visible");
    root.classList.toggle("cursor-native", nativeFallback);
    root.classList.toggle("cursor-hover", interactive && !nativeFallback);
    scheduleRender();
  }

  function onPointerDown(event) {
    if (event.pointerType !== "mouse" || event.button !== 0 || root.classList.contains("cursor-native")) return;
    addParticle(event.clientX, event.clientY, { ripple: true, life: 420 });

    for (let i = 0; i < 10; i++) {
      addParticle(event.clientX, event.clientY, {
        speed: Math.random() * 1.8 + 0.5,
        radius: Math.random() * 1.7 + 0.8,
        life: Math.random() * 220 + 260
      });
    }
  }

  function onPointerLeave(event) {
    if (event.pointerType !== "mouse") return;
    lastPointer = null;
    pendingPointer = null;
    root.classList.remove("cursor-visible", "cursor-hover", "cursor-native");
  }

  function start() {
    if (active) return;
    active = true;
    root.classList.add("has-cursor-effect");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
  }

  function stop() {
    if (!active) return;
    active = false;
    if (renderFrame) cancelAnimationFrame(renderFrame);
    renderFrame = 0;
    particles.length = 0;
    liquidTrail.length = 0;
    pendingPointer = null;
    lastPointer = null;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    root.classList.remove("has-cursor-effect", "cursor-visible", "cursor-hover", "cursor-native");
    window.removeEventListener("resize", resizeCanvas);
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerleave", onPointerLeave);
  }

  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) start();
  });
  start();
})();
