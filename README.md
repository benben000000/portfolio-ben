# Legend of the Sunken Hero — Benedict Garcia

**An interactive underwater 3D portfolio you can swim through, right in your browser.**

Dive into a procedural WebGPU ocean and explore four landmarks:

| Landmark | What it holds |
|---|---|
| **Social Shrine**: a ring of stone monoliths | Instagram, GitHub, Gmail and LinkedIn. Interact with a stone to teleport to the link |
| **Hero Statue**: a rusted, moss-covered iron statue | Hero Lore // About Me |
| **Sunken Lab**: a breached geodesic dome | Project Showcase |
| **Abyssal Throne**: a stone throne and tablet | Contact / Hire Me form (saved to Google Sheets) |

A **Pathfinder** bar shows live distances to every landmark, pins a waypoint on the one you pick and lays a glowing trail to it.

The whole site is **one self-contained `index.html`**. There are no images, 3D models or sound files; everything is generated in code.

## Run it

Open `index.html` in a browser with **WebGPU**: Chrome or Edge on desktop, Chrome on Android, or Safari 26+ on iPhone / iPad.

### Deploy (Vercel)

The repo is ready to import into Vercel as-is:

- Framework preset: **Other**
- Build command: *none*; output directory: *root*

Vercel serves the prebuilt `index.html`. `vercel.json` sets the headers, and `.vercelignore` keeps the source out of the deployment.

## Controls

| | Desktop | Touch |
|---|---|---|
| Look | Mouse / drag | Drag |
| Swim | `W` `A` `S` `D` | Left stick |
| Up / down | `E` / `Q` | ▲ / ▼ |
| Fast | `Shift` | ⚡ |
| Interact | Click / `F` | Tap |
| Pathfinder on / off | `G` | Pathfinder button |
| Jump to a landmark | `1`–`4` (`5`–`8` scenic spots) | Locations menu |
| Menu | `Esc` | `≡` |

Quality levels **Eco / Low / Medium / High** are in Settings. The scene also lowers its resolution and draw distance on its own to hold a smooth frame rate on phones, tablets and older PCs.

## Edit content

All content lives in [`source/src/portfolio-data.js`](source/src/portfolio-data.js): social links, hero lore, projects and the contact form webhook URL.

### Contact form → Google Sheets

1. Create a Google Sheet, then open **Extensions → Apps Script**.
2. Paste in [`google-sheets-webhook.gs`](google-sheets-webhook.gs), then **Deploy → New deployment → Web app** (Execute as: *Me*, Access: *Anyone*).
3. Put the Web App URL in `contact.webhookUrl` in `portfolio-data.js` and rebuild.

Without a URL, the form still works: it saves the message locally and offers a prefilled Gmail link.

## Build

Requires [Node.js](https://nodejs.org) 18+:

```bash
cd source
npm install
npm run build        # writes ../index.html (minified)
npm run dev          # local server with auto-rebuild at http://localhost:8765
```

Commit the rebuilt `index.html`, and Vercel redeploys on push.

## Credits

Built on the **[Abyssal Garden](https://github.com/Noniv/abyssal-garden)** WebGPU template by **Maksymilian Dendura (Noniv)**, used under the [MIT License](LICENSE).
