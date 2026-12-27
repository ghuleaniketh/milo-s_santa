export interface DialogueLine {
  speaker: string;
  role: string;
  portrait: 'milo' | 'dasher' | 'elf' | 'santa' | 'black_santa' | 'narrator';
  text: string;
  accent: string;
}

export const DIALOGUE_SCRIPTS: Record<string, DialogueLine[]> = {
  north_pole_calm: [
    {
      speaker: 'Narrator',
      role: 'North Pole · 5 Days Before Christmas',
      portrait: 'narrator',
      text: 'Deep inside the North Pole Workshop, warm lanterns glowed over stacks of crimson wish letters and golden toys…',
      accent: '#ffcf70'
    },
    {
      speaker: 'Santa',
      role: 'Sorting Wish Letters',
      portrait: 'santa',
      text: 'Ho ho ho! Every wish letter from Pinepost Village to Cape Town is almost packed — especially young Milo’s letter!',
      accent: '#e04f5f'
    },
    {
      speaker: 'Tinsel',
      role: 'Workshop Elf',
      portrait: 'elf',
      text: 'Wait, Santa! Did you hear thunder? The northern sky just turned pitch-violet!',
      accent: '#57b887'
    }
  ],
  north_pole_attack: [
    {
      speaker: 'Black Santa',
      role: 'Storming the Workshop!',
      portrait: 'black_santa',
      text: 'ENOUGH CHEER! NO GIFTS! NO LETTERS! TONIGHT I CLAIM THE NORTH POLE AND EXTINGUISH CHRISTMAS FOREVER!',
      accent: '#bc82f2'
    },
    {
      speaker: 'Santa',
      role: 'Shielding the Workshop',
      portrait: 'santa',
      text: 'Stop right there, Black Santa! You cannot steal the joy of children around the world!',
      accent: '#e04f5f'
    }
  ],
  north_pole_escape: [
    {
      speaker: 'Santa',
      role: 'Holding Back the Attack',
      portrait: 'santa',
      text: 'Dasher! Tinsel! Don’t look back — I’ll hold him off as long as I can!',
      accent: '#e04f5f'
    },
    {
      speaker: 'Santa',
      role: 'Urgent Plea',
      portrait: 'santa',
      text: 'Fly straight to Pinepost Village and CALL MILO! He’s our bravest little courier — tell him what happened and bring him back here!',
      accent: '#ffcf70'
    },
    {
      speaker: 'Tinsel',
      role: 'Wrapped in Velvet Ribbon',
      portrait: 'elf',
      text: 'B-but Santa—! Hold on! We’ll bring Milo back right away!',
      accent: '#57b887'
    },
    {
      speaker: 'Dasher',
      role: 'Leaping Into the Blizzard',
      portrait: 'dasher',
      text: 'Hold the workshop, Santa! We’re going to get Milo!',
      accent: '#d98a4b'
    }
  ],
  travel_to_milo: [
    {
      speaker: 'Narrator',
      role: 'North Pole → Pinepost Village',
      portrait: 'narrator',
      text: 'Through swirling snowstorms and starlit pines, Dasher and ribbon-tied Tinsel raced south toward Milo’s cozy village…',
      accent: '#4be3c1'
    },
    {
      speaker: 'Tinsel',
      role: 'Spotting Milo’s House',
      portrait: 'elf',
      text: 'Look ahead, Dasher — that warm lantern! That’s Milo’s cottage! Fly straight to his window and wake him up!',
      accent: '#ffcf70'
    }
  ],
  prologue_sleep: [
    {
      speaker: 'Narrator',
      role: 'Christmas Eve Night',
      portrait: 'narrator',
      text: 'Outside Milo’s window, snow drifted softly over Pinepost Village. Milo slept soundly beneath his red patchwork quilt…',
      accent: '#ffcf70'
    },
    {
      speaker: 'Dasher',
      role: 'Bursting In — Out of Breath!',
      portrait: 'dasher',
      text: '*JINGLE! JINGLE!* MILO! Wake up! The North Pole is in trouble — **Black Santa attacked us!**',
      accent: '#d98a4b'
    },
    {
      speaker: 'Milo',
      role: 'Jumping Out of Bed',
      portrait: 'milo',
      text: 'Dasher?! Black Santa attacked the North Pole?! What happened to Santa and the elves?!',
      accent: '#e04f5f'
    },
    {
      speaker: 'Dasher',
      role: 'Santa’s Lead Reindeer',
      portrait: 'dasher',
      text: 'Santa is still fighting to hold the workshop, but Black Santa sealed off the roads! One elf and I barely escaped — tied up in his velvet ribbon!',
      accent: '#d98a4b'
    },
    {
      speaker: 'Milo',
      role: 'Grabbing the Crimson Mailbag',
      portrait: 'milo',
      text: 'I’m coming right now! Let me step outside and cross the storm ridge to meet you and the elf at the pier!',
      accent: '#e04f5f'
    }
  ],
  day5_intro: [
    {
      speaker: 'Milo',
      role: 'Pinepost Village · Obstacle Run',
      portrait: 'milo',
      text: 'Brr! The snow bridges are broken and the wind is fierce tonight — I’ll need sharp jumps, Paper-Plane Glides (hold SPACE), and my Wax Seal (J / Click)!',
      accent: '#ffcf70'
    }
  ],
  day5_outro: [
    {
      speaker: 'Dasher',
      role: 'Waiting at the Polar Pier',
      portrait: 'dasher',
      text: 'MILO! You actually cleared the whole frozen village ridge! Tinsel escaped with me — still wrapped in Black Santa’s ribbon!',
      accent: '#d98a4b'
    },
    {
      speaker: 'Tinsel',
      role: 'Escaped Workshop Elf',
      portrait: 'elf',
      text: '*Mmf!* Thank the stars you’re here! Hold still — snip that ribbon and let’s fly before Black Santa ruins everything!',
      accent: '#57b887'
    },
    {
      speaker: 'Milo',
      role: 'Ready for Adventure',
      portrait: 'milo',
      text: 'Take me to the North Pole, Dasher! We’re going to save Santa together!',
      accent: '#e04f5f'
    }
  ],
  day4_intro: [
    {
      speaker: 'Dasher',
      role: 'Level 1A · Road to the North Pole',
      portrait: 'dasher',
      text: 'The North Pole is just past these Aurora Woods! Hold SPACE in mid-air to glide on a paper plane, and press J (or Click) to toss your Wax Seal!',
      accent: '#4be3c1'
    },
    {
      speaker: 'Milo',
      role: 'Courier Hero',
      portrait: 'milo',
      text: 'Look — stolen wish letters are scattered along the snow! And I’ll ring those frozen post-bells to clear the gates!',
      accent: '#e04f5f'
    }
  ],
  day3_intro: [
    {
      speaker: 'Tinsel',
      role: 'Level 1B · North Pole Workshop',
      portrait: 'elf',
      text: 'Milo! A dark cloaked figure — the *BLACK SANTA* — swept in through the chimney, tied us up in velvet ribbons, and took EVERY gift!',
      accent: '#57b887'
    },
    {
      speaker: 'Milo',
      role: 'Courier Hero',
      portrait: 'milo',
      text: 'Black Santa?! I’ll cut your ribbons with my Wax Seal and check Santa’s desk — maybe he left a message behind!',
      accent: '#e04f5f'
    }
  ],
  day3_weapon_handoff: [
    {
      speaker: 'Tinsel',
      role: 'Beside Santa’s Desk',
      portrait: 'elf',
      text: 'Milo, wait! You can’t face Black Santa empty-handed — he blocks ordinary mail with dark coal magic!',
      accent: '#57b887'
    },
    {
      speaker: 'Tinsel',
      role: 'Granting the Starlight Wax Seal',
      portrait: 'elf',
      text: 'Take Santa’s **Starlight Wax Seal**! Press **J / Z / Click** to fire star-charged seals and **bounce Black Santa’s coal orbs straight back at him**!',
      accent: '#ffcf70'
    },
    {
      speaker: 'Milo',
      role: 'Weapon Equipped!',
      portrait: 'milo',
      text: 'Whoa — it’s glowing with North Pole starlight! Let’s read Black Santa’s scroll on the table and take off in the sleigh!',
      accent: '#e04f5f'
    }
  ],
  day3_twist: [
    {
      speaker: 'Milo',
      role: 'Reading Black Santa’s Scroll',
      portrait: 'milo',
      text: 'He left a message right on Santa’s desk! "Santa is with me… I will ruin everyone’s Christmas! Come to the SOUTH POLE if you dare!"',
      accent: '#bc82f2'
    },
    {
      speaker: 'Dasher',
      role: 'Ready at the Sleigh',
      portrait: 'dasher',
      text: 'All the way at the South Pole?! Hop in the cart, Milo — we’re taking off into the night sky right now!',
      accent: '#d98a4b'
    }
  ],
  day2_intro: [
    {
      speaker: 'Dasher',
      role: 'Level 2 · Flight to the South Pole',
      portrait: 'dasher',
      text: 'Steer with W/S or UP/DOWN, tap SPACE for a starlight boost, and fire your new Wax Seal (J/Click) to shatter storm clouds!',
      accent: '#ffd166'
    }
  ],
  day2_equator: [
    {
      speaker: 'Milo',
      role: 'Crossing Latitude 0°',
      portrait: 'milo',
      text: 'My brass compass just flipped straight to SOUTH! Hold tight — the storms are getting fiercer ahead!',
      accent: '#bc82f2'
    }
  ],
  day2_sky_boss_intro: [
    {
      speaker: 'Dasher',
      role: 'South Pole Skyway Ambush!',
      portrait: 'dasher',
      text: 'Watch out, Milo! Black Santa’s **Storm Sentinel** is blocking our landing! Blast it with **J / Z / Click** and dodge its coal lightning!',
      accent: '#bc82f2'
    }
  ],
  day2_south_pole_arrival: [
    {
      speaker: 'Dasher',
      role: 'Touching Down at the South Pole',
      portrait: 'dasher',
      text: 'We broke through! Look ahead, Milo — Black Santa’s Castle! You have to defeat Black Santa and bring our Santa back… for all the children’s happiness!',
      accent: '#d98a4b'
    },
    {
      speaker: 'Milo',
      role: 'Ready to Save Christmas',
      portrait: 'milo',
      text: 'For every child’s smile on Christmas morning — I won’t fail, Dasher! Let’s save Santa!',
      accent: '#e04f5f'
    }
  ],
  castle1_intro: [
    {
      speaker: 'Milo',
      role: 'Castle Stage 1 · Outer Shadow Gate',
      portrait: 'milo',
      text: 'So this is Black Santa’s Castle… Obsidian walls, icy moats, and patrolling guards! Time to sneak inside and reach the main vault!',
      accent: '#bc82f2'
    }
  ],
  castle2_intro: [
    {
      speaker: 'Milo',
      role: 'Castle Stage 2 · Frozen Vault Hall',
      portrait: 'milo',
      text: 'Whoa — moving vault belts stacked with stolen letters! Just ring the two golden post-bells and the Throne Spire lies right ahead!',
      accent: '#7ec8f2'
    }
  ],
  day1_intro: [
    {
      speaker: 'Milo',
      role: 'Final Stage · Throne Spire',
      portrait: 'milo',
      text: 'There’s the Throne Room right ahead — and I can hear Santa! One last push, Dasher!',
      accent: '#ff8e72'
    }
  ],
  boss_intro: [
    {
      speaker: 'Black Santa',
      role: 'Lord of Ruined Christmas',
      portrait: 'black_santa',
      text: 'Milo… you’re finally here!',
      accent: '#bc82f2'
    },
    {
      speaker: 'Milo',
      role: 'Courier Hero',
      portrait: 'milo',
      text: 'Black Santa! Let Santa go — and give back every child’s wish letters!',
      accent: '#e04f5f'
    },
    {
      speaker: 'Black Santa',
      role: 'Drawing Dark Coal Magic',
      portrait: 'black_santa',
      text: 'NEVER! No bells! No gifts! No letters! You crossed the Equator for nothing — my Throne Spire is your end!',
      accent: '#bc82f2'
    },
    {
      speaker: 'Santa',
      role: 'Atop the Throne Dais',
      portrait: 'santa',
      text: 'Ho ho — Milo! Use the Starlight Wax Seal (**J / Click**) and the high bridge to bounce his dark coal orbs right back at him!',
      accent: '#e04f5f'
    }
  ],
  boss_phase2: [
    {
      speaker: 'Black Santa',
      role: 'Furious & Shadow-Charged',
      portrait: 'black_santa',
      text: 'IMPOSSIBLE! How dare a mere paper-plane kid deflect my shadow magic?! FACE DOUBLE MIDNIGHT COAL!',
      accent: '#bc82f2'
    }
  ],
  boss_death_cinematic: [
    {
      speaker: 'Black Santa',
      role: 'Shattering Into Snowflakes',
      portrait: 'black_santa',
      text: 'NOOOO!! Milo… I will be back!!',
      accent: '#bc82f2'
    }
  ],
  boss_victory: [
    {
      speaker: 'Santa',
      role: 'Free At Last!',
      portrait: 'santa',
      text: 'HO HO HO! The sack is open — every single gift and wish letter is safe! You saved Christmas, Milo! Come on, Dasher — let’s get this hero home before sunrise!',
      accent: '#e04f5f'
    }
  ],
  ending_santa_thanks: [
    {
      speaker: 'Santa',
      role: 'Inside the Pure White Light',
      portrait: 'santa',
      text: 'Milo… you did it! You defeated Black Santa, rescued every wish letter, and saved Christmas for children everywhere!',
      accent: '#e04f5f'
    },
    {
      speaker: 'Santa',
      role: 'Thanking Milo',
      portrait: 'santa',
      text: 'Thank you from the bottom of my heart, brave little courier. Now close your eyes and rest… Christmas morning is waiting for you.',
      accent: '#ffcf70'
    }
  ],
  ending_farewell: [
    {
      speaker: 'Santa',
      role: 'North Pole · Peace Restored',
      portrait: 'santa',
      text: 'Sweet dreams, Milo… Merry Christmas to our bravest hero!',
      accent: '#ffcf70'
    }
  ],
  ending_found_letter: [
    {
      speaker: 'Milo',
      role: 'Opening the Crimson Gift',
      portrait: 'milo',
      text: 'Whoa!! Look what’s inside the gift box — a glowing thank-you letter sealed with Santa’s golden postmark!',
      accent: '#ffcf70'
    }
  ],
  ending_wakeup: [
    {
      speaker: 'Milo',
      role: 'Christmas Morning',
      portrait: 'milo',
      text: '…*yawn*… Wait a second! My bedroom?! The warm quilt… morning snow outside! Was Black Santa… and the South Pole castle… ALL just a dream?',
      accent: '#ffcf70'
    },
    {
      speaker: 'Milo',
      role: 'Spotting Something Under the Tree!',
      portrait: 'milo',
      text: 'Wait… what’s that glowing crimson gift box sitting under my Christmas tree?! There’s a golden wax-seal tag attached to it!',
      accent: '#e04f5f'
    }
  ]
};
