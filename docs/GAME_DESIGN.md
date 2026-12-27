# Game Design Document — *Postmark: South Pole*

## 1. Concept & Festival Theme

- **Festival:** Christmas (with a global celebration lens spanning 15 countries/cities and both hemispheres)
- **Genre:** 2D Side-Scrolling Action-Adventure Platformer + Sleigh Flight Sequence + 2-Phase Castle Boss
- **Tone:** Cozy storybook adventure — heartwarming opening, playful villain confrontation, and a magical "was it all a dream?" Christmas morning ending
- **Target Completion Time:** ~30–35 minutes exploring all 15 stolen Wish Letters (plus **Postcard Chapter Select** to jump to any stage)

## 2. Full Story Arc

1. **Prologue — Milo’s Bedroom (`BedScene`):** Milo sleeps soundly in his cozy bed beneath a red patchwork quilt as snow drifts outside the frosty window. **Dasher** bursts in with jingling bells and wakes him up: **Black Santa attacked the North Pole!** Santa is still holding the workshop, and Dasher plus one ribbon-tied elf (Tinsel) barely escaped!
2. **Village Opening (`day5` · *Storm Over Pinepost*):** Milo steps out of his cozy cottage into a **zero-enemy obstacle gauntlet** featuring tight broken rooftops, a wide Paper-Plane Glide drop, headwind canyon pillars, a mail-spring vault, and dual bell-gates. At the Polar Pier, **Dasher and ribbon-tied Tinsel** wait together — Milo snips Tinsel free and declares: *“Take me to the North Pole, Dasher! We’re going to save Santa together!”*
3. **Level 1A — Road to the North Pole (`day4` · *Whispering Auroras*):** Milo grabs his Crimson Mailbag and travels north across aurora-lit pine ridges, cold gale zones, frozen post-bells, and snow-sprites while recovering scattered wish letters.
4. **Level 1B — North Pole Workshop (`day3` · *Empty Toy Depot*):** The workshop elves are politely tied up in red velvet gift ribbons! Freeing them with the Wax Seal (or `E`) gives `+1 ♥` and Black Santa clues. On Santa’s mahogany desk sits **Black Santa’s Warning Scroll**: *“Santa is with me! My goal is to ruin everyone’s Christmas. If you dare save him, come to the South Pole!”*
5. **Level 2 — Flight to the South Pole (`day2` · *Equator Crossing*):** Riding Dasher’s reserve sleigh, Milo dodges storm clouds, flies through airmail rings, recovers sky-scattered letters, and watches the **brass compass flip 180° (`N → S`)** crossing Latitude 0° toward the dark spires of the South Pole!
6. **Level 3 — Black Santa’s Castle (3 Stages!):**
   - **Castle 1 (`castle1` · *Outer Shadow Gate*):** Obsidian walls, icy barriers, bouncing mail-springs, and patrolling guards.
   - **Castle 2 (`castle2` · *Frozen Vault Hall*):** Moving conveyor belts stacked with stolen gift sacks, dual bell-gates, and vault patrols.
   - **Boss — Throne Spire (`day1` · *Black Santa Showdown*):** Santa sits behind the chained sack of stolen gifts and letters! Milo battles **Black Santa** in a **2-phase showdown**, tossing his **Crimson Wax Seal** and deflecting Black Santa’s dark violet coal orbs right back until the sack bursts open and Black Santa dissolves into snowflakes!
7. **Ending — Christmas Morning (`EndingScene`):** Milo wakes right back up in his own cozy sunlit bed! Smiling, relieved it was all a dream… he spots a gleaming **crimson-and-gold gift box** beneath the Christmas tree tagged with a **golden postmark**: *“Thank you for saving Christmas in your dreams… or maybe it wasn’t just a dream! — Santa & Dasher.”*

## 3. Core Mechanics — *The Crimson Mailbag*

| Action | Input | Purpose |
|---|---|---|
| Move | `A`/`D` or `←`/`→` | Crisp movement with coyote time & jump buffering |
| Jump / Glide | `Space` / `W` / `↑` (hold in air) | Variable jump + **Paper-Plane Glide** |
| Wax Seal Toss | `J` / `Z` / Left Click | Rings post-bells, snips elf ribbons, stuns patrols, clears storm clouds, deflects Black Santa’s coal orbs |
| Read & Flip Letter | `E` (close), `F` (inspect seal back) | Freezes the hero & world cleanly while reading postcards |
| Sleigh Boost (Level 2) | `Space` | Starlight burst during the South Pole flight |

## 4. The 15 Stolen Worldwide Wish Letters

Real Christmas traditions celebrated across 15 cities worldwide:
- **Castle 1:** Ananya (Kochi, India), Mateo (Oaxaca, Mexico), Freya (Tromsø, Norway)
- **Level 1A:** Haruto (Sapporo, Japan), Zuri (Nairobi, Kenya), Liam (Dublin, Ireland)
- **Level 1B:** Sofia (Rio, Brazil), Yuna (Seoul, South Korea), Callum (Reykjavík, Iceland)
- **Level 2:** Tama (Auckland, New Zealand), Chloe (Sydney, Australia), Amina (Zanzibar, Tanzania)
- **Castle 2 & Boss:** Kofi (Accra, Ghana), Elena (Buenos Aires, Argentina), Nia (Cape Town, South Africa — recovered from Black Santa’s chained sack!)
