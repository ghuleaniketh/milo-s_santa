# ✉️ Postmark: South Pole

> *Milo is fast asleep on Christmas Eve when Dasher bursts through the window: **Black Santa attacked the North Pole, and Dasher & Tinsel barely escaped!** Step out into the storm, cross Pinepost’s broken rooftops, meet them at the pier, travel to the North Pole, follow Black Santa’s scroll across the Equator to his South Pole Castle, and wake up to a Christmas morning surprise.*

**Postmark: South Pole** is a cozy, story-driven **8-bit Pixel-Art 2D Christmas Action-Adventure** built solo in **Phaser 4.3.0, TypeScript, and Vite** for the **SRM University-AP Unstop Igniters Club — Round 2 Festival-Based Game Development Challenge**.

---

## 🎮 Play Now

- **Live Game:** https://ghuleaniketh.github.io/milo-s_santa/
- **Repository:** https://github.com/ghuleaniketh/milo-s_santa

> [!NOTE]
> The game includes a **Postcard Chapter Select** on the title screen so players and evaluators can either play continuously from the **Bedroom Prologue → Pinepost Village → North Pole → Equator Flight → Black Santa’s Castle → Ending** (~30–35 min with all 15 Wish Letters) or jump directly to any of the **7 chapters**, the **Prologue**, or the **Morning Ending**.

---

## 🎄 Festival Theme & Story

- **Prologue (Milo’s Bedroom):** Milo sleeps beneath his red quilt as **Dasher** bursts in: **Black Santa attacked the North Pole**, Santa is still fighting to hold the workshop, and **Dasher + a ribbon-tied elf (Tinsel)** barely escaped!
- **Village Opening (`day5` — Storm Over Pinepost):** Milo steps out of his cozy cottage into a **zero-enemy obstacle gauntlet** — tight rooftop ledges, a wide Paper-Plane Glide drop, headwind canyon pillars, a mail-spring vault, and dual bell-gates — leading to the **Polar Pier reunion** where Milo frees Tinsel and tells Dasher: *“Take me to the North Pole! We’re going to save Santa together!”*
- **Level 1 — North Pole (`day4` → `day3`):** Cross the **Whispering Auroras** and **North Pole Workshop**, free ribbon-tied elves for clues, and inspect **Black Santa’s Warning Scroll** on Santa’s desk (*“Santa is with me! I will ruin everyone’s Christmas. Come to the South Pole!”*).
- **Level 2 — South Pole Flight:** Ride Dasher’s reserve sleigh across the sky, dodge storm clouds, collect stolen letters, and watch the **brass compass flip 180° (`N → S`)** crossing the Equator!
- **Level 3 — Black Santa’s Castle (3 Stages):** Fight through the **Outer Shadow Gate**, **Frozen Vault Conveyors**, and **Throne Spire** to defeat **Black Santa** (deflect his dark violet coal orbs!) and free Santa + the chained gift sack!
- **Ending — Christmas Morning:** Milo wakes right back up in his cozy sunlit bed thinking it was all a dream… until he spots a **crimson-and-gold gift** under the tree carrying a golden postmark from Santa!
- **15 Stolen Worldwide Wish Letters:** Real-world holiday traditions celebrated across **India, Mexico, Norway, Japan, Kenya, Ireland, Brazil, South Korea, Iceland, New Zealand, Australia, Tanzania, Ghana, Argentina, and South Africa**.

---

## ✨ Game Features & Mechanics

