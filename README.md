# ADALAT.exe

A personal portfolio for Adalat Soltanov, built with semantic HTML, modular CSS, and vanilla JavaScript. The visual direction combines a dark forest-green interface with restrained pixel-art details. There are no frameworks, build tools, paid services, or external APIs.

## Pages

- `index.html` — Home and introduction.
- `about.html` — Education, achievements, learning interests, strengths, languages, and an interactive sector map.
- `projects.html` — Electronics, education, and robotics projects with placeholders for original photographs.
- `contact.html` — GitHub and LinkedIn links.

## Preview locally

Open `index.html` directly, or run a local static server from the project folder:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`. The essential page content and small-screen navigation remain available without JavaScript.

## Photographs

Replace a placeholder with your own original photograph when ready. Keep the profile image uncropped and preserve its original aspect ratio. Suggested filenames are shown in the About and Projects placeholders:

- Profile: `assets/images/profile/adalat.jpg`
- Project photos: `assets/images/projects/logic-gates.jpg`, `hour-of-ai.jpg`, and `lego-ev3-robotics.jpg`
- Education and achievement photos: use the filenames shown beside each placeholder.

Do not add stock photographs.

## GitHub Pages

This is a static site and can be hosted free with GitHub Pages. Push the repository to GitHub, then select the repository's `main` branch and root folder as the Pages publishing source in the repository settings.

## Fonts

Silkscreen and Sora are self-hosted in `assets/fonts/`. See `assets/fonts/OFL.txt` for the included font license.
