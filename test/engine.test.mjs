import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  CARDS,
  CITIES,
  COAT_OF_ARMS,
  DECK_BACKS,
  GEM_COLORS,
  GEM_INFO,
  NOBLES,
  ORIENT_CARDS,
  TRADING_POSTS,
} from '../dist/engine/data.mjs';
import {
  applyAction,
  computePayment,
  createGame,
  getCardById,
  getPlayerBonuses,
  getPlayerPrestige,
  totalTokens,
  validateAction,
} from '../dist/engine/game.mjs';
import { chooseAIAction } from '../dist/engine/ai.mjs';
import { createRoom, roomRequest } from '../room-service.mjs';

const DIST_DIR = fileURLToPath(new URL('../dist/', import.meta.url));

test('official base + expansion datasets are complete and every local asset exists', () => {
  assert.equal(CARDS.length, 90);
  assert.equal(ORIENT_CARDS.length, 30);
  assert.equal(NOBLES.length, 10);
  assert.equal(CITIES.length, 14);
  assert.equal(TRADING_POSTS.length, 5);
  assert.equal(COAT_OF_ARMS.length, 4);

  for (const c of [...CARDS, ...ORIENT_CARDS]) {
    assert.ok(existsSync(path.join(DIST_DIR, c.image)), `Missing card image ${c.image}`);
  }
  for (const n of NOBLES) assert.ok(existsSync(path.join(DIST_DIR, n.image)));
  for (const c of CITIES) assert.ok(existsSync(path.join(DIST_DIR, c.image)));
  for (const tp of TRADING_POSTS) assert.ok(existsSync(path.join(DIST_DIR, tp.image)));
  for (const coa of COAT_OF_ARMS) assert.ok(existsSync(path.join(DIST_DIR, coa.image)));
  for (const info of Object.values(GEM_INFO)) assert.ok(existsSync(path.join(DIST_DIR, info.image)));
  for (const back of Object.values(DECK_BACKS)) assert.ok(existsSync(path.join(DIST_DIR, back)));
});

test('initial game setup matches official 2/3/4 player counts', () => {
  for (const [count, expectedGem, expectedNobles] of [
    [2, 4, 3],
    [3, 5, 4],
    [4, 7, 5],
  ]) {
    const players = Array.from({ length: count }, (_, i) => ({ name: `P${i + 1}`, isAI: false }));
    const st = createGame({ players, seed: 42 });
    for (const c of GEM_COLORS) assert.equal(st.bank[c], expectedGem);
    assert.equal(st.bank.gold, 5);
    assert.equal(st.nobles.length, expectedNobles);
    assert.equal(st.market[1].length, 4);
    assert.equal(st.market[2].length, 4);
    assert.equal(st.market[3].length, 4);
  }
});

test('taking 2 same gems enforces bank >= 4 rule & 10-token cap return', () => {
  let st = createGame({
    players: [{ name: 'A', isAI: false }, { name: 'B', isAI: false }],
    seed: 100,
  });
  assert.equal(validateAction(st, { type: 'take-same', color: 'white' }), null);
  st = applyAction(st, { type: 'take-same', color: 'white' });
  assert.equal(st.bank.white, 2);
  assert.ok(validateAction(st, { type: 'take-same', color: 'white' }));

  st.players[1].tokens = { white: 3, blue: 3, green: 3, red: 0, black: 0, gold: 0 };
  st = applyAction(st, { type: 'take-different', colors: ['red', 'black', 'green'] });
  assert.equal(st.phase, 'return-tokens');
  assert.equal(totalTokens(st.players[1].tokens), 12);
  st = applyAction(st, { type: 'return-tokens', tokens: { white: 1, blue: 1, green: 0, red: 0, black: 0, gold: 0 } });
  assert.equal(totalTokens(st.players[1].tokens), 10);
  assert.equal(st.phase, 'action');
});

