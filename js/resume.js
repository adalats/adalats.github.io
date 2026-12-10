(() => {
  "use strict";

  const STORAGE_KEY = "adalat-interactive-resume-progress-v1";
  const WORLD = { width: 2800, height: 1900 };
  const WORLD_START = { x: 1400, y: 950 };
  const LOCATIONS = [
    {
      id: "education", number: "01", name: "Education", label: "ADA UNIVERSITY", icon: "▦",
      x: 545, y: 530, approach: { x: 545, y: 615 }, entranceSide: "bottom",
      building: { x: 350, y: 220, width: 390, height: 310, theme: "education" },
      subtitle: "Academic timeline"
    },
    {
      id: "achievements", number: "02", name: "Achievements", label: "ACHIEVEMENTS HALL", icon: "◆",
      x: 1400, y: 410, approach: { x: 1400, y: 500 }, entranceSide: "bottom",
      building: { x: 1205, y: 120, width: 390, height: 290, theme: "achievements" },
      subtitle: "Verified milestones"
    },
    {
      id: "skills", number: "03", name: "Technology Lab", label: "TECHNOLOGY LAB", icon: "⌘",
      x: 2230, y: 530, approach: { x: 2230, y: 615 }, entranceSide: "bottom",
      building: { x: 2015, y: 220, width: 430, height: 310, theme: "lab" },
      subtitle: "Skills and learning"
    },
    {
      id: "projects", number: "04", name: "Project Workshop", label: "PROJECT WORKSHOP", icon: "◈",
      x: 2230, y: 1260, approach: { x: 2230, y: 1170 }, entranceSide: "top",
      building: { x: 1995, y: 1260, width: 470, height: 300, theme: "workshop" },
      subtitle: "Selected projects"
    },
    {
      id: "career", number: "05", name: "Career Center", label: "CAREER CENTER", icon: "▣",
      x: 570, y: 1260, approach: { x: 570, y: 1170 }, entranceSide: "top",
      building: { x: 365, y: 1260, width: 410, height: 300, theme: "career" },
      subtitle: "Profile and direction"
    }
  ];
  const CAMPUS_PATHS = [
    { x: 1310, y: 455, width: 180, height: 780, direction: "vertical" },
    { x: 480, y: 825, width: 1840, height: 180, direction: "horizontal" },
    { x: 490, y: 600, width: 110, height: 330, direction: "vertical" },
    { x: 1345, y: 480, width: 110, height: 435, direction: "vertical" },
    { x: 2175, y: 600, width: 110, height: 330, direction: "vertical" },
    { x: 535, y: 600, width: 1740, height: 100, direction: "horizontal" },
    { x: 515, y: 995, width: 110, height: 240, direction: "vertical" },
    { x: 2175, y: 995, width: 110, height: 240, direction: "vertical" },
    { x: 520, y: 1120, width: 1700, height: 100, direction: "horizontal" }
  ];
  const CAMPUS_GARDENS = [
    { x: 830, y: 230, width: 250, height: 210 },
    { x: 1710, y: 235, width: 210, height: 205 },
    { x: 900, y: 1370, width: 300, height: 155 },
    { x: 1600, y: 1370, width: 300, height: 155 },
    { x: 880, y: 710, width: 250, height: 95 },
    { x: 1670, y: 1015, width: 260, height: 85 }
  ];
  const CAMPUS_TREES = [
    { x: 175, y: 170 }, { x: 1030, y: 170 }, { x: 1780, y: 175 }, { x: 2620, y: 180 },
    { x: 170, y: 700 }, { x: 1020, y: 710 }, { x: 1780, y: 710 }, { x: 2620, y: 700 },
    { x: 170, y: 1055 }, { x: 1030, y: 1050 }, { x: 1780, y: 1050 }, { x: 2620, y: 1050 },
    { x: 175, y: 1710 }, { x: 1030, y: 1715 }, { x: 1770, y: 1715 }, { x: 2620, y: 1710 }
  ];
  const CAMPUS_BENCHES = [
    { x: 990, y: 490 }, { x: 1810, y: 490 }, { x: 1010, y: 1080 }, { x: 1800, y: 1080 }
  ];
  const CAMPUS_LAMPS = [
    { x: 780, y: 800 }, { x: 2040, y: 800 }, { x: 1270, y: 690 }, { x: 1530, y: 690 },
    { x: 780, y: 1035 }, { x: 2040, y: 1035 }, { x: 1270, y: 1215 }, { x: 1530, y: 1215 }
  ];
  const CAMPUS_TOWN_BUILDINGS = [
    { type: "cafe", label: "CAMPUS CAFE", x: 900, y: 455, width: 170, height: 110 },
    { type: "kiosk", label: "DATA KIOSK", x: 1730, y: 455, width: 170, height: 110 }
  ];
  const CAMPUS_COLLECTIBLES = [
    { id: "crystal-01", x: 1400, y: 705, points: 25, rare: true },
    { id: "crystal-02", x: 1040, y: 900, points: 10, rare: false },
    { id: "crystal-03", x: 1760, y: 900, points: 10, rare: false },
    { id: "crystal-04", x: 1400, y: 1090, points: 10, rare: false },
    { id: "crystal-05", x: 1000, y: 1165, points: 25, rare: true },
    { id: "crystal-06", x: 1800, y: 1165, points: 10, rare: false },
    { id: "crystal-07", x: 1000, y: 650, points: 10, rare: false }
  ];
  const CAMPUS_DIRECTION_SIGNS = [
    { x: 1580, y: 735, label: "E / TECHNOLOGY LAB" },
    { x: 1590, y: 1240, label: "S / PROJECT WORKSHOP" }
  ];
  const CAMPUS_FOUNTAIN = { x: 1248, y: 1043, width: 58, height: 34 };

  const EDUCATION = [
    { title: "ADA University", detail: "Bachelor of Science in Electrical and Electronics Engineering (BSEEE 2030).", status: "2025 — PRESENT" },
    { title: "DIV Academy", detail: "AI Engineering Program.", status: "ONGOING" },
    { title: "Shirvan Chemistry-Biology Lyceum", detail: "Graduated with a Gold Medal and Gold Certificate.", status: "GRADUATED" }
  ];

  const ACHIEVEMENTS = [
    {
      id: "rso-bronze",
      title: "RSO Physics Olympiad — Bronze Medal",
      image: "assets/images/WhatsApp%20Image%202026-12-07%20at%2000.48.47%20%281%29.jpeg",
      alt: "RSO Physics Olympiad bronze medal",
      detail: "Bronze Medal — RSO Physics Olympiad."
    },
    {
      id: "lyceum-gold",
      title: "Gold Medal and Gold Certificate",
      image: "assets/images/WhatsApp%20Image%202026-12-07%20at%2021.16.54.jpeg",
      alt: "Gold Medal and Gold Certificate",
      detail: "Shirvan Chemistry-Biology Lyceum."
    },
    {
      id: "sec-score",
      title: "SEC Score — 667.1/700",
      image: "assets/images/WhatsApp%20Image%202026-12-07%20at%2000.48.48%20%281%29.jpeg",
      alt: "SEC score certificate showing 667.1 out of 700",
      detail: "SEC score: 667.1/700."
    }
  ];

  const PROJECTS = [
    {
      id: "logic-gates",
      title: "Logic Gates: From Transistors to Digital Logic",
      description: "Built NOT, AND, and OR logic gates using NPN transistors, resistors, LEDs, and a breadboard.",
      image: "assets/images/projects/logic-gates.jpg",
      alt: "Breadboard circuit for the Logic Gates project",
      team: "TEAM 12"
    },
    {
      id: "hour-of-ai",
      title: "Hour of AI: Inspiring Young Minds",
      description: "An educational activity at School No. 319 in Qaradağ involving more than 30 fifth-grade students.",
      image: "assets/images/projects/hour-of-ai.jpg",
      alt: "Hour of AI group photo",
      team: "TEAM 12"
    },
    {
      id: "lego-ev3",
      title: "LEGO EV3 Robotics — Design, Build & Program",
      description: "A collaborative robotics project involving the design, assembly, and programming of a LEGO Mindstorms EV3 robot.",
      image: "assets/images/projects/lego-ev3-robotics.jpg",
      alt: "LEGO Mindstorms EV3 robot on its course",
      team: "TEAM 12"
    }
  ];

  const SPRITE_FILES = {
    idle: "player-idle.png",
    walk: "player-walk.png",
    up: "player-up.png",
    down: "player-down.png",
    left: "player-left.png",
    right: "player-right.png"
  };

  const elements = {
    stage: document.getElementById("worldStage"),
    campusWorld: document.getElementById("campusWorld"),
    campusPaths: document.getElementById("campusPaths"),
    campusLandscape: document.getElementById("campusLandscape"),
    player: document.getElementById("resumePlayer"),
    playerShadow: document.getElementById("playerShadow"),
    worldCoordinates: document.getElementById("worldCoordinates"),
    campusGuideButton: document.getElementById("campusGuideButton"),
    locations: document.getElementById("worldLocations"),
    miniMap: document.getElementById("miniMap"),
    miniMapPlayer: document.getElementById("miniMapPlayer"),
    fullMap: document.getElementById("fullMapLocations"),
    fullMapPlayer: document.getElementById("fullMapPlayer"),
    welcomeInstructions: document.getElementById("welcomeInstructions"),
    welcomeHelpButton: document.getElementById("welcomeHelpButton"),
    prompt: document.getElementById("worldPromptText"),
    current: document.getElementById("currentLocation"),
    interact: document.getElementById("interactButton"),
    activity: document.getElementById("activityList"),
    storageStatus: document.getElementById("storageStatus"),
    locationDialog: document.getElementById("locationDialog"),
    locationTitle: document.getElementById("locationTitle"),
    locationKicker: document.getElementById("locationKicker"),
    locationContent: document.getElementById("locationContent"),
    mapDialog: document.getElementById("mapDialog"),
    welcomeDialog: document.getElementById("welcomeDialog"),
    resetDialog: document.getElementById("resetDialog"),
    resumeDialog: document.getElementById("resumeDialog"),
    completionToast: document.getElementById("completionToast"),
    statTotal: document.getElementById("statTotalLocations"),
    statDiscovered: document.getElementById("statDiscovered"),
    statCompletion: document.getElementById("statCompletion"),
    statProjects: document.getElementById("statProjects"),
    statAchievements: document.getElementById("statAchievements"),
    statScore: document.getElementById("statScore")
  };

  const DIRECTIONS = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right"
  };
  const MOVEMENT_VECTORS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
    "up-left": { x: -1, y: -1 },
    "up-right": { x: 1, y: -1 },
    "down-left": { x: -1, y: 1 },
    "down-right": { x: 1, y: 1 }
  };
  const PLAYER_RADIUS_X = 17;
  const PLAYER_RADIUS_Y = 12;
  const heldKeys = new Set();
  const heldPointers = new Map();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let storageAvailable = true;
  let progress = loadProgress();
  let playerPosition = { ...WORLD_START };
  let playerFacing = "down";
  let nearbyLocation = null;
  let movementFrame = 0;
  let cameraFrame = 0;
  let lastMovementTime = 0;
  let cameraPosition = { x: 0, y: 0 };
  let toastTimer = 0;

  function defaultProgress() {
    return {
      discovered: [],
      projectsViewed: [],
      achievementsViewed: [],
      collectedDiamonds: [],
      score: 0,
      activity: [],
      welcomeDismissed: false,
      completionNotified: false
    };
  }

  function allowedValues(values, options) {
    if (!Array.isArray(values)) return [];
    return Array.from(new Set(values.filter((value) => options.has(value))));
  }

  function loadProgress() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return defaultProgress();
      const data = JSON.parse(saved);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new TypeError("Saved resume progress must be an object.");
      }

      const locationIds = new Set(LOCATIONS.map((location) => location.id));
      const projectIds = new Set(PROJECTS.map((project) => project.id));
      const achievementIds = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));
      const collectibleIds = new Set(CAMPUS_COLLECTIBLES.map((collectible) => collectible.id));
      const collectedDiamonds = allowedValues(data.collectedDiamonds, collectibleIds);
      const score = collectedDiamonds.reduce((total, id) => {
        const collectible = CAMPUS_COLLECTIBLES.find((entry) => entry.id === id);
        return total + (collectible ? collectible.points : 0);
      }, 0);
      const activity = Array.isArray(data.activity)
        ? data.activity
          .filter((entry) => entry && typeof entry.label === "string")
          .slice(0, 8)
          .map((entry) => ({
            label: entry.label.slice(0, 140),
            time: typeof entry.time === "string" ? entry.time.slice(0, 20) : ""
          }))
        : [];

      return {
        discovered: allowedValues(data.discovered, locationIds),
        projectsViewed: allowedValues(data.projectsViewed, projectIds),
        achievementsViewed: allowedValues(data.achievementsViewed, achievementIds),
        collectedDiamonds,
        score,
        activity,
        welcomeDismissed: data.welcomeDismissed === true,
        completionNotified: data.completionNotified === true
      };
    } catch (error) {
      storageAvailable = false;
      elements.storageStatus.textContent = "Saved progress is unavailable; this session will not persist.";
      elements.storageStatus.classList.add("is-warning");
      console.warn("Interactive resume progress could not be loaded.", error);
      return defaultProgress();
    }
  }

  function saveProgress() {
    if (!storageAvailable) return false;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      elements.storageStatus.textContent = "Progress saves on this device.";
      elements.storageStatus.classList.remove("is-warning");
      return true;
    } catch (error) {
      storageAvailable = false;
      elements.storageStatus.textContent = "Local storage is unavailable; progress will not persist.";
      elements.storageStatus.classList.add("is-warning");
      console.warn("Interactive resume progress could not be saved.", error);
      return false;
    }
  }

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeSection(title) {
    const section = makeElement("section", "resume-content-section");
    section.append(makeElement("h3", "", title));
    return section;
  }

  function makeLink(text, href, className) {
    const link = makeElement("a", className, text);
    link.href = href;
    return link;
  }

  function addActivity(label) {
    const time = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date());
    progress.activity.unshift({ label, time });
    progress.activity = progress.activity.slice(0, 5);
  }

  function renderActivity() {
    elements.activity.replaceChildren();
    if (!progress.activity.length) {
      elements.activity.append(makeElement("li", "resume-muted", "No activity yet. Open a sector to begin."));
      return;
    }

    progress.activity.forEach((entry) => {
      const item = makeElement("li");
      item.append(
        makeElement("time", "", entry.time),
        makeElement("span", "", entry.label)
      );
      elements.activity.append(item);
    });
  }

  function updateStats() {
    const discoveredCount = progress.discovered.length;
    elements.statTotal.textContent = String(LOCATIONS.length).padStart(2, "0");
    elements.statDiscovered.textContent = `${discoveredCount}/${LOCATIONS.length}`;
    elements.statCompletion.textContent = `${Math.round((discoveredCount / LOCATIONS.length) * 100)}%`;
    elements.statProjects.textContent = `${progress.projectsViewed.length}/${PROJECTS.length}`;
    elements.statAchievements.textContent = `${progress.achievementsViewed.length}/${ACHIEVEMENTS.length}`;
    elements.statScore.textContent = String(progress.score).padStart(4, "0");

    updateMarkerStates();
    renderActivity();

    if (discoveredCount === LOCATIONS.length && !progress.completionNotified) {
      progress.completionNotified = true;
      saveProgress();
      showCompletionToast();
    }
  }

  function updateMarkerStates() {
    document.querySelectorAll("[data-location-id]").forEach((marker) => {
      const locationId = marker.dataset.locationId;
      const location = LOCATIONS.find((entry) => entry.id === locationId);
      if (!location) return;
      const discovered = progress.discovered.includes(locationId);
      const nearby = nearbyLocation === locationId;
      marker.classList.toggle("is-discovered", discovered);
      marker.classList.toggle("is-nearby", nearby);
      if (marker.classList.contains("campus-building")) {
        marker.setAttribute(
          "aria-label",
          `${location.name}; route to entrance. ${discovered ? "Discovered." : "Not discovered."}${nearby ? " Nearby; press E to open." : ""}`
        );
        const status = marker.querySelector(".building-state");
        if (status) status.textContent = nearby ? "PRESS E" : discovered ? "DISCOVERED" : "APPROACH";
      } else if (marker.classList.contains("mini-map-marker")) {
        marker.setAttribute(
          "aria-label",
          `Navigate to ${location.name}; ${discovered ? "discovered" : "not discovered"}${nearby ? "; player nearby" : ""}.`
        );
      } else if (marker.classList.contains("resume-map-destination")) {
        const status = marker.querySelector(".map-discovered");
        if (status) status.textContent = discovered ? "DISCOVERED" : "OPEN";
      }
    });
  }

  function showCompletionToast() {
    elements.completionToast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.completionToast.hidden = true;
    }, 5200);
  }

  function createLocationButton(location, className) {
    const button = makeElement("button", className);
    button.type = "button";
    button.dataset.locationId = location.id;

    if (className === "campus-building") {
      const { building } = location;
      button.classList.add(`building-${building.theme}`, `entrance-${location.entranceSide}`);
      button.style.left = `${building.x}px`;
      button.style.top = `${building.y}px`;
      button.style.width = `${building.width}px`;
      button.style.height = `${building.height}px`;
      button.style.zIndex = String(building.y + building.height + 30);
      button.append(
        makeElement("span", "campus-building-sign", location.label),
        makeElement("span", "campus-building-roof"),
        makeElement("span", "campus-building-facade"),
        makeElement("span", "campus-building-windows", `${location.icon}  /  ${location.number}`),
        makeElement("span", "campus-building-door"),
        makeElement("span", "campus-building-steps"),
        makeElement("span", "building-state", "APPROACH")
      );
    } else if (className === "mini-map-marker") {
      button.style.setProperty("--location-x", `${(location.x / WORLD.width) * 100}%`);
      button.style.setProperty("--location-y", `${(location.y / WORLD.height) * 100}%`);
      button.textContent = location.number;
      button.title = `${location.name} — ${location.subtitle}`;
      button.setAttribute("aria-label", `Navigate to ${location.name}`);
    } else {
      button.style.setProperty("--location-x", `${(location.x / WORLD.width) * 100}%`);
      button.style.setProperty("--location-y", `${(location.y / WORLD.height) * 100}%`);
      button.append(
        makeElement("span", "resume-map-destination-icon", location.icon),
        makeElement("span", "", location.name),
        makeElement("span", "map-discovered", "OPEN")
      );
      button.querySelector("span:nth-child(2)").append(
        makeElement("br"),
        makeElement("small", "", location.subtitle)
      );
      button.setAttribute("aria-label", `Navigate to ${location.name}; ${location.subtitle}`);
    }
    return button;
  }

  function addCampusDecoration(className, x, y, depthOffset) {
    const decoration = makeElement("span", className);
    decoration.setAttribute("aria-hidden", "true");
    decoration.style.left = `${x}px`;
    decoration.style.top = `${y}px`;
    decoration.style.zIndex = String(Math.round(y + depthOffset));
    elements.campusLandscape.append(decoration);
    return decoration;
  }

  function buildCampus() {
    elements.campusWorld.style.width = `${WORLD.width}px`;
    elements.campusWorld.style.height = `${WORLD.height}px`;

    CAMPUS_PATHS.forEach((path) => {
      const element = makeElement("span", `campus-path campus-path-${path.direction}`);
      element.setAttribute("aria-hidden", "true");
      element.style.left = `${path.x}px`;
      element.style.top = `${path.y}px`;
      element.style.width = `${path.width}px`;
      element.style.height = `${path.height}px`;
      elements.campusPaths.append(element);
    });

    CAMPUS_GARDENS.forEach((garden, index) => {
      const element = addCampusDecoration(`campus-garden garden-${index + 1}`, garden.x, garden.y, 1);
      element.style.width = `${garden.width}px`;
      element.style.height = `${garden.height}px`;
    });

    CAMPUS_TREES.forEach((tree, index) => {
      const element = addCampusDecoration(`campus-tree tree-variant-${index % 3 + 1}`, tree.x, tree.y, 18);
      element.dataset.obstacle = "tree";
    });

    CAMPUS_BENCHES.forEach((bench, index) => {
      const element = addCampusDecoration(`campus-bench bench-variant-${index % 2 + 1}`, bench.x, bench.y, 8);
      element.dataset.obstacle = "bench";
    });

    CAMPUS_LAMPS.forEach((lamp) => {
      const element = addCampusDecoration("campus-lamp", lamp.x, lamp.y, 5);
      element.dataset.obstacle = "lamp";
    });

    CAMPUS_TOWN_BUILDINGS.forEach((building) => {
      const structure = makeElement("span", `campus-town-building town-${building.type}`);
      structure.setAttribute("aria-hidden", "true");
      structure.style.left = `${building.x}px`;
      structure.style.top = `${building.y}px`;
      structure.style.width = `${building.width}px`;
      structure.style.height = `${building.height}px`;
      structure.style.zIndex = String(building.y + building.height + 16);
      structure.append(
        makeElement("span", "town-building-sign", building.label),
        makeElement("span", "town-building-roof"),
        makeElement("span", "town-building-facade"),
        makeElement("span", "town-building-window")
      );
      elements.campusLandscape.append(structure);
    });

    CAMPUS_DIRECTION_SIGNS.forEach((sign) => {
      const element = addCampusDecoration("campus-direction-sign", sign.x, sign.y, 20);
      element.dataset.label = sign.label;
    });

    CAMPUS_COLLECTIBLES.forEach((collectible) => {
      const rarity = collectible.rare ? "is-rare" : "";
      const element = addCampusDecoration(
        `campus-collectible ${rarity}`,
        collectible.x,
        collectible.y,
        14
      );
      element.dataset.collectibleId = collectible.id;
      element.setAttribute("aria-label", `${collectible.rare ? "Rare crystal" : "Crystal"} worth ${collectible.points} points`);
      if (progress.collectedDiamonds.includes(collectible.id)) element.classList.add("is-collected");
    });

    elements.campusGuideButton.style.left = "1560px";
    elements.campusGuideButton.style.top = "1080px";
    elements.campusGuideButton.style.zIndex = "1085";
  }

  function buildMaps() {
    buildCampus();
    LOCATIONS.forEach((location) => {
      elements.locations.append(createLocationButton(location, "campus-building"));
      elements.miniMap.append(createLocationButton(location, "mini-map-marker"));
      elements.fullMap.append(createLocationButton(location, "resume-map-destination"));
    });
    updateMarkerStates();
  }

  function activeDialog() {
    return document.querySelector("dialog[open]");
  }

  function openDialog(dialog) {
    document.querySelectorAll("dialog[open]").forEach((open) => {
      if (open !== dialog) open.close();
    });
    if (!dialog.open) dialog.showModal();
  }

  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
  }

  function focusStageIfNoDialog() {
    window.setTimeout(() => {
      if (!activeDialog()) elements.stage.focus({ preventScroll: true });
    }, 0);
  }

  function recordOnce(listName, id, label) {
    if (progress[listName].includes(id)) return false;
    progress[listName].push(id);
    addActivity(label);
    updateStats();
    saveProgress();
    return true;
  }

  function setLocationDiscovered(location) {
    if (progress.discovered.includes(location.id)) return;
    progress.discovered.push(location.id);
    addActivity(`Discovered ${location.name}`);
    updateStats();
    saveProgress();
  }

  function openLocation(locationId) {
    const location = LOCATIONS.find((entry) => entry.id === locationId);
    if (!location) return;
    setLocationDiscovered(location);
    renderLocation(location.id);
    openDialog(elements.locationDialog);
  }

  function renderEducation() {
    const section = makeSection("Academic timeline");
    EDUCATION.forEach((entry) => {
      const row = makeElement("article", "resume-timeline-entry");
      row.append(
        makeElement("span", "resume-entry-status", entry.status),
        makeElement("h4", "", entry.title),
        makeElement("p", "", entry.detail)
      );
      section.append(row);
    });
    elements.locationContent.append(section);
  }

  function renderAchievementCards() {
    const intro = makeElement("p", "resume-muted", "Open an exhibit to view its existing photograph and record it as viewed.");
    const grid = makeElement("div", "resume-achievement-grid");
    ACHIEVEMENTS.forEach((achievement) => {
      const card = makeElement("article", "resume-achievement-card");
      const image = makeElement("img");
      image.src = achievement.image;
      image.alt = achievement.alt;
      image.loading = "lazy";
      image.decoding = "async";
      const button = makeElement("button", "resume-card-action", progress.achievementsViewed.includes(achievement.id) ? "VIEWED / OPEN EXHIBIT" : "OPEN EXHIBIT");
      button.type = "button";
      button.dataset.resumeAction = "view-achievement";
      button.dataset.achievementId = achievement.id;
      card.append(image, makeElement("h3", "", achievement.title), makeElement("p", "", achievement.detail), button);
      grid.append(card);
    });
    elements.locationContent.append(intro, grid);
  }

  function renderAchievementDetail(achievementId) {
    const achievement = ACHIEVEMENTS.find((entry) => entry.id === achievementId);
    if (!achievement) return;
    recordOnce("achievementsViewed", achievement.id, `Viewed ${achievement.title}`);
    elements.locationKicker.textContent = `ACHIEVEMENTS / EXHIBIT ${String(ACHIEVEMENTS.indexOf(achievement) + 1).padStart(2, "0")}`;
    elements.locationTitle.textContent = achievement.title;

    const detail = makeElement("div", "resume-achievement-detail");
    const image = makeElement("img");
    image.src = achievement.image;
    image.alt = achievement.alt;
    image.decoding = "async";
    const copy = makeElement("div", "resume-content-section");
    copy.append(
      makeElement("h3", "", "VERIFIED MILESTONE"),
      makeElement("p", "", achievement.detail)
    );
    const back = makeElement("button", "resume-card-action", "BACK TO ACHIEVEMENTS");
    back.type = "button";
    back.dataset.resumeAction = "back-achievements";
    copy.append(back);
    detail.append(image, copy);
    elements.locationContent.replaceChildren(detail);
  }

  function renderProjects() {
    const intro = makeElement("p", "resume-muted", "Each project links to its full description on the existing Projects page.");
    const grid = makeElement("div", "resume-project-grid");
    PROJECTS.forEach((project) => {
      const card = makeElement("article", "resume-project-card");
      const image = makeElement("img");
      image.src = project.image;
      image.alt = project.alt;
      image.loading = "lazy";
      image.decoding = "async";
      const details = makeElement("div");
      details.append(
        makeElement("p", "resume-entry-status", project.team),
        makeElement("h3", "", project.title),
        makeElement("p", "", project.description)
      );
      const link = makeLink("VIEW FULL PROJECT DETAILS ↗", "projects.html", "resume-project-link");
      link.dataset.projectView = project.id;
      card.append(image, details, link);
      grid.append(card);
    });
    elements.locationContent.append(intro, grid);
  }

  function renderSkills() {
    const skills = makeSection("Skills and practical areas");
    skills.append(
      makeElement("p", "", "Programming and web fundamentals: Python, JavaScript, C++, SQL, HTML, and CSS."),
      makeElement("p", "", "Tools and applied areas: Git, GitHub, VS Code, Jupyter Notebook, data analysis, Arduino, LEGO Mindstorms EV3, circuit design, logic gates, and NPN transistors.")
    );
    const learning = makeSection("Current learning");
    learning.append(
      makeElement("p", "", "Python — currently learning."),
      makeElement("p", "", "AI Engineering Program at DIV Academy — ongoing."),
      makeElement("p", "", "Machine-learning fundamentals — currently exploring.")
    );
    const interests = makeSection("Interests");
    interests.append(makeElement("p", "", "Artificial intelligence, robotics, electronics, software development, building things from scratch, problem-solving, and innovation."));
    const languages = makeSection("Languages");
    const list = makeElement("ul");
    [
      "Azerbaijani — Native",
      "English — B2",
      "Russian — A2",
      "Turkish — Bilingual"
    ].forEach((language) => list.append(makeElement("li", "", language)));
    languages.append(list);
    elements.locationContent.append(skills, learning, interests, languages);
  }

  function renderCareer() {
    const profile = makeSection("Professional profile");
    profile.append(
      makeElement("p", "", "An engineering student interested in technology, artificial intelligence, electronics, and robotics."),
      makeElement("p", "", "Current academic direction: Electrical and Electronics Engineering at ADA University, alongside ongoing AI Engineering study at DIV Academy.")
    );
    const direction = makeSection("Areas to explore");
    direction.append(
      makeElement("p", "", "Artificial intelligence, robotics, electronics, and software development."),
      makeElement("p", "", "Career goal: keep learning, collaborate with others, and apply engineering knowledge to practical projects.")
    );

    const actions = makeElement("div", "resume-career-links");
    const fullResume = makeElement("button", "resume-card-action", "VIEW FULL RESUME");
    fullResume.type = "button";
    fullResume.dataset.resumeAction = "view-resume";
    actions.append(
      fullResume,
      makeLink("CONTACT ME ↗", "contact.html", ""),
      makeLink("GITHUB ↗", "https://github.com/adalats", ""),
      makeLink("LINKEDIN ↗", "https://www.linkedin.com/in/adalat-soltanov-77623242a/", "")
    );
    const actionsSection = makeSection("Connect");
    actionsSection.append(actions);
    elements.locationContent.append(profile, direction, actionsSection);
  }

  function renderLocation(locationId) {
    const location = LOCATIONS.find((entry) => entry.id === locationId);
    if (!location) return;
    elements.locationKicker.textContent = `LOCATION / ${location.number}`;
    elements.locationTitle.textContent = location.name.toUpperCase();
    elements.locationContent.replaceChildren();

    if (locationId === "education") renderEducation();
    if (locationId === "achievements") renderAchievementCards();
    if (locationId === "skills") renderSkills();
    if (locationId === "projects") renderProjects();
    if (locationId === "career") renderCareer();
  }

  function renderCurrentLocation() {
    let nearest = null;
    let nearestDistance = Infinity;
    LOCATIONS.forEach((location) => {
      const dx = playerPosition.x - location.approach.x;
      const dy = playerPosition.y - location.approach.y;
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) {
        nearest = location;
        nearestDistance = distance;
      }
    });

    const nextNearby = nearestDistance <= 118 ? nearest : null;
    if (nearbyLocation !== (nextNearby && nextNearby.id)) {
      nearbyLocation = nextNearby && nextNearby.id;
      updateMarkerStates();
    }

    if (nextNearby) {
      elements.current.textContent = `CURRENT SECTOR / ${nextNearby.name.toUpperCase()}`;
      elements.prompt.textContent = `${nextNearby.name.toUpperCase()} — PRESS E TO INTERACT`;
      elements.interact.disabled = false;
      elements.interact.setAttribute("aria-label", `Open ${nextNearby.name} information`);
    } else {
      elements.current.textContent = "CURRENT SECTOR / CENTRAL HUB";
      elements.prompt.textContent = "Explore the pathways, or select a building on the map to travel there.";
      elements.interact.disabled = true;
      elements.interact.setAttribute("aria-label", "Move near a sector to interact");
    }
    elements.worldCoordinates.textContent = `X ${Math.round(playerPosition.x)} / Y ${Math.round(playerPosition.y)}`;
  }

  function collectNearbyDiamonds() {
    CAMPUS_COLLECTIBLES.forEach((collectible) => {
      if (progress.collectedDiamonds.includes(collectible.id)) return;
      if (Math.hypot(playerPosition.x - collectible.x, playerPosition.y - collectible.y) > 34) return;

      progress.collectedDiamonds.push(collectible.id);
      progress.score += collectible.points;
      addActivity(`Collected crystal (+${collectible.points})`);
      updateStats();
      saveProgress();

      const marker = Array.from(elements.campusLandscape.querySelectorAll(".campus-collectible"))
        .find((element) => element.dataset.collectibleId === collectible.id);
      if (marker) marker.classList.add("is-collected");

      const popup = makeElement("span", "campus-collection-pop", `+${collectible.points}`);
      popup.setAttribute("aria-hidden", "true");
      popup.style.left = `${playerPosition.x}px`;
      popup.style.top = `${playerPosition.y - 18}px`;
      popup.style.zIndex = String(Math.round(playerPosition.y + 35));
      elements.campusWorld.append(popup);
      window.setTimeout(() => popup.remove(), 850);
    });
  }

  function updatePlayerSprite(moving, now) {
    let spriteName = playerFacing === "down" ? "idle" : playerFacing;
    if (moving) {
      spriteName = reduceMotion.matches || Math.floor(now / 145) % 2 === 0
        ? playerFacing
        : "walk";
    }
    elements.player.classList.toggle(
      "is-flipped",
      moving && spriteName === "walk" && playerFacing === "left"
    );
    const nextSource = `assets/images/game/${SPRITE_FILES[spriteName]}`;
    if (elements.player.getAttribute("src") !== nextSource) {
      elements.player.setAttribute("src", nextSource);
    }
  }

  function pointBlocked(x, y) {
    if (
      x < 82 + PLAYER_RADIUS_X ||
      x > WORLD.width - 82 - PLAYER_RADIUS_X ||
      y < 82 + PLAYER_RADIUS_Y ||
      y > WORLD.height - 82 - PLAYER_RADIUS_Y
    ) {
      return true;
    }

    for (const location of LOCATIONS) {
      const building = location.building;
      if (
        x + PLAYER_RADIUS_X > building.x &&
        x - PLAYER_RADIUS_X < building.x + building.width &&
        y + PLAYER_RADIUS_Y > building.y &&
        y - PLAYER_RADIUS_Y < building.y + building.height
      ) {
        return true;
      }
    }

    for (const tree of CAMPUS_TREES) {
      if (Math.hypot(x - tree.x, y - (tree.y - 18)) < 34 + PLAYER_RADIUS_X) return true;
    }

    for (const bench of CAMPUS_BENCHES) {
      if (
        x + PLAYER_RADIUS_X > bench.x - 34 &&
        x - PLAYER_RADIUS_X < bench.x + 34 &&
        y + PLAYER_RADIUS_Y > bench.y - 23 &&
        y - PLAYER_RADIUS_Y < bench.y + 4
      ) {
        return true;
      }
    }

    for (const lamp of CAMPUS_LAMPS) {
      if (Math.hypot(x - lamp.x, y - lamp.y) < 15 + PLAYER_RADIUS_X) return true;
    }

    for (const building of CAMPUS_TOWN_BUILDINGS) {
      if (
        x + PLAYER_RADIUS_X > building.x &&
        x - PLAYER_RADIUS_X < building.x + building.width &&
        y + PLAYER_RADIUS_Y > building.y &&
        y - PLAYER_RADIUS_Y < building.y + building.height
      ) {
        return true;
      }
    }

    if (
      x + PLAYER_RADIUS_X > CAMPUS_FOUNTAIN.x &&
      x - PLAYER_RADIUS_X < CAMPUS_FOUNTAIN.x + CAMPUS_FOUNTAIN.width &&
      y + PLAYER_RADIUS_Y > CAMPUS_FOUNTAIN.y &&
      y - PLAYER_RADIUS_Y < CAMPUS_FOUNTAIN.y + CAMPUS_FOUNTAIN.height
    ) {
      return true;
    }

    return (
      x + PLAYER_RADIUS_X > 1518 &&
      x - PLAYER_RADIUS_X < 1602 &&
      y + PLAYER_RADIUS_Y > 1000 &&
      y - PLAYER_RADIUS_Y < 1080
    );
  }

  function movePlayer(deltaTime) {
    let vectorX = 0;
    let vectorY = 0;
    [...heldKeys, ...heldPointers.values()].forEach((direction) => {
      const vector = MOVEMENT_VECTORS[direction];
      if (!vector) return;
      vectorX += vector.x;
      vectorY += vector.y;
    });
    const magnitude = Math.hypot(vectorX, vectorY);
    if (!magnitude) return false;

    const speed = 245 * deltaTime;
    const dx = (vectorX / magnitude) * speed;
    const dy = (vectorY / magnitude) * speed;
    const nextX = Math.max(82, Math.min(WORLD.width - 82, playerPosition.x + dx));
    const nextY = Math.max(82, Math.min(WORLD.height - 82, playerPosition.y + dy));
    const oldX = playerPosition.x;
    const oldY = playerPosition.y;

    if (!pointBlocked(nextX, playerPosition.y)) playerPosition.x = nextX;
    if (!pointBlocked(playerPosition.x, nextY)) playerPosition.y = nextY;
    if (Math.abs(vectorX) > Math.abs(vectorY)) playerFacing = vectorX < 0 ? "left" : "right";
    else if (vectorY) playerFacing = vectorY < 0 ? "up" : "down";
    return Math.hypot(playerPosition.x - oldX, playerPosition.y - oldY) > 0;
  }

  function updatePlayerPosition(moving = false) {
    elements.player.style.left = `${playerPosition.x}px`;
    elements.player.style.top = `${playerPosition.y}px`;
    elements.player.style.zIndex = String(Math.floor(playerPosition.y + 5));
    elements.playerShadow.style.left = `${playerPosition.x}px`;
    elements.playerShadow.style.top = `${playerPosition.y + 2}px`;
    elements.playerShadow.style.zIndex = String(Math.floor(playerPosition.y + 4));
    const mapX = `${(playerPosition.x / WORLD.width) * 100}%`;
    const mapY = `${(playerPosition.y / WORLD.height) * 100}%`;
    elements.miniMapPlayer.style.left = mapX;
    elements.miniMapPlayer.style.top = mapY;
    elements.fullMapPlayer.style.left = mapX;
    elements.fullMapPlayer.style.top = mapY;
    if (moving) collectNearbyDiamonds();
    renderCurrentLocation();
    requestCameraUpdate();
  }

  function cameraTarget() {
    return {
      x: Math.max(0, Math.min(WORLD.width - elements.stage.clientWidth, playerPosition.x - elements.stage.clientWidth / 2)),
      y: Math.max(0, Math.min(WORLD.height - elements.stage.clientHeight, playerPosition.y - elements.stage.clientHeight / 2))
    };
  }

  function renderCamera() {
    elements.campusWorld.style.transform = `translate3d(${-cameraPosition.x}px, ${-cameraPosition.y}px, 0)`;
  }

  function cameraStep() {
    cameraFrame = 0;
    if (document.hidden) return;
    const target = cameraTarget();
    cameraPosition.x += (target.x - cameraPosition.x) * 0.16;
    cameraPosition.y += (target.y - cameraPosition.y) * 0.16;
    const settled = Math.abs(target.x - cameraPosition.x) < 0.6 && Math.abs(target.y - cameraPosition.y) < 0.6;
    if (settled) cameraPosition = target;
    renderCamera();
    if (!settled) cameraFrame = window.requestAnimationFrame(cameraStep);
  }

  function requestCameraUpdate(instant) {
    if (instant || reduceMotion.matches) {
      if (cameraFrame) window.cancelAnimationFrame(cameraFrame);
      cameraFrame = 0;
      cameraPosition = cameraTarget();
      renderCamera();
      return;
    }
    if (!cameraFrame) cameraFrame = window.requestAnimationFrame(cameraStep);
  }

  function movementStep(now) {
    movementFrame = 0;
    if (document.hidden || activeDialog()) {
      clearMovement();
      return;
    }
    const deltaTime = lastMovementTime
      ? Math.min((now - lastMovementTime) / 1000, 0.04)
      : 0;
    lastMovementTime = now;
    const moving = movePlayer(deltaTime);
    updatePlayerPosition(moving);
    updatePlayerSprite(moving, now);

    const stillMoving = heldKeys.size > 0 || heldPointers.size > 0;
    if (stillMoving) movementFrame = window.requestAnimationFrame(movementStep);
    else lastMovementTime = 0;
  }

  function requestMovementFrame() {
    if (!movementFrame && !activeDialog()) {
      lastMovementTime = 0;
      movementFrame = window.requestAnimationFrame(movementStep);
    }
  }

  function clearMovement() {
    heldKeys.clear();
    heldPointers.clear();
    if (movementFrame) window.cancelAnimationFrame(movementFrame);
    movementFrame = 0;
    lastMovementTime = 0;
    updatePlayerSprite(false, performance.now());
  }

  function canUseGameKeys(target) {
    return target === elements.stage || elements.stage.contains(target);
  }

  function onKeyDown(event) {
    if (event.code === "Escape") {
      clearMovement();
      const dialog = activeDialog();
      if (dialog) {
        event.preventDefault();
        dialog.close();
      }
      return;
    }
    if (activeDialog() || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : document.activeElement;
    if (!canUseGameKeys(target)) return;

    const direction = DIRECTIONS[event.code];
    if (direction) {
      event.preventDefault();
      heldKeys.add(direction);
      requestMovementFrame();
      return;
    }
    if (event.code === "KeyE" && !event.repeat && nearbyLocation) {
      event.preventDefault();
      openLocation(nearbyLocation);
    }
  }

  function onKeyUp(event) {
    const direction = DIRECTIONS[event.code];
    if (direction) heldKeys.delete(direction);
    if (!heldKeys.size && !heldPointers.size && movementFrame) {
      window.cancelAnimationFrame(movementFrame);
      movementFrame = 0;
      lastMovementTime = 0;
      updatePlayerSprite(false, performance.now());
    }
  }

  function navigateToLocation(locationId) {
    const location = LOCATIONS.find((entry) => entry.id === locationId);
    if (!location) return;
    clearMovement();
    playerPosition = { x: location.approach.x, y: location.approach.y };
    playerFacing = location.entranceSide === "bottom" ? "up" : "down";
    updatePlayerPosition();
    updatePlayerSprite(false, performance.now());
    closeDialog(elements.mapDialog);
    elements.stage.focus({ preventScroll: true });
  }

  function handleMapClick(event) {
    const marker = event.target.closest("[data-location-id]");
    if (!marker) return;
    navigateToLocation(marker.dataset.locationId);
  }

  function showWelcome() {
    elements.welcomeInstructions.hidden = true;
    elements.welcomeHelpButton.setAttribute("aria-expanded", "false");
    openDialog(elements.welcomeDialog);
  }

  function toggleWelcomeInstructions() {
    elements.welcomeInstructions.hidden = !elements.welcomeInstructions.hidden;
    elements.welcomeHelpButton.setAttribute("aria-expanded", String(!elements.welcomeInstructions.hidden));
    elements.welcomeHelpButton.textContent = elements.welcomeInstructions.hidden ? "HOW TO PLAY" : "HIDE CONTROLS";
  }

  function dismissWelcome() {
    progress.welcomeDismissed = true;
    saveProgress();
    closeDialog(elements.welcomeDialog);
    window.setTimeout(() => elements.stage.focus({ preventScroll: true }), 0);
  }

  function openResume(printAfterOpen) {
    openDialog(elements.resumeDialog);
    if (printAfterOpen) {
      window.requestAnimationFrame(() => window.print());
    }
  }

  function addEducationLocation() {
    renderEducation();
  }

  function handleLocationAction(event) {
    const target = event.target instanceof Element ? event.target.closest("[data-resume-action]") : null;
    if (!target) return;

    if (target.dataset.resumeAction === "view-achievement") {
      renderAchievementDetail(target.dataset.achievementId);
    } else if (target.dataset.resumeAction === "back-achievements") {
      elements.locationKicker.textContent = "LOCATION / 02";
      elements.locationTitle.textContent = "ACHIEVEMENTS";
      elements.locationContent.replaceChildren();
      renderAchievementCards();
    } else if (target.dataset.resumeAction === "view-resume") {
      openResume(false);
    }
  }

  function handleProjectView(event) {
    const link = event.target instanceof Element ? event.target.closest("[data-project-view]") : null;
    if (!link) return;
    const project = PROJECTS.find((entry) => entry.id === link.dataset.projectView);
    if (project) recordOnce("projectsViewed", project.id, `Viewed ${project.title}`);
  }

  function closeButtonClick(event) {
    const button = event.target instanceof Element ? event.target.closest("[data-close-dialog]") : null;
    if (!button) return;
    const dialog = button.closest("dialog");
    if (dialog) closeDialog(dialog);
  }

  function confirmReset() {
    const welcomeDismissed = progress.welcomeDismissed;
    progress = defaultProgress();
    progress.welcomeDismissed = welcomeDismissed;
    elements.campusLandscape.querySelectorAll(".campus-collectible").forEach((marker) => {
      marker.classList.remove("is-collected");
    });
    saveProgress();
    updateStats();
    elements.completionToast.hidden = true;
    closeDialog(elements.resetDialog);
    elements.stage.focus({ preventScroll: true });
  }

  function bindTouchControls() {
    document.querySelector(".resume-direction-pad").addEventListener("pointerdown", (event) => {
      const button = event.target instanceof Element ? event.target.closest("[data-move]") : null;
      if (!button) return;
      event.preventDefault();
      heldPointers.set(event.pointerId, button.dataset.move);
      elements.stage.focus({ preventScroll: true });
      requestMovementFrame();
    });

    function releasePointer(event) {
      heldPointers.delete(event.pointerId);
      if (!heldPointers.size && !heldKeys.size && movementFrame) {
        window.cancelAnimationFrame(movementFrame);
        movementFrame = 0;
        lastMovementTime = 0;
        updatePlayerSprite(false, performance.now());
      }
    }

    document.addEventListener("pointerup", releasePointer);
    document.addEventListener("pointercancel", releasePointer);
  }

  elements.locations.addEventListener("click", handleMapClick);
  elements.miniMap.addEventListener("click", handleMapClick);
  elements.fullMap.addEventListener("click", handleMapClick);
  elements.locationContent.addEventListener("click", handleLocationAction);
  elements.locationContent.addEventListener("click", handleProjectView);
  document.addEventListener("click", closeButtonClick);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearMovement);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearMovement();
  });

  document.getElementById("openMapButton").addEventListener("click", () => openDialog(elements.mapDialog));
  document.getElementById("welcomeButton").addEventListener("click", showWelcome);
  elements.welcomeHelpButton.addEventListener("click", toggleWelcomeInstructions);
  document.getElementById("welcomeStartButton").addEventListener("click", dismissWelcome);
  elements.campusGuideButton.addEventListener("click", () => openDialog(elements.mapDialog));
  document.getElementById("interactButton").addEventListener("click", () => {
    if (nearbyLocation) openLocation(nearbyLocation);
  });
  document.getElementById("resetProgressButton").addEventListener("click", () => openDialog(elements.resetDialog));
  document.getElementById("confirmResetButton").addEventListener("click", confirmReset);
  document.getElementById("printResumeButton").addEventListener("click", () => openResume(true));
  document.getElementById("cvPrintButton").addEventListener("click", () => window.print());
  elements.welcomeDialog.addEventListener("close", () => {
    if (!progress.welcomeDismissed) {
      progress.welcomeDismissed = true;
      saveProgress();
    }
  });
  elements.locationDialog.addEventListener("close", focusStageIfNoDialog);
  elements.mapDialog.addEventListener("close", focusStageIfNoDialog);
  elements.resetDialog.addEventListener("close", focusStageIfNoDialog);
  elements.resumeDialog.addEventListener("close", focusStageIfNoDialog);
  window.addEventListener("resize", () => requestCameraUpdate(true));
  window.addEventListener("pagehide", () => {
    clearMovement();
    if (cameraFrame) window.cancelAnimationFrame(cameraFrame);
    cameraFrame = 0;
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) requestCameraUpdate(true);
  });

  buildMaps();
  updatePlayerPosition();
  requestCameraUpdate(true);
  updateStats();
  bindTouchControls();

  elements.player.addEventListener("error", () => {
    elements.storageStatus.textContent = "The original NEON SURVIVOR character artwork could not be loaded.";
    elements.storageStatus.classList.add("is-warning");
    console.error("Interactive resume failed to load an existing character sprite:", elements.player.src);
  });

  if (!progress.welcomeDismissed) showWelcome();
  else elements.stage.focus({ preventScroll: true });
})();
