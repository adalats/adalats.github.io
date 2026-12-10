(() => {
  const root = document.documentElement;
  const atmosphere = document.createElement("div");
  atmosphere.className = "day-night-atmosphere";
  atmosphere.setAttribute("aria-hidden", "true");
  document.body.insertBefore(
    atmosphere,
    document.querySelector(".neural-network-canvas") || document.querySelector(".page-shell")
  );

  let boundaryTimer = 0;

  function updateAtmosphere() {
    const hour = new Date().getHours();
    root.dataset.dayNight = hour >= 7 && hour < 19 ? "day" : "night";

    window.clearTimeout(boundaryTimer);
    const nextBoundary = new Date();
    if (hour < 7) {
      nextBoundary.setHours(7, 0, 0, 0);
    } else if (hour < 19) {
      nextBoundary.setHours(19, 0, 0, 0);
    } else {
      nextBoundary.setDate(nextBoundary.getDate() + 1);
      nextBoundary.setHours(7, 0, 0, 0);
    }

    boundaryTimer = window.setTimeout(
      updateAtmosphere,
      Math.max(1000, nextBoundary.getTime() - Date.now() + 100)
    );
  }

  function refreshWhenVisible() {
    if (document.hidden) return;
    updateAtmosphere();
  }

  updateAtmosphere();
  window.addEventListener("focus", refreshWhenVisible);
  document.addEventListener("visibilitychange", refreshWhenVisible);
  window.addEventListener("pagehide", () => window.clearTimeout(boundaryTimer));
  window.addEventListener("pageshow", refreshWhenVisible);
})();
