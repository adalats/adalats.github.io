(() => {
  const projectStudies = [
    {
      id: "logic-gates",
      title: "Logic Gates: From Transistors to Digital Logic",
      category: "ELECTRONICS / TEAM 12",
      summary:
        "A team-based electronics project focused on building fundamental logic gates — NOT, AND, and OR — using NPN transistors, resistors, LEDs, and breadboard circuits. The project explored the practical implementation of digital logic through hands-on circuit construction and experimentation.",
      details: [
        ["Project focus", "Build NOT, AND, and OR logic gates using discrete electronic components."],
        ["Approach", "Hands-on circuit construction and experimentation to explore practical digital logic."],
        ["Technologies", "NPN transistors, resistors, LEDs, and breadboard circuits."],
        ["Contribution", "Collaborative Team 12 project."],
        ["Outcome", "Explored the practical implementation of digital logic through circuit construction."]
      ]
    },
    {
      id: "hour-of-ai",
      title: "Hour of AI: Inspiring Young Minds",
      category: "EDUCATION / TEAM 12",
      summary:
        "An educational activity at School No. 319 in Qaradağ involving more than 30 fifth-grade students, introducing young learners to coding, artificial intelligence, and technology. I participated as a member of Team 12, contributing to presentations, student guidance, and introducing students to technology and ADA University.",
      details: [
        ["Project focus", "Introduce coding, artificial intelligence, technology, and ADA University to fifth-grade students."],
        ["Approach", "Presentations and student guidance at School No. 319 in Qaradağ."],
        ["Focus areas", "Introductory coding concepts, AI literacy, and technology awareness."],
        ["Contribution", "Team 12 participant; contributed to presentations and student guidance."],
        ["Outcome", "The activity involved more than 30 fifth-grade students."]
      ]
    },
    {
      id: "lego-ev3",
      title: "LEGO EV3 Robotics — Design, Build & Program",
      category: "ROBOTICS / TEAM 12",
      summary:
        "A collaborative robotics project involving the design, assembly, and programming of a LEGO Mindstorms EV3 robot. I contributed to mechanical construction, programming, testing, troubleshooting, and teamwork.",
      details: [
        ["Project focus", "Design, assemble, and program a LEGO Mindstorms EV3 robot."],
        ["Approach", "Mechanical construction, programming, testing, and troubleshooting."],
        ["Technologies", "LEGO Mindstorms EV3."],
        ["Contribution", "Mechanical construction, programming, testing, troubleshooting, and teamwork."],
        ["Outcome", "Completed collaborative robot assembly, programming, and testing with Team 12."]
      ]
    }
  ];

  const dialog = document.createElement("dialog");
  dialog.className = "enhancement-dialog";
  dialog.setAttribute("aria-labelledby", "enhancement-dialog-title");
  document.body.append(dialog);

  let currentView = "";
  let filteredCommands = [];
  let activeCommandIndex = 0;
  let memoryState = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, className, action) {
    const node = element("button", className, label);
    node.type = "button";
    if (action) node.dataset[action] = "";
    return node;
  }

  function makeHeader(kicker) {
    const header = element("header", "enhancement-dialog-header");
    const label = element("p", "kicker", kicker);
    label.id = "enhancement-dialog-kicker";
    header.append(label, button("CLOSE", "dialog-close", "dialogClose"));
    return header;
  }

  function prepareDialog(view, kicker, title) {
    if (currentView === "memory" && view !== "memory") resetMemoryState();
    else if (currentView === "memory") clearMemoryTimers();
    currentView = view;
    const heading = element("h2", "enhancement-dialog-title", title);
    heading.id = "enhancement-dialog-title";
    dialog.setAttribute("aria-labelledby", heading.id);
    dialog.dataset.view = view;
    dialog.replaceChildren(makeHeader(kicker), heading);
    if (!dialog.open) dialog.showModal();
    return heading;
  }

  function openIdentityCard() {
    const card = element("article", "identity-card");
    const identity = element("p", "kicker", "PERSONAL FILE / 001");
    const name = element("h3", "identity-card-name");
    name.append(document.createTextNode("ADALAT "), element("span", "", "SOLTANOV"));

    const education = element("p", "identity-card-meta");
    education.append(
      element("strong", "", "ADA University"),
      document.createTextNode(" · BSEEE — Electrical and Electronics Engineering · 2025–present")
    );

    const academy = element("p", "identity-card-meta");
    academy.append(
      element("strong", "", "DIV Academy"),
      document.createTextNode(" · AI Engineering Program — ongoing")
    );

    const highlights = element("div", "identity-card-highlights");
    [
      ["OLYMPIAD", "RSO Physics — Bronze Medal"],
      ["ADMISSION", "SEC score: 667.1/700"],
      ["EDUCATION", "Gold Medal and Gold Certificate"]
    ].forEach(([label, value]) => {
      const item = element("div", "identity-card-highlight");
      item.append(element("span", "", label), element("strong", "", value));
      highlights.append(item);
    });

    card.append(identity, name, education, academy, highlights);
    card.append(element("p", "identity-card-note", "Education and achievements shown are taken from the portfolio."));
    prepareDialog("identity", "ADALAT.exe / IDENTITY", "Digital identity card");
    dialog.append(card);
    focusDialogClose();
  }

  function openCaseStudy(study) {
    if (!study) return;
    prepareDialog("case", study.category, study.title);

    const summary = element("p", "case-summary", study.summary);
    const details = element("dl", "case-details");
    study.details.forEach(([label, value]) => {
      const row = element("div");
      row.append(element("dt", "", label), element("dd", "", value));
      details.append(row);
    });

    dialog.append(summary, details);
    focusDialogClose();
  }

  function focusDialogClose() {
    dialog.querySelector(".dialog-close").focus({ preventScroll: true });
  }

  function openPalette() {
    const heading = prepareDialog("palette", "SYSTEM / QUICK NAVIGATION", "Command palette");
    const input = element("input", "palette-search");
    input.type = "search";
    input.placeholder = "Search pages, projects, and tools...";
    input.setAttribute("aria-label", "Search commands");
    input.setAttribute("autocomplete", "off");

    const hint = element("p", "palette-hint", "Use ↑ and ↓ to move · Enter to open · Esc to close");
    const list = element("ul", "palette-results");
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Available commands");
    dialog.append(input, hint, list);

    function renderResults() {
      const query = input.value.trim().toLowerCase();
      filteredCommands = commands.filter((command) =>
        `${command.label} ${command.group} ${command.keywords}`.toLowerCase().includes(query)
      );
      activeCommandIndex = 0;
      list.replaceChildren();

      if (!filteredCommands.length) {
        list.append(element("li", "palette-empty", "No matching commands."));
        return;
      }

      filteredCommands.forEach((command, index) => {
        const item = element("li");
        const result = button(command.label, "", "");
        result.setAttribute("role", "option");
        result.setAttribute("aria-selected", String(index === activeCommandIndex));
        result.append(element("small", "", command.group));
        result.addEventListener("click", () => runCommand(command));
        item.append(result);
        list.append(item);
      });
    }

    input.addEventListener("input", renderResults);
    renderResults();
    heading.setAttribute("tabindex", "-1");
    requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }

  function navigateTo(path) {
    if (typeof window.portfolioNavigateWithTransition === "function") {
      window.portfolioNavigateWithTransition(path);
      return;
    }
    window.location.href = path;
  }

  const commands = [
    { label: "Go to Home", group: "PAGE", keywords: "start landing", action: () => navigateTo("index.html") },
    { label: "Go to About", group: "PAGE", keywords: "profile education skills", action: () => navigateTo("about.html") },
    { label: "Go to Projects", group: "PAGE", keywords: "work case studies", action: () => navigateTo("projects.html") },
    { label: "Go to Resume", group: "PAGE", keywords: "resume cv education achievements", action: () => navigateTo("resume.html") },
    { label: "Go to Contact", group: "PAGE", keywords: "social links", action: () => navigateTo("contact.html") },
    { label: "Open digital identity card", group: "PROFILE", keywords: "education achievements ada bsee", action: openIdentityCard },
    { label: "Play memory match", group: "ARCADE", keywords: "game memory technology", action: openMemoryGame },
    { label: "Ask the local portfolio assistant", group: "ASSISTANT", keywords: "faq ask questions chat", action: openAssistant }
  ];

  projectStudies.forEach((study) => {
    commands.push({
      label: study.title,
      group: "PROJECT CASE STUDY",
      keywords: study.category,
      action: () => openCaseStudy(study)
    });
  });

  function runCommand(command) {
    if (command) command.action();
  }

  function resetMemoryState() {
    clearMemoryTimers();
    memoryState = null;
  }

  function clearMemoryTimers() {
    if (!memoryState) return;
    if (memoryState.timer) window.clearInterval(memoryState.timer);
    if (memoryState.pendingFlip) window.clearTimeout(memoryState.pendingFlip);
    memoryState.timer = null;
    memoryState.pendingFlip = null;
  }

  function shuffledCards() {
    const pairs = ["AI", "CPU", "LED", "ROBOT", "PYTHON", "CIRCUIT"];
    const cards = pairs.flatMap((value) => [{ value }, { value }]);
    for (let index = cards.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
    }
    return cards;
  }

  function openMemoryGame() {
    const heading = prepareDialog("memory", "OPTIONAL ARCADE / MEMORY PROTOCOL", "Memory match");
    const wrapper = element("section", "memory-game");
    const toolbar = element("div", "memory-toolbar");
    const stats = element("div", "memory-stats");
    stats.append(
      element("span", "", "Moves "),
      element("strong", "", "0"),
      element("span", "", " · Time "),
      element("strong", "", "00:00")
    );
    stats.children[1].id = "memory-moves";
    stats.children[3].id = "memory-time";
    toolbar.append(stats, button("RESTART", "memory-restart", "memoryRestart"));

    const grid = element("div", "memory-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Memory matching cards");
    const status = element("p", "memory-status", "Match all six pairs.");
    status.setAttribute("aria-live", "polite");
    status.id = "memory-status";

    memoryState = {
      cards: shuffledCards(),
      first: null,
      second: null,
      moves: 0,
      matches: 0,
      startedAt: 0,
      timer: null,
      pendingFlip: null,
      locked: false
    };

    memoryState.cards.forEach((card, index) => {
      const faceDown = button("?", "memory-card", "");
      faceDown.dataset.memoryIndex = String(index);
      faceDown.dataset.memoryValue = card.value;
      faceDown.setAttribute("aria-label", `Face-down card ${index + 1}`);
      faceDown.setAttribute("aria-pressed", "false");
      grid.append(faceDown);
    });

    wrapper.append(toolbar, grid, status);
    dialog.append(wrapper);
    heading.setAttribute("tabindex", "-1");
    requestAnimationFrame(() => grid.querySelector("button")?.focus({ preventScroll: true }));
  }

  function updateMemoryTimer() {
    if (!memoryState || !memoryState.startedAt) return;
    const elapsed = Math.floor((Date.now() - memoryState.startedAt) / 1000);
    const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const seconds = String(elapsed % 60).padStart(2, "0");
    const time = dialog.querySelector("#memory-time");
    if (time) time.textContent = `${minutes}:${seconds}`;
  }

  function revealMemoryCard(cardButton) {
    if (!memoryState || memoryState.locked || cardButton.disabled || cardButton.classList.contains("is-revealed")) return;
    const cardIndex = Number(cardButton.dataset.memoryIndex);
    const card = memoryState.cards[cardIndex];
    if (!card) return;

    if (!memoryState.startedAt) {
      memoryState.startedAt = Date.now();
      memoryState.timer = window.setInterval(updateMemoryTimer, 1000);
    }

    cardButton.textContent = card.value;
    cardButton.classList.add("is-revealed");
    cardButton.setAttribute("aria-label", card.value);
    cardButton.setAttribute("aria-pressed", "true");

    if (memoryState.first === null) {
      memoryState.first = cardIndex;
      return;
    }

    memoryState.second = cardIndex;
    memoryState.moves += 1;
    dialog.querySelector("#memory-moves").textContent = String(memoryState.moves);

    const firstButton = dialog.querySelector(`[data-memory-index="${memoryState.first}"]`);
    const firstCard = memoryState.cards[memoryState.first];

    if (firstCard.value === card.value) {
      firstButton.classList.add("is-matched");
      cardButton.classList.add("is-matched");
      firstButton.disabled = true;
      cardButton.disabled = true;
      memoryState.matches += 1;
      memoryState.first = null;
      memoryState.second = null;

      if (memoryState.matches === memoryState.cards.length / 2) {
        clearMemoryTimers();
        updateMemoryTimer();
        dialog.querySelector("#memory-status").textContent =
          `Complete — ${memoryState.moves} moves in ${dialog.querySelector("#memory-time").textContent}.`;
      }
      return;
    }

    memoryState.locked = true;
    memoryState.pendingFlip = window.setTimeout(() => {
      [firstButton, cardButton].forEach((item) => {
        item.classList.remove("is-revealed");
        item.textContent = "?";
        item.setAttribute("aria-label", `Face-down card ${Number(item.dataset.memoryIndex) + 1}`);
        item.setAttribute("aria-pressed", "false");
      });
      memoryState.first = null;
      memoryState.second = null;
      memoryState.locked = false;
      memoryState.pendingFlip = null;
    }, 650);
  }

  function restartMemoryGame() {
    if (currentView !== "memory") return;
    openMemoryGame();
  }

  function assistantAnswer(question) {
    const normalized = question.toLowerCase();

    if (/\b(name|who is adalat|about adalat)\b/.test(normalized)) {
      return "The portfolio identifies its owner as Adalat Soltanov, an engineering student interested in technology, artificial intelligence, electronics, and robotics.";
    }
    if (/\b(who are you|assistant|ai model|real ai|backend)\b/.test(normalized)) {
      return "I'm the local ADALAT.exe portfolio assistant. I answer from a small set of verified portfolio facts; no AI model or backend is connected.";
    }
    if (/\b(achievements?|awards?|medals?|olympiad|667|score|certificate)\b/.test(normalized)) {
      return "The portfolio lists an RSO Physics Olympiad Bronze Medal, an SEC score of 667.1/700, and a Gold Medal and Gold Certificate from Shirvan Chemistry-Biology Lyceum.";
    }
    if (/\b(education|university|degree|study|bsee|engineering|academy|school|ai engineering|div academy)\b/.test(normalized)) {
      return "Adalat is studying Electrical and Electronics Engineering (BSEEE) at ADA University (2025–present) and is taking the ongoing AI Engineering Program at DIV Academy. He graduated from Shirvan Chemistry-Biology Lyceum with a Gold Medal and Gold Certificate.";
    }
    if (/\b(logic|transistors?|hour of ai|fifth|ev3|lego|robotics|projects?)\b/.test(normalized)) {
      if (/\b(hour|school|fifth|students|ai)\b/.test(normalized)) {
        return "Hour of AI was an educational activity at School No. 319 in Qaradağ involving more than 30 fifth-grade students. As a Team 12 member, Adalat contributed to presentations, student guidance, and introducing technology and ADA University.";
      }
      if (/\b(lego|ev3|robotics|robot)\b/.test(normalized)) {
        return "The LEGO Mindstorms EV3 project involved designing, assembling, and programming a robot. Adalat contributed to mechanical construction, programming, testing, troubleshooting, and teamwork.";
      }
      if (/\b(logic|transistor|gate)\b/.test(normalized)) {
        return "The Team 12 Logic Gates project built NOT, AND, and OR gates using NPN transistors, resistors, LEDs, and breadboard circuits, exploring practical digital logic through hands-on construction and experimentation.";
      }
      return "The portfolio lists three projects: Logic Gates built with NPN transistors and breadboard circuits; Hour of AI at School No. 319 in Qaradağ; and collaborative LEGO Mindstorms EV3 robotics.";
    }
    if (/\b(skills?|technologies|technology|tech stack|programming|tools?|language.*code)\b/.test(normalized)) {
      return "Listed skills include Python, SQL, HTML, CSS, JavaScript, C++, AI and machine-learning fundamentals, data analysis, Git/GitHub, Arduino, LEGO Mindstorms EV3, circuit design, logic gates, and NPN transistors.";
    }
    if (/\b(spoken|language|english|azerbaijani|russian|turkish)\b/.test(normalized)) {
      return "The portfolio lists Azerbaijani (native), English (B2), Russian (A2), and Turkish (bilingual).";
    }
    if (/\b(interests?|interested|robotics|artificial intelligence|electronics)\b/.test(normalized)) {
      return "The listed interests are artificial intelligence, robotics, electronics, software development, building things from scratch, and problem-solving and innovation.";
    }
    if (/\b(contact|github|linkedin|connect)\b/.test(normalized)) {
      return "The Contact page links to Adalat's GitHub and LinkedIn profiles. Use the existing Contact page links to open them.";
    }

    return "I don't have verified details about that in the portfolio. Try asking about education, projects, achievements, skills, languages, or interests.";
  }

  function addAssistantMessage(messages, text, isUser) {
    const message = element("p", `assistant-message${isUser ? " is-user" : ""}`, text);
    messages.append(message);
    messages.scrollTop = messages.scrollHeight;
  }

  function sendAssistantQuestion(input, messages, question) {
    const value = question.trim();
    if (!value) return;
    addAssistantMessage(messages, value, true);
    addAssistantMessage(messages, assistantAnswer(value), false);
    input.value = "";
    input.focus({ preventScroll: true });
  }

  function openAssistant() {
    prepareDialog("assistant", "LOCAL KNOWLEDGE / NO API CONNECTED", "Ask about the portfolio");
    const intro = element(
      "p",
      "assistant-intro",
      "This local FAQ uses verified information from the site. No AI model or backend is connected."
    );
    const messages = element("div", "assistant-messages");
    messages.setAttribute("role", "log");
    messages.setAttribute("aria-live", "polite");
    addAssistantMessage(messages, "Hi — ask me about education, projects, achievements, or skills.", false);

    const suggestions = element("div", "assistant-suggestions");
    [
      ["What are your achievements?", "What are your achievements?"],
      ["Tell me about your projects", "Tell me about your projects"],
      ["What skills are listed?", "What skills are listed?"]
    ].forEach(([label, prompt]) => {
      const promptButton = button(label);
      promptButton.dataset.prompt = prompt;
      suggestions.append(promptButton);
    });

    const form = element("form", "assistant-form");
    const input = element("input", "assistant-input");
    input.type = "text";
    input.name = "question";
    input.maxLength = 240;
    input.placeholder = "Ask a question...";
    input.setAttribute("aria-label", "Ask a question about the portfolio");
    input.autocomplete = "off";
    const submit = button("SEND");
    submit.type = "submit";
    form.append(input, submit);
    dialog.append(intro, messages, suggestions, form);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendAssistantQuestion(input, messages, input.value);
    });
    suggestions.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-prompt]") : null;
      if (target) sendAssistantQuestion(input, messages, target.dataset.prompt);
    });
    requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }

  const dock = element("aside", "enhancement-dock");
  dock.setAttribute("aria-label", "Portfolio interactive features");
  [
    ["PROFILE", "identity"],
    ["MEMORY", "memory"],
    ["ASK", "assistant"],
    ["COMMANDS", "palette"]
  ].forEach(([label, view]) => {
    const launcher = button(label);
    launcher.dataset.openPanel = view;
    if (view === "palette") launcher.title = "Open command palette (Ctrl+K / Cmd+K)";
    dock.append(launcher);
  });
  document.body.append(dock);

  document.querySelectorAll(".project-card .project-copy").forEach((copy, index) => {
    const study = projectStudies[index];
    if (!study) return;
    const openButton = button("VIEW CASE STUDY", "project-case-button");
    openButton.dataset.openCase = study.id;
    openButton.setAttribute("aria-haspopup", "dialog");
    copy.append(openButton);
  });

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const launcher = target.closest("[data-open-panel]");
    if (launcher) {
      const view = launcher.dataset.openPanel;
      if (view === "identity") openIdentityCard();
      if (view === "memory") openMemoryGame();
      if (view === "assistant") openAssistant();
      if (view === "palette") openPalette();
      return;
    }

    const caseButton = target.closest("[data-open-case]");
    if (caseButton) {
      openCaseStudy(projectStudies.find((study) => study.id === caseButton.dataset.openCase));
    }
  });

  dialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (event.target === dialog) {
      dialog.close();
      return;
    }
    if (!target) return;
    if (target.closest("[data-dialog-close]")) {
      dialog.close();
      return;
    }
    if (target.closest("[data-memory-restart]")) {
      restartMemoryGame();
      return;
    }
    const memoryCard = target.closest("[data-memory-index]");
    if (memoryCard) revealMemoryCard(memoryCard);
  });

  dialog.addEventListener("close", () => {
    if (currentView === "memory") resetMemoryState();
    currentView = "";
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (currentView !== "palette" || !filteredCommands.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      activeCommandIndex = (activeCommandIndex + direction + filteredCommands.length) % filteredCommands.length;
      const options = dialog.querySelectorAll('[role="option"]');
      options.forEach((option, index) => {
        option.setAttribute("aria-selected", String(index === activeCommandIndex));
      });
      options[activeCommandIndex]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      const search = dialog.querySelector(".palette-search");
      if (document.activeElement === search) {
        event.preventDefault();
        runCommand(filteredCommands[activeCommandIndex]);
      }
    }
  });

  dialog.addEventListener("pointermove", (event) => {
    if (currentView !== "identity" || event.pointerType !== "mouse") return;
    const card = dialog.querySelector(".identity-card");
    if (!card) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty("--card-rotate-y", `${(x * 5).toFixed(2)}deg`);
    card.style.setProperty("--card-rotate-x", `${(-y * 5).toFixed(2)}deg`);
  });

  dialog.addEventListener("pointerleave", () => {
    const card = dialog.querySelector(".identity-card");
    if (!card) return;
    card.style.setProperty("--card-rotate-x", "0deg");
    card.style.setProperty("--card-rotate-y", "0deg");
  });

  document.addEventListener("keydown", (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      event.key.toLowerCase() === "k" &&
      !event.isComposing
    ) {
      event.preventDefault();
      openPalette();
    }
  });
})();
