<div align="center">

<p>
  <img src="public/assets/milo_idle.png" height="52" alt="Milo" />
  <img src="public/assets/dasher.png" height="52" alt="Dasher" />
  <img src="public/assets/elf.png" height="48" alt="Tinsel" />
  <img src="public/assets/santa.png" height="56" alt="Santa" />
  <img src="public/assets/black_santa.png" height="56" alt="Black Santa" />
</p>

# <img src="public/assets/wax_seal.png" width="32" alt="Wax Seal" /> POSTMARK: SOUTH POLE <img src="public/assets/stamp_red.png" width="44" alt="Postmark" />
### *A 2D 8-Bit Christmas Postcard Action-Adventure*

![Phaser 4.3.0](https://img.shields.io/badge/Phaser-4.3.0-c83546?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-1e3b5f?style=for-the-badge)
![Festival Challenge](https://img.shields.io/badge/Theme-Christmas%20Around%20the%20World-1f7a5c?style=for-the-badge)
![Platform](https://img.shields.io/badge/Playable-Desktop%20%26%20Mobile-ffcf70?style=for-the-badge&labelColor=102238)

<p>
  <img src="public/assets/ui_holly.png" height="18" alt="Holly" />
  <strong>POSTMARK:</strong> <code>NORTH POLE ➔ PINEPOST ➔ EQUATOR ➔ SOUTH POLE</code>
  <img src="public/assets/ui_holly.png" height="18" alt="Holly" />
  <br />
  <img src="public/assets/ui_letter.png" height="16" alt="Letter" />
  <strong>LIVE GAME:</strong> <a href="https://postmark-south-pole.pages.dev/">https://postmark-south-pole.pages.dev/</a>
</p>

<p>
  <img src="docs/poster.png" width="460" alt="Milo's_Santa — Postmark: South Pole Poster" />
</p>

</div>

---

## <img src="public/assets/letter_glow.png" width="26" alt="Story" /> The Story

1. <img src="public/assets/dark_lightning.png" height="20" alt="Lightning" /> **Attack on the North Pole (`NorthPoleIntroScene`)**
   Five days before Christmas, **Santa**, **Dasher**, and **Tinsel** are packing children's wish letters when **Black Santa** storms the workshop with violet lightning, binds Tinsel in velvet ribbon, and chains the giant gift sack. Holding back the hall, Santa sends Dasher and tied Tinsel into the blizzard to call **Milo**.
2. <img src="public/assets/dasher_flight.png" height="20" alt="Dasher Flight" /> **Race Across the Blizzard (`TravelToMiloScene` → `BedScene`)**
   Dasher and ribbon-tied Tinsel soar across starlit pines to Pinepost Village and burst through Milo’s bedroom window, waking him beneath his red patchwork quilt.
3. <img src="public/assets/cottage.png" height="20" alt="Cottage" /> ***Storm Over Pinepost* (`day5` — Village Gauntlet)**
   Milo steps out of his cozy cottage into a **zero-enemy obstacle run** — broken rooftops, wide Paper-Plane Glides, Cold Gale canyons, spring vaults, and dual post-bells — reaching the pier to free Tinsel: *"Take me to the North Pole, Dasher! We’re going to save Santa together!"*
4. <img src="public/assets/bell_on.png" height="20" alt="Post-Bell" /> **Road North & Workshop Handoff (`day4` → `day3`)**
   Milo crosses *Whispering Auroras*, rescues tied elves in the *North Pole Workshop* (`+1` <img src="public/assets/ui_heart.png" height="14" alt="Heart" /> & clues), receives the **Starlight Wax Seal** from Tinsel at Santa’s desk, uncovers **Black Santa’s Warning Scroll**, and launches into the night sky aboard Dasher’s sleigh.
5. <img src="public/assets/sleigh.png" height="20" alt="Sleigh" /> ***Flight to the South Pole* (`day2` — Equator Crossing)**
   Soaring south for 60 seconds, Milo dodges double storm clouds, watches the **Christmas Ornament Compass flip 180° (`N → S`)** at the Equator, and blasts down Black Santa’s **Storm Sentinel** sky boss before landing at the South Pole.
6. <img src="public/assets/south_crystal.png" height="20" alt="Castle Crystal" /> ***Black Santa’s Castle* (`castle1` → `castle2` → `day1`)**
   Milo breaches the *Outer Shadow Gate* and *Frozen Vault Hall*, then faces **Black Santa** inside the multi-tier *Throne Spire*, deflecting dark coal orbs with his Wax Seal until Black Santa shatters into snowflakes (*"NOOOO!! Milo… I will be back!!"*).
7. <img src="public/assets/gift_box.png" height="20" alt="Gift Box" /> ***Christmas Morning* (`EndingScene`)**
   Everything slowly fades to pure white light as **Santa** thanks Milo. Milo slowly blinks awake in his sunlit bedroom realizing it was a dream — then walks to his Christmas tree, opens a glowing crimson gift box, and reads Santa’s thank-you letter (*"To Dear Milo… From Your Lovely Santa, Always be happy, Milo!"*).

---

## <img src="public/assets/sleigh.png" width="24" alt="Trailer" /> Official Story &amp; Gameplay Trailer

<div align="center">
  <video src="docs/trailer_demo.mp4" controls width="780"></video>
  <p><a href="docs/trailer_demo.mp4">Watch / Download Trailer Video (MP4)</a></p>
</div>

---

## <img src="public/assets/ui_holly.png" height="22" alt="Holly" /> Screenshots (Desktop & Mobile)

### Desktop (`1280 × 720`)

| Title Screen · Dual-Pole Panorama | North Pole Attack Cinematic |
|---|---|
| ![Title Screen](docs/screenshots/title_desktop.png) | ![North Pole Opening Cinematic](docs/screenshots/intro_north_pole.png) |

| Storm Over Pinepost (`day5`) | Black Santa Boss Fight (`day1`) |
|---|---|
| ![Pinepost Village Gameplay](docs/screenshots/gameplay_village.png) | ![Black Santa Throne Spire](docs/screenshots/boss_throne_spire.png) |

### Finale & Mobile Landscape (`844 × 390`)

| Christmas Morning Ending (`EndingScene`) | Mobile Landscape Touch Controls |
|---|---|
| ![Christmas Morning Ending](docs/screenshots/ending_morning.png) | ![Mobile Landscape Gameplay](docs/screenshots/mobile_landscape.png) |

---

## <img src="public/assets/spring_pad.png" height="20" alt="Spring" /> Technology Stack

- **Game Engine:** **Phaser 4.3.0** (`Phaser.AUTO` WebGL + Canvas fallback, Arcade Physics, WebGL Lighting, Particle Emitters, Linear Gradients, SDF Shapes)
- **Language:** **TypeScript 5.8** (`strict: true`)
- **Build Tool:** **Vite 6.x** (`base: './'` for portable static deployment)
- **Audio:** Zero-dependency **Web Audio API** procedural synthesizer (10 music-box/synth moods + custom Foley SFX)
- **Pixel Art & Font:** 70+ custom 8-bit pixel-art PNGs (`pixelArt: true`, `#14101c` outline) + `SuperPixel` display font
- **Persistence:** Browser `localStorage` (15-letter Wish Album, completed chapters, timer, mute, and `S/M/L/XL` mobile touch-pad size)
- **Mobile Support:** Multi-touch (`activePointers: 4`), live `S / M / L / XL` pad sizing, portrait-mode rotate warning, and auto-fullscreen

---

## <img src="public/assets/desk_clue.png" height="22" alt="Desk" /> File Structure

```text
game/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── docs/
│   ├── GAME_DESIGN.md             # Story arc, mechanics & 15-letter design doc
│   ├── ARCHITECTURE.md            # Scene flow & Phaser 4 engineering notes
│   ├── poster.png                 # Theatrical pixel-art game poster
│   ├── trailer_demo.mp4           # Multi-voice Story + Gameplay trailer video
│   └── screenshots/               # Desktop & mobile gameplay captures
├── public/
│   ├── assets/                    # 70+ 8-bit pixel-art PNG sprites, backdrops & UI icons
│   ├── fonts/SuperPixel.ttf       # Retro pixel display font
│   └── favicon.svg                # Crimson wax-seal favicon
└── src/
    ├── main.ts                    # Phaser 4.3 config, multi-touch & dynamic viewport
    ├── config/
    │   ├── constants.ts           # Tuning, palettes, 7-chapter metadata & event keys
    │   └── levels.ts              # Data-driven geometry, puzzles & boss arena
    ├── content/
    │   ├── dialogue.ts            # Cutscene & character scripts
    │   └── letters.ts             # Milo's letter, Black Santa's scroll & 15 Wish Letters
    ├── entities/
    │   ├── Player.ts              # Coyote time, jump buffer & paper-plane glide
    │   └── WaxSeal.ts             # Boomerang wax seal projectile
    ├── systems/
    │   ├── AudioSystem.ts         # Procedural Web Audio music & SFX engine
    │   ├── LightingHelper.ts      # Renderer-guarded WebGL lighting & glow helpers
    │   ├── SaveSystem.ts          # localStorage save & album tracking
    │   └── TextureGen.ts          # Soft-glow & fallback texture generator
    └── scenes/
        ├── BootScene.ts           # Preloads pixel assets & SuperPixel font
        ├── TitleScene.ts          # Dual-pole panorama, Chapter Select & Wish Album
        ├── NorthPoleIntroScene.ts # Black Santa workshop attack cinematic
        ├── TravelToMiloScene.ts   # Dasher & Tinsel blizzard flight to Pinepost
        ├── BedScene.ts            # Bedroom wakeup prologue
        ├── GameScene.ts           # Platformer, puzzles, elf rescues & Black Santa boss
        ├── SleighScene.ts         # South Pole flight & Storm Sentinel sky boss
        ├── HudScene.ts            # Christmas HUD, Ornament Compass, Dialogue & Touch UI
        └── EndingScene.ts         # Whiteout, Santa's thanks, eye-opening & gift letter
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── LICENSE                        # MIT License
```

### Running Locally

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server
npm run build    # Typecheck & build production bundle into dist/
npm run preview  # Preview production build locally
```
