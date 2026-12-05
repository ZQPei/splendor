// Official 2014 Space Cowboys Splendor + Cities of Splendor Expansion Data
// 90 Base Cards + 30 Orient Cards + 10 Nobles + 14 Cities + 5 Trading Posts

export const GEM_COLORS = ['white', 'blue', 'green', 'red', 'black'];
export const ALL_TOKENS = ['white', 'blue', 'green', 'red', 'black', 'gold'];

export const GEM_INFO = {
  white: { id: 'white', nameZh: '钻石', nameEn: 'Diamond', shortZh: '白', image: './assets/tokens/white.webp' },
  blue:  { id: 'blue',  nameZh: '蓝宝石', nameEn: 'Sapphire', shortZh: '蓝', image: './assets/tokens/blue.webp' },
  green: { id: 'green', nameZh: '祖母绿', nameEn: 'Emerald', shortZh: '绿', image: './assets/tokens/green.webp' },
  red:   { id: 'red',   nameZh: '红宝石', nameEn: 'Ruby', shortZh: '红', image: './assets/tokens/red.webp' },
  black: { id: 'black', nameZh: '玛瑙', nameEn: 'Onyx', shortZh: '黑', image: './assets/tokens/black.webp' },
  gold:  { id: 'gold',  nameZh: '黄金', nameEn: 'Gold', shortZh: '金', image: './assets/tokens/gold.webp' },
};

export const DECK_BACKS = {
  1: './assets/backs/tier1.webp',
  2: './assets/backs/tier2.webp',
  3: './assets/backs/tier3.webp',
  orient1: './assets/backs/orient1.webp',
  orient2: './assets/backs/orient2.webp',
  orient3: './assets/backs/orient3.webp',
};