- **Paper-Plane Glide:** Hold `Space` in mid-air to fold a wish letter into a paper plane and glide across wide ice gaps.
- **Boomerang Wax Seal Toss:** Press `J` / `Z` / **Click** to throw Milo’s glowing crimson wax stamp — rings frozen post-bells, opens snow/ribbon gates, rescues velvet-tied elves, stuns snow-sprites (`RETURNED!`), disperses storm clouds, and deflects boss stamps.
- **Dynamic Polar Lighting & Atmosphere:** WebGL dynamic lighting for village lanterns and aurora trails, particle snow/sparks/confetti, glow accents, and safe Canvas fallback via Phaser 4.3 `Phaser.AUTO`.
- **Interactive Postcard Viewer:** Read clues and worldwide wish letters as crafted parchment postcards — press `F` on clue notes to **flip the envelope and inspect the wax seal**!
- **Prologue + 7 Chapters + Morning Ending:**
  - **Prologue (`BedScene`)** — Milo’s Bedroom (*Dasher warns of Black Santa’s attack*)
  - **Village (`day5`)** — *Storm Over Pinepost* (cottage exit, **zero enemies**, challenging rooftops/glides/wind/dual bell-gates, Dasher & Tinsel pier reunion)
  - **Level 1A (`day4`)** — *Road to the North Pole* (`Whispering Auroras` — lanterns, wind gales & bell-gates)
  - **Level 1B (`day3`)** — *North Pole Workshop* (`Empty Toy Depot` — conveyors, tied elves with clues & Black Santa’s Scroll)
  - **Level 2 (`day2`)** — *Flight to the South Pole* (`Equator Crossing` — sleigh flight, airmail rings & 180° compass flip!)
  - **Castle 1 (`castle1`)** — *Black Santa’s Gate* (`Outer Shadow Courtyard` — obsidian walls & patrols)
  - **Castle 2 (`castle2`)** — *Frozen Vault Hall* (`Stolen-Gift Conveyors` — vault belts & dual bell-gates)
  - **Boss (`day1`)** — *Throne Spire* (**2-phase Black Santa showdown** — deflect dark coal orbs to free Santa!)
- **56 Crisp 8-Bit Retro Pixel-Art PNGs:** Custom-aligned characters (`milo_idle/run/jump/glide/sleep`, `dasher`, `elf`, `santa`, `black_santa`), seamless stacked tilesets (`tile_snow`, `tile_wood`, `tile_workshop`, `tile_ice`, `tile_brass`, `tile_castle`), props (`gift_tree`, `stolen_sack`, `desk_clue`, `mailbox`, `lantern`, `bell`, `spring_pad`), and FX particles — rendered razor-sharp with Phaser 4 `pixelArt: true`.
- **Save & Accessibility:** Automatic `localStorage` checkpoints/wish-letter tracking, mute toggle, pause menu (`ESC`), forgiving coyote-time/jump-buffer platforming, and responsive mobile touch controls.

### Controls

| Action | Keyboard | Mouse / Touch |
|---|---|---|
| Move / Steer | `A`/`D` or `←`/`→` (`W`/`S`/`↑`/`↓` in Sleigh) | On-screen D-pad (touch devices) |
| Jump / Glide / Sleigh Boost | `Space` / `W` / `↑` (hold in air to glide) | `JUMP` button |
| Throw Wax Seal | `J` / `Z` | Left Click / `SEAL` button |
| Read / Close Postcard | `E` / `Space` / `Enter` | Click button |
| Flip Clue Envelope | `F` | Click `INSPECT SEAL` |
| Pause Menu | `Esc` | `MENU` button |

---

## 🛠️ Technology Stack

