# 🎄✉️ Postmark: South Pole

> *"Deep inside the North Pole Workshop, warm lanterns glowed over stacks of wish letters… until **Black Santa** struck with midnight lightning, chained the gift sack, and sealed the roads. Dasher and ribbon-tied Tinsel raced through the blizzard to wake **Milo** — and only one brave little courier can cross both poles and save Christmas!"*

A cozy, story-driven **8-Bit Retro Pixel-Art 2D Christmas Action-Adventure** built solo for the **SRM University-AP Unstop Igniters Club — Round 2 Festival-Based Game Development Challenge**.

---

## 🎮 Play Now

| | Link |
|---|---|
| **🕹️ Live Game (Desktop & Mobile)** | **https://ghuleaniketh.github.io/milo-s_santa/** |
| **📦 Public GitHub Repository** | **https://github.com/ghuleaniketh/milo-s_santa** |

> [!TIP]
> Jump straight into **PLAY STORY MODE** for the full cinematic journey, or open **POSTCARD CHAPTER SELECT** on the Title Screen (with live mini-maps!) to preview any cutscene, level, or boss fight, and browse all **15 Worldwide Wish Letters** in the **Wish Album**.

---

## 📸 Screenshots — Desktop & Mobile

### 🖥️ Desktop (`1280 × 720`)

| Title Screen & Dual-Pole Panorama | North Pole Attack Cinematic |
|---|---|
| ![Title Screen](docs/screenshots/title_desktop.png) | ![North Pole Opening Cinematic](docs/screenshots/intro_north_pole.png) |

| Storm Over Pinepost (`day5`) | Black Santa Boss Fight (`day1`) |
|---|---|
| ![Pinepost Village Gameplay](docs/screenshots/gameplay_village.png) | ![Black Santa Throne Spire](docs/screenshots/boss_throne_spire.png) |

### 🌅 Finale & 📱 Mobile Landscape (`844 × 390`)

| Christmas Morning Ending (`EndingScene`) | Responsive Mobile Landscape Mode |
|---|---|
| ![Christmas Morning Ending](docs/screenshots/ending_morning.png) | ![Mobile Landscape Gameplay](docs/screenshots/mobile_landscape.png) |

---

## 📜 The Story Postcards

1. **🎬 Opening — North Pole Workshop (`NorthPoleIntroScene`):**
   - Santa, Dasher, and Tinsel are packing wish letters when **Black Santa** bursts in with dark violet lightning, binds Tinsel in velvet ribbon, and chains the giant gift sack. Santa holds the hall and sends Dasher & Tinsel to call **Milo**.
2. **🦌 Journey & Bedroom Prologue (`TravelToMiloScene` → `BedScene`):**
   - Dasher and Tinsel race across the starlit blizzard to Pinepost Village and wake sleeping Milo beneath his red patchwork quilt.
3. **🏡 Village Gauntlet — *Storm Over Pinepost* (`day5`):**
   - Milo steps out of his cottage into a **zero-enemy obstacle run** (broken rooftops, wide Paper-Plane Glides, Cold Gale canyons, spring vaults, dual bell-gates) to free Tinsel at the pier: *"Take me to the North Pole, Dasher! We’re going to save Santa together!"*
4. **❄️ Level 1 — North Pole (`day4` → `day3`):**
   - Brave *Whispering Auroras* and the *North Pole Workshop*, rescue tied elves for `+1 ♥` and clues, receive the **Starlight Wax Seal** from Tinsel at Santa’s desk, read **Black Santa’s Warning Scroll**, and launch into the sky aboard Dasher’s sleigh!
5. **🛷 Level 2 — *Flight to the South Pole* (`day2`):**
   - Soar south for 60 seconds, watch the **Christmas Ornament Compass flip 180° (`N → S`)** at the Equator, and defeat Black Santa’s **Storm Sentinel** sky boss before landing at the South Pole.
6. **🏰 Level 3 — *Black Santa’s Castle* (`castle1` → `castle2` → `day1`):**
   - Breach the *Outer Shadow Gate* and *Frozen Vault Hall*, then duel **Black Santa** in the multi-tier *Throne Spire* — deflect his dark coal orbs until he shatters into snowflakes (*"NOOOO!! Milo… I will be back!!"*).
7. **🎁 Ending — *Christmas Morning* (`EndingScene`):**
   - Everything fades to pure white light as Santa thanks Milo. Milo slowly blinks awake in his sunlit bedroom realizing it was a dream — then walks to the Christmas tree, opens a glowing crimson gift box, and reads Santa’s thank-you letter (*"To Dear Milo… From Your Lovely Santa, Always be happy, Milo!"*).