export const CARDS = [
  {
    "id": "01",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "green": 4
    },
    "image": "./assets/cards/01.webp"
  },
  {
    "id": "02",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "red": 4
    },
    "image": "./assets/cards/02.webp"
  },
  {
    "id": "03",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "black": 4
    },
    "image": "./assets/cards/03.webp"
  },
  {
    "id": "04",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 4
    },
    "image": "./assets/cards/04.webp"
  },
  {
    "id": "05",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "blue": 4
    },
    "image": "./assets/cards/05.webp"
  },
  {
    "id": "06",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "blue": 1,
      "black": 1
    },
    "image": "./assets/cards/06.webp"
  },
  {
    "id": "07",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "green": 3,
      "red": 1
    },
    "image": "./assets/cards/07.webp"
  },
  {
    "id": "08",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 3,
      "green": 1
    },
    "image": "./assets/cards/08.webp"
  },
  {
    "id": "09",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "red": 1,
      "black": 3
    },
    "image": "./assets/cards/09.webp"
  },
  {
    "id": "010",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 1,
      "red": 3,
      "black": 1
    },
    "image": "./assets/cards/010.webp"
  },
  {
    "id": "011",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 3
    },
    "image": "./assets/cards/011.webp"
  },
  {
    "id": "012",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "black": 3
    },
    "image": "./assets/cards/012.webp"
  },
  {
    "id": "013",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "red": 3
    },
    "image": "./assets/cards/013.webp"
  },
  {
    "id": "014",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3
    },
    "image": "./assets/cards/014.webp"
  },
  {
    "id": "015",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 3
    },
    "image": "./assets/cards/015.webp"
  },
  {
    "id": "016",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "green": 2,
      "black": 1
    },
    "image": "./assets/cards/016.webp"
  },
  {
    "id": "017",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "green": 2,
      "red": 2
    },
    "image": "./assets/cards/017.webp"
  },
  {
    "id": "018",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "red": 2,
      "black": 2
    },
    "image": "./assets/cards/018.webp"
  },
  {
    "id": "019",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "green": 1,
      "black": 2
    },
    "image": "./assets/cards/019.webp"
  },
  {
    "id": "020",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 2,
      "red": 1
    },
    "image": "./assets/cards/020.webp"
  },
  {
    "id": "021",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "black": 2
    },
    "image": "./assets/cards/021.webp"
  },
  {
    "id": "022",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 2,
      "black": 2
    },
    "image": "./assets/cards/022.webp"
  },
  {
    "id": "023",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "red": 2
    },
    "image": "./assets/cards/023.webp"
  },
  {
    "id": "024",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "red": 2
    },
    "image": "./assets/cards/024.webp"
  },
  {
    "id": "025",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "green": 2
    },
    "image": "./assets/cards/025.webp"
  },
  {
    "id": "026",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "green": 2,
      "red": 1,
      "black": 1
    },
    "image": "./assets/cards/026.webp"
  },
  {
    "id": "027",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "green": 1,
      "red": 2,
      "black": 1
    },
    "image": "./assets/cards/027.webp"
  },
  {
    "id": "028",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 1,
      "red": 1,
      "black": 2
    },
    "image": "./assets/cards/028.webp"
  },
  {
    "id": "029",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 1,
      "green": 1,
      "black": 1
    },
    "image": "./assets/cards/029.webp"
  },
  {
    "id": "030",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 2,
      "green": 1,
      "red": 1
    },
    "image": "./assets/cards/030.webp"
  },
  {
    "id": "031",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "red": 2,
      "black": 1
    },
    "image": "./assets/cards/031.webp"
  },
  {
    "id": "032",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "black": 2
    },
    "image": "./assets/cards/032.webp"
  },
  {
    "id": "033",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 1
    },
    "image": "./assets/cards/033.webp"
  },
  {
    "id": "034",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "green": 1
    },
    "image": "./assets/cards/034.webp"
  },
  {
    "id": "035",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 2,
      "red": 1
    },
    "image": "./assets/cards/035.webp"
  },
  {
    "id": "036",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "green": 1,
      "red": 1,
      "black": 1
    },
    "image": "./assets/cards/036.webp"
  },
  {
    "id": "037",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "green": 1,
      "red": 1,
      "black": 1
    },
    "image": "./assets/cards/037.webp"
  },
  {
    "id": "038",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 1,
      "red": 1,
      "black": 1
    },
    "image": "./assets/cards/038.webp"
  },
  {
    "id": "039",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 1,
      "green": 1,
      "black": 1
    },
    "image": "./assets/cards/039.webp"
  },
  {
    "id": "040",
    "tier": 1,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 1,
      "green": 1,
      "red": 1
    },
    "image": "./assets/cards/040.webp"
  },
  {
    "id": "041",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "green": 3,
      "red": 2,
      "black": 2
    },
    "image": "./assets/cards/041.webp"
  },
  {
    "id": "042",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "green": 2,
      "red": 3
    },
    "image": "./assets/cards/042.webp"
  },
  {
    "id": "043",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 3,
      "black": 2
    },
    "image": "./assets/cards/043.webp"
  },
  {
    "id": "044",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "red": 2,
      "black": 3
    },
    "image": "./assets/cards/044.webp"
  },
  {
    "id": "045",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "blue": 2,
      "green": 2
    },
    "image": "./assets/cards/045.webp"
  },
  {
    "id": "046",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 3,
      "red": 3
    },
    "image": "./assets/cards/046.webp"
  },
  {
    "id": "047",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "green": 3,
      "black": 3
    },
    "image": "./assets/cards/047.webp"
  },
  {
    "id": "048",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "green": 2,
      "red": 3
    },
    "image": "./assets/cards/048.webp"
  },
  {
    "id": "049",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "blue": 3,
      "red": 2,
      "black": 3
    },
    "image": "./assets/cards/049.webp"
  },
  {
    "id": "050",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "green": 3,
      "black": 2
    },
    "image": "./assets/cards/050.webp"
  },
  {
    "id": "051",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "white": 6
    },
    "image": "./assets/cards/051.webp"
  },
  {
    "id": "052",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "blue": 6
    },
    "image": "./assets/cards/052.webp"
  },
  {
    "id": "053",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "green": 6
    },
    "image": "./assets/cards/053.webp"
  },
  {
    "id": "054",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "red": 6
    },
    "image": "./assets/cards/054.webp"
  },
  {
    "id": "055",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "black": 6
    },
    "image": "./assets/cards/055.webp"
  },
  {
    "id": "056",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "green": 1,
      "red": 4,
      "black": 2
    },
    "image": "./assets/cards/056.webp"
  },
  {
    "id": "057",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "red": 1,
      "black": 4
    },
    "image": "./assets/cards/057.webp"
  },
  {
    "id": "058",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 4,
      "blue": 2,
      "black": 1
    },
    "image": "./assets/cards/058.webp"
  },
  {
    "id": "059",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 4,
      "green": 2
    },
    "image": "./assets/cards/059.webp"
  },
  {
    "id": "060",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "green": 4,
      "red": 2
    },
    "image": "./assets/cards/060.webp"
  },
  {
    "id": "061",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "red": 5
    },
    "image": "./assets/cards/061.webp"
  },
  {
    "id": "062",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "blue": 5
    },
    "image": "./assets/cards/062.webp"
  },
  {
    "id": "063",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "green": 5
    },
    "image": "./assets/cards/063.webp"
  },
  {
    "id": "064",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "black": 5
    },
    "image": "./assets/cards/064.webp"
  },
  {
    "id": "065",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 5
    },
    "image": "./assets/cards/065.webp"
  },
  {
    "id": "066",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "red": 5,
      "black": 3
    },
    "image": "./assets/cards/066.webp"
  },
  {
    "id": "067",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 5,
      "blue": 3
    },
    "image": "./assets/cards/067.webp"
  },
  {
    "id": "068",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "blue": 5,
      "green": 3
    },
    "image": "./assets/cards/068.webp"
  },
  {
    "id": "069",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "black": 5
    },
    "image": "./assets/cards/069.webp"
  },
  {
    "id": "070",
    "tier": 2,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 2,
    "costType": "tokens",
    "cost": {
      "green": 5,
      "red": 3
    },
    "image": "./assets/cards/070.webp"
  },
  {
    "id": "071",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "blue": 3,
      "green": 3,
      "red": 5,
      "black": 3
    },
    "image": "./assets/cards/071.webp"
  },
  {
    "id": "072",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "green": 3,
      "red": 3,
      "black": 5
    },
    "image": "./assets/cards/072.webp"
  },
  {
    "id": "073",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "white": 5,
      "blue": 3,
      "red": 3,
      "black": 3
    },
    "image": "./assets/cards/073.webp"
  },
  {
    "id": "074",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "blue": 5,
      "green": 3,
      "black": 3
    },
    "image": "./assets/cards/074.webp"
  },
  {
    "id": "075",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 3,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "blue": 3,
      "green": 5,
      "red": 3
    },
    "image": "./assets/cards/075.webp"
  },
  {
    "id": "076",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "black": 7
    },
    "image": "./assets/cards/076.webp"
  },
  {
    "id": "077",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "white": 7
    },
    "image": "./assets/cards/077.webp"
  },
  {
    "id": "078",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "blue": 7
    },
    "image": "./assets/cards/078.webp"
  },
  {
    "id": "079",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "green": 7
    },
    "image": "./assets/cards/079.webp"
  },
  {
    "id": "080",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "red": 7
    },
    "image": "./assets/cards/080.webp"
  },
  {
    "id": "081",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "red": 3,
      "black": 6
    },
    "image": "./assets/cards/081.webp"
  },
  {
    "id": "082",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "white": 6,
      "blue": 3,
      "black": 3
    },
    "image": "./assets/cards/082.webp"
  },
  {
    "id": "083",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "blue": 6,
      "green": 3
    },
    "image": "./assets/cards/083.webp"
  },
  {
    "id": "084",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "blue": 3,
      "green": 6,
      "red": 3
    },
    "image": "./assets/cards/084.webp"
  },
  {
    "id": "085",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 4,
    "costType": "tokens",
    "cost": {
      "green": 3,
      "red": 6,
      "black": 3
    },
    "image": "./assets/cards/085.webp"
  },
  {
    "id": "086",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "white",
    "bonusCount": 1,
    "points": 5,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "black": 7
    },
    "image": "./assets/cards/086.webp"
  },
  {
    "id": "087",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "blue",
    "bonusCount": 1,
    "points": 5,
    "costType": "tokens",
    "cost": {
      "white": 7,
      "blue": 3
    },
    "image": "./assets/cards/087.webp"
  },
  {
    "id": "088",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "green",
    "bonusCount": 1,
    "points": 5,
    "costType": "tokens",
    "cost": {
      "blue": 7,
      "green": 3
    },
    "image": "./assets/cards/088.webp"
  },
  {
    "id": "089",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "red",
    "bonusCount": 1,
    "points": 5,
    "costType": "tokens",
    "cost": {
      "green": 7,
      "red": 3
    },
    "image": "./assets/cards/089.webp"
  },
  {
    "id": "090",
    "tier": 3,
    "expansion": "base",
    "kind": "normal",
    "bonus": "black",
    "bonusCount": 1,
    "points": 5,
    "costType": "tokens",
    "cost": {
      "red": 7,
      "black": 3
    },
    "image": "./assets/cards/090.webp"
  }
];