test('Orient expansion: satchel, gold bag, discard-bonus, cascade, and reserve-noble work faithfully', () => {
  let st = createGame({
    players: [{ name: 'A', isAI: false }, { name: 'B', isAI: false }],
    expansions: { orient: true },
    seed: 55,
  });
  assert.equal(st.orientMarket[1].length, 2);
  assert.equal(st.orientMarket[2].length, 2);
  assert.equal(st.orientMarket[3].length, 2);

  // 1. Satchel (091: cost 2B, 3R) cannot be bought with 0 colored bonuses
  st.orientMarket[1][0] = '091';
  st.players[0].tokens = { white: 0, blue: 2, green: 0, red: 3, black: 0, gold: 0 };
  assert.equal(computePayment(st.players[0], getCardById('091')).canAfford, false);

  // Give player 0 one white card and one green card -> buying satchel enters assign-satchel
  const wCard = CARDS.find((c) => c.bonus === 'white').id;
  const gCard = CARDS.find((c) => c.bonus === 'green').id;
  st.players[0].cards = [wCard, gCard];
  st = applyAction(st, { type: 'buy-market', cardId: '091' });
  assert.equal(st.phase, 'assign-satchel');
  st = applyAction(st, { type: 'assign-satchel', color: 'green' });
  assert.equal(getPlayerBonuses(st.players[0]).green, 2);

  // 2. Gold bag (096: cost 3R) grants reusable 2-wild bag consumed on purchase
  st.currentPlayer = 0;
  st.orientMarket[1][0] = '096';
  st.players[0].tokens = { white: 0, blue: 0, green: 0, red: 3, black: 0, gold: 0 };
  st = applyAction(st, { type: 'buy-market', cardId: '096' });
  assert.equal(st.players[0].goldBags.length, 1);

  // Use gold bag to cover 2 missing blue tokens on card 011 (cost 3B)
  st.currentPlayer = 0;
  st.market[1][0] = '011';
  st.players[0].tokens = { white: 0, blue: 1, green: 0, red: 0, black: 0, gold: 0 };
  const payBag = computePayment(st.players[0], getCardById('011'));
  assert.equal(payBag.canAfford, true);
  assert.equal(payBag.goldBagsUsed, 1);
  st = applyAction(st, { type: 'buy-market', cardId: '011' });
  assert.equal(st.players[0].goldBags.length, 0);

  // 3. O3 Discard-Bonus (113: +Red, 3pts, cost 2 green bonuses)
  st.currentPlayer = 0;
  st.orientMarket[3][0] = '113';
  assert.equal(getPlayerBonuses(st.players[0]).green, 2);
  st = applyAction(st, { type: 'buy-market', cardId: '113' });
  assert.equal(getPlayerBonuses(st.players[0]).green, 0);
  assert.equal(st.players[0].cards.includes('113'), true);

  // 4. O2 Reserve Noble (106: cost 2B,2G,2R,2Bk)
  st.currentPlayer = 0;
  st.orientMarket[2][0] = '106';
  st.players[0].tokens = { white: 0, blue: 2, green: 2, red: 2, black: 2, gold: 0 };
  st = applyAction(st, { type: 'buy-market', cardId: '106' });
  assert.equal(st.phase, 'reserve-noble');
  const targetNoble = st.nobles[0];
  st = applyAction(st, { type: 'reserve-noble', nobleId: targetNoble });
  assert.equal(st.players[0].reservedNobles.includes(targetNoble), true);
  assert.equal(st.nobles.includes(targetNoble), false);

  // 5. O3 Cascade (116: cost 1W,6B,3G -> cascade Tier 2)
  st.currentPlayer = 0;
  st.orientMarket[3][1] = '116';
  st.players[0].tokens = { white: 1, blue: 6, green: 3, red: 0, black: 0, gold: 0 };
  st = applyAction(st, { type: 'buy-market', cardId: '116' });
  assert.equal(st.phase, 'cascade-pick');
  assert.equal(st.pendingCascadeTier, 2);
  const freeTier2 = st.market[2][0];
  st = applyAction(st, { type: 'cascade-pick', cardId: freeTier2 });
  assert.equal(st.players[0].cards.includes(freeTier2), true);
});

