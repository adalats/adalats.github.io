(() => {
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.className = "neural-network-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const anchor = document.querySelector(".portfolio-ambient") || document.querySelector(".page-shell");
  document.body.insertBefore(canvas, anchor || document.body.firstChild);

  const pointer = { x: 0, y: 0, active: false };
  let nodes = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;
  let previousFrame = 0;
  let pageActive = true;

  function createNodes() {
    const count = Math.min(54, Math.max(22, Math.round((width * height) / 36000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: Math.random() * 1.1 + 1.1,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createNodes();

    if (motionPreference.matches) draw(0, false);
    else scheduleFrame();
  }

  function draw(time, animate, delta = 16.67) {
    context.clearRect(0, 0, width, height);

    if (animate) {
      const driftTime = time * 0.00045;
      const step = delta / 16.67;
      nodes.forEach((node) => {
        node.x += (node.vx + Math.sin(driftTime + node.phase) * 0.055) * step;
        node.y += (node.vy + Math.cos(driftTime + node.phase) * 0.055) * step;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
        node.x = Math.max(0, Math.min(width, node.x));
        node.y = Math.max(0, Math.min(height, node.y));
      });
    }

    const maxDistance = Math.min(176, Math.max(118, width * 0.14));
    for (let first = 0; first < nodes.length; first++) {
      const a = nodes[first];
      for (let second = first + 1; second < nodes.length; second++) {
        const b = nodes[second];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance >= maxDistance) continue;

        let alpha = (1 - distance / maxDistance) * 0.2;
        if (pointer.active) {
          const middleX = (a.x + b.x) / 2;
          const middleY = (a.y + b.y) / 2;
          const pointerDx = middleX - pointer.x;
          const pointerDy = middleY - pointer.y;
          const proximity = Math.max(0, 1 - Math.sqrt(pointerDx * pointerDx + pointerDy * pointerDy) / 190);
          alpha += proximity * 0.12;
        }

        context.strokeStyle = `rgba(61, 255, 110, ${alpha})`;
        context.lineWidth = 0.7;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
    }

    const pulse = animate ? Math.sin(time * 0.0012) * 0.25 : 0;
    nodes.forEach((node) => {
      context.beginPath();
      context.fillStyle = `rgba(91, 255, 132, ${0.62 + pulse})`;
      context.shadowColor = "#3dff6e";
      context.shadowBlur = 7;
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.shadowBlur = 0;
  }

  function render(time) {
    frame = 0;
    if (!pageActive || document.hidden) return;
    if (time - previousFrame < 33) {
      scheduleFrame();
      return;
    }
    const delta = previousFrame ? Math.min(66, time - previousFrame) : 33;
    previousFrame = time;
    draw(time, !motionPreference.matches, delta);
    scheduleFrame();
  }

  function scheduleFrame() {
    if (!frame && pageActive && !document.hidden && !motionPreference.matches) {
      frame = requestAnimationFrame(render);
    }
  }

  function setPointer(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    if (motionPreference.matches) draw(0, false);
  }

  function updateMotionPreference() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousFrame = 0;
    if (motionPreference.matches) draw(0, false);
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
    scheduleFrame();
  }

  document.addEventListener("pointermove", setPointer, { passive: true });
  document.addEventListener(
    "pointerleave",
    () => {
      pointer.active = false;
      if (motionPreference.matches) draw(0, false);
    },
    { passive: true }
  );
  document.addEventListener("pointerdown", setPointer, { passive: true });
  document.addEventListener(
    "pointerup",
    () => {
      pointer.active = false;
      if (motionPreference.matches) draw(0, false);
    },
    { passive: true }
  );
  document.addEventListener("visibilitychange", updateVisibility);
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("pageshow", onPageShow);

  if (motionPreference.addEventListener) {
    motionPreference.addEventListener("change", updateMotionPreference);
  } else {
    motionPreference.addListener(updateMotionPreference);
  }

  resize();
})();
