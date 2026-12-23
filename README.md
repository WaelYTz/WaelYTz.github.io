# waelytz.github.io

The website of Zitouni Ouail Imad Eddine, or just Wael: machine learning and AI agents, computer science at ESI Algiers.

![A purple night with a sleeping moon. Wael stands beside a bed on legs, with a crowned pig asleep in it.](public/og.jpg)

- **[Home page](https://waelytz.github.io)**: the work and the results, readable in a minute.
- **[CV](https://waelytz.github.io/resume/)**, also as a [PDF](public/cv/Zitouni-Ouail-Imad-Eddine-CV.pdf).
- **[Don't Wake Wael](https://waelytz.github.io/play/)**: a small game, the same projects as places in a dream. Wael sleeps, you steer the bed.

## Run it

Needs Node 20 or newer.

```sh
npm install
npm run dev       # work on it
npm run build     # type check, then the finished site in dist/
npm run preview   # look at the finished site
npm run assets    # after a build: the PDF of the CV and the link preview picture (then build again)
npm run shots     # after a build: pictures of the pages at five sizes, with a check for overlaps and errors
```

`assets` and `shots` use the installed Microsoft Edge.

A push to `main` builds the site and puts it online with GitHub Pages.

## Folders

| Folder | What is in it |
| --- | --- |
| `src/content` | Every fact on the site: profile, results, projects. The page, the CV and the PDF all read from here. |
| `src/site` | The home page. Its HTML is written at build time, so it can be read without JavaScript. |
| `src/resume` | The CV page and its print styles. |
| `src/game` | The game, drawn with three.js. `DESIGN.md` and `ENGINE.md` explain it. |
| `public` | Pictures, icons, the PDF. |
| `scripts` | The two helper scripts above. |

## Credits

- Fonts: Zen Maru Gothic and Shantell Sans, both under the [SIL Open Font License](src/site/fonts/OFL.txt).
- 3D: [three.js](https://threejs.org).
- The crowned pig is for Technoblade.
