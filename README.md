# In This Town: The Walls Move Every Night (Roblox Shorts, 1080x1920, 30 fps)

**Episode: In This Town, The Walls Move Every Night (Green Hat Kid POV)**

Included files:
- `film.js` — Complete 3D Roblox-style toon engine + 26 unobstructed shots synced to `LINES`:
  - Custom **Green Hat Kid** rig (lime-green three-eyed alien beanie with ear flaps & antenna, lime shirt, black pants) + Mayor, Mom, Dad, school kids, street kids, and frozen statue neighbors.
  - Upgraded **expressive 2D decal faces** (normal, happy, wide/shocked, terrified/panic with tiny shaking pupils, suspicious squint, smirk, angry, sad, sleepy, hollow statue eyes, sweat drops, tears, lip-sync).
  - Open-front cutaway interior sets (**Shrinking Bedroom**, **Mayor's Closet**, **School Hallway**, **Wooden Gear Maze**) + **Bloxburg-style Town** with raycast camera safety guard so no wall or building ever blocks a character.
  - Extra VFX: cartoon white POOF clouds, sparkle stars, red measuring string, chalk floor arrows, storm rain & lightning flashes, power-outage darkness, volumetric flashlight beam, eerie blue crack glow, exploding wood desk splinters, giant turning wooden gears, empty kid-shaped wooden slot, screen shake, panic speed lines, and horror vignette.
- `script.json` — 26 narration lines matched word-for-word to `voiceover.mp3`.
- `voiceover.mp3` — Your uploaded ElevenLabs narration audio (~111.6s).
- `.github/workflows/render.yml` — Ready-to-run GitHub Actions render workflow.
- `align_fallback.py`, `align.py`, `film-render.js`, `film.html`, `package.json`.

## Run in GitHub Actions
1. Create a new GitHub repository and upload all files from this zip (keep `.github/workflows/render.yml` at that exact path).
2. Go to **Actions -> Render Short -> Run workflow**.
   - Choose **`board`** first (~5 min) to preview one frame per shot (`storyboard` artifact).
   - Choose **`full`** (roughly 1–3 hours on the free runner) to render `final.mp4` (`final-short` artifact). Finished parts are automatically cached if a run times out.

## Run Locally (Windows / Mac / Linux)
```bash
npm install
npx playwright install chromium
python align_fallback.py voiceover.mp3 script.json
node film-render.js board
node film-render.js all
```