export const ORIENT_CARDS = [
  {
    "id": "091",
    "tier": 1,
    "expansion": "orient",
    "kind": "satchel",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "red": 3
    },
    "image": "./assets/cards/091.webp"
  },
  {
    "id": "092",
    "tier": 1,
    "expansion": "orient",
    "kind": "satchel",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "red": 2
    },
    "image": "./assets/cards/092.webp"
  },
  {
    "id": "093",
    "tier": 1,
    "expansion": "orient",
    "kind": "satchel",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 3,
      "green": 2
    },
    "image": "./assets/cards/093.webp"
  },
  {
    "id": "094",
    "tier": 1,
    "expansion": "orient",
    "kind": "satchel",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 3,
      "black": 2
    },
    "image": "./assets/cards/094.webp"
  },
  {
    "id": "095",
    "tier": 1,
    "expansion": "orient",
    "kind": "satchel",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "black": 3
    },
    "image": "./assets/cards/095.webp"
  },
  {
    "id": "096",
    "tier": 1,
    "expansion": "orient",
    "kind": "gold-bag",
    "bonus": null,
    "bonusCount": 0,
    "goldBagValue": 2,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "red": 3
    },
    "image": "./assets/cards/096.webp"
  },
  {
    "id": "097",
    "tier": 1,
    "expansion": "orient",
    "kind": "gold-bag",
    "bonus": null,
    "bonusCount": 0,
    "goldBagValue": 2,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 3
    },
    "image": "./assets/cards/097.webp"
  },
  {
    "id": "098",
    "tier": 1,
    "expansion": "orient",
    "kind": "gold-bag",
    "bonus": null,
    "bonusCount": 0,
    "goldBagValue": 2,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 3
    },
    "image": "./assets/cards/098.webp"
  },
  {
    "id": "099",
    "tier": 1,
    "expansion": "orient",
    "kind": "gold-bag",
    "bonus": null,
    "bonusCount": 0,
    "goldBagValue": 2,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3
    },
    "image": "./assets/cards/099.webp"
  },
  {
    "id": "100",
    "tier": 1,
    "expansion": "orient",
    "kind": "gold-bag",
    "bonus": null,
    "bonusCount": 0,
    "goldBagValue": 2,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "black": 3
    },
    "image": "./assets/cards/100.webp"
  },
  {
    "id": "101",
    "tier": 2,
    "expansion": "orient",
    "kind": "double",
    "bonus": "blue",
    "bonusCount": 2,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "black": 4
    },
    "image": "./assets/cards/101.webp"
  },
  {
    "id": "102",
    "tier": 2,
    "expansion": "orient",
    "kind": "double",
    "bonus": "white",
    "bonusCount": 2,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 4,
      "green": 3
    },
    "image": "./assets/cards/102.webp"
  },
  {
    "id": "103",
    "tier": 2,
    "expansion": "orient",
    "kind": "double",
    "bonus": "green",
    "bonusCount": 2,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 4,
      "red": 3
    },
    "image": "./assets/cards/103.webp"
  },
  {
    "id": "104",
    "tier": 2,
    "expansion": "orient",
    "kind": "double",
    "bonus": "red",
    "bonusCount": 2,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 4,
      "black": 3
    },
    "image": "./assets/cards/104.webp"
  },
  {
    "id": "105",
    "tier": 2,
    "expansion": "orient",
    "kind": "double",
    "bonus": "black",
    "bonusCount": 2,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 3,
      "red": 4
    },
    "image": "./assets/cards/105.webp"
  },
  {
    "id": "106",
    "tier": 2,
    "expansion": "orient",
    "kind": "reserve-noble",
    "bonus": "white",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": true,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "blue": 2,
      "green": 2,
      "red": 2,
      "black": 2
    },
    "image": "./assets/cards/106.webp"
  },
  {
    "id": "107",
    "tier": 2,
    "expansion": "orient",
    "kind": "reserve-noble",
    "bonus": "green",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": true,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 2,
      "red": 2,
      "black": 2
    },
    "image": "./assets/cards/107.webp"
  },
  {
    "id": "108",
    "tier": 2,
    "expansion": "orient",
    "kind": "reserve-noble",
    "bonus": "red",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": true,
    "points": 1,
    "costType": "tokens",
    "cost": {
      "white": 2,
      "blue": 2,
      "green": 2,
      "black": 2
    },
    "image": "./assets/cards/108.webp"
  },
  {
    "id": "109",
    "tier": 2,
    "expansion": "orient",
    "kind": "satchel-cascade",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 1,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 4,
      "red": 3,
      "black": 1
    },
    "image": "./assets/cards/109.webp"
  },
  {
    "id": "110",
    "tier": 2,
    "expansion": "orient",
    "kind": "satchel-cascade",
    "bonus": null,
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 1,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 4,
      "blue": 3,
      "black": 1
    },
    "image": "./assets/cards/110.webp"
  },
  {
    "id": "111",
    "tier": 3,
    "expansion": "orient",
    "kind": "discard-bonus",
    "bonus": "green",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 3,
    "costType": "bonuses",
    "cost": {
      "blue": 2
    },
    "image": "./assets/cards/111.webp"
  },
  {
    "id": "112",
    "tier": 3,
    "expansion": "orient",
    "kind": "discard-bonus",
    "bonus": "black",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 3,
    "costType": "bonuses",
    "cost": {
      "red": 2
    },
    "image": "./assets/cards/112.webp"
  },
  {
    "id": "113",
    "tier": 3,
    "expansion": "orient",
    "kind": "discard-bonus",
    "bonus": "red",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 3,
    "costType": "bonuses",
    "cost": {
      "green": 2
    },
    "image": "./assets/cards/113.webp"
  },
  {
    "id": "114",
    "tier": 3,
    "expansion": "orient",
    "kind": "discard-bonus",
    "bonus": "white",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 3,
    "costType": "bonuses",
    "cost": {
      "black": 2
    },
    "image": "./assets/cards/114.webp"
  },
  {
    "id": "115",
    "tier": 3,
    "expansion": "orient",
    "kind": "discard-bonus",
    "bonus": "blue",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 0,
    "reserveNoble": false,
    "points": 3,
    "costType": "bonuses",
    "cost": {
      "white": 2
    },
    "image": "./assets/cards/115.webp"
  },
  {
    "id": "116",
    "tier": 3,
    "expansion": "orient",
    "kind": "cascade",
    "bonus": "white",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 2,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 1,
      "blue": 6,
      "green": 3
    },
    "image": "./assets/cards/116.webp"
  },
  {
    "id": "117",
    "tier": 3,
    "expansion": "orient",
    "kind": "cascade",
    "bonus": "blue",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 2,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "blue": 1,
      "green": 6,
      "red": 3
    },
    "image": "./assets/cards/117.webp"
  },
  {
    "id": "118",
    "tier": 3,
    "expansion": "orient",
    "kind": "cascade",
    "bonus": "green",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 2,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "green": 1,
      "red": 6,
      "black": 3
    },
    "image": "./assets/cards/118.webp"
  },
  {
    "id": "119",
    "tier": 3,
    "expansion": "orient",
    "kind": "cascade",
    "bonus": "red",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 2,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 3,
      "red": 1,
      "black": 6
    },
    "image": "./assets/cards/119.webp"
  },
  {
    "id": "120",
    "tier": 3,
    "expansion": "orient",
    "kind": "cascade",
    "bonus": "black",
    "bonusCount": 1,
    "goldBagValue": 0,
    "cascadeTier": 2,
    "reserveNoble": false,
    "points": 0,
    "costType": "tokens",
    "cost": {
      "white": 6,
      "blue": 3,
      "black": 1
    },
    "image": "./assets/cards/120.webp"
  }
];

