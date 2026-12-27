# System Architecture — *Postmark: South Pole*

## 1. Technology Stack

- **Game Engine:** Phaser **4.3.0** (`Phaser.AUTO` WebGL renderer with automatic Canvas fallback)
- **Language:** TypeScript 5.8 (strict mode enabled)
- **Bundler:** Vite 6.x (configured with `base: './'` for portable static hosting on GitHub Pages, Vercel, or Netlify)
- **Audio:** Zero-dependency procedural **Web Audio API** synthesizer (music-box / celesta loops + Foley SFX)
- **Graphics:** 56 crisp 8-bit pixel-art PNG assets loaded via `BootScene` with `pixelArt: true` + soft procedural `glow_soft` fallback (`TextureGen.ts`) — zero broken external URLs and cohesive North/South palettes

## 2. Scene Lifecycle & Flow

```mermaid
flowchart TD
  Boot["BootScene<br/>Load 56 8-bit pixel PNGs & save"] --> Title["TitleScene<br/>Aurora sky, 7-card Chapter Select, Wish Album"]
  Title --> Bed["BedScene (Prologue)<br/>Dasher warns of Black Santa's attack"]
  Bed --> V["GameScene: day5<br/>Pinepost Village (0 enemies) → Pier Reunion"]
  V --> L1A["GameScene: day4 → day3<br/>North Pole Trail & Black Santa's Scroll"]
  L1A --> L2["SleighScene: day2<br/>Equator Crossing & 180° compass flip"]
  L2 --> C1["GameScene: castle1 → castle2<br/>Black Santa's Outer Gate & Frozen Vault"]
  C1 --> Boss["GameScene: day1<br/>Throne Spire — Black Santa Boss Fight"]
  Boss --> End["EndingScene<br/>Wake up in bed → Gift under tree!"]
  Bed -.->|"parallel overlay"| HUD["HudScene"]
  V -.->|"parallel overlay"| HUD
  L1A -.->|"parallel overlay"| HUD
  L2 -.->|"parallel overlay"| HUD
  C1 -.->|"parallel overlay"| HUD
  Boss -.->|"parallel overlay"| HUD
  End -.->|"parallel overlay"| HUD
```

## 3. Folder Organization

```text
src/
├── main.ts                 # Phaser.Game configuration & Vite HMR disposal
├── vite-env.d.ts           # Vite client types
├── config/
│   ├── constants.ts        # Resolution, physics tuning, events, registry keys, chapter metadata
│   └── levels.ts           # Data-driven geometry, puzzles, props & boss arena configs
├── content/
│   ├── dialogue.ts         # Structured cutscene scripts with speaker roles & portraits
│   └── letters.ts          # Milo's letter, Black Santa's scroll & 15 worldwide Wish Letters
├── systems/
│   ├── AudioSystem.ts      # Procedural Web Audio multi-mood music & SFX engine
│   ├── LightingHelper.ts   # Renderer-guarded Phaser 4 WebGL lights, glows & vignette wrappers
│   ├── SaveSystem.ts       # Fault-tolerant localStorage persistence
│   └── TextureGen.ts       # Fallback glow/utility texture generator
├── entities/
│   ├── Player.ts           # Coyote time, jump buffer, paper-plane glide, unified-canvas frames
│   └── WaxSeal.ts          # Boomerang wax seal projectile & return targeting
└── scenes/
    ├── BootScene.ts        # Asset preloading (56 PNGs) & save hydration
    ├── TitleScene.ts       # Animated sky, 7-card Postcard Chapter Select, Wish Album
    ├── BedScene.ts         # Bedroom prologue cutscene
    ├── GameScene.ts        # Platformer, cottage exit, pier reunion, elves & Black Santa boss
    ├── SleighScene.ts      # Auto-scrolling flight, dynamic sky blend, Equator 180° flip
    ├── HudScene.ts         # Parallel persistent HUD, Dialogue, Flippable Postcard Viewer, Pause
    └── EndingScene.ts      # Christmas morning wakeup, gift tag & stats/credits
```

## 4. Phaser 4.3 Engineering Practices Used

- **Renderer-safe WebGL effects:** Every `lights.enable()`, `setLighting(true)`, `enableFilters()`, `addGlow()`, `addVignette()`, and `addPointLight()` call is guarded by `this.renderer.type === Phaser.WEBGL` inside `LightingHelper.ts` so `Phaser.AUTO` Canvas fallback never throws.
- **v4-native APIs only:** Uses `filters.internal.addGlow(...).setPaddingOverride(null)` (replacing v3 `preFX`), `setTint(c).setTintMode(Phaser.TintModes.MULTIPLY)` (replacing `setTintFill`), `Phaser.Math.Vector2`, `fillLinearGradient` (4.3), SDF rounded rectangles (`setRounded`), and `this.add.particles` (no `ParticleEmitterManager`).
- **Event Hygiene:** Uses typed `Phaser.*Events` constants and explicitly unsubscribes all `this.game.events` and `window` listeners in `Phaser.Scenes.Events.SHUTDOWN` handlers so restarting chapters never leaks duplicate listeners.
- **Single-Source State:** Shared HUD data flows cleanly through `this.registry` (`REGISTRY.*`) and lightweight event signals (`EVENTS.*`).

## 5. Build & Deployment Pipeline

- **Build command:** `npm run build` runs strict `tsc --noEmit` before bundling with Vite into `dist/` with Phaser isolated in a dedicated vendor chunk.
- **CI/CD:** `.github/workflows/deploy.yml` builds and publishes `dist/` automatically to GitHub Pages on pushes to `main`.
- **Portable asset paths:** `vite.config.ts` sets `base: './'`, allowing the exact same build output to run under root domains (Vercel/Netlify) or repository subpaths (GitHub Pages).
