# ADALAT.exe

A personal portfolio for Adalat Soltanov, built with semantic HTML, modular CSS, and vanilla JavaScript. The visual direction combines a dark forest-green interface with pixel-art details. There are no frameworks, build tools, paid services, or external backend APIs.

- **Live site:** [https://adalats.github.io/](https://adalats.github.io/)
- **Repository:** [https://github.com/adalats/adalats.github.io](https://github.com/adalats/adalats.github.io)

## Pages

- `index.html` — Home page with profile photo, personal introduction, and academic status plate.
- `about.html` — Education, verified achievements, tech stack, strengths, interests, languages, and an interactive sector map.
- `projects.html` — Electronics (`Logic Gates`), education (`Hour of AI`), and robotics (`LEGO EV3 Robotics`) projects with photo galleries and YouTube (`youtube-nocookie.com`) video embeds.
- `resume.html` — Walkable, camera-following pixel-art campus with keyboard/touch controls, verified resume content, fast-travel map, crystal collection, progress tracking, and viewable and downloadable PDF CV.
- `contact.html` — GitHub and LinkedIn profile links.
- `engineering-game.html` — Optional `NEON SURVIVOR` endless survival arcade game linked from the About page.

## Structure

- `css/` — Base tokens, layout, components, page styles, interactive Resume World, arcade game, and canvas visual effects.
- `js/` — Navigation, lazy YouTube embed loader, interactive tools dock (`PROFILE`, `MEMORY`, `ASK`, `COMMANDS`), page transitions, Resume World, and `NEON SURVIVOR`.
- `assets/` — Self-hosted `Silkscreen` and `Sora` fonts (`assets/fonts/`, see `assets/fonts/OFL.txt`), SVG icons (`assets/icons/`), and original photographs/game sprites (`assets/images/`).

## Preview locally

Open `index.html` directly, or run a local static server from the project folder (recommended for YouTube embed referrer verification):

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`. Essential page content and small-screen navigation remain available without JavaScript.

## NEON SURVIVOR

Open `engineering-game.html` from the About page or visit `http://localhost:5500/engineering-game.html` after starting the local server. Press **Play** to begin; move with **WASD** or the arrow keys, hold **Shift** to run, and press **Esc** to pause. On a phone, use the on-screen directional pad and hold **Run**. Collect green energy, avoid moving lab hazards, and beat your best score. Progress is saved locally in your browser.

## GitHub Pages

This is a static site hosted with GitHub Pages from the `main` branch root folder (`/`).
