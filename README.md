# Wael’s portfolio

Zitouni Ouail Imad Eddine studies computer science at ESI Algiers. The portfolio leads with an AI internship at Ooredoo Algérie, a working example of the course ranking formula, and three technical projects.

![Wael with a walking bed and a sleeping moon](public/og.jpg)

## Local preview

Use Node.js 20 or newer and npm. In Windows PowerShell, run the following from the project directory.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

The preview serves the [portfolio](http://127.0.0.1:4173/), [CV](http://127.0.0.1:4173/resume/), [game menu](http://127.0.0.1:4173/play/) and [one-minute tour](http://127.0.0.1:4173/play/?tour). For a live development server, use `npm.cmd run dev -- --host 127.0.0.1`.

Selecting **Play the game** starts a walk and hop on the page. The game opens from the bed once the bedroom has rendered. A direct visit to `/play/?sleep` uses the standalone 3D introduction. Visitors can also use links such as [the matching dream](http://127.0.0.1:4173/play/?dream=socks). The site respects reduced motion. Progress, volume levels and motion preferences are stored locally in the browser.

## Verification and generated assets

From another Windows PowerShell window with the built preview running, use these checks.

```powershell
npm.cmd run simulate
npm.cmd run review
npm.cmd run build
```

- `simulate` checks story events and physics with a virtual clock. It substitutes the interface and renderer.
- `review` uses a single isolated Playwright session with Brave on Windows. The stages generate the tagged CV, link preview and private profile preview, check layouts and interactions, test the opening by keyboard and touch, and play through the game using its assist feature. The final build copies the newly generated public assets to `dist`.
- `test-flow` checks the rendered bedroom in four viewports. Where supported, it simulates WebGL context loss and verifies that the game pauses and redraws the room after recovery. To test repeated entries, set `$env:REVIEW = 'test-art'` and `$env:REOPEN = '20'`, run `npm.cmd run review`, then clear the options with `Remove-Item Env:\REOPEN, Env:\REVIEW`.
- `npm.cmd run portrait` regenerates the hero, expression layers, walking frames, icons and sleeper from the 3D model. It uses uv, Python 3.11 and OpenGL. The private profile rendering step also uses uv.
- Set `$env:REVIEW = 'verify,test-art,test-input'` to select checks or `$env:REVIEW = 'preview-clip'` to capture a silent local walkthrough. Add `$env:PHONE = '1'` for a short recording of the mobile transition. The walkthrough requires Playwright’s FFmpeg binary. Clear those options with `Remove-Item Env:\REVIEW, Env:\PHONE -ErrorAction SilentlyContinue`.
- Generated review images and recordings stay under `shots`. Local profile drafts and interview notes stay in `profile-draft`. Git ignores both directories and the site build excludes them. The optional profile preview runs when `profile-draft/README.md` exists.

## Source

| Folder | Contents |
| --- | --- |
| `src/content` | Experience, results, project evidence and dream links |
| `src/site` | HTML generated at build time, artwork, motion and the handoff to the game |
| `src/resume` | Full web CV and a condensed single-column print layout |
| `src/game` | The bedroom, quilt, 11 interactive dreams and morning finale |
| `public` | Compiled artwork, icons, preview picture and PDF |
| `scripts` | Rendering tools and local checks |

## Credits

The site uses [three.js](https://threejs.org) and the Zen Maru Gothic and Shantell Sans typefaces under the [SIL Open Font License](src/site/fonts/OFL.txt). The crowned pig plushie is a tribute to Technoblade.
