// Official 2014 Space Cowboys Splendor + Cities of Splendor Expansion Data
// 90 Base Cards + 30 Orient Cards + 10 Nobles + 14 Cities + 5 Trading Posts

export const GEM_COLORS = ['white', 'blue', 'green', 'red', 'black'];
export const ALL_TOKENS = ['white', 'blue', 'green', 'red', 'black', 'gold'];

export const GEM_INFO = {
  white: { id: 'white', nameZh: '钻石', nameEn: 'Diamond', shortZh: '白', image: './assets/tokens/white.jpg' },
  blue:  { id: 'blue',  nameZh: '蓝宝石', nameEn: 'Sapphire', shortZh: '蓝', image: './assets/tokens/blue.jpg' },
  green: { id: 'green', nameZh: '祖母绿', nameEn: 'Emerald', shortZh: '绿', image: './assets/tokens/green.jpg' },
  red:   { id: 'red',   nameZh: '红宝石', nameEn: 'Ruby', shortZh: '红', image: './assets/tokens/red.jpg' },
  black: { id: 'black', nameZh: '玛瑙', nameEn: 'Onyx', shortZh: '黑', image: './assets/tokens/black.jpg' },
  gold:  { id: 'gold',  nameZh: '黄金', nameEn: 'Gold', shortZh: '金', image: './assets/tokens/gold.jpg' },
};

