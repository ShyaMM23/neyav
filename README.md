# Neya Shree V. — Creator Portfolio

React + Vite portfolio. Reels play as native video inside the fanned cards.

## Run locally
1. `npm install`
2. Make sure `.env.local` exists (copy `.env.example`, fill in the Drive file IDs).
3. `npm run dev`

## Keeping the Drive links private
No Google Drive link or ID exists in the website code. The browser only requests
`/api/media/reel-1`, `/api/media/photo-hero` …; a small server function
(`api/media/[key].js` → `server/mediaProxy.js`) looks up the real Drive ID from the
`MEDIA_MAP` environment variable and streams the file back.

### Deploy (Vercel — recommended)
1. Push this folder to GitHub and import it in Vercel (framework: Vite).
2. Project → Settings → Environment Variables → add `MEDIA_MAP` with the JSON from `.env.local`.
3. Deploy. Do **not** commit `.env.local` (it is in `.gitignore`).

> Plain static hosting (drag-and-drop `dist/`) cannot hide the links — you need a host that runs the
> `api/` function (Vercel, or Netlify with the same handler wrapped as a Netlify function).

### What is and isn't protected
- Drive IDs/URLs are not in the page source, JS bundle, or network requests (visitors only see `/api/media/...`).
- Opening a media URL directly in a tab, or embedding it on another site, is refused (403).
- Right-click save, picture-in-picture and the download button are disabled on the players.
- Anything a browser can *play*, a determined person can still capture (screen-recording, dev tools on the
  stream). If a video must be truly un-copyable, use a DRM/streaming host.
- The Drive files themselves must stay "Anyone with the link" for the proxy to read them. Because the old
  build exposed the IDs, create **fresh share links** (or re-upload) in Drive and put the new IDs in `MEDIA_MAP`.

## Editing the reel pop-ups
`src/media.js` → each reel has `tip`, `line` (the beauty note shown on hover / in the player) and `shades` (colour dots).

## Performance tip
Drive is slow for video. For best playback, upload compressed MP4s (H.264, ≤1080×1920, ~4–8 MB each) and
swap the proxy to a CDN bucket when you can.