test('Cities expansion replaces nobles, checks sameColorReq, and awards win to city holder', () => {
  let st = createGame({
    players: [{ name: 'A', isAI: false }, { name: 'B', isAI: false }],
    expansions: { cities: true },
    seed: 77,
  });
  assert.equal(st.nobles.length, 0);
  assert.equal(st.cities.length, 3);

  // Place City 40008 (12 pts + 6 of any single color) on board
  st.cities = ['40008', '40001', '40002'];
  // Give player 0 six blue cards totaling >= 12 pts
  const blueHigh = CARDS.filter((c) => c.bonus === 'blue').sort((a, b) => b.points - a.points).slice(0, 6);
  st.players[0].cards = blueHigh.map((c) => c.id);
  assert.ok(getPlayerPrestige(st.players[0]) >= 12);

  st = applyAction(st, { type: 'take-different', colors: ['white', 'blue', 'green'] });
  assert.equal(st.players[0].cities.includes('40008'), true);
  assert.equal(st.finalRound, true);
  assert.equal(st.phase, 'action');

  // Player 1 finishes equal turn without any city -> Player 0 wins
  st = applyAction(st, { type: 'take-different', colors: ['white', 'blue', 'green'] });
  assert.equal(st.phase, 'game-over');
  assert.deepEqual(st.winners, [0]);
});

test('Trading Posts expansion unlocks powers and applies double-gold, bonus-gem, and scoring', () => {
  let st = createGame({
    players: [{ name: 'A', isAI: false }, { name: 'B', isAI: false }],
    expansions: { tradingPosts: true },
    seed: 88,
  });
  // Give player 0: 2 white, 3 blue, 1 black, 3 black? Let's give 2 white + 3 blue + 3 black
  const w2 = CARDS.filter((c) => c.bonus === 'white').slice(0, 2).map((c) => c.id);
  const b3 = CARDS.filter((c) => c.bonus === 'blue').slice(0, 3).map((c) => c.id);
  const bk3 = CARDS.filter((c) => c.bonus === 'black').slice(0, 3).map((c) => c.id);
  st.players[0].cards = [...w2, ...b3, ...bk3];

  // Take 1 gem to trigger end-of-turn unlock check
  st = applyAction(st, { type: 'take-different', colors: ['red', 'green', 'white'] });
  assert.ok(st.players[0].powers.includes('extra-after-same'));
  assert.ok(st.players[0].powers.includes('double-gold'));
  assert.ok(st.players[0].powers.includes('points-per-coa'));

  // Next turn for player 0: take-same red (bank has 4? wait took 1 red -> 3 left, so take-same blue which has 4)
  st.currentPlayer = 0;
  st.bank.blue = 4;
  st = applyAction(st, { type: 'take-same', color: 'blue' });
  assert.equal(st.phase, 'bonus-gem');
  assert.equal(st.pendingBonusGem.excludeColor, 'blue');
  assert.ok(validateAction(st, { type: 'bonus-gem', color: 'blue' })); // excluded
  st = applyAction(st, { type: 'bonus-gem', color: 'red' });
  assert.equal(st.players[0].tokens.red, 2);

  // Verify double-gold lets 1 gold token pay 2 missing green gems
  st.players[0].tokens = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 2 };
  const green4Card = getCardById('01'); // cost 4 green
  const pay = computePayment(st.players[0], green4Card);
  assert.equal(pay.canAfford, true);
  assert.equal(pay.goldNeeded, 2);
});

