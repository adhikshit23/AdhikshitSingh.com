# Adhikshit Singh · Personal portfolio

[**Visit the live site ↗**](https://adhikshitsingh.vercel.app/) · [Certificates](https://adhikshitsingh.vercel.app/#certificates) · [LinkedIn](https://www.linkedin.com/in/adhikshit-singh-22871237b/)

I’m a Computer Science and Engineering undergraduate at Chitkara University. Most of my ideas start with a problem I run into or a tool I wish I had. This site brings together my background, technical skills, and what I’m learning as I explore full-stack development.

[![Adhikshit Singh’s portfolio homepage with an orange 3D trefoil beside the introduction](docs/portfolio.jpg)](https://adhikshitsingh.vercel.app/)

## Explore the site

- **Interactive 3D artwork.** Drag the sculpture or focus it and use the arrow keys to rotate it. The controls below switch between Trefoil, Ripple, and Orbit.
- **Certificate gallery.** Open any of the five certificates to see the original image and verify it on Coursera. Use the left and right arrow keys to browse, then press Escape to close.
- **Display preferences.** The site remembers the selected theme, respects reduced-motion preferences, and shows a static illustration when WebGL 2 is unavailable.

## Featured projects

[ForenX](https://github.com/adhikshit23/ForenX) is a Java console application for managing digital evidence. Six screenshots in the [portfolio gallery](https://adhikshitsingh.vercel.app/#forenx) follow a file from registration through a custody transfer and show how the integrity check responds when the file changes.

[ConsoleVault](https://adhikshitsingh.vercel.app/#projects) is a student marketplace for gaming gear and hourly console rentals. The portfolio includes four screenshots, the problem we set out to solve, and links to the [demo](https://consolevault.vercel.app/) and [source](https://github.com/adhikshit23/Console-Vault). Checkout and bookings are simulated.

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
| [style.css](style.css) | Typography, responsive layouts, colors, and motion |
| [sculpture.js](sculpture.js) | Three.js geometry, shaders, and animation |

To add a certificate, place its image in [certificates/](certificates/) and copy an entry in the `certificates` array in `profile.js`. Update the title, issuer, date, verification URL, and image path. Each entry in `projects` includes a problem, solution, and a list of screenshots with paths, captions, and alt text. To enable the résumé button, set `resume` to the PDF path or its public URL.

### Rebuild the artwork

Only changes to `sculpture.js` require a build. With Node.js installed, run the following from the repository root.

```sh
npm install --no-save three@0.188.0 esbuild@0.28.2
npx esbuild sculpture.js --bundle --minify --outfile=sculpture.min.js
```

Commit both the source and the generated `sculpture.min.js`. Vercel deploys the site automatically when changes reach `main`.

## Credits

[Three.js](three-LICENSE.txt) powers the artwork. [Manrope](fonts/Manrope-LICENSE.txt) and [IBM Plex Mono](fonts/Plex-LICENSE.txt) are served locally.
