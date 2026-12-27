export interface LetterEntry {
  id: string;
  sender: string;
  city: string;
  tradition: string;
  stampText: string;
  stampColor: string;
  title: string;
  body: string;
  backNote?: string;
  isClue?: boolean;
  isBossLetter?: boolean;
}

export const MILO_LETTER: LetterEntry = {
  id: 'MILO',
  sender: 'Milo',
  city: 'Pinepost Village',
  tradition: 'Paper Postmark Letters',
  stampText: 'FAVORITE PEN PAL',
  stampColor: '#c83546',
  title: 'Dear Santa,',
  body:
    'Thank you for the wooden compass last winter! This year I don’t need a giant sled or fancy drum. Just tell me if the snow tastes like peppermint up north, and save one extra bell for Dasher.\n\nYour friend always,\nMilo',
  backNote: 'Folded with extra care and sealed with warm cinnamon wax.'
};

export const RANSOM_LETTER: LetterEntry = {
  id: 'RANSOM',
  sender: 'Black Santa',
  city: 'Black Santa’s Castle · South Pole',
  tradition: 'Dark Warning Scroll',
  stampText: 'RUIN CHRISTMAS',
  stampColor: '#4c2673',
  title: 'WARNING — FROM BLACK SANTA',
  body:
    'So you made it to the North Pole, little courier… Too late!\n\nSanta is with me, and EVERY gift and wish letter now sits locked inside my Castle! My goal is simple: ruin everyone’s Christmas forever.\n\nIf you dare try to save him, come to the SOUTH POLE!\n\n— Black Santa',
  backNote: 'SEAL INSPECTION: A cracked obsidian snowflake glowing faint violet. Written in icy ink underneath: "South Pole Castle — Throne Spire."',
  isClue: true
};

export const GIFT_TAG_LETTER: LetterEntry = {
  id: 'GIFT_TAG',
  sender: 'Santa & Dasher',
  city: 'North Pole Workshop',
  tradition: 'Christmas Morning Surprise',
  stampText: 'FROM SANTA ★',
  stampColor: '#c83546',
  title: 'Dear Milo,',
  body:
    'Merry Christmas, my bravest pen pal! Thank you for keeping hope bright — whether across the two poles or right inside your dreams.\n\nSave one extra bell for Dasher… and check inside the box!\n\nWith cocoa & cheers,\nSanta Claus',
  backNote: 'A tiny golden postmark glimmers on the ribbon — identical to the Crimson Wax Seal Milo carried in his dream.'
};

