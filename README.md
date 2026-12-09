# HYROX Mobility

A personal, mobile-first Progressive Web App for mobility and injury prevention during HYROX preparation. It tells you which mobility session to do each day, plays free YouTube follow-along videos with a built-in interval timer, and tracks your progress, check-ins and mobility screens. It's built to replace a paid mobility app.

- **No account, no backend.** Everything is stored on your device (IndexedDB) and you can export it as JSON.
- **Works offline** apart from video playback.
- **Installable** on your phone's home screen.

> General guidance only. This is not medical advice. See a physiotherapist for pain or injury.

## Features

| Area | What it does |
|---|---|
| **Today** | Matches mobility to the day's training: strength, interval run, rest, HYROX session or long run. Shows the suggested videos, total time and a **Swap** button. |
| **Plan** | Phases counted back from your race date: Base → Build → Peak → Taper → Race week → Race day → Recovery. Each phase changes the session mix and length. |
| **Check-in** | 10-second daily check-in: soreness from 0 to 10, plus a body map for niggles. A **traffic light** (green, amber or red) changes the plan, and red always overrides it. |
| **Mobility screen** | 8 self-tests, repeated every 4 weeks. Shows a radar chart and your priority areas, which are fed into the recommendations. Includes retest history. |
| **Stations** | All 8 HYROX stations plus the runs: demands, at-risk areas, quick drills, and prep and recovery videos. |
| **Race day** | Timed morning routine, a 17-minute warm-up, a between-waves top-up, a cool-down and a 7-day recovery plan. |
| **Player** | YouTube IFrame player (youtube-nocookie.com), a hold/switch/rest timer with beeps and vibration, and a screen wake lock. Lets you rate the session and add notes. |
| **Progress** | Streaks, sessions and minutes per week, a 16-week heatmap, completion % per phase, and your mobility-screen trend. |
| **Library / Add video** | Paste any YouTube link. The app extracts the video ID and you tag it. Your videos are merged with `videos.json`. |
| **Backup** | Export and import all data as JSON (Settings → Backup). |

### Traffic-light rules (`src/logic/trafficLight.ts`)

- **Red:** pain of 6/10 or more, sharp pain, worsening pain, swelling, or pins and needles. Severity rising on three days in a row also counts. The app recommends rest and a physio, and hides moderate and dynamic videos for that area (all dynamic videos when the overall light is red). Red stays until a newer check-in clears it.
- **Amber:** a niggle of 3–5, the same area logged on 3 or more days in a row, or overall soreness of 7 or more. Dynamic videos for that area are removed, gentle ones are favoured, and the area is flagged on Today.
- **Green:** train as planned.

### Phases (`src/logic/phases.ts`)

| Phase | When | Mix |
|---|---|---|
| Base | more than 11 weeks out | longer, range-of-motion focus |
| Build | weeks −11 to −5 | more dynamic prep and resilience |
| Peak | days −34 to −14 | station prep, sharp warm-ups |
| Taper | days −13 to −7 | ×0.7 time, gentle |
| Race week | days −6 to −1 | ×0.6 time, familiar and gentle |
| Race day | day 0 | race-day mode |
| Recovery | days +1 to +10 | gentle only, short at first |

## Videos: `src/data/videos.json`

All seed videos live in one file. Each entry looks like this:

```json
{
  "id": "jj2AAH6jbHk",
  "title": "12 Minute Hip Mobility Routine (FOLLOW ALONG)",
  "channel": "Tom Merrick (Bodyweight Warrior)",
  "url": "https://www.youtube.com/watch?v=jj2AAH6jbHk",
  "durationMin": 12,
  "bodyAreas": ["hips", "adductors", "hip-flexors"],
  "tags": ["hips", "pre-lift", "post-lift", "recovery", "post-run"],
  "intensity": "moderate"
}
```

