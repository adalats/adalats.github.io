(() => {
  const transitionDuration = 210;
  const reducedMotionDuration = 80;
  const transitionStorageKey = "adalat-pixel-transition-v1";
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const overlay = document.createElement("div");
  const canvas = document.createElement("canvas");

  overlay.className = "portal-transition";
  overlay.setAttribute("aria-hidden", "true");
  canvas.className = "pixel-transition-canvas";
  canvas.setAttribute("aria-hidden", "true");
  overlay.append(canvas);
  document.body.append(overlay);

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  let viewportWidth = 0;
  let viewportHeight = 0;
  let activeAnimation = null;
  let navigating = false;

  function resizeCanvas() {
    viewportWidth = Math.max(1, window.innerWidth);
    viewportHeight = Math.max(1, window.innerHeight);

    const areaLimitRatio = Math.sqrt(4000000 / (viewportWidth * viewportHeight));
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25, areaLimitRatio);
    canvas.width = Math.ceil(viewportWidth * pixelRatio);
    canvas.height = Math.ceil(viewportHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  function createRandom(seed) {
    let state = seed >>> 0 || 1;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  function createField(seed, includeParticles) {
    const random = createRandom(seed);
    const cellSize = Math.max(22, Math.sqrt((viewportWidth * viewportHeight) / 5000));
    const tiles = [];

    for (let y = 0; y < viewportHeight; y += cellSize) {
      for (let x = 0; x < viewportWidth; x += cellSize) {
        const tint = random();
        tiles.push({
          x,
          y,
          width: Math.min(cellSize, viewportWidth - x),
          height: Math.min(cellSize, viewportHeight - y),
          delay: random() * 0.4,
          color: tint < 0.68 ? "#030806" : tint < 0.9 ? "#07100a" : "#08130e"
        });
      }
    }

    const particles = [];
    if (includeParticles && tiles.length) {
      const particleCount = Math.min(220, Math.max(90, Math.round(tiles.length * 0.1)));
      const colors = ["#3dff6e", "#6dbb83", "#66cbd0"];

      for (let index = 0; index < particleCount; index += 1) {
        const tile = tiles[Math.floor(random() * tiles.length)];
        const angle = random() * Math.PI * 2;
        const distance = 48 + random() * 118;
        particles.push({
          x: tile.x + tile.width / 2,
          y: tile.y + tile.height / 2,
          offsetX: Math.cos(angle) * distance,
          offsetY: Math.sin(angle) * distance,
          size: 2 + Math.floor(random() * 3),
          color: colors[Math.floor(random() * colors.length)]
        });
      }
    }

    return { tiles, particles };
  }

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function ease(value) {
    const progress = clamp(value);
    return progress * progress * (3 - 2 * progress);
  }

  function drawFrame(direction, elapsed, duration, field) {
    const time = clamp(elapsed / duration);
    context.clearRect(0, 0, viewportWidth, viewportHeight);

    for (const tile of field.tiles) {
      const tileProgress = ease((time - tile.delay) / 0.36);
      const alpha = direction === "dissolve" ? tileProgress : 1 - tileProgress;
      if (alpha <= 0) continue;

      context.globalAlpha = alpha;
      context.fillStyle = tile.color;
      context.fillRect(tile.x, tile.y, tile.width, tile.height);
    }

    for (const particle of field.particles) {
      const progress = ease(time);
      const directionMultiplier = direction === "dissolve" ? progress : 1 - progress;
      const alpha =
        direction === "dissolve"
          ? Math.min(1, progress * 4, (1 - progress) * 4)
          : Math.min(1, 0.35 + progress * 2, (1 - progress) * 4);
      if (alpha <= 0) continue;

      const x = particle.x + particle.offsetX * directionMultiplier;
      const y = particle.y + particle.offsetY * directionMultiplier;
      context.globalAlpha = alpha * 0.2;
      context.fillStyle = particle.color;
      context.fillRect(x - particle.size, y - particle.size, particle.size * 3, particle.size * 3);
      context.globalAlpha = alpha;
      context.fillRect(x, y, particle.size, particle.size);
    }

    context.globalAlpha = 1;
  }

  function clearAnimation(animation) {
    if (animation && animation.frame) {
      cancelAnimationFrame(animation.frame);
    }
    if (animation && animation.resizeHandler) {
      window.removeEventListener("resize", animation.resizeHandler);
    }

    activeAnimation = null;
    overlay.classList.remove("is-active", "is-covering", "is-revealing");
    context.clearRect(0, 0, viewportWidth, viewportHeight);
  }

  function animate(direction, duration, seed, onComplete) {
    if (activeAnimation) clearAnimation(activeAnimation);
    resizeCanvas();

    let field = createField(seed, !motionPreference.matches);
    const animation = {
      frame: 0,
      resizeHandler: null
    };
    const startedAt = performance.now();

    animation.resizeHandler = () => {
      resizeCanvas();
      field = createField(seed, !motionPreference.matches);
    };
    window.addEventListener("resize", animation.resizeHandler, { passive: true });

    overlay.classList.add("is-active");
    overlay.classList.toggle("is-covering", direction === "dissolve");
    overlay.classList.toggle("is-revealing", direction === "assemble");
    activeAnimation = animation;

    function frame(now) {
      if (activeAnimation !== animation) return;

      const elapsed = Math.min(duration, now - startedAt);
      drawFrame(direction, elapsed, duration, field);

      if (elapsed >= duration) {
        clearAnimation(animation);
        if (onComplete) onComplete();
        return;
      }

      animation.frame = requestAnimationFrame(frame);
    }

    animation.frame = requestAnimationFrame(frame);
  }

  function pagePath(url) {
    return url.pathname.toLowerCase();
  }

  function isPageDestination(destination, current) {
    const isSameSite = destination.protocol === current.protocol && destination.host === current.host;
    const isPagePath = destination.pathname.endsWith("/") || /\.html?$/i.test(destination.pathname);
    return isSameSite && isPagePath && pagePath(destination) !== pagePath(current);
  }

  function transitionTarget(anchor) {
    if (anchor.target && anchor.target.toLowerCase() !== "_self") return null;
    if (anchor.hasAttribute("download")) return null;

    const current = new URL(window.location.href);
    const destination = new URL(anchor.href, current);
    return isPageDestination(destination, current) ? destination : null;
  }

  function storePendingTransition(destination, seed) {
    try {
      sessionStorage.setItem(
        transitionStorageKey,
        JSON.stringify({
          pathname: destination.pathname,
          seed,
          timestamp: Date.now()
        })
      );
    } catch (error) {
      console.warn("The page transition could not save its incoming animation state.", error);
    }
  }

  function takePendingTransition() {
    let rawState = null;
    try {
      rawState = sessionStorage.getItem(transitionStorageKey);
      if (rawState) sessionStorage.removeItem(transitionStorageKey);
    } catch (error) {
      console.warn("The page transition could not read its incoming animation state.", error);
      return null;
    }

    if (!rawState) return null;

    try {
      const state = JSON.parse(rawState);
      const isRecent = Date.now() - state.timestamp < 5000;
      const isCurrentPage = typeof state.pathname === "string" &&
        state.pathname.toLowerCase() === window.location.pathname.toLowerCase();
      return isRecent && isCurrentPage && Number.isInteger(state.seed) ? state : null;
    } catch (error) {
      console.warn("The page transition state was invalid and has been ignored.", error);
      return null;
    }
  }

  function beginNavigation(destination) {
    if (navigating) return;

    navigating = true;
    const seed = Math.floor(Math.random() * 2147483647) || 1;
    const duration = motionPreference.matches ? reducedMotionDuration : transitionDuration;
    storePendingTransition(destination, seed);
    animate("dissolve", duration, seed, () => window.location.assign(destination.href));
  }

  window.portfolioNavigateWithTransition = (path) => {
    const current = new URL(window.location.href);
    const destination = new URL(path, current);
    if (!isPageDestination(destination, current)) {
      window.location.assign(destination.href);
      return;
    }
    beginNavigation(destination);
  };

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const target = event.target instanceof Element ? event.target : null;
    const anchor = target && target.closest("a[href]");
    if (!anchor) return;

    const destination = transitionTarget(anchor);
    if (!destination) return;
    if (navigating) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    beginNavigation(destination);
  });

  window.addEventListener("pageshow", (event) => {
    navigating = false;
    const pending = takePendingTransition();
    const navigation = performance.getEntriesByType("navigation")[0];
    const returningThroughHistory = event.persisted || (navigation && navigation.type === "back_forward");

    if (!pending && !returningThroughHistory) return;

    const seed = pending ? pending.seed : Math.floor(Math.random() * 2147483647) || 1;
    const duration = motionPreference.matches ? reducedMotionDuration : transitionDuration;
    animate("assemble", duration, seed, null);
  });

  window.addEventListener("pagehide", () => {
    if (activeAnimation) clearAnimation(activeAnimation);
  });
})();