export const ALL_CARDS = [...CARDS, ...ORIENT_CARDS];

export const NOBLES = [
  {
    "id": "20001",
    "nameZh": "尼科洛·马基雅维利",
    "nameEn": "Niccolò Machiavelli",
    "points": 3,
    "req": {
      "white": 4,
      "blue": 4
    },
    "image": "./assets/nobles/20001.webp"
  },
  {
    "id": "20002",
    "nameZh": "苏莱曼大帝",
    "nameEn": "Suleiman the Magnificent",
    "points": 3,
    "req": {
      "blue": 4,
      "green": 4
    },
    "image": "./assets/nobles/20002.webp"
  },
  {
    "id": "20003",
    "nameZh": "玛丽·斯图亚特",
    "nameEn": "Mary Stuart",
    "points": 3,
    "req": {
      "green": 4,
      "red": 4
    },
    "image": "./assets/nobles/20003.webp"
  },
  {
    "id": "20004",
    "nameZh": "亨利八世",
    "nameEn": "Henry VIII",
    "points": 3,
    "req": {
      "red": 4,
      "black": 4
    },
    "image": "./assets/nobles/20004.webp"
  },
  {
    "id": "20005",
    "nameZh": "卡斯蒂利亚的伊莎贝拉",
    "nameEn": "Isabella I of Castile",
    "points": 3,
    "req": {
      "white": 4,
      "black": 4
    },
    "image": "./assets/nobles/20005.webp"
  },
  {
    "id": "20006",
    "nameZh": "奥地利的伊丽莎白",
    "nameEn": "Elisabeth of Austria",
    "points": 3,
    "req": {
      "white": 3,
      "blue": 3,
      "black": 3
    },
    "image": "./assets/nobles/20006.webp"
  },
  {
    "id": "20007",
    "nameZh": "布列塔尼的安妮",
    "nameEn": "Anne of Brittany",
    "points": 3,
    "req": {
      "white": 3,
      "blue": 3,
      "green": 3
    },
    "image": "./assets/nobles/20007.webp"
  },
  {
    "id": "20008",
    "nameZh": "凯瑟琳·德·美第奇",
    "nameEn": "Catherine de' Medici",
    "points": 3,
    "req": {
      "blue": 3,
      "green": 3,
      "red": 3
    },
    "image": "./assets/nobles/20008.webp"
  },
  {
    "id": "20009",
    "nameZh": "弗朗索瓦一世",
    "nameEn": "Francis I of France",
    "points": 3,
    "req": {
      "green": 3,
      "red": 3,
      "black": 3
    },
    "image": "./assets/nobles/20009.webp"
  },
  {
    "id": "20010",
    "nameZh": "查理五世",
    "nameEn": "Charles V",
    "points": 3,
    "req": {
      "white": 3,
      "red": 3,
      "black": 3
    },
    "image": "./assets/nobles/20010.webp"
  }
];

