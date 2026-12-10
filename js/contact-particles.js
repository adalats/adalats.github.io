(() => {
  const page = document.querySelector(".contact-page");
  if (!page) return;

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const pageShell = document.querySelector(".page-shell");
  const motes = Array.from({ length: 22 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: Math.random() * 1.2 + 0.5,
    vx: (Math.random() - 0.5) * 0.0008,
    vy: (Math.random() - 0.5) * 0.0006,
    phase: Math.random() * Math.PI * 2
  }));
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;
  let previousFrame = 0;

  canvas.className = "contact-particles-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, pageShell || document.body.firstChild);

  function draw(now, animate) {
    context.clearRect(0, 0, width, height);
    motes.forEach((mote) => {
      if (animate) {
        mote.x += mote.vx;
        mote.y += mote.vy;
        if (mote.x < 0 || mote.x > 1) mote.vx *= -1;
        if (mote.y < 0 || mote.y > 1) mote.vy *= -1;
      }

      context.globalAlpha = animate
        ? 0.16 + (Math.sin(now * 0.001 + mote.phase) + 1) * 0.06
        : 0.2;
      context.fillStyle = "#72ff91";
      context.beginPath();
      context.arc(mote.x * width, mote.y * height, mote.radius, 0, Math.PI * 2);
      context.fill();
    });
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
    previousFrame = 0;
    if (motionPreference.matches) draw(0, false);
    else scheduleFrame();
  }

  function onMotionPreferenceChange() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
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
    motionPreference.addEventListener("change", onMotionPreferenceChange);
  } else {
    motionPreference.addListener(onMotionPreferenceChange);
  }

  resize();
})();
