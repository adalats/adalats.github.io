# ADALAT.exe

A personal portfolio for Adalat Soltanov, built with semantic HTML, modular CSS, and vanilla JavaScript. The visual direction combines a dark forest-green interface with restrained pixel-art details. There are no frameworks, build tools, paid services, or external APIs.

## Pages

- `index.html` — Home and introduction.
- `about.html` — Education, achievements, learning interests, strengths, languages, and an interactive sector map.
- `projects.html` — Electronics, education, and robotics projects with responsive photo galleries and optional video embeds.
- `contact.html` — GitHub and LinkedIn links.
- `resume.html` — A walkable, camera-following pixel-art campus with keyboard/touch controls, verified resume content, a fast-travel map, progress tracking, and a printable CV.
- `engineering-game.html` — Optional NEON SURVIVOR endless survival arcade game.

## Preview locally

Open `index.html` directly, or run a local static server from the project folder:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`. The essential page content and small-screen navigation remain available without JavaScript.

## NEON SURVIVOR

Open `engineering-game.html` from the About page or visit `http://localhost:5500/engineering-game.html` after starting the local server. Press **Play** to begin; move with **WASD** or the arrow keys, hold **Shift** to run, and press **Esc** to pause. On a phone, use the on-screen directional pad and hold **Run**. Collect green energy, avoid the moving lab hazards, and beat your best score. Progress is saved locally in your browser.

## Photographs

Replace a placeholder with your own original photograph when ready. Keep the profile image uncropped and preserve its original aspect ratio. Suggested filenames are shown in the About and Projects placeholders:

- Profile: `assets/images/profile/adalat.jpg`
- Project photos: use the filenames shown in each project gallery under `assets/images/projects/`.
- Education and achievement photos: use the filenames shown beside each placeholder.

Do not add stock photographs.

Project video placeholders can be replaced with the iframe template in `projects.html`. Replace `VIDEO_ID` with a YouTube video ID; the template uses privacy-enhanced `youtube-nocookie.com` embeds with `controls=1` and `autoplay=0`.

## GitHub Pages

This is a static site and can be hosted free with GitHub Pages. Push the repository to GitHub, then select the repository's `main` branch and root folder as the Pages publishing source in the repository settings.

## Fonts

Silkscreen and Sora are self-hosted in `assets/fonts/`. See `assets/fonts/OFL.txt` for the included font license.