- **Engine:** [Phaser 4.3.0](https://phaser.io/) (WebGL + Canvas fallback, Arcade Physics, WebGL Lighting, Filters, Particles, 4.3 SDF Shapes & Linear Gradients)
- **Language:** TypeScript 5.8 (`strict: true`)
- **Build Tool:** Vite 6.x
- **Audio:** Web Audio API procedural synthesis
- **Persistence:** Browser `localStorage`
- **Deployment:** Portable static bundle (`base: './'`) with included GitHub Pages Actions workflow (`.github/workflows/deploy.yml`)

---

## 🏗️ System Architecture & Project Structure

```text
game/
├── .github/workflows/deploy.yml   # GitHub Pages auto-deploy workflow
├── docs/
│   ├── GAME_DESIGN.md             # Full story, mechanics & 15-letter design doc
│   ├── ARCHITECTURE.md            # Scene flow diagram, Phaser 4 practices & structure
│   └── screenshots/               # Gameplay screenshots
├── public/
│   └── favicon.svg                # Crimson wax-seal stamp favicon
├── src/
│   ├── main.ts                    # Phaser.Game entry & Vite HMR cleanup
│   ├── config/
│   │   ├── constants.ts           # Tuning, palettes, 7-chapter metadata, event keys
│   │   └── levels.ts              # Data-driven layouts for day5, day4, day3, castle1, castle2 & day1
│   ├── content/
│   │   ├── dialogue.ts            # Cutscenes & character lines
│   │   └── letters.ts             # Milo's letter, Black Santa's scroll & 15 worldwide Wish Letters
│   ├── systems/
│   │   ├── AudioSystem.ts         # Procedural music-box synthesizer & SFX
│   │   ├── LightingHelper.ts      # Safe WebGL lighting/filter wrappers
│   │   ├── SaveSystem.ts          # localStorage save & album tracking
│   │   └── TextureGen.ts          # Procedural storybook canvas textures
│   ├── entities/
│   │   ├── Player.ts              # Milo physics, glide & squash/stretch
│   │   └── WaxSeal.ts             # Boomerang wax seal projectile
│   └── scenes/
│       ├── BootScene.ts           # Preloads 56 pixel PNGs & save hydration
│       ├── TitleScene.ts          # Aurora sky, 7-card Chapter Select, Wish Album
│       ├── BedScene.ts            # Sleeping Milo prologue cutscene
│       ├── GameScene.ts           # Platformer, cottage exit, pier reunion & Black Santa boss
│       ├── SleighScene.ts         # Equator Crossing flight sequence
│       ├── HudScene.ts            # Persistent HUD, Compass, Dialogue & Postcard UI
│       └── EndingScene.ts         # Christmas morning dream wakeup & gift tag
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── LICENSE                        # MIT License
```

For deeper diagrams and engineering details, see [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 🚀 Installation, Setup & Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (tested on Node v26)
- npm v9+

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (hot reload)
npm run dev

# 3. Typecheck and build production bundle into dist/
npm run build

# 4. Preview production build locally
npm run preview
```

### Deployment (GitHub Pages / Vercel / Netlify)
- **GitHub Pages:** Push to `main`, enable **Settings → Pages → Source: GitHub Actions**. The included `.github/workflows/deploy.yml` builds and publishes `dist/` automatically.
- **Vercel / Netlify:** Connect the repository with build command `npm run build` and output directory `dist`.

---

## 📸 Screenshots

![Day 1 — South Pole Citadel (Midnight Sun Mailroom)](docs/screenshots/day1_south_pole.png)

*Additional screenshots of TitleScene, Day 3 Workshop, Day 2 Equator Crossing, and the Ending can be added to `docs/screenshots/` before final submission.*

---

## 🙏 Credits & Resources

- **Engine:** [Phaser 4.3.0](https://phaser.io/) (MIT License)
- **Bundler / Language:** [Vite](https://vite.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Art & Audio:** 56 original 8-bit retro pixel-art PNG assets (custom AI-generated & chroma-keyed hero/NPC/enemy frames unified on pixel grids, paired with hand-crafted tile/prop sprites and procedural `glow_soft` fallback) plus procedural Web Audio API music-box synthesis created specifically for this submission.
- **Cultural References:** Worldwide Christmas postcard vignettes inspired by winter and summer holiday traditions celebrated across 15 cities globally.
- **AI Assistance Disclosure:** Built using AI-assisted coding and design workflows with Phaser 4.3 official agent skills, per competition rules permitting AI tools.

---

## 📄 License

Released under the [MIT License](LICENSE).
