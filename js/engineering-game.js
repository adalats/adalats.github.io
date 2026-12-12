(function () {
  "use strict";

  var STORAGE_KEY = "adalat-neon-survivor-profile-v1";
  var MAX_HEALTH = 5;
  var COMBO_WINDOW = 4.5;
  var SCHOLARSHIP_MILESTONE_XP = 20000;
  var RANKS = [
    { name: "ROOKIE", xp: 0 },
    { name: "CIRCUIT SCOUT", xp: 300 },
    { name: "FIELD TECH", xp: 1200 },
    { name: "NEON RUNNER", xp: 4000 },
    { name: "LAB LEGEND", xp: 10000 }
  ];
  var DIRECTIONS = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right"
  };
  var SPRITE_FILES = {
    idle: "player-idle.png",
    walk: "player-walk.png",
    run: "player-run.png",
    damage: "player-damage.png",
    up: "player-up.png",
    down: "player-down.png",
    left: "player-left.png",
    right: "player-right.png"
  };
  var PROPS = [
    { x: 0.19, y: 0.25, width: 0.14, depth: 0.12, height: 0.09, type: "console" },
    { x: 0.75, y: 0.24, width: 0.13, depth: 0.14, height: 0.11, type: "reactor" },
    { x: 0.27, y: 0.73, width: 0.15, depth: 0.11, height: 0.1, type: "bench" },
    { x: 0.77, y: 0.72, width: 0.13, depth: 0.13, height: 0.1, type: "console" },
    { x: 0.62, y: 0.54, width: 0.11, depth: 0.1, height: 0.08, type: "crate" }
  ];
  var elements = {
    startScreen: document.getElementById("start-screen"),
    playScreen: document.getElementById("play-screen"),
    playButton: document.getElementById("play-button"),
    pauseButton: document.getElementById("pause-button"),
    resumeButton: document.getElementById("resume-button"),
    restartButton: document.getElementById("restart-button"),
    playAgainButton: document.getElementById("play-again-button"),
    soundToggle: document.getElementById("sound-toggle"),
    soundLabel: document.getElementById("sound-label"),
    pauseOverlay: document.getElementById("pause-overlay"),
    gameOverOverlay: document.getElementById("game-over-overlay"),
    arena: document.getElementById("arena"),
    toast: document.getElementById("arena-toast"),
    storageNotice: document.getElementById("storage-notice"),
    menuBest: document.getElementById("menu-best"),
    menuGames: document.getElementById("menu-games"),
    menuEnergy: document.getElementById("menu-energy"),
    rankName: document.getElementById("rank-name"),
    rankProgress: document.getElementById("rank-progress"),
    rankProgressLabel: document.getElementById("rank-progress-label"),
    rankTrack: document.querySelector(".rank-track"),
    scholarshipMilestone: document.getElementById("scholarship-milestone"),
    milestoneLock: document.getElementById("milestone-lock"),
    milestoneDescription: document.getElementById("milestone-description"),
    milestoneProgress: document.getElementById("milestone-progress"),
    milestoneProgressTrack: document.querySelector(".milestone-track"),
    milestoneProgressLabel: document.getElementById("milestone-progress-label"),
    milestoneUnlocked: document.getElementById("milestone-unlocked"),
    hudScore: document.getElementById("hud-score"),
    hudBest: document.getElementById("hud-best"),
    hudEnergy: document.getElementById("hud-energy"),
    hudCombo: document.getElementById("hud-combo"),
    hudTime: document.getElementById("hud-time"),
    hudHealth: document.getElementById("hud-health"),
    finalScore: document.getElementById("final-score"),
    finalBest: document.getElementById("final-best"),
    finalTime: document.getElementById("final-time"),
    finalEnergy: document.getElementById("final-energy"),
    runControl: document.getElementById("run-control")
  };
  var context = elements.arena.getContext("2d", { alpha: false });
  var sprites = {};
  var profile = loadProfile();
  var mode = "start";
  var canvasWidth = 0;
  var canvasHeight = 0;
  var pixelRatio = 1;
  var frameId = 0;
  var lastFrameTime = 0;
  var toastTimeout = 0;
  var audioContext = null;
  var keyDirections = new Set();
  var touchDirections = new Set();
  var runPointerIds = new Set();
  var keyboardRunToggle = false;
  var profileWriteFailed = false;
  var game = createGameState();
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function defaultProfile() {
    return {
      bestScore: 0,
      gamesPlayed: 0,
      totalEnergy: 0,
      totalXp: 0,
      soundEnabled: false
    };
  }

  function safeCount(value) {
    var count = Number(value);
    return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  }

  function loadProfile() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return defaultProfile();
      }

      var data = JSON.parse(saved);
      return {
        bestScore: safeCount(data.bestScore),
        gamesPlayed: safeCount(data.gamesPlayed),
        totalEnergy: safeCount(data.totalEnergy),
        totalXp: safeCount(data.totalXp),
        soundEnabled: data.soundEnabled === true
      };
    } catch (error) {
      console.warn("NEON SURVIVOR could not read saved progress.", error);
      return defaultProfile();
    }
  }

  function saveProfile() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      profileWriteFailed = false;
      elements.storageNotice.textContent = "Progress saves on this device.";
      return true;
    } catch (error) {
      profileWriteFailed = true;
      elements.storageNotice.textContent = "Local storage is unavailable; this run will not be saved.";
      console.warn("NEON SURVIVOR could not save progress.", error);
      return false;
    }
  }

  function createGameState() {
    return {
      player: { x: 0.5, y: 0.51, facing: "down", damageUntil: 0, invulnerableUntil: 0 },
      orbs: [],
      hazards: [],
      particles: [],
      score: 0,
      energy: 0,
      health: MAX_HEALTH,
      elapsed: 0,
      combo: 1,
      lastCollection: -COMBO_WINDOW,
      spawnTimer: 0,
      hazardTimer: 17,
      pulseTimer: 19,
      pulseHazard: null,
      nextHazardId: 1,
      lastToast: "",
      toastUntil: 0
    };
  }

  function rankForXp(totalXp) {
    var index = 0;
    for (var i = 1; i < RANKS.length; i += 1) {
      if (totalXp >= RANKS[i].xp) {
        index = i;
      }
    }
    return {
      current: RANKS[index],
      next: RANKS[index + 1] || null
    };
  }

  function updateProfileDisplay() {
    var rank = rankForXp(profile.totalXp);
    elements.menuBest.textContent = profile.bestScore.toLocaleString();
    elements.menuGames.textContent = profile.gamesPlayed.toLocaleString();
    elements.menuEnergy.textContent = profile.totalEnergy.toLocaleString();
    elements.rankName.textContent = rank.current.name;

    var progress = 100;
    var progressLabel = profile.totalXp.toLocaleString() + " XP TOTAL / MAX RANK";
    if (rank.next) {
      var span = rank.next.xp - rank.current.xp;
      progress = Math.round(((profile.totalXp - rank.current.xp) / span) * 100);
      progressLabel = profile.totalXp.toLocaleString() + " / " + rank.next.xp.toLocaleString() + " XP";
    }
    elements.rankProgress.style.width = progress + "%";
    elements.rankProgressLabel.textContent = progressLabel;
    elements.rankTrack.setAttribute("aria-valuenow", String(progress));
    var milestoneXp = Math.min(profile.totalXp, SCHOLARSHIP_MILESTONE_XP);
    var milestonePercent = Math.round((milestoneXp / SCHOLARSHIP_MILESTONE_XP) * 100);
    var milestoneIsUnlocked = profile.totalXp >= SCHOLARSHIP_MILESTONE_XP;
    elements.scholarshipMilestone.classList.toggle("is-unlocked", milestoneIsUnlocked);
    elements.scholarshipMilestone.classList.toggle("is-locked", !milestoneIsUnlocked);
    elements.milestoneLock.textContent = milestoneIsUnlocked ? "✦" : "▣";
    elements.milestoneDescription.textContent = milestoneIsUnlocked
      ? "In-game milestone complete. Keep building toward your Holberton scholarship goal."
      : "In-game goal: earn 20,000 lifetime XP to unlock this scholarship-inspired milestone.";
    elements.milestoneProgress.style.width = milestonePercent + "%";
    elements.milestoneProgressTrack.setAttribute("aria-valuenow", String(milestoneXp));
    elements.milestoneProgressLabel.textContent = milestoneXp.toLocaleString() + " / 20,000 XP";
    elements.soundToggle.setAttribute("aria-pressed", String(profile.soundEnabled));
    elements.soundLabel.textContent = profile.soundEnabled ? "SOUND ON" : "SOUND OFF";

    if (profileWriteFailed) {
      elements.storageNotice.textContent = "Local storage is unavailable; this run will not be saved.";
    }
  }

  function resizeCanvas() {
    var rect = elements.arena.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return;
    }
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    elements.arena.width = Math.round(canvasWidth * pixelRatio);
    elements.arena.height = Math.round(canvasHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
    if (mode === "playing" || mode === "paused" || mode === "gameover") {
      drawScene(performance.now());
    }
  }

  function sceneMetrics() {
    var halfWidth = Math.min(canvasWidth * 0.43, canvasHeight * 0.78);
    var halfHeight = Math.min(canvasHeight * 0.41, halfWidth * 0.62);
    return {
      centerX: canvasWidth / 2,
      centerY: canvasHeight * 0.51,
      halfWidth: halfWidth,
      halfHeight: halfHeight,
      scale: Math.max(0.58, Math.min(1.15, halfWidth / 410))
    };
  }

  function project(x, y, metrics) {
    return {
      x: metrics.centerX + (x - y) * metrics.halfWidth,
      y: metrics.centerY + (x + y - 1) * metrics.halfHeight
    };
  }

  function formatTime(seconds) {
    var wholeSeconds = Math.floor(seconds);
    var minutes = Math.floor(wholeSeconds / 60);
    var remainder = wholeSeconds % 60;
    return String(minutes).padStart(2, "0") + ":" + String(remainder).padStart(2, "0");
  }

  function updateHud() {
    elements.hudScore.textContent = game.score.toLocaleString();
    elements.hudBest.textContent = profile.bestScore.toLocaleString();
    elements.hudEnergy.textContent = game.energy.toLocaleString();
    elements.hudCombo.textContent = "x" + game.combo;
    elements.hudTime.textContent = formatTime(game.elapsed);
    elements.hudHealth.textContent = "♥".repeat(game.health) + "♡".repeat(MAX_HEALTH - game.health);
    elements.hudHealth.setAttribute("aria-label", game.health + " of " + MAX_HEALTH + " health");
  }

  function showToast(message, duration) {
    game.lastToast = message;
    game.toastUntil = performance.now() + duration;
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(function () {
      if (performance.now() >= game.toastUntil) {
        elements.toast.classList.remove("is-visible");
      }
    }, duration);
  }

  function setMode(nextMode) {
    mode = nextMode;
    var isStart = mode === "start";
    elements.startScreen.hidden = !isStart;
    elements.playScreen.hidden = isStart;
    elements.pauseOverlay.hidden = mode !== "paused";
    elements.gameOverOverlay.hidden = mode !== "gameover";
    keyDirections.clear();
    touchDirections.clear();
    runPointerIds.clear();
    keyboardRunToggle = false;
    elements.runControl.setAttribute("aria-pressed", "false");

    if (mode === "playing") {
      elements.arena.focus({ preventScroll: true });
    } else if (mode === "paused") {
      elements.resumeButton.focus({ preventScroll: true });
    } else if (mode === "gameover") {
      elements.playAgainButton.focus({ preventScroll: true });
    }
  }

  function resetRun() {
    game = createGameState();
    game.orbs = [];
    for (var i = 0; i < 4; i += 1) {
      spawnOrb();
    }
    game.hazards.push({
      id: game.nextHazardId++,
      type: "drone",
      originX: 0.2,
      originY: 0.49,
      rangeX: 0.1,
      rangeY: 0.11,
      phase: 0.2,
      speed: 0.45,
      x: 0.2,
      y: 0.49,
      radius: 0.035
    });
    updateHud();
  }

  function beginRun() {
    window.clearTimeout(toastTimeout);
    elements.toast.classList.remove("is-visible");
    resetRun();
    profile.gamesPlayed += 1;
    saveProfile();
    updateProfileDisplay();
    setMode("playing");
    resizeCanvas();
    lastFrameTime = performance.now();
    frameId = window.requestAnimationFrame(gameLoop);
  }

  function pauseRun() {
    if (mode !== "playing") {
      return;
    }
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    setMode("paused");
  }

  function resumeRun() {
    if (mode !== "paused") {
      return;
    }
    setMode("playing");
    lastFrameTime = performance.now();
    frameId = window.requestAnimationFrame(gameLoop);
  }

  function endRun() {
    if (mode !== "playing") {
      return;
    }
    window.cancelAnimationFrame(frameId);
    frameId = 0;
    game.score = Math.floor(game.score);
    var previousTotalXp = profile.totalXp;
    profile.totalXp += game.score;
    if (game.score > profile.bestScore) {
      profile.bestScore = game.score;
    }
    saveProfile();
    updateProfileDisplay();
    elements.finalScore.textContent = game.score.toLocaleString();
    elements.finalBest.textContent = profile.bestScore.toLocaleString();
    elements.finalTime.textContent = formatTime(game.elapsed);
    elements.finalEnergy.textContent = game.energy.toLocaleString();
    elements.milestoneUnlocked.hidden = previousTotalXp >= SCHOLARSHIP_MILESTONE_XP || profile.totalXp < SCHOLARSHIP_MILESTONE_XP;
    updateHud();
    setMode("gameover");
    playSound("gameover");
  }

  function distanceBetween(ax, ay, bx, by) {
    var dx = ax - bx;
    var dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function pointBlocked(x, y) {
    for (var i = 0; i < PROPS.length; i += 1) {
      var prop = PROPS[i];
      if (
        x > prop.x - prop.width * 0.5 - 0.025 &&
        x < prop.x + prop.width * 0.5 + 0.025 &&
        y > prop.y - prop.depth * 0.5 - 0.025 &&
        y < prop.y + prop.depth * 0.5 + 0.025
      ) {
        return true;
      }
    }
    return false;
  }

  function randomArenaPoint() {
    return {
      x: 0.08 + Math.random() * 0.84,
      y: 0.08 + Math.random() * 0.84
    };
  }

  function spawnOrb() {
    for (var attempt = 0; attempt < 80; attempt += 1) {
      var point = randomArenaPoint();
      if (pointBlocked(point.x, point.y)) {
        continue;
      }
      if (distanceBetween(point.x, point.y, game.player.x, game.player.y) < 0.12) {
        continue;
      }
      var nearHazard = game.hazards.some(function (hazard) {
        return distanceBetween(point.x, point.y, hazard.x, hazard.y) < 0.12;
      });
      if (nearHazard) {
        continue;
      }
      game.orbs.push({
        x: point.x,
        y: point.y,
        rare: Math.random() < 0.1,
        phase: Math.random() * Math.PI * 2,
        age: 0
      });
      return true;
    }
    return false;
  }

  function spawnPulse() {
    var point = null;
    for (var attempt = 0; attempt < 50; attempt += 1) {
      var candidate = randomArenaPoint();
      if (
        !pointBlocked(candidate.x, candidate.y) &&
        distanceBetween(candidate.x, candidate.y, game.player.x, game.player.y) > 0.19
      ) {
        point = candidate;
        break;
      }
    }
    if (!point) {
      return;
    }
    game.pulseHazard = {
      x: point.x,
      y: point.y,
      radius: 0.115,
      warning: 1.4,
      active: 0.95,
      age: 0
    };
  }

  function updateHazards(dt) {
    var difficulty = 1 + Math.min(game.elapsed / 95, 1.25);
    game.hazards.forEach(function (hazard) {
      hazard.phase += dt * hazard.speed * difficulty;
      hazard.x = hazard.originX + Math.sin(hazard.phase) * hazard.rangeX;
      hazard.y = hazard.originY + Math.cos(hazard.phase * 0.73) * hazard.rangeY;
    });

    game.hazardTimer -= dt;
    if (game.hazardTimer <= 0) {
      if (game.hazards.length < 3) {
        var index = game.hazards.length;
        var positions = [
          { x: 0.78, y: 0.48, rx: 0.09, ry: 0.12, phase: 2.2 },
          { x: 0.49, y: 0.18, rx: 0.15, ry: 0.06, phase: 4.4 }
        ];
        var position = positions[Math.min(index - 1, positions.length - 1)];
        game.hazards.push({
          id: game.nextHazardId++,
          type: "drone",
          originX: position.x,
          originY: position.y,
          rangeX: position.rx,
          rangeY: position.ry,
          phase: position.phase,
          speed: 0.4 + index * 0.08,
          x: position.x,
          y: position.y,
          radius: 0.035
        });
      }
      game.hazardTimer = Math.max(14, 24 - game.elapsed / 24);
    }

    game.pulseTimer -= dt;
    if (game.pulseTimer <= 0 && !game.pulseHazard) {
      spawnPulse();
      game.pulseTimer = Math.max(10, 18 - game.elapsed / 50);
    }
    if (game.pulseHazard) {
      game.pulseHazard.age += dt;
      if (game.pulseHazard.age >= game.pulseHazard.warning + game.pulseHazard.active) {
        game.pulseHazard = null;
      }
    }
  }

  function collectOrb(index) {
    var orb = game.orbs[index];
    var now = performance.now();
    if (now - game.lastCollection <= COMBO_WINDOW * 1000) {
      game.combo = Math.min(5, game.combo + 1);
    } else {
      game.combo = 1;
    }
    game.lastCollection = now;
    var baseScore = orb.rare ? 50 : 10;
    var gained = baseScore * game.combo;
    game.score += gained;
    game.energy += 1;
    profile.totalEnergy += 1;
    if (game.score > profile.bestScore) {
      profile.bestScore = game.score;
    }
    createCollectionParticles(orb);
    game.orbs.splice(index, 1);
    showToast((orb.rare ? "RARE ENERGY" : "ENERGY") + "  +" + gained + "  /  x" + game.combo, 1100);
    playSound(orb.rare ? "rare" : "collect");
    updateHud();
    updateProfileDisplay();
    saveProfile();
  }

  function createCollectionParticles(orb) {
    if (reduceMotion) {
      return;
    }
    for (var i = 0; i < 12; i += 1) {
      var angle = (Math.PI * 2 * i) / 12;
      game.particles.push({
        x: orb.x,
        y: orb.y,
        vx: Math.cos(angle) * (0.12 + Math.random() * 0.12),
        vy: Math.sin(angle) * (0.12 + Math.random() * 0.12),
        life: 0.42,
        maxLife: 0.42,
        color: orb.rare ? "#f0e979" : "#3dff6e"
      });
    }
  }

  function applyDamage(sourceX, sourceY) {
    var now = performance.now();
    if (now < game.player.invulnerableUntil) {
      return;
    }
    game.health = Math.max(0, game.health - 1);
    game.player.damageUntil = now + 420;
    game.player.invulnerableUntil = now + 1250;
    var dx = game.player.x - sourceX;
    var dy = game.player.y - sourceY;
    var length = Math.sqrt(dx * dx + dy * dy) || 1;
    game.player.x = Math.max(0.04, Math.min(0.96, game.player.x + (dx / length) * 0.035));
    game.player.y = Math.max(0.04, Math.min(0.96, game.player.y + (dy / length) * 0.035));
    game.combo = 1;
    game.lastCollection = -COMBO_WINDOW;
    showToast(game.health ? "DAMAGE TAKEN / PROTECTION ACTIVE" : "CRITICAL / FIELD LOST", 1250);
    updateHud();
    playSound("damage");
    if (game.health <= 0) {
      endRun();
    }
  }

  function movementVector() {
    var left = touchDirections.has("left") || keyDirections.has("left");
    var right = touchDirections.has("right") || keyDirections.has("right");
    var up = touchDirections.has("up") || keyDirections.has("up");
    var down = touchDirections.has("down") || keyDirections.has("down");
    return {
      x: Number(right) - Number(left),
      y: Number(down) - Number(up),
      running: keyDirections.has("run") || runPointerIds.size > 0 || keyboardRunToggle
    };
  }

  function movePlayer(dt) {
    var input = movementVector();
    var magnitude = Math.sqrt(input.x * input.x + input.y * input.y);
    if (!magnitude) {
      return false;
    }
    var normalizedX = input.x / magnitude;
    var normalizedY = input.y / magnitude;
    var speed = input.running ? 0.34 : 0.23;
    var difficulty = 1 + Math.min(game.elapsed / 250, 0.12);
    var dx = normalizedX * speed * difficulty * dt;
    var dy = normalizedY * speed * difficulty * dt;
    var nextX = Math.max(0.035, Math.min(0.965, game.player.x + dx));
    var nextY = Math.max(0.035, Math.min(0.965, game.player.y + dy));

    if (!pointBlocked(nextX, game.player.y)) {
      game.player.x = nextX;
    }
    if (!pointBlocked(game.player.x, nextY)) {
      game.player.y = nextY;
    }
    if (Math.abs(normalizedX) > Math.abs(normalizedY)) {
      game.player.facing = normalizedX < 0 ? "left" : "right";
    } else if (Math.abs(normalizedY) > 0) {
      game.player.facing = normalizedY < 0 ? "up" : "down";
    }
    return true;
  }

  function updateGame(dt, now) {
    game.elapsed += dt;
    var moving = movePlayer(dt);
    updateHazards(dt);

    for (var i = game.orbs.length - 1; i >= 0; i -= 1) {
      game.orbs[i].age += dt;
      if (distanceBetween(game.player.x, game.player.y, game.orbs[i].x, game.orbs[i].y) < 0.055) {
        collectOrb(i);
      }
    }

    for (var h = 0; h < game.hazards.length; h += 1) {
      var hazard = game.hazards[h];
      if (distanceBetween(game.player.x, game.player.y, hazard.x, hazard.y) < hazard.radius + 0.028) {
        applyDamage(hazard.x, hazard.y);
        if (mode !== "playing") {
          return;
        }
      }
    }

    if (game.pulseHazard && game.pulseHazard.age >= game.pulseHazard.warning) {
      if (distanceBetween(game.player.x, game.player.y, game.pulseHazard.x, game.pulseHazard.y) < game.pulseHazard.radius) {
        applyDamage(game.pulseHazard.x, game.pulseHazard.y);
        if (mode !== "playing") {
          return;
        }
      }
    }

    game.spawnTimer += dt;
    var spawnInterval = Math.max(0.9, 2.5 - game.elapsed / 150);
    if (game.orbs.length < 5 && game.spawnTimer >= spawnInterval) {
      if (spawnOrb()) {
        game.spawnTimer = 0;
      } else {
        game.spawnTimer = spawnInterval * 0.6;
      }
    }

    for (var p = game.particles.length - 1; p >= 0; p -= 1) {
      var particle = game.particles[p];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt;
      if (particle.life <= 0) {
        game.particles.splice(p, 1);
      }
    }

    if (game.combo > 1 && now - game.lastCollection > COMBO_WINDOW * 1000) {
      game.combo = 1;
    }
    if (Math.floor(game.elapsed) !== Math.floor(game.elapsed - dt)) {
      updateHud();
    }
    return moving;
  }

  function polygon(points, fill, stroke, lineWidth) {
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (var i = 1; i < points.length; i += 1) {
      context.lineTo(points[i].x, points[i].y);
    }
    context.closePath();
    if (fill) {
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = lineWidth || 1;
      context.stroke();
    }
  }

  function drawBackdrop(time, metrics) {
    var gradient = context.createRadialGradient(
      metrics.centerX,
      metrics.centerY,
      4,
      metrics.centerX,
      metrics.centerY,
      Math.max(canvasWidth, canvasHeight) * 0.68
    );
    gradient.addColorStop(0, "#0b2014");
    gradient.addColorStop(1, "#030705");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvasWidth, canvasHeight);

    for (var i = 0; i < 32; i += 1) {
      var x = (i * 193 + 61) % Math.max(1, canvasWidth);
      var y = (i * 79 + 29) % Math.max(1, canvasHeight);
      var alpha = 0.08 + ((i % 3) * 0.035);
      context.fillStyle = "rgba(61,255,110," + alpha + ")";
      context.fillRect(Math.floor(x), Math.floor(y), i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }

    context.fillStyle = "rgba(61,255,110,0.07)";
    context.font = "9px monospace";
    context.fillText("A-01 / MAIN POWER BUS", 16, 22);
    context.fillText("SECTOR GRID / LIVE", Math.max(16, canvasWidth - 142), 22);
    context.strokeStyle = "rgba(61,255,110,0.16)";
    context.beginPath();
    context.moveTo(12, 31);
    context.lineTo(canvasWidth - 12, 31);
    context.stroke();
    if (time % 1200 < 20) {
      context.fillStyle = "rgba(61,255,110,0.35)";
      context.fillRect(canvasWidth - 26, 13, 4, 4);
    }
  }

  function drawFloor(metrics, time) {
    var top = project(0, 0, metrics);
    var right = project(1, 0, metrics);
    var bottom = project(1, 1, metrics);
    var left = project(0, 1, metrics);
    polygon([top, right, bottom, left], "#07140e", "#287a42", 2);

    context.save();
    context.beginPath();
    context.moveTo(top.x, top.y);
    context.lineTo(right.x, right.y);
    context.lineTo(bottom.x, bottom.y);
    context.lineTo(left.x, left.y);
    context.closePath();
    context.clip();

    for (var grid = 1; grid < 16; grid += 1) {
      var value = grid / 16;
      var startX = project(value, 0, metrics);
      var endX = project(value, 1, metrics);
      var startY = project(0, value, metrics);
      var endY = project(1, value, metrics);
      context.strokeStyle = grid % 4 === 0 ? "rgba(61,255,110,0.19)" : "rgba(61,255,110,0.075)";
      context.lineWidth = grid % 4 === 0 ? 1.2 : 0.7;
      context.beginPath();
      context.moveTo(startX.x, startX.y);
      context.lineTo(endX.x, endX.y);
      context.moveTo(startY.x, startY.y);
      context.lineTo(endY.x, endY.y);
      context.stroke();
    }

    drawCircuitTrace(0.1, 0.31, 0.3, 0.31, metrics);
    drawCircuitTrace(0.3, 0.31, 0.3, 0.48, metrics);
    drawCircuitTrace(0.67, 0.16, 0.87, 0.16, metrics);
    drawCircuitTrace(0.67, 0.16, 0.67, 0.36, metrics);
    drawCircuitTrace(0.1, 0.72, 0.34, 0.72, metrics);
    drawCircuitTrace(0.72, 0.62, 0.91, 0.62, metrics);
    drawCircuitTrace(0.91, 0.62, 0.91, 0.85, metrics);

    for (var tile = 0; tile < 22; tile += 1) {
      var tx = 0.04 + ((tile * 37) % 91) / 100;
      var ty = 0.04 + ((tile * 53) % 91) / 100;
      if (pointBlocked(tx, ty)) {
        continue;
      }
      var point = project(tx, ty, metrics);
      context.fillStyle = "rgba(61,255,110,0.1)";
      context.fillRect(Math.round(point.x), Math.round(point.y), 2, 2);
    }
    context.restore();

    context.save();
    context.shadowColor = "rgba(61,255,110,0.55)";
    context.shadowBlur = 12;
    polygon([top, right, bottom, left], null, "rgba(61,255,110,0.46)", 1.2);
    context.restore();

    for (var edge = 0; edge < 12; edge += 1) {
      var pointAtEdge = project(edge / 12, 0, metrics);
      context.fillStyle = edge % 3 === 0 ? "#3dff6e" : "rgba(61,255,110,0.5)";
      context.fillRect(Math.round(pointAtEdge.x) - 2, Math.round(pointAtEdge.y) - 2, 4, 4);
    }
    context.fillStyle = "rgba(61,255,110,0.12)";
    context.fillRect(metrics.centerX - 2, metrics.centerY - 2, 4, 4 + Math.sin(time / 300) * 2);
  }

  function drawCircuitTrace(x1, y1, x2, y2, metrics) {
    var from = project(x1, y1, metrics);
    var to = project(x2, y2, metrics);
    context.strokeStyle = "rgba(61,255,110,0.32)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
    context.fillStyle = "rgba(122,255,194,0.7)";
    context.fillRect(Math.round(to.x) - 2, Math.round(to.y) - 2, 4, 4);
  }

  function drawBorderEquipment(metrics) {
    for (var i = 0; i < 10; i += 1) {
      var position = 0.08 + i * 0.092;
      var topPoint = project(position, 0.025, metrics);
      var bottomPoint = project(position, 0.975, metrics);
      drawWallPanel(topPoint.x, topPoint.y, i % 2 === 0);
      drawWallPanel(bottomPoint.x, bottomPoint.y, i % 3 === 0);
    }
    for (var side = 0; side < 6; side += 1) {
      var edgePosition = 0.1 + side * 0.16;
      var leftPoint = project(0.02, edgePosition, metrics);
      var rightPoint = project(0.98, edgePosition, metrics);
      drawWallPanel(leftPoint.x, leftPoint.y, side % 2 === 1);
      drawWallPanel(rightPoint.x, rightPoint.y, side % 2 === 0);
    }
  }

  function drawWallPanel(x, y, illuminated) {
    context.fillStyle = "#07110c";
    context.fillRect(Math.round(x - 9), Math.round(y - 5), 18, 8);
    context.fillStyle = illuminated ? "rgba(61,255,110,0.7)" : "rgba(61,255,110,0.2)";
    context.fillRect(Math.round(x - 5), Math.round(y - 4), 10, 2);
    context.fillStyle = "#020503";
    context.fillRect(Math.round(x - 6), Math.round(y + 1), 12, 2);
  }

  function drawProp(prop, metrics) {
    var x = prop.x;
    var y = prop.y;
    var corners = [
      project(x - prop.width / 2, y - prop.depth / 2, metrics),
      project(x + prop.width / 2, y - prop.depth / 2, metrics),
      project(x + prop.width / 2, y + prop.depth / 2, metrics),
      project(x - prop.width / 2, y + prop.depth / 2, metrics)
    ];
    var lift = prop.height * metrics.halfHeight * 2.1;
    var top = corners.map(function (corner) {
      return { x: corner.x, y: corner.y - lift };
    });
    var sideA = [corners[1], corners[2], top[2], top[1]];
    var sideB = [corners[2], corners[3], top[3], top[2]];
    polygon(sideA, "#07100b", "#142a1b", 1);
    polygon(sideB, "#0b1c12", "#1a3b24", 1);
    polygon(top, prop.type === "reactor" ? "#11291a" : "#102017", "#3d8850", 1);

    var centerX = top.reduce(function (sum, point) { return sum + point.x; }, 0) / 4;
    var centerY = top.reduce(function (sum, point) { return sum + point.y; }, 0) / 4;
    context.fillStyle = "#030805";
    context.fillRect(centerX - 13 * metrics.scale, centerY - 9 * metrics.scale, 26 * metrics.scale, 15 * metrics.scale);
    context.strokeStyle = "rgba(61,255,110,0.56)";
    context.lineWidth = 1;
    context.strokeRect(centerX - 13 * metrics.scale, centerY - 9 * metrics.scale, 26 * metrics.scale, 15 * metrics.scale);
    context.fillStyle = prop.type === "reactor" ? "#ff5266" : "#3dff6e";
    context.fillRect(centerX - 8 * metrics.scale, centerY - 4 * metrics.scale, 5 * metrics.scale, 3 * metrics.scale);
    context.fillStyle = "rgba(122,255,194,0.8)";
    context.fillRect(centerX + 1 * metrics.scale, centerY - 4 * metrics.scale, 7 * metrics.scale, 2 * metrics.scale);
    context.fillStyle = "rgba(61,255,110,0.36)";
    context.fillRect(centerX - 9 * metrics.scale, centerY + 9 * metrics.scale, 18 * metrics.scale, 2 * metrics.scale);

    for (var vent = 0; vent < 3; vent += 1) {
      context.fillStyle = "rgba(155,176,164,0.28)";
      context.fillRect(centerX - 7 * metrics.scale + vent * 5 * metrics.scale, centerY + 1 * metrics.scale, 2 * metrics.scale, 3 * metrics.scale);
    }
  }

  function drawOrb(orb, metrics, time) {
    var point = project(orb.x, orb.y, metrics);
    var pulse = reduceMotion ? 1 : 1 + Math.sin(time / 180 + orb.phase) * 0.12;
    var radius = (orb.rare ? 8 : 6) * metrics.scale * pulse;
    var color = orb.rare ? "#f0e979" : "#3dff6e";
    context.save();
    context.globalAlpha = 0.18 + Math.sin(time / 160 + orb.phase) * 0.04;
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(point.x, point.y + 4, radius * 2.1, radius * 0.9, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();
    context.save();
    context.shadowColor = color;
    context.shadowBlur = orb.rare ? 19 : 14;
    context.fillStyle = color;
    context.fillRect(Math.round(point.x - radius / 2), Math.round(point.y - radius / 2), Math.max(4, radius), Math.max(4, radius));
    context.fillStyle = "#e7f2ea";
    context.fillRect(Math.round(point.x - radius / 5), Math.round(point.y - radius / 5), Math.max(2, radius / 2), Math.max(2, radius / 2));
    context.restore();
    context.fillStyle = "rgba(231,242,234,0.7)";
    context.fillRect(Math.round(point.x - 1), Math.round(point.y - radius - 4), 2, 2);
  }

  function drawDrone(hazard, metrics, time) {
    var point = project(hazard.x, hazard.y, metrics);
    var size = 10 * metrics.scale;
    context.save();
    context.shadowColor = "rgba(255,82,102,0.9)";
    context.shadowBlur = 14;
    context.strokeStyle = "rgba(255,82,102,0.55)";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(point.x, point.y + 2, size * 1.6, size * 0.65, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#3b1017";
    context.fillRect(Math.round(point.x - size), Math.round(point.y - size), size * 2, size * 1.7);
    context.fillStyle = "#ff5266";
    context.fillRect(Math.round(point.x - size * 0.45), Math.round(point.y - size * 0.65), size * 0.9, size * 0.55);
    context.fillStyle = "#ffe6e8";
    context.fillRect(Math.round(point.x - 1), Math.round(point.y - size * 0.55), 2, 2);
    context.restore();
    context.strokeStyle = "rgba(255,82,102,0.48)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(point.x - size * 1.4, point.y);
    context.lineTo(point.x - size * 2, point.y);
    context.moveTo(point.x + size * 1.4, point.y);
    context.lineTo(point.x + size * 2, point.y);
    context.stroke();
    context.fillStyle = "rgba(255,82,102,0.7)";
    context.fillRect(point.x - 1, point.y + size, 2, 2);
    if (!reduceMotion && time % 700 < 350) {
      context.fillStyle = "rgba(255,82,102,0.34)";
      context.fillRect(point.x - size * 2.4, point.y - size * 1.6, size * 4.8, 1);
    }
  }

  function drawPulse(metrics, time) {
    if (!game.pulseHazard) {
      return;
    }
    var pulse = game.pulseHazard;
    var point = project(pulse.x, pulse.y, metrics);
    var isActive = pulse.age >= pulse.warning;
    var warningProgress = Math.min(1, pulse.age / pulse.warning);
    var radius = pulse.radius * metrics.halfWidth;
    context.save();
    context.fillStyle = isActive ? "rgba(255,49,72,0.22)" : "rgba(255,82,102,0.08)";
    context.beginPath();
    context.ellipse(point.x, point.y, radius, radius * (metrics.halfHeight / metrics.halfWidth), 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = isActive ? "#ff5266" : "rgba(255,82,102," + (0.35 + warningProgress * 0.55) + ")";
    context.lineWidth = isActive ? 3 : 1.5;
    context.setLineDash(isActive ? [] : [5, 5]);
    context.beginPath();
    context.ellipse(point.x, point.y, radius, radius * (metrics.halfHeight / metrics.halfWidth), 0, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
    if (isActive) {
      context.shadowColor = "#ff5266";
      context.shadowBlur = 18;
      context.fillStyle = "#ff5266";
      context.fillRect(Math.round(point.x - 4), Math.round(point.y - 4), 8, 8);
    } else {
      var markerSize = reduceMotion ? 3 : 3 + Math.sin(time / 90) * 1.5;
      context.fillStyle = "#ff5266";
      context.fillRect(Math.round(point.x - markerSize / 2), Math.round(point.y - markerSize / 2), markerSize, markerSize);
    }
    context.restore();
  }

  function drawPlayer(metrics, time) {
    var player = game.player;
    var point = project(player.x, player.y, metrics);
    var moving = movementVector().x !== 0 || movementVector().y !== 0;
    var running = movementVector().running;
    var hurt = time < player.damageUntil;
    var invulnerable = time < player.invulnerableUntil;
    var spriteName = "idle";
    var flip = false;

    if (hurt) {
      spriteName = "damage";
    } else if (running) {
      spriteName = "run";
      flip = player.facing === "left";
    } else if (moving) {
      var cycle = Math.floor(game.elapsed * 7) % 2;
      spriteName = cycle === 0 ? player.facing : "walk";
      if (player.facing === "left" && spriteName === "walk") {
        flip = true;
      }
    } else {
      spriteName = player.facing === "up" ? "up" : player.facing === "left" ? "left" : player.facing === "right" ? "right" : "idle";
    }

    var image = sprites[spriteName] || sprites[player.facing] || sprites.idle;
    var blinkOff = invulnerable && Math.floor(time / 90) % 2 === 0;
    var bounce = moving && !reduceMotion ? Math.sin(game.elapsed * (running ? 23 : 15)) * 2.3 * metrics.scale : 0;
    var spriteHeight = 98 * metrics.scale;
    if (running) {
      spriteHeight *= 1.08;
    }
    var spriteWidth = image && image.height ? (image.width / image.height) * spriteHeight : 48 * metrics.scale;

    context.fillStyle = "rgba(0,0,0,0.48)";
    context.beginPath();
    context.ellipse(point.x, point.y + 4, spriteWidth * 0.39, spriteWidth * 0.14, 0, 0, Math.PI * 2);
    context.fill();

    if (image && image.complete && image.naturalWidth && !blinkOff) {
      context.save();
      if (hurt) {
        context.globalAlpha = 0.7 + Math.sin(time / 35) * 0.25;
      }
      if (flip) {
        context.translate(point.x * 2, 0);
        context.scale(-1, 1);
      }
      context.drawImage(
        image,
        point.x - spriteWidth / 2,
        point.y - spriteHeight + bounce,
        spriteWidth,
        spriteHeight
      );
      context.restore();
    }

    if (moving && Math.floor(game.elapsed * 12) % 3 === 0) {
      context.fillStyle = "rgba(155,176,164,0.58)";
      context.fillRect(Math.round(point.x - spriteWidth * 0.58), Math.round(point.y - 8), 2, 2);
    }
  }

  function drawParticles(metrics) {
    game.particles.forEach(function (particle) {
      var point = project(particle.x, particle.y, metrics);
      context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      context.fillStyle = particle.color;
      context.fillRect(Math.round(point.x), Math.round(point.y), 3, 3);
    });
    context.globalAlpha = 1;
  }

  function drawScene(time) {
    if (!canvasWidth || !canvasHeight) {
      return;
    }
    var metrics = sceneMetrics();
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.imageSmoothingEnabled = false;
    drawBackdrop(time, metrics);
    drawFloor(metrics, time);
    drawBorderEquipment(metrics);

    var renderables = [];
    PROPS.forEach(function (prop) {
      renderables.push({ depth: prop.x + prop.y, type: "prop", item: prop });
    });
    game.orbs.forEach(function (orb) {
      renderables.push({ depth: orb.x + orb.y, type: "orb", item: orb });
    });
    game.hazards.forEach(function (hazard) {
      renderables.push({ depth: hazard.x + hazard.y, type: "drone", item: hazard });
    });
    renderables.push({ depth: game.player.x + game.player.y, type: "player" });
    renderables.sort(function (a, b) { return a.depth - b.depth; });

    renderables.forEach(function (renderable) {
      if (renderable.type === "prop") {
        drawProp(renderable.item, metrics);
      } else if (renderable.type === "orb") {
        drawOrb(renderable.item, metrics, time);
      } else if (renderable.type === "drone") {
        drawDrone(renderable.item, metrics, time);
      } else {
        drawPlayer(metrics, time);
      }
    });
    drawPulse(metrics, time);
    drawParticles(metrics);
  }

  function gameLoop(timestamp) {
    if (mode !== "playing") {
      return;
    }
    var dt = Math.min(0.05, Math.max(0, (timestamp - lastFrameTime) / 1000));
    lastFrameTime = timestamp;
    updateGame(dt, timestamp);
    drawScene(timestamp);
    if (mode === "playing") {
      frameId = window.requestAnimationFrame(gameLoop);
    }
  }

  function ensureAudio() {
    if (audioContext) {
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(function (error) {
          console.warn("NEON SURVIVOR audio could not resume.", error);
        });
      }
      return audioContext;
    }
    var AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      return null;
    }
    try {
      audioContext = new AudioContextConstructor();
      return audioContext;
    } catch (error) {
      console.warn("NEON SURVIVOR audio is unavailable.", error);
      return null;
    }
  }

  function tone(frequency, duration, waveform, volume, delay) {
    var audio = ensureAudio();
    if (!audio || !profile.soundEnabled) {
      return;
    }
    var oscillator = audio.createOscillator();
    var gain = audio.createGain();
    var startAt = audio.currentTime + (delay || 0);
    oscillator.type = waveform || "sine";
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume || 0.035, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  }

  function playSound(effect) {
    if (!profile.soundEnabled) {
      return;
    }
    if (effect === "collect") {
      tone(620, 0.12, "sine", 0.045, 0);
      tone(930, 0.16, "sine", 0.035, 0.06);
    } else if (effect === "rare") {
      tone(520, 0.14, "triangle", 0.05, 0);
      tone(780, 0.18, "triangle", 0.05, 0.08);
      tone(1120, 0.22, "sine", 0.04, 0.16);
    } else if (effect === "damage") {
      tone(145, 0.24, "sawtooth", 0.05, 0);
    } else if (effect === "gameover") {
      tone(240, 0.2, "triangle", 0.04, 0);
      tone(150, 0.35, "sine", 0.045, 0.18);
    } else if (effect === "button") {
      tone(420, 0.055, "sine", 0.018, 0);
    }
  }

  function updateSoundToggle() {
    profile.soundEnabled = !profile.soundEnabled;
    updateProfileDisplay();
    saveProfile();
    if (profile.soundEnabled) {
      ensureAudio();
      playSound("button");
    }
  }

  function onKeyDown(event) {
    if (event.code === "Escape") {
      event.preventDefault();
      if (mode === "playing") {
        pauseRun();
      } else if (mode === "paused") {
        resumeRun();
      }
      return;
    }
    if (mode !== "playing") {
      return;
    }
    var direction = DIRECTIONS[event.code];
    if (direction) {
      event.preventDefault();
      keyDirections.add(direction);
    } else if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      keyDirections.add("run");
    }
  }

  function onKeyUp(event) {
    var direction = DIRECTIONS[event.code];
    if (direction) {
      keyDirections.delete(direction);
    } else if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
      keyDirections.delete("run");
    }
  }

  function bindTouchControls() {
    var directionButtons = document.querySelectorAll("[data-direction]");
    directionButtons.forEach(function (button) {
      var direction = button.getAttribute("data-direction");
      button.addEventListener("pointerdown", function (event) {
        if (mode !== "playing") {
          return;
        }
        event.preventDefault();
        touchDirections.add(direction);
        button.classList.add("is-active");
        button.setPointerCapture(event.pointerId);
      });
      function releaseDirection(event) {
        touchDirections.delete(direction);
        button.classList.remove("is-active");
        if (event && button.hasPointerCapture(event.pointerId)) {
          button.releasePointerCapture(event.pointerId);
        }
      }
      button.addEventListener("pointerup", releaseDirection);
      button.addEventListener("pointercancel", releaseDirection);
      button.addEventListener("click", function (event) {
        if (event.detail === 0 && mode === "playing") {
          if (touchDirections.has(direction)) {
            touchDirections.delete(direction);
            button.classList.remove("is-active");
          } else {
            touchDirections.add(direction);
            button.classList.add("is-active");
          }
        }
      });
      button.addEventListener("lostpointercapture", function () {
        touchDirections.delete(direction);
        button.classList.remove("is-active");
      });
    });

    elements.runControl.addEventListener("pointerdown", function (event) {
      if (mode !== "playing") {
        return;
      }
      event.preventDefault();
      runPointerIds.add(event.pointerId);
      elements.runControl.setAttribute("aria-pressed", "true");
      elements.runControl.setPointerCapture(event.pointerId);
    });
    function releaseRun(event) {
      runPointerIds.delete(event.pointerId);
      elements.runControl.setAttribute("aria-pressed", String(runPointerIds.size > 0 || keyboardRunToggle));
      if (elements.runControl.hasPointerCapture(event.pointerId)) {
        elements.runControl.releasePointerCapture(event.pointerId);
      }
    }
    elements.runControl.addEventListener("pointerup", releaseRun);
    elements.runControl.addEventListener("pointercancel", releaseRun);
    elements.runControl.addEventListener("click", function (event) {
      if (event.detail === 0 && mode === "playing") {
        keyboardRunToggle = !keyboardRunToggle;
        elements.runControl.setAttribute("aria-pressed", String(keyboardRunToggle));
      }
    });
    elements.runControl.addEventListener("lostpointercapture", function (event) {
      runPointerIds.delete(event.pointerId);
      elements.runControl.setAttribute("aria-pressed", String(runPointerIds.size > 0 || keyboardRunToggle));
    });
  }

  function loadSprites() {
    Object.keys(SPRITE_FILES).forEach(function (name) {
      var image = new Image();
      image.decoding = "async";
      image.src = "assets/images/game/" + SPRITE_FILES[name];
      image.addEventListener("error", function () {
        elements.storageNotice.textContent = "A character sprite could not be loaded. Check the game asset files.";
        console.error("NEON SURVIVOR failed to load sprite:", image.src);
      });
      image.addEventListener("load", function () {
        if (mode === "playing" || mode === "paused" || mode === "gameover") {
          drawScene(performance.now());
        }
      });
      sprites[name] = image;
    });
  }

  elements.playButton.addEventListener("click", beginRun);
  elements.playAgainButton.addEventListener("click", beginRun);
  elements.pauseButton.addEventListener("click", pauseRun);
  elements.resumeButton.addEventListener("click", resumeRun);
  elements.restartButton.addEventListener("click", beginRun);
  elements.soundToggle.addEventListener("click", updateSoundToggle);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("click", function (event) {
    if (event.target.closest("button") && event.target.closest("button") !== elements.soundToggle) {
      playSound("button");
    }
  });
  window.addEventListener("blur", function () {
    keyDirections.clear();
    touchDirections.clear();
    runPointerIds.clear();
    keyboardRunToggle = false;
    elements.runControl.setAttribute("aria-pressed", "false");
    if (mode === "playing") {
      pauseRun();
    }
  });
  window.addEventListener("resize", resizeCanvas);

  bindTouchControls();
  loadSprites();
  updateProfileDisplay();
  resizeCanvas();
}());