export const CITIES = [
  {
    "id": "40001",
    "nameZh": "佛罗伦萨",
    "nameEn": "Florence",
    "points": 13,
    "req": {
      "red": 4,
      "black": 3
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40001.webp"
  },
  {
    "id": "40002",
    "nameZh": "威尼斯",
    "nameEn": "Venice",
    "points": 13,
    "req": {
      "white": 3,
      "blue": 4
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40002.webp"
  },
  {
    "id": "40003",
    "nameZh": "热那亚",
    "nameEn": "Genoa",
    "points": 17,
    "req": {},
    "sameColorReq": 0,
    "image": "./assets/cities/40003.webp"
  },
  {
    "id": "40004",
    "nameZh": "米兰",
    "nameEn": "Milan",
    "points": 13,
    "req": {
      "green": 3,
      "black": 4
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40004.webp"
  },
  {
    "id": "40005",
    "nameZh": "安特卫普",
    "nameEn": "Antwerp",
    "points": 13,
    "req": {
      "white": 4,
      "red": 3
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40005.webp"
  },
  {
    "id": "40006",
    "nameZh": "布鲁日",
    "nameEn": "Bruges",
    "points": 16,
    "req": {
      "white": 1,
      "blue": 1,
      "green": 1,
      "red": 1,
      "black": 1
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40006.webp"
  },
  {
    "id": "40007",
    "nameZh": "里斯本",
    "nameEn": "Lisbon",
    "points": 11,
    "req": {
      "white": 3,
      "blue": 3,
      "red": 3,
      "black": 3
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40007.webp"
  },
  {
    "id": "40008",
    "nameZh": "里昂",
    "nameEn": "Lyon",
    "points": 12,
    "req": {},
    "sameColorReq": 6,
    "image": "./assets/cities/40008.webp"
  },
  {
    "id": "40009",
    "nameZh": "根特",
    "nameEn": "Ghent",
    "points": 14,
    "req": {
      "green": 4
    },
    "sameColorReq": 4,
    "image": "./assets/cities/40009.webp"
  },
  {
    "id": "40010",
    "nameZh": "塞维利亚",
    "nameEn": "Seville",
    "points": 14,
    "req": {
      "white": 2,
      "blue": 1,
      "green": 1,
      "red": 2,
      "black": 2
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40010.webp"
  },
  {
    "id": "40011",
    "nameZh": "奥格斯堡",
    "nameEn": "Augsburg",
    "points": 11,
    "req": {
      "white": 3,
      "green": 3,
      "red": 3,
      "black": 3
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40011.webp"
  },
  {
    "id": "40012",
    "nameZh": "纽伦堡",
    "nameEn": "Nuremberg",
    "points": 15,
    "req": {},
    "sameColorReq": 5,
    "image": "./assets/cities/40012.webp"
  },
  {
    "id": "40013",
    "nameZh": "巴黎",
    "nameEn": "Paris",
    "points": 13,
    "req": {
      "blue": 3,
      "green": 4
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40013.webp"
  },
  {
    "id": "40014",
    "nameZh": "伦敦",
    "nameEn": "London",
    "points": 13,
    "req": {
      "white": 2,
      "blue": 2,
      "green": 2,
      "red": 2,
      "black": 2
    },
    "sameColorReq": 0,
    "image": "./assets/cities/40014.webp"
  }
];

export const TRADING_POSTS = [
  {
    "id": "extra-after-buy",
    "nameZh": "购卡补石",
    "nameEn": "Extra Token After Purchase",
    "req": {
      "red": 3,
      "white": 1
    },
    "requiresNoble": false,
    "desc": "每次购买发展卡后，可从银行免费额外拿取 1 枚宝石筹码",
    "image": "./assets/trading-posts/power-extra-after-buy.webp"
  },
  {
    "id": "extra-after-same",
    "nameZh": "同色加赠",
    "nameEn": "Extra Token After Same Color",
    "req": {
      "white": 2
    },
    "requiresNoble": false,
    "desc": "每次拿取 2 枚同色宝石后，可额外拿取 1 枚其他颜色的宝石筹码",
    "image": "./assets/trading-posts/power-extra-after-same.webp"
  },
  {
    "id": "double-gold",
    "nameZh": "双倍黄金",
    "nameEn": "Gold Worth Two Tokens",
    "req": {
      "blue": 3,
      "black": 1
    },
    "requiresNoble": false,
    "desc": "购买发展卡时，每枚黄金筹码可抵扣 2 枚同色宝石",
    "image": "./assets/trading-posts/power-double-gold.webp"
  },
  {
    "id": "five-points",
    "nameZh": "尊荣 +5 分",
    "nameEn": "+5 Prestige Points",
    "req": {
      "green": 5
    },
    "requiresNoble": true,
    "desc": "拥有 5 个祖母绿加成与 1 位贵族（城市模式仅需 5 祖母绿），立即获得 +5 声望",
    "image": "./assets/trading-posts/power-five-points.webp"
  },
  {
    "id": "points-per-coa",
    "nameZh": "纹章加分",
    "nameEn": "+1 Point Per Coat of Arms",
    "req": {
      "black": 3
    },
    "requiresNoble": false,
    "desc": "你每解锁 1 个贸易站纹章（含本项），额外获得 +1 声望",
    "image": "./assets/trading-posts/power-points-per-coa.webp"
  }
];

export const COAT_OF_ARMS = [
  {
    "id": "red",
    "nameZh": "红狮徽章",
    "image": "./assets/trading-posts/coa-red.webp"
  },
  {
    "id": "blue",
    "nameZh": "蓝鸢徽章",
    "image": "./assets/trading-posts/coa-blue.webp"
  },
  {
    "id": "yellow",
    "nameZh": "金鹰徽章",
    "image": "./assets/trading-posts/coa-yellow.webp"
  },
  {
    "id": "black",
    "nameZh": "黑曜徽章",
    "image": "./assets/trading-posts/coa-black.webp"
  }
];