export const DECK_BACKS = {
  1: './assets/backs/tier1.jpg',
  2: './assets/backs/tier2.jpg',
  3: './assets/backs/tier3.jpg',
  orient1: './assets/backs/orient1.jpg',
  orient2: './assets/backs/orient2.jpg',
  orient3: './assets/backs/orient3.jpg',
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
    "image": "./assets/cards/01.jpg"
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
    "image": "./assets/cards/02.jpg"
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
    "image": "./assets/cards/03.jpg"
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
    "image": "./assets/cards/04.jpg"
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
    "image": "./assets/cards/05.jpg"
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
    "image": "./assets/cards/06.jpg"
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
    "image": "./assets/cards/07.jpg"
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
    "image": "./assets/cards/08.jpg"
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
    "image": "./assets/cards/09.jpg"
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
    "image": "./assets/cards/010.jpg"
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
    "image": "./assets/cards/011.jpg"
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
    "image": "./assets/cards/012.jpg"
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
    "image": "./assets/cards/013.jpg"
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
    "image": "./assets/cards/014.jpg"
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
    "image": "./assets/cards/015.jpg"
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
    "image": "./assets/cards/016.jpg"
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
    "image": "./assets/cards/017.jpg"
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
    "image": "./assets/cards/018.jpg"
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
    "image": "./assets/cards/019.jpg"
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
    "image": "./assets/cards/020.jpg"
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
    "image": "./assets/cards/021.jpg"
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
    "image": "./assets/cards/022.jpg"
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
    "image": "./assets/cards/023.jpg"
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
    "image": "./assets/cards/024.jpg"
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
    "image": "./assets/cards/025.jpg"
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
    "image": "./assets/cards/026.jpg"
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
    "image": "./assets/cards/027.jpg"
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
    "image": "./assets/cards/028.jpg"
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
    "image": "./assets/cards/029.jpg"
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
    "image": "./assets/cards/030.jpg"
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
    "image": "./assets/cards/031.jpg"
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
    "image": "./assets/cards/032.jpg"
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
    "image": "./assets/cards/033.jpg"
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
    "image": "./assets/cards/034.jpg"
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
    "image": "./assets/cards/035.jpg"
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
    "image": "./assets/cards/036.jpg"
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
    "image": "./assets/cards/037.jpg"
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
    "image": "./assets/cards/038.jpg"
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
    "image": "./assets/cards/039.jpg"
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
    "image": "./assets/cards/040.jpg"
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
    "image": "./assets/cards/041.jpg"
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
    "image": "./assets/cards/042.jpg"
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
    "image": "./assets/cards/043.jpg"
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
    "image": "./assets/cards/044.jpg"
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
    "image": "./assets/cards/045.jpg"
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
    "image": "./assets/cards/046.jpg"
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
    "image": "./assets/cards/047.jpg"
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
    "image": "./assets/cards/048.jpg"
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
    "image": "./assets/cards/049.jpg"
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
    "image": "./assets/cards/050.jpg"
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
    "image": "./assets/cards/051.jpg"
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
    "image": "./assets/cards/052.jpg"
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
    "image": "./assets/cards/053.jpg"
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
    "image": "./assets/cards/054.jpg"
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
    "image": "./assets/cards/055.jpg"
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
    "image": "./assets/cards/056.jpg"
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
    "image": "./assets/cards/057.jpg"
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
    "image": "./assets/cards/058.jpg"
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
    "image": "./assets/cards/059.jpg"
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
    "image": "./assets/cards/060.jpg"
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
    "image": "./assets/cards/061.jpg"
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
    "image": "./assets/cards/062.jpg"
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
    "image": "./assets/cards/063.jpg"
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
    "image": "./assets/cards/064.jpg"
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
    "image": "./assets/cards/065.jpg"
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
    "image": "./assets/cards/066.jpg"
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
    "image": "./assets/cards/067.jpg"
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
    "image": "./assets/cards/068.jpg"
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
    "image": "./assets/cards/069.jpg"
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
    "image": "./assets/cards/070.jpg"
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
    "image": "./assets/cards/071.jpg"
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
    "image": "./assets/cards/072.jpg"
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
    "image": "./assets/cards/073.jpg"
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
    "image": "./assets/cards/074.jpg"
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
    "image": "./assets/cards/075.jpg"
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
    "image": "./assets/cards/076.jpg"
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
    "image": "./assets/cards/077.jpg"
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
    "image": "./assets/cards/078.jpg"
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
    "image": "./assets/cards/079.jpg"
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
    "image": "./assets/cards/080.jpg"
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
    "image": "./assets/cards/081.jpg"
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
    "image": "./assets/cards/082.jpg"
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
    "image": "./assets/cards/083.jpg"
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
    "image": "./assets/cards/084.jpg"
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
    "image": "./assets/cards/085.jpg"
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
    "image": "./assets/cards/086.jpg"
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
    "image": "./assets/cards/087.jpg"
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
    "image": "./assets/cards/088.jpg"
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
    "image": "./assets/cards/089.jpg"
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
    "image": "./assets/cards/090.jpg"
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
    "image": "./assets/cards/091.jpg"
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
    "image": "./assets/cards/092.jpg"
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
    "image": "./assets/cards/093.jpg"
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
    "image": "./assets/cards/094.jpg"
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
    "image": "./assets/cards/095.jpg"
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
    "image": "./assets/cards/096.jpg"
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
    "image": "./assets/cards/097.jpg"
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
    "image": "./assets/cards/098.jpg"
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
    "image": "./assets/cards/099.jpg"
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
    "image": "./assets/cards/100.jpg"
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
    "image": "./assets/cards/101.jpg"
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
    "image": "./assets/cards/102.jpg"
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
    "image": "./assets/cards/103.jpg"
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
    "image": "./assets/cards/104.jpg"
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
    "image": "./assets/cards/105.jpg"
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
    "image": "./assets/cards/106.jpg"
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
    "image": "./assets/cards/107.jpg"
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
    "image": "./assets/cards/108.jpg"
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
    "image": "./assets/cards/109.jpg"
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
    "image": "./assets/cards/110.jpg"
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
    "image": "./assets/cards/111.jpg"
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
    "image": "./assets/cards/112.jpg"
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
    "image": "./assets/cards/113.jpg"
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
    "image": "./assets/cards/114.jpg"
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
    "image": "./assets/cards/115.jpg"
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
    "image": "./assets/cards/116.jpg"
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
    "image": "./assets/cards/117.jpg"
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
    "image": "./assets/cards/118.jpg"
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
    "image": "./assets/cards/119.jpg"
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
    "image": "./assets/cards/120.jpg"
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
    "image": "./assets/nobles/20001.jpg"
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
    "image": "./assets/nobles/20002.jpg"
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
    "image": "./assets/nobles/20003.jpg"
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
    "image": "./assets/nobles/20004.jpg"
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
    "image": "./assets/nobles/20005.jpg"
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
    "image": "./assets/nobles/20006.jpg"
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
    "image": "./assets/nobles/20007.jpg"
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
    "image": "./assets/nobles/20008.jpg"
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
    "image": "./assets/nobles/20009.jpg"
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
    "image": "./assets/nobles/20010.jpg"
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
    "image": "./assets/cities/40001.jpg"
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
    "image": "./assets/cities/40002.jpg"
  },
  {
    "id": "40003",
    "nameZh": "热那亚",
    "nameEn": "Genoa",
    "points": 17,
    "req": {},
    "sameColorReq": 0,
    "image": "./assets/cities/40003.jpg"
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
    "image": "./assets/cities/40004.jpg"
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
    "image": "./assets/cities/40005.jpg"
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
    "image": "./assets/cities/40006.jpg"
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
    "image": "./assets/cities/40007.jpg"
  },
  {
    "id": "40008",
    "nameZh": "里昂",
    "nameEn": "Lyon",
    "points": 12,
    "req": {},
    "sameColorReq": 6,
    "image": "./assets/cities/40008.jpg"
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
    "image": "./assets/cities/40009.jpg"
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
    "image": "./assets/cities/40010.jpg"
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
    "image": "./assets/cities/40011.jpg"
  },
  {
    "id": "40012",
    "nameZh": "纽伦堡",
    "nameEn": "Nuremberg",
    "points": 15,
    "req": {},
    "sameColorReq": 5,
    "image": "./assets/cities/40012.jpg"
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
    "image": "./assets/cities/40013.jpg"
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
    "image": "./assets/cities/40014.jpg"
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
    "image": "./assets/trading-posts/power-extra-after-buy.png"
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
    "image": "./assets/trading-posts/power-extra-after-same.png"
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
    "image": "./assets/trading-posts/power-double-gold.png"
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
    "image": "./assets/trading-posts/power-five-points.png"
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
    "image": "./assets/trading-posts/power-points-per-coa.png"
  }
];

export const COAT_OF_ARMS = [
  {
    "id": "red",
    "nameZh": "红狮徽章",
    "image": "./assets/trading-posts/coa-red.png"
  },
  {
    "id": "blue",
    "nameZh": "蓝鸢徽章",
    "image": "./assets/trading-posts/coa-blue.png"
  },
  {
    "id": "yellow",
    "nameZh": "金鹰徽章",
    "image": "./assets/trading-posts/coa-yellow.png"
  },
  {
    "id": "black",
    "nameZh": "黑曜徽章",
    "image": "./assets/trading-posts/coa-black.png"
  }
];
