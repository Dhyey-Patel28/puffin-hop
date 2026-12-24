# Puffin Hop

**[Play it now](https://puffin-hop.vercel.app)**

Hop a puffin across cracking ice, dodge the wildlife and chase the stars. Runs in any modern browser on desktop or phone.

- 24 handcrafted Living Tides courses, including three seal-rescue puzzles
- 12 Triple Tides courses with gear, wings and shortcuts
- Long Swim, an endless run with a score multiplier and a buoy at your best distance
- Outfits, scarves and trails to earn
- Original synthesised sound, with weather and wildlife that change by course

## Controls

| Action | Keys | Touch | Tilt |
|---|---|---|---|
| Steer | Arrows or WASD | Drag | Lean the phone left or right |
| Longer or shorter hop | Up or Down | Drag up or down | Lean it away or back |
| Pause, retry | P, R | On-screen buttons | On-screen buttons |
| Puzzle leap | Hold a direction | Tap a glowing floe | Tap a glowing floe |

Phones ask which you prefer on the first run. Change it, re-centre or adjust the response under **Settings > Steering**. In the Aim style each angle is a spot on the water; in the Slide style the lean sets the speed. Tilt needs a secure (https) page.

Progress saves in your browser. Use **My save** to back it up or move it to another device.

## Run it locally

Needs Node 22.13 or newer. There is nothing to install.

```
npm start
```

The local version also has player accounts, stored in `data/` on your computer. That folder is never committed.

## Project layout

| Path | What it holds |
|---|---|
| `src/engine/` | Main game: rules, courses, animals, sound, drawing |
| `public/app.js` | React interface: course map, shop, saves |
| `public/triple-tides.js` | Triple Tides engine |
| `scripts/build.cjs` | Joins the engine files into `public/tides.js` |
| `server/local.cjs` | Local server with accounts |
| `tests/run.cjs` | Plays every main course in Chrome and checks saves |
| `tests/tilt.cjs` | Checks tilt steering with a simulated motion sensor |

Run the tests with `npm install`, then `npm test`. They use your installed Chrome.

## Credits

React (MIT), Lilita One (SIL Open Font License) and Luckiest Guy (Apache 2.0). Licences are in `public/vendor/`.