export const WISH_LETTERS: Record<string, LetterEntry> = {
  L01: {
    id: 'L01',
    sender: 'Ananya',
    city: 'Kochi, India',
    tradition: 'Star Lanterns & Plum Cake',
    stampText: 'AIRMAIL · IN',
    stampColor: '#d96b27',
    title: 'Paper Star in the Window',
    body: 'Dear Santa, we hung a giant red-and-gold paper star on the porch tonight and baked spiced plum cake. If you visit our warm coast, leave the heavy coat on the sleigh!'
  },
  L02: {
    id: 'L02',
    sender: 'Mateo',
    city: 'Oaxaca, Mexico',
    tradition: 'Las Posadas & Piñata',
    stampText: 'AIRMAIL · MX',
    stampColor: '#1f7a5c',
    title: 'Lantern Walk',
    body: 'Dear Santa, our whole street sang from door to door carrying little paper lanterns. My wish is extra chalk so Abuela and I can draw snowflakes on the plaza stones.'
  },
  L03: {
    id: 'L03',
    sender: 'Freya',
    city: 'Tromsø, Norway',
    tradition: 'Polar-Night Candles',
    stampText: 'AIRMAIL · NO',
    stampColor: '#28527a',
    title: 'Keeping the Sun Safe',
    body: 'Dear Santa, the sun is asleep behind the fjords right now, so we lit seven window candles and left warm gingerbread outside. Say hello to the reindeer!'
  },
  L04: {
    id: 'L04',
    sender: 'Haruto',
    city: 'Sapporo, Japan',
    tradition: 'Strawberry Shortcake',
    stampText: 'AIRMAIL · JP',
    stampColor: '#c83546',
    title: 'Snow Festival Lanterns',
    body: 'Dear Santa, we carved tiny ice lanterns outside our door and saved the fluffiest slice of strawberry shortcake on the table for you.'
  },
  L05: {
    id: 'L05',
    sender: 'Zuri',
    city: 'Nairobi, Kenya',
    tradition: 'Choir Carols & Feast',
    stampText: 'AIRMAIL · KE',
    stampColor: '#2b7a3d',
    title: 'Songs Under Warm Stars',
    body: 'Dear Santa, our cousins practiced three-part carols all week! We don’t have snow here, so I painted a white cypress tree on a postcard for your wall.'
  },
  L06: {
    id: 'L06',
    sender: 'Liam',
    city: 'Dublin, Ireland',
    tradition: 'Window Candle Welcome',
    stampText: 'AIRMAIL · IE',
    stampColor: '#1e6b52',
    title: 'Light in the Fog',
    body: 'Dear Santa, Mom says a single candle in the window tells tired travelers they are welcome inside. I left a carrot right beside it for Dasher.'
  },
  L07: {
    id: 'L07',
    sender: 'Sofia',
    city: 'Rio, Brazil',
    tradition: 'Summer Lights & Panettone',
    stampText: 'AIRMAIL · BR',
    stampColor: '#d9a441',
    title: 'Flip-Flop Christmas',
    body: 'Dear Santa, it is sunny and warm down here! The lagoon tree sparkles like fireflies. Could you ask the elves if reindeer like chilled mango juice?'
  },
  L08: {
    id: 'L08',
    sender: 'Yuna',
    city: 'Seoul, South Korea',
    tradition: 'Winter Scarves & Cake',
    stampText: 'AIRMAIL · KR',
    stampColor: '#3d5a80',
    title: 'Two Knitted Mittens',
    body: 'Dear Santa, I knitted crooked red mittens for my little brother. One thumb is huge, so please pack an extra roll of ribbon for wrapping!'
  },
  L09: {
    id: 'L09',
    sender: 'Callum',
    city: 'Reykjavík, Iceland',
    tradition: '13 Yule Lads & Bread',
    stampText: 'AIRMAIL · IS',
    stampColor: '#2e6f7e',
    title: 'Window Boot Check',
    body: 'Dear Santa, the Yule Lads keep sneaking into the pantry for flat bread! I promise I kept my boot tidy on the sill. Did you misplace your mail keys?'
  },
  L10: {
    id: 'L10',
    sender: 'Tama',
    city: 'Auckland, NZ',
    tradition: 'Pōhutukawa Blooms',
    stampText: 'AIRMAIL · NZ',
    stampColor: '#b9384a',
    title: 'Red Summer Trees',
    body: 'Dear Santa, our Christmas tree is outside in full red bloom while cicadas sing! We’re having a beach picnic — stop by when the sun sets at nine!'
  },
  L11: {
    id: 'L11',
    sender: 'Chloe',
    city: 'Sydney, Australia',
    tradition: 'Beach Morning Carols',
    stampText: 'AIRMAIL · AU',
    stampColor: '#1f7a9c',
    title: 'Sunscreen for Rudolph',
    body: 'Dear Santa, please pack sunscreen for your nose and extra cold water! Everyone wears Santa hats with board shorts down here in December.'
  },
  L12: {
    id: 'L12',
    sender: 'Amina',
    city: 'Zanzibar, Tanzania',
    tradition: 'Spiced Pilau & Sharing',
    stampText: 'AIRMAIL · TZ',
    stampColor: '#a44a3f',
    title: 'Ocean Breeze Wishes',
    body: 'Dear Santa, the air smells like cloves and cinnamon today. My wish is for every boat captain along the reef to have a calm breeze home for dinner.'
  },
  L13: {
    id: 'L13',
    sender: 'Kofi',
    city: 'Accra, Ghana',
    tradition: 'Drum Carols & Dancing',
    stampText: 'AIRMAIL · GH',
    stampColor: '#c87d28',
    title: 'Rhythm of the Bells',
    body: 'Dear Santa, we play drums right alongside the church bells until our hands buzz! Sleigh bells and talking drums sound great together.'
  },
  L14: {
    id: 'L14',
    sender: 'Elena',
    city: 'Buenos Aires, AR',
    tradition: 'Midnight Lantern Toast',
    stampText: 'AIRMAIL · AR',
    stampColor: '#4180b5',
    title: 'Southern Stars',
    body: 'Dear Santa, our table is pulled out into the warm courtyard under the Southern Cross. Every wish drifts up like a tiny glowing cloud.'
  },
  L15: {
    id: 'L15',
    sender: 'Nia',
    city: 'Cape Town, South Africa',
    tradition: 'Summer Lanterns & Song',
    stampText: 'STOLEN · #15',
    stampColor: '#1f7a5c',
    title: 'Christmas Under Table Mountain',
    body: 'Dear Santa, the ocean breeze is warm and we sang carols under the stars with our whole neighborhood. Please keep every stolen wish safe so kids everywhere wake up smiling!',
    backNote: 'Recovered directly from Black Santa’s chained sack in the Throne Spire!',
    isBossLetter: true
  }
};

export const ALL_WISH_IDS = Object.keys(WISH_LETTERS);
