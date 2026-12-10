(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ambient = document.createElement("div");
  ambient.className = "portfolio-ambient";
  ambient.setAttribute("aria-hidden", "true");

  const floaters = document.createElement("div");
  floaters.className = "portfolio-floaters";
  floaters.setAttribute("aria-hidden", "true");
  floaters.innerHTML = '<span class="portfolio-floater"></span><span class="portfolio-floater"></span><span class="portfolio-floater"></span>';
  const floaterDepths = [0.55, -0.4, 0.8];
  const floaterElements = Array.from(floaters.children);

  document.body.prepend(ambient, floaters);

  document.querySelectorAll("main h1, main h2").forEach((heading) => {
    heading.classList.add("glitch-ready");
  });

  if (reducedMotion) return;

  let targetX = 50;
  let targetY = 40;
  let currentX = targetX;
  let currentY = targetY;
  let animationFrame = 0;

  function updateAmbient() {
    animationFrame = 0;
    currentX += (targetX - currentX) * 0.16;
    currentY += (targetY - currentY) * 0.16;

    ambient.style.setProperty("--ambient-x", `${currentX}%`);
    ambient.style.setProperty("--ambient-y", `${currentY}%`);
    ambient.style.setProperty("--grid-x", `${(currentX - 50) * 0.12}px`);
    ambient.style.setProperty("--grid-y", `${(currentY - 50) * 0.12}px`);
    floaterElements.forEach((floater, index) => {
      const depth = floaterDepths[index];
      floater.style.setProperty("--floater-x", `${(currentX - 50) * 0.18 * depth}px`);
      floater.style.setProperty("--floater-y", `${(currentY - 50) * 0.18 * depth}px`);
    });

    if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.12) {
      animationFrame = requestAnimationFrame(updateAmbient);
    }
  }

  function setAmbientPointer(event) {
      targetX = (event.clientX / window.innerWidth) * 100;
      targetY = (event.clientY / window.innerHeight) * 100;
      ambient.classList.add("is-active");

      if (!animationFrame) animationFrame = requestAnimationFrame(updateAmbient);
  }

  document.addEventListener("pointermove", setAmbientPointer, { passive: true });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "touch") setAmbientPointer(event);
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerleave",
    () => {
      ambient.classList.remove("is-active");
      targetX = 50;
      targetY = 40;
      if (!animationFrame) animationFrame = requestAnimationFrame(updateAmbient);
    },
    { passive: true }
  );
})();