---

## ✨ Key Features & Controls

- **Paper-Plane Glide:** Hold `Space` (or `JUMP` on mobile) in mid-air to glide across wide polar gaps.
- **Boomerang Wax Seal:** Press `J` / `Z` / **Click** (or `SEAL` on mobile) to ring frozen post-bells, open snow/ribbon gates, rescue elves, stun patrols (`RETURNED!`), clear storm clouds, and deflect Black Santa’s dark coal orbs.
- **4-Heart Challenge (No Mid-Level Revival):** Start with `4` hearts; falling to `0` triggers **OUT OF HEARTS!** (retry stage cleanly), and clearing each level rewards **`+1 ♥`**.
- **Full Mobile Support:** Responsive full-viewport layout, portrait-mode **Rotate to Landscape** prompt, auto-fullscreen on touch, and live **`S / M / L / XL` Touch Pad Size** customization in the Pause Menu & Title Screen.
- **15 Worldwide Wish Letters:** Real holiday traditions across **India, Mexico, Norway, Japan, Kenya, Ireland, Brazil, South Korea, Iceland, New Zealand, Australia, Tanzania, Ghana, Argentina, and South Africa**.

| Action | Desktop | Mobile Touch |
|---|---|---|
| Move / Steer | `A` / `D` or `←` / `→` (`W`/`S` in Sleigh) | On-screen `LEFT` / `RIGHT` / `UP` / `DN` |
| Jump / Glide / Sleigh Boost | `Space` / `W` / `↑` | `JUMP` button (hold in air to glide) |
| Throw Wax Seal | `J` / `Z` / Left Click | `SEAL` button |
| Read / Flip Letter | `E` (close), `F` (inspect seal) | Tap card buttons |
| Pause / Pad Size / Fullscreen | `Esc` / `MENU` | `MENU` button (`TOUCH PAD: S/M/L/XL`, `⛶ FULL`) |

---

## 🏗️ Project Structure

```text
game/
├── .github/workflows/deploy.yml   # Automated GitHub Pages CI/CD
├── docs/
│   ├── GAME_DESIGN.md             # Story arc, mechanics & 15-letter lore
│   ├── ARCHITECTURE.md            # Scene lifecycle & Phaser 4 engineering notes
│   └── screenshots/               # Desktop & mobile gameplay captures
├── public/
│   ├── assets/                    # 70+ 8-bit pixel-art PNG sprites, backdrops & UI icons
│   ├── fonts/SuperPixel.ttf       # Retro pixel display font
│   └── favicon.svg                # Crimson wax-seal favicon
└── src/
    ├── main.ts                    # Phaser 4.3 config, multi-touch & dynamic viewport
    ├── config/                    # constants.ts, levels.ts
    ├── content/                   # dialogue.ts, letters.ts
    ├── entities/                  # Player.ts, WaxSeal.ts
    ├── systems/                   # AudioSystem.ts, LightingHelper.ts, SaveSystem.ts, TextureGen.ts
    └── scenes/                    # Boot, Title, NorthPoleIntro, TravelToMilo, Bed, Game, Sleigh, Hud, Ending
```

---

## 🚀 Running Locally

```bash
npm install      # Install dependencies
npm run dev      # Start local Vite dev server
npm run build    # Strict TypeScript check + production build into dist/
npm run preview  # Preview production build locally
```

---

## 🛠️ Technology Stack

- **Game Engine:** [Phaser 4.3.0](https://phaser.io/) (`Phaser.AUTO` WebGL + Canvas fallback, Arcade Physics, WebGL Lighting, Particle Emitters, Linear Gradients, SDF Shapes)
- **Language:** TypeScript 5.8 (`strict: true`)
- **Build & Bundling:** Vite 6.x (`base: './'` for portable static hosting)
- **Audio:** Zero-dependency **Web Audio API** procedural synthesizer (10 dynamic music moods + custom Foley SFX)
- **Pixel Art & Typography:** 70+ crisp 8-bit pixel-art PNGs (`pixelArt: true`, `#14101c` outline) + `SuperPixel` display font
- **Persistence:** Browser `localStorage` (wish album, completed chapters, time, mute & touch-pad size)
- **Hosting & CI/CD:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

---

## 📄 License

Released under the [MIT License](LICENSE).