test('AI vs AI completes cleanly across all expansion combinations', () => {
  const configs = [
    { orient: true, cities: false, tradingPosts: false },
    { orient: false, cities: true, tradingPosts: false },
    { orient: false, cities: false, tradingPosts: true },
    { orient: true, cities: true, tradingPosts: true },
  ];
  for (let i = 0; i < configs.length; i++) {
    const expansions = configs[i];
    let st = createGame({
      players: [
        { name: 'AI-1', isAI: true, difficulty: 'master' },
        { name: 'AI-2', isAI: true, difficulty: 'standard' },
        { name: 'AI-3', isAI: true, difficulty: 'easy' },
      ],
      expansions,
      seed: 3000 + i,
    });
    let steps = 0;
    while (st.phase !== 'game-over' && steps < 600) {
      const cur = st.players[st.currentPlayer];
      st = applyAction(st, chooseAIAction(st, cur.difficulty));
      steps += 1;
    }
    assert.equal(st.phase, 'game-over', `Combo ${JSON.stringify(expansions)} did not finish`);
    assert.ok(st.winners.length >= 1);
  }
});

test('online room service supports lobby, expansions config, AI fill, blind reserve privacy, and turn enforcement', () => {
  const created = createRoom('ABC234', { name: '房主', expansions: { orient: true } });
  const room = created.room;
  const hostToken = created.body.token;
  assert.equal(created.body.room.options.expansions.orient, true);

  // Join player 2
  const joined = roomRequest(room, {
    method: 'POST',
    endpoint: 'join',
    data: { name: '好友B' },
  });
  assert.equal(joined.status, 200);
  const p2Token = joined.body.token;

  // Owner updates expansions to add tradingPosts + adds 1 AI
  const cfgRes = roomRequest(room, {
    method: 'POST',
    endpoint: 'config',
    authorization: `Bearer ${hostToken}`,
    data: { expansions: { orient: true, cities: false, tradingPosts: true } },
  });
  assert.equal(cfgRes.body.room.options.expansions.tradingPosts, true);

  const aiRes = roomRequest(room, {
    method: 'POST',
    endpoint: 'add-ai',
    authorization: `Bearer ${hostToken}`,
    data: { difficulty: 'standard' },
  });
  assert.equal(aiRes.body.room.members.length, 3);

  // Start game
  const started = roomRequest(room, {
    method: 'POST',
    endpoint: 'start',
    authorization: `Bearer ${hostToken}`,
    data: {},
  });
  assert.ok(started.body.room.state);
  assert.equal(started.body.room.state.players.length, 3);

  // Out-of-turn action by P2 is rejected with 403
  assert.throws(
    () =>
      roomRequest(room, {
        method: 'POST',
        endpoint: 'action',
        authorization: `Bearer ${p2Token}`,
        data: { action: { type: 'take-different', colors: ['white', 'blue', 'green'] } },
      }),
    (err) => err.status === 403,
  );

  // Host blind-reserves from Orient deck tier 1
  const hostAct = roomRequest(room, {
    method: 'POST',
    endpoint: 'action',
    authorization: `Bearer ${hostToken}`,
    data: { action: { type: 'reserve-deck', tier: 1, isOrient: true } },
  });
  // Host can see own blind reserved cardId
  assert.ok(hostAct.body.room.state.players[0].reserved[0].cardId);

  // P2 polling sees host's blind reserved card as hidden (cardId === null)
  const p2View = roomRequest(room, {
    method: 'GET',
    endpoint: undefined,
    authorization: `Bearer ${p2Token}`,
  });
  assert.equal(p2View.body.room.state.players[0].reserved[0].cardId, null);
  assert.equal(p2View.body.room.state.players[0].reserved[0].blind, true);

  // P2 takes gems -> triggers AI (seat 3) automatically -> back to Host (seat 1)
  const p2Act = roomRequest(room, {
    method: 'POST',
    endpoint: 'action',
    authorization: `Bearer ${p2Token}`,
    data: { action: { type: 'take-different', colors: ['white', 'blue', 'green'] } },
  });
  assert.equal(p2Act.body.room.state.currentPlayer, 0);

  // Reset back to lobby
  const reset = roomRequest(room, {
    method: 'POST',
    endpoint: 'reset',
    authorization: `Bearer ${hostToken}`,
    data: {},
  });
  assert.equal(reset.body.room.state, null);
});
