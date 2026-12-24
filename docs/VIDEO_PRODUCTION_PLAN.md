# Videos

| Video | Length | Where |
| --- | --- | --- |
| Intro, English voice-over | 48 s, 1280 × 720 | `frontend/public/video/intro-v2-en.mp4`, on the home page |
| Intro, Urdu voice-over | 55 s, 1280 × 720 | `frontend/public/video/intro-v2-ur.mp4`, on the home page |
| Website film, music only | 45 s, 1920 × 1080 | Not in the repository; render it with the command below |

Each intro has English captions (`.en.vtt`) and its own chapter times (`portfolio.json` → `profile.video.versions`).

## How they are made

Everything is in `scripts/video/`:

- `film.html` + `film.js` draw every frame from a time in seconds, so renders are repeatable. Look: maroon, navy and white, Archivo, and the site's diamond weave, which is also the transition between scenes.
- `timeline.json` holds scene starts and captions. Intro scenes follow the pauses in the voice. Film scenes follow the beat: 120 BPM, so a bar is 2 s, and the drop at 16 s reveals the site.
- `audio/` holds the recordings: voice “Talha” (ElevenLabs, model v4) and two instrumental tracks (ElevenLabs Music). They were made on a free ElevenLabs plan: check its licence before using the videos commercially.

```bash
cd frontend && npm ci && npm run build && npx vite preview --port 5190   # keep running
cd scripts/video
node capture.mjs            # page captures into .work/cap
node render.mjs intro-en    # also writes the poster
node render.mjs intro-ur
node render.mjs film        # .work/website-film.mp4
node render.mjs film --stills 2,17,40   # quick look at single frames
```

Needs `ffmpeg` and Playwright with Chromium.

## Player behaviour

Starts muted when scrolled into view, pauses when scrolled away, never plays with sound by itself, and respects reduced motion and data saver. Visitors can turn on sound, switch between English and Urdu without losing their place, and jump to a chapter.

A profile saved in the admin panel that still points at the first video (`/video/intro-en.mp4`) shows the new one automatically (`SiteContext.jsx`).
