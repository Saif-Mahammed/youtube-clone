# Phantom Media

A video discovery project by Saif Mahammed. Warm paper, oxblood red, Manrope and Sora, a dimensional play sculpture, topic browsing, real video cards, search, channel pages, and privacy-enhanced YouTube embeds.

## Run

Use Node.js 24, `npm ci`, `npm test`, and `npm run dev`. `npm run build` produces `dist/`. Vercel and Netlify configurations preserve client routes and the `/api/youtube` endpoint.

Set `RAPID_API_KEY` on the server for the YouTube v3.1 RapidAPI provider. Existing `REACT_APP_RAPID_API_KEY` hosting configuration is supported server-side for migration. Neither name is imported into the browser bundle. Existing browser-exposed keys should be rotated through the provider dashboard. Never commit real `.env` values.

The server fixes the provider host, validates resource and ID inputs, bounds query length/results, times out requests, and returns generic errors. The Vercel adapter has a per-instance request limit; configure provider quotas or global hosting limits for larger traffic. Netlify configuration is provided, not evidence of an active Netlify deployment.

Loading, no results, missing videos, missing provider configuration, and failed requests have separate states with retry/navigation. No fake thumbnails, unrelated fallback videos, verification badges, or invented counts are used. The hero sculpture is decorative artwork, not a video.

## Validation

`npm test` covers provider URL restrictions, search encoding, missing configuration, server authentication, and upstream errors. Verify mobile/desktop layouts, topic selection, encoded search, video/channel routes, and production provider availability after release. YouTube may disable embedding for some titles; use the Watch on YouTube link. Third-party playback, provider quotas, and external availability are outside this application's guarantees.

The former Create React App components remain as unimported historical source; the active entry is `src/main.jsx` → `src/Phantom.jsx` with `src/phantom.css`. The active browser build contains no provider keys.