- **Placeholders** have `"url": "TODO: add URL"` and an id like `todo-mady-2`. The app still plans with them, but it shows **Search YouTube** and a **paste link** box instead of playing a video.
- **Real entries:** 7 were checked to exist by web search when this was built. Their duration comes from the video title.
- **Allowed values:**
  - `tags`: `pre-run`, `post-run`, `pre-lift`, `post-lift`, `warm-up`, `dynamic-warmup`, `activation`, `cool-down`, `recovery`, `resilience`, `station-prep`, `race-day`, `morning`, `bedtime`, `full-body`, plus area tags (`hips`, `ankles`, `calves`, `hamstrings`, `t-spine`, `shoulders`, `knees`, `lower-back`).
  - `bodyAreas`: `neck`, `shoulders`, `t-spine`, `lower-back`, `hips`, `hip-flexors`, `adductors`, `quads`, `hamstrings`, `knees`, `calves`, `achilles`, `ankles`, `wrists`.
  - `intensity`: `gentle` / `moderate` / `dynamic`.

Videos are only ever embedded with the official YouTube IFrame Player API from `youtube-nocookie.com`. The app never downloads, caches or re-hosts them, and every video shows its channel name and a **Watch on YouTube** link.

## Development

Requires Node 20 or later (22 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests: plan generator, traffic light, recommender, YouTube parsing, backup
npm run typecheck
npm run build      # production build in dist/
npm run preview    # serve dist/ at http://localhost:4173 (service worker active)
```

### Project layout

```
src/
  data/        videos.json, stations, screen tests, race-day routines, defaults
  db/          Dexie schema and JSON backup
  logic/       phases, traffic light, recommender, screen scoring, stats, dates, YouTube (+ __tests__)
  hooks/       live data hooks, wake lock, beep/vibrate
  components/  UI kit, body map, YouTube player, interval timer, video cards, settings forms
  screens/     one file per screen
```

## Deploy

It's a static site: build once, then serve `dist/`. **HTTPS is required** to install the app and for the service worker. All three options below give you HTTPS.

### Option 1: GitHub Pages

1. Push the repo to GitHub with the code on `main`.
2. In the repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. `.github/workflows/deploy-pages.yml` then builds with `BASE_PATH=/<repo-name>/`, runs the tests and publishes on every push to `main`. You can also start it by hand from the Actions tab.
4. The app will be at `https://<user>.github.io/<repo-name>/`.

If you use a custom domain or a `<user>.github.io` repo, set `BASE_PATH: /` in the workflow.

### Option 2: Netlify

1. **Add new site → Import from Git**, then pick the repo. `netlify.toml` already sets `npm run build`, `dist` and Node 22.
2. Deploy. To deploy from your laptop instead, run `npx netlify-cli deploy --prod --dir=dist` after `npm run build`.

### Option 3: Nginx on your own VPS

```bash
npm ci && npm run build
rsync -avz --delete dist/ user@your-vps:/var/www/hyrox-mobility/
```

Then use `deploy/nginx.conf` as your server block (change `server_name`), get a certificate with `sudo certbot --nginx -d mobility.example.com`, and run `sudo nginx -t && sudo systemctl reload nginx`. The config caches hashed assets for a year and always revalidates `sw.js`, `index.html` and the manifest, so updates reach your phone.

To host in a sub-folder (e.g. `https://example.com/mobility/`), build with `BASE_PATH=/mobility/ npm run build` and serve `dist/` from that location.

## Quick checklist

**Add videos**
1. Open **More → Video library** and tap **Needs link** to see the placeholders.
2. Tap a placeholder, then **Find on YouTube**. Choose a video from that channel and copy its link (Share → Copy link).
3. Paste it into **Add the YouTube link** and tap **Save link**. It replaces the placeholder on this device.
4. To add a brand-new video, go to **More → Add video**: paste the link, add a title, channel, length, body areas, tags and intensity.
5. To make videos permanent for every device, add them to `src/data/videos.json` (real `id` + `url`) and redeploy.

**Install on your phone**
- *iPhone (Safari):* open the site, tap **Share → Add to Home Screen**.
- *Android (Chrome):* open the site, tap **⋮ → Install app** (or accept the install banner).
- Open it once while online so the offline shell is cached.
- Export a backup regularly (**Settings → Backup → Export JSON**). Clearing browser data deletes your history.

**Deploy**
- GitHub Pages: enable *Pages → GitHub Actions*, then push to `main`.
- Netlify: import the repo and click deploy.
- VPS: `npm run build`, `rsync dist/`, use `deploy/nginx.conf` and run certbot.
