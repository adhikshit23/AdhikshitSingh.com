# Adhikshit Singh · Personal portfolio

[**Visit the live site ↗**](https://adhikshitsingh.vercel.app/) · [Certificates](https://adhikshitsingh.vercel.app/#certificates) · [LinkedIn](https://www.linkedin.com/in/adhikshit-singh-22871237b/)

I’m a Computer Science and Engineering undergraduate at Chitkara University. Most of my ideas start with a problem I run into or a tool I wish I had. This site brings together my background, technical skills, and what I’m learning as I explore full-stack development.

[![Adhikshit Singh’s portfolio homepage with the orange Trefoil sculpture](docs/motion/hero-after.jpg)](https://adhikshitsingh.vercel.app/)

## Explore the site

- **Interactive 3D artwork.** Drag the sculpture or focus it and use the arrow keys to rotate it. The controls below switch between Trefoil, Ripple, and Orbit. Pause motion from the navigation bar.
- **Skills.** Select a chip to see which featured projects list it. Select it again to clear the highlight.
- **ConsoleVault rental demo.** Adjust the PS5 rental duration to see the fee and refundable deposit separately. The calculator uses sample values from the rental form screenshot and makes no booking.
- **ForenX browser demo.** Edit the sample to compare its SHA-256 digest against the original. Restore the text to verify it again. This demonstration runs locally using Web Crypto on HTTPS or localhost. The screenshots show the separate Java application.
- **Certificate gallery.** Open any of the five certificates to see the original image and verify it on Coursera. Use the left and right arrow keys to browse, then press Escape to close.
- **Display preferences.** The site remembers the selected theme, respects reduced-motion preferences, and shows a static illustration when WebGL 2 is unavailable.

## Featured projects

[ForenX](https://github.com/adhikshit23/ForenX) is a Java console application for managing digital evidence. Six screenshots in the [portfolio gallery](https://adhikshitsingh.vercel.app/#forenx) follow a file from registration through a custody transfer and show how the integrity check responds when the file changes.

[ConsoleVault](https://adhikshitsingh.vercel.app/#projects) is a student marketplace for gaming gear and hourly console rentals. The portfolio includes four screenshots, the problem we set out to solve, and links to the [demo](https://consolevault.vercel.app/) and [source](https://github.com/adhikshit23/Console-Vault). Checkout and bookings are simulated.

[OmenX](https://github.com/adhikshit23/OmenX) is a Windows monitoring and cooling utility for a supported HP OMEN configuration. Its demo compares a custom fan minimum with sample cooling demand. The overlay previews come from the project documentation.

[VoltGuard](https://github.com/adhikshit23/VoltGuard) is a Windows tray utility for limiting charging on supported HP hardware. Its demo and illustrated gallery show why charging can be active or paused at 79%. Both hardware demos use simulated inputs.

## Run locally

The site uses HTML, CSS, and vanilla JavaScript. The Three.js bundle and fonts are included, so you can open [index.html](index.html) directly after cloning the repository.

```sh
git clone https://github.com/adhikshit23/AdhikshitSingh.com.git
cd AdhikshitSingh.com
```

For a local server, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/).

## Update the portfolio

| File | What to edit |
| --- | --- |
| [profile.js](profile.js) | Bio, education, skills, experience, contact links, and gallery entries |
| [index.html](index.html) | Navigation, homepage structure, and artwork controls |
| [site.js](site.js) | Section rendering, dialogs, keyboard controls, and theme switching |
| [style.css](style.css) and [studio.css](studio.css) | Typography, responsive layouts, scene colors, and glass surfaces |
| [motion.js](motion.js) | Scroll input, cached positions, section transitions, and typography |
| [glass.js](glass.js) | Refraction maps, navigation indicator, and spring interactions |
| [sculpture.js](sculpture.js) and [environment.js](environment.js) | Three.js geometry, lighting, and background shaders |
| [forenx-demo.js](forenx-demo.js) | Browser demo, verification states, and restore control |

To add a certificate, place its image in [certificates/](certificates/) and copy an entry in the `certificates` array in `profile.js`. Update the title, issuer, date, verification URL, and image path. Each entry in `projects` includes a problem, solution, and a list of screenshots with paths, captions, and alt text. To enable the résumé button, set `resume` to the PDF path or its public URL.

All four projects use the same `showcase()` layout in [site.js](site.js). Edit `category`, `headline`, `intro`, and `localNote` in [profile.js](profile.js) to change the introduction. The optional `rental` settings supply the calculator values, and `sample` supplies the text for the ForenX integrity check. The control field selects cooling for OmenX or charging for VoltGuard.

For faster loading, `photoPreview` and each certificate’s optional `thumbnail` point to smaller WebP copies in [previews/](previews/). Update or remove the preview path when replacing the original. The certificate dialog and full-size link always use `image`.

### Motion and accessibility

Open the [motion review](docs/motion/index.html) locally to compare desktop and mobile screenshots and read the browser measurements.

The GSAP ticker advances Lenis on desktop, updates the measured layout when needed, and renders the scene. Touch scrolling and keyboard scrolling stay native. ScrollTrigger follows the same scroll position. The sculpture uses spaces beside the text on desktop and docks beside the navigation on small screens. The renderer stops when the tab is hidden or a dialog is open.

Clear glass uses generated displacement maps on supporting desktop browsers. Other browsers use highlights, borders and backdrop filtering. No external services are required to view the artwork.

### Repeat the scroll benchmark

Start the local server on port 8000 as described above. With Chrome and Node.js installed, run these commands in a second terminal.

```sh
npm install --no-save playwright three@0.188.0 esbuild@0.28.2
node docs/motion/measure.cjs
```

To compare two versions, serve each on its own port and pass the two local URLs as arguments, with the baseline first. The [benchmark](docs/motion/measure.cjs) measures one initial and one repeat scroll in Chrome at desktop and phone sizes. It prints the blank tab’s frame rate for context. A low value there can limit what this test tells you about 60 FPS playback. Try the wheel, trackpad and touch interactions separately since the test sets scroll positions directly.

Run `node docs/motion/projects.cjs` to check wheel scrolling through all four projects. This [focused test](docs/motion/projects.cjs) accepts the same local URLs and opens each build in a fresh Chrome session. It scrolls down and back over the demos, then the galleries, then the demos again. It checks that the page reaches the end of Projects and returns to its starting position. The timing columns describe intervals between animation callbacks during movement. Compare runs on the same display under similar load.

### Rebuild the artwork

Rebuild after changing `sculpture.js` or `environment.js`. With Node.js installed, run the following from the repository root.

```sh
npm install --no-save three@0.188.0 esbuild@0.28.2
npx esbuild sculpture.js --bundle --minify --outfile=sculpture.min.js
```

Commit both the source and the generated `sculpture.min.js`. Vercel deploys the site automatically when changes reach `main`.

## Credits

[Three.js](three-LICENSE.txt) powers the artwork. [GSAP](vendor/gsap.min.js), [ScrollTrigger](vendor/ScrollTrigger.min.js), [Lenis 1.3.32](vendor/lenis-LICENSE.txt), [Manrope](fonts/Manrope-LICENSE.txt) and [IBM Plex Mono](fonts/Plex-LICENSE.txt) are served locally.
