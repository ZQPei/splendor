import {
  ALL_CARDS,
  ALL_TOKENS,
  CARDS,
  CITIES,
  COAT_OF_ARMS,
  GEM_COLORS,
  NOBLES,
  ORIENT_CARDS,
  TRADING_POSTS,
} from './data.mjs';

export { GEM_COLORS, ALL_TOKENS };

export const INITIAL_GEM_COUNT = { 2: 4, 3: 5, 4: 7 };
export const INITIAL_GOLD_COUNT = 5;
export const MAX_RESERVED = 3;
export const MAX_TOKENS = 10;
export const WIN_PRESTIGE = 15;

export const GEM_NAMES_ZH = {
  white: '钻石',
  blue: '蓝宝石',
  green: '祖母绿',
  red: '红宝石',
  black: '玛瑙',
  gold: '黄金',
};

export function emptyTokens() {
  return { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 0 };
}

export function emptyBonuses() {
  return { white: 0, blue: 0, green: 0, red: 0, black: 0 };
}

export function totalTokens(tokens) {
  let sum = 0;
  for (const k of ALL_TOKENS) sum += tokens[k] || 0;
  return sum;
}

export function createRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng = Math.random) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const CARD_BY_ID = new Map(ALL_CARDS.map((c) => [c.id, c]));
const NOBLE_BY_ID = new Map(NOBLES.map((n) => [n.id, n]));
const CITY_BY_ID = new Map(CITIES.map((c) => [c.id, c]));
const TRADING_POST_BY_ID = new Map(TRADING_POSTS.map((t) => [t.id, t]));

export function getCardById(id) {
  return CARD_BY_ID.get(id) || null;
}

export function getNobleById(id) {
  return NOBLE_BY_ID.get(id) || null;
}

export function getCityById(id) {
  return CITY_BY_ID.get(id) || null;
}

export function getTradingPostById(id) {
  return TRADING_POST_BY_ID.get(id) || null;
}

export function getCardEffectiveBonusColor(player, card) {
  if (!card) return null;
  if (card.bonus) return card.bonus;
  if (card.kind === 'satchel' || card.kind === 'satchel-cascade') {
    return (player.satchelColors && player.satchelColors[card.id]) || null;
  }
  return null;
}

export function getPlayerBonuses(player) {
  const bonuses = emptyBonuses();
  for (const cid of player.cards) {
    const card = CARD_BY_ID.get(cid);
    if (!card) continue;
    const color = getCardEffectiveBonusColor(player, card);
    if (color) bonuses[color] += card.bonusCount || 1;
  }
  return bonuses;
}

export function getPlayerPrestige(player) {
  let pts = 0;
  for (const cid of player.cards) {
    const card = CARD_BY_ID.get(cid);
    if (card) pts += card.points;
  }
  for (const nid of player.nobles) {
    const noble = NOBLE_BY_ID.get(nid);
    if (noble) pts += noble.points;
  }
  const powers = player.powers || [];
  if (powers.includes('five-points')) pts += 5;
  if (powers.includes('points-per-coa')) pts += powers.length;
  return pts;
}

export function getEligibleSatchelColors(player) {
  const bonuses = getPlayerBonuses(player);
  return GEM_COLORS.filter((c) => bonuses[c] >= 1);
}

/**
 * Compute exact payment breakdown for buying a card (supports Base, Orient Satchel/GoldBag/DiscardBonus, Trading Posts DoubleGold).
 * Returns { canAfford, payment, goldNeeded, goldBagsUsed, bonusDiscard, shortfall, reason }
 */
export function computePayment(player, card) {
  const bonuses = getPlayerBonuses(player);
  const payment = emptyTokens();

  if (!card) {
    return { canAfford: false, payment, goldNeeded: 0, goldBagsUsed: 0, bonusDiscard: null, shortfall: 1, reason: '无效卡牌。' };
  }

  // Satchel cards require at least 1 existing colored permanent bonus to attach to
  if (card.kind === 'satchel' || card.kind === 'satchel-cascade') {
    if (getEligibleSatchelColors(player).length === 0) {
      return {
        canAfford: false,
        payment,
        goldNeeded: 0,
        goldBagsUsed: 0,
        bonusDiscard: null,
        shortfall: 1,
        reason: '配袋卡必须附着到你已拥有的一张彩色发展卡上。',
      };
    }
  }

  // Orient O3 discard-bonus cards cost permanent bonuses instead of tokens
  if (card.costType === 'bonuses') {
    let shortfall = 0;
    for (const c of GEM_COLORS) {
      const need = card.cost[c] || 0;
      if (need > 0 && bonuses[c] < need) {
        shortfall += need - bonuses[c];
      }
    }
    return {
      canAfford: shortfall === 0,
      payment,
      goldNeeded: 0,
      goldBagsUsed: 0,
      bonusDiscard: { ...card.cost },
      shortfall,
      reason: shortfall > 0 ? '对应颜色的永久发展卡加成不足（不可用筹码或黄金替代）。' : null,
    };
  }

  // Token-cost cards
  const miss = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const color of GEM_COLORS) {
    const rawCost = card.cost[color] || 0;
    const afterDiscount = Math.max(0, rawCost - bonuses[color]);
    const available = player.tokens[color] || 0;
    const payColor = Math.min(afterDiscount, available);
    payment[color] = payColor;
    if (afterDiscount > available) {
      miss[color] = afterDiscount - available;
    }
  }

  const hasDoubleGold = (player.powers || []).includes('double-gold');
  const goldHave = player.tokens.gold || 0;
  const bagsHave = (player.goldBags || []).length;

  let goldUsed = 0;
  let bagsUsed = 0;
  let remainingShortfall = 0;

  if (hasDoubleGold) {
    // Both gold tokens and gold bags cover up to 2 of a single color
    let pairsNeeded = 0;
    for (const c of GEM_COLORS) {
      if (miss[c] > 0) pairsNeeded += Math.ceil(miss[c] / 2);
    }
    goldUsed = Math.min(pairsNeeded, goldHave);
    const leftPairs = pairsNeeded - goldUsed;
    bagsUsed = Math.min(leftPairs, bagsHave);
    const uncoveredPairs = leftPairs - bagsUsed;
    // Compute exact gem shortfall if unable to cover
    remainingShortfall = uncoveredPairs > 0 ? uncoveredPairs : 0;
  } else {
    // Gold bags cover up to 2 of ONE color; gold tokens cover 1 of ANY color
    const rem = { ...miss };
    let availBags = bagsHave;
    // Phase 1: Use gold bags on colors needing >= 2
    for (const c of GEM_COLORS) {
      while (rem[c] >= 2 && availBags > 0) {
        rem[c] -= 2;
        availBags -= 1;
        bagsUsed += 1;
      }
    }
    let totalRem = GEM_COLORS.reduce((s, c) => s + rem[c], 0);
    // Phase 2: Cover remaining 1s with gold tokens first; if not enough gold, use remaining gold bags
    if (totalRem <= goldHave) {
      goldUsed = totalRem;
      remainingShortfall = 0;
    } else {
      goldUsed = goldHave;
      const afterGold = totalRem - goldHave;
      const extraBags = Math.min(afterGold, availBags);
      bagsUsed += extraBags;
      remainingShortfall = afterGold - extraBags;
    }
  }

  payment.gold = goldUsed;
  return {
    canAfford: remainingShortfall === 0,
    payment,
    goldNeeded: goldUsed,
    goldBagsUsed: bagsUsed,
    bonusDiscard: null,
    shortfall: remainingShortfall,
    reason: remainingShortfall > 0 ? '宝石、黄金与折扣不足。' : null,
  };
}

export function canAffordCard(player, card) {
  return computePayment(player, card).canAfford;
}

export function getEligibleNobles(state, player) {
  if (state.expansions?.cities) return [];
  const bonuses = getPlayerBonuses(player);
  const pool = [...state.nobles, ...(player.reservedNobles || [])];
  const eligible = [];
  for (const nid of pool) {
    const noble = NOBLE_BY_ID.get(nid);
    if (!noble) continue;
    let ok = true;
    for (const color of GEM_COLORS) {
      if (bonuses[color] < (noble.req[color] || 0)) {
        ok = false;
        break;
      }
    }
    if (ok) eligible.push(nid);
  }
  return eligible;
}

export function getEligibleCities(state, player) {
  if (!state.expansions?.cities) return [];
  const pts = getPlayerPrestige(player);
  const bonuses = getPlayerBonuses(player);
  const eligible = [];
  for (const cid of state.cities || []) {
    const city = CITY_BY_ID.get(cid);
    if (!city) continue;
    if (pts < city.points) continue;
    let ok = true;
    for (const color of GEM_COLORS) {
      if (bonuses[color] < (city.req[color] || 0)) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (city.sameColorReq > 0) {
      const otherOk = GEM_COLORS.some((c) => !(city.req[c] > 0) && bonuses[c] >= city.sameColorReq);
      if (!otherOk) continue;
    }
    eligible.push(cid);
  }
  return eligible;
}

export function normalizeExpansions(raw) {
  return {
    orient: Boolean(raw?.orient),
    cities: Boolean(raw?.cities),
    tradingPosts: Boolean(raw?.tradingPosts),
  };
}

export function createGame({ players, expansions = {}, seed = Date.now(), shufflePlayers = false } = {}) {
  const rawConfigs = Array.isArray(players) && players.length >= 2 && players.length <= 4
    ? players
    : [
        { name: '玩家 1', isAI: false },
        { name: '大师 AI', isAI: true, difficulty: 'master' },
      ];

  const exp = normalizeExpansions(expansions);
  const count = rawConfigs.length;
  const rng = createRng(seed);
  const playerConfigs = shufflePlayers ? shuffle(rawConfigs, rng) : rawConfigs;

  const bank = emptyTokens();
  const perGem = INITIAL_GEM_COUNT[count];
  for (const color of GEM_COLORS) bank[color] = perGem;
  bank.gold = INITIAL_GOLD_COUNT;

  const decks = { 1: [], 2: [], 3: [] };
  const market = { 1: [], 2: [], 3: [] };
  const orientDecks = { 1: [], 2: [], 3: [] };
  const orientMarket = { 1: [], 2: [], 3: [] };

  for (const tier of [1, 2, 3]) {
    const tierIds = shuffle(
      CARDS.filter((c) => c.tier === tier).map((c) => c.id),
      rng,
    );
    market[tier] = tierIds.slice(0, 4);
    decks[tier] = tierIds.slice(4);

    if (exp.orient) {
      const oIds = shuffle(
        ORIENT_CARDS.filter((c) => c.tier === tier).map((c) => c.id),
        rng,
      );
      orientMarket[tier] = oIds.slice(0, 2);
      orientDecks[tier] = oIds.slice(2);
    }
  }

  const nobleIds = exp.cities ? [] : shuffle(NOBLES.map((n) => n.id), rng).slice(0, count + 1);
  const cityIds = exp.cities ? shuffle(CITIES.map((c) => c.id), rng).slice(0, 3) : [];

  const playerStates = playerConfigs.map((cfg, idx) => ({
    id: cfg.id ?? idx,
    name: (cfg.name || `玩家 ${idx + 1}`).trim(),
    isAI: Boolean(cfg.isAI),
    difficulty: cfg.difficulty || 'master',
    coaColor: COAT_OF_ARMS[idx % COAT_OF_ARMS.length].id,
    tokens: emptyTokens(),
    cards: [],
    satchelColors: {}, // { [cardId]: gemColor }
    goldBags: [], // O1 gold bag card IDs
    reserved: [], // { cardId, blind, tier }
    nobles: [],
    reservedNobles: [],
    cities: [],
    powers: [],
  }));

  const expNames = [];
  if (exp.orient) expNames.push('东方扩展');
  if (exp.cities) expNames.push('城市扩展');
  if (exp.tradingPosts) expNames.push('贸易站扩展');
  const modeDesc = expNames.length > 0 ? `基础版 + ${expNames.join(' + ')}` : '2014 原版基础规则';

  return {
    version: 2,
    seed,
    expansions: exp,
    turn: 1,
    round: 1,
    currentPlayer: 0,
    phase: 'action', // 'action' | 'assign-satchel' | 'cascade-pick' | 'reserve-noble' | 'bonus-gem' | 'return-tokens' | 'choose-noble' | 'choose-city' | 'game-over'
    finalRound: false,
    finalRoundTriggerBy: null,
    winners: [],
    bank,
    decks,
    market,
    orientDecks,
    orientMarket,
    nobles: nobleIds,
    cities: cityIds,
    pendingNobles: [],
    pendingCities: [],
    pendingEffects: [], // queued sub-steps within a turn
    pendingSatchelCardId: null,
    pendingCascadeTier: 0,
    pendingBonusGem: null, // { reason, excludeColor }
    players: playerStates,
    lastAction: null,
    log: [
      {
        turn: 0,
        round: 1,
        playerId: null,
        text: `新对局开始（${count} 人局 · ${modeDesc} · 每色宝石 ${perGem} 枚${exp.cities ? ` · 3 座城市` : ` · ${nobleIds.length} 位贵族`} · ${playerStates[0].name} 先手）。`,
      },
    ],
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

/**
 * Privacy-safe state projection for online players: hides other players' blind reserved cards.
 */
export function viewForPlayer(state, viewerId) {
  const copy = cloneState(state);
  for (const p of copy.players) {
    if (String(p.id) !== String(viewerId)) {
      p.reserved = p.reserved.map((entry) => {
        if (!entry.blind) return entry;
        const card = CARD_BY_ID.get(entry.cardId);
        return {
          cardId: null,
          blind: true,
          tier: entry.tier || card?.tier || 1,
          isOrient: card?.expansion === 'orient',
        };
      });
    }
  }
  return copy;
}

function findMarketCard(state, cardId) {
  for (const tier of [1, 2, 3]) {
    const idx = state.market[tier].indexOf(cardId);
    if (idx !== -1) return { tier, idx, isOrient: false };
    const oIdx = (state.orientMarket?.[tier] || []).indexOf(cardId);
    if (oIdx !== -1) return { tier, idx: oIdx, isOrient: true };
  }
  return null;
}

function refillMarketSlot(state, tier, idx, isOrient) {
  if (isOrient) {
    if (state.orientDecks[tier].length > 0) {
      state.orientMarket[tier][idx] = state.orientDecks[tier].shift();
    } else {
      state.orientMarket[tier].splice(idx, 1);
    }
  } else {
    if (state.decks[tier].length > 0) {
      state.market[tier][idx] = state.decks[tier].shift();
    } else {
      state.market[tier].splice(idx, 1);
    }
  }
}

export function getCascadeEligibleCards(state, player, tier) {
  const pool = [...(state.market[tier] || []), ...(state.orientMarket?.[tier] || [])];
  const hasAnyBonus = getEligibleSatchelColors(player).length > 0;
  return pool.filter((cid) => {
    const card = CARD_BY_ID.get(cid);
    if (!card) return false;
    if ((card.kind === 'satchel' || card.kind === 'satchel-cascade') && !hasAnyBonus) return false;
    return true;
  });
}

function discardBonusCardsForCost(player, costObj) {
  for (const c of GEM_COLORS) {
    let need = costObj[c] || 0;
    if (need <= 0) continue;
    // Collect cards giving bonus in color c, sorted so 0-point single cards are sacrificed first
    const candidates = player.cards
      .map((cid, index) => ({ cid, index, card: CARD_BY_ID.get(cid) }))
      .filter((x) => x.card && getCardEffectiveBonusColor(player, x.card) === c)
      .sort((a, b) => {
        const aDouble = (a.card.bonusCount || 1) > 1 ? 1 : 0;
        const bDouble = (b.card.bonusCount || 1) > 1 ? 1 : 0;
        if (a.card.points !== b.card.points) return a.card.points - b.card.points;
        return aDouble - bDouble;
      });

    // Prefer exact sum === need using single cards if possible
    const singles = candidates.filter((x) => (x.card.bonusCount || 1) === 1);
    const toRemove = new Set();
    if (singles.length >= need) {
      for (let i = 0; i < need; i++) toRemove.add(singles[i].index);
    } else {
      for (const item of candidates) {
        if (need <= 0) break;
        toRemove.add(item.index);
        need -= item.card.bonusCount || 1;
      }
    }
    player.cards = player.cards.filter((_, idx) => !toRemove.has(idx));
  }
}

function checkTradingPostUnlocks(state, player) {
  if (!state.expansions?.tradingPosts) return;
  const bonuses = getPlayerBonuses(player);
  for (const tp of TRADING_POSTS) {
    if (player.powers.includes(tp.id)) continue;
    let ok = true;
    for (const c of GEM_COLORS) {
      if (bonuses[c] < (tp.req[c] || 0)) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (tp.requiresNoble && !state.expansions.cities && player.nobles.length < 1) {
      continue;
    }
    player.powers.push(tp.id);
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'noble',
      text: `${player.name} 解锁了贸易站技能「${tp.nameZh}」！`,
    });
  }
}

function enqueueCardAcquisition(state, player, card) {
  if (card.kind === 'gold-bag') {
    player.goldBags.push(card.id);
    return;
  }

  player.cards.push(card.id);

  if (card.kind === 'satchel' || card.kind === 'satchel-cascade') {
    const colors = getEligibleSatchelColors(player);
    if (colors.length === 1) {
      player.satchelColors[card.id] = colors[0];
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'buy',
        text: `${player.name} 将配袋附着到了 ${GEM_NAMES_ZH[colors[0]]}（永久 +1）。`,
      });
    } else if (colors.length > 1) {
      state.pendingEffects.unshift({ type: 'assign-satchel', cardId: card.id });
    }
  }

  if (card.cascadeTier > 0) {
    state.pendingEffects.push({ type: 'cascade-pick', tier: card.cascadeTier });
  }

  if (card.reserveNoble && !state.expansions?.cities && state.nobles.length > 0) {
    state.pendingEffects.push({ type: 'reserve-noble' });
  }
}

function continueTurnFlow(state, player) {
  // 1. Drain any queued card / trading post effects
  while (state.pendingEffects.length > 0) {
    const eff = state.pendingEffects.shift();
    if (eff.type === 'assign-satchel') {
      const colors = getEligibleSatchelColors(player);
      if (colors.length === 1) {
        player.satchelColors[eff.cardId] = colors[0];
        continue;
      }
      if (colors.length > 1) {
        state.phase = 'assign-satchel';
        state.pendingSatchelCardId = eff.cardId;
        return;
      }
      continue;
    }
    if (eff.type === 'cascade-pick') {
      const avail = getCascadeEligibleCards(state, player, eff.tier);
      if (avail.length > 0) {
        state.phase = 'cascade-pick';
        state.pendingCascadeTier = eff.tier;
        return;
      }
      continue;
    }
    if (eff.type === 'reserve-noble') {
      if (!state.expansions?.cities && state.nobles.length > 0) {
        state.phase = 'reserve-noble';
        return;
      }
      continue;
    }
    if (eff.type === 'bonus-gem') {
      const avail = GEM_COLORS.filter((c) => c !== eff.excludeColor && state.bank[c] > 0);
      if (avail.length > 0) {
        state.phase = 'bonus-gem';
        state.pendingBonusGem = eff;
        return;
      }
      continue;
    }
  }

  state.pendingSatchelCardId = null;
  state.pendingCascadeTier = 0;
  state.pendingBonusGem = null;

  // 2. Check token overflow (> 10)
  if (totalTokens(player.tokens) > MAX_TOKENS) {
    state.phase = 'return-tokens';
    return;
  }

  // 3. Check Trading Post unlocks (pre-noble)
  checkTradingPostUnlocks(state, player);

  // 4. Cities mode OR Nobles mode
  if (state.expansions?.cities) {
    const eligibleCities = getEligibleCities(state, player);
    if (eligibleCities.length === 1) {
      awardCity(state, player, eligibleCities[0]);
      advanceAfterMilestone(state, player);
      return;
    }
    if (eligibleCities.length > 1) {
      state.phase = 'choose-city';
      state.pendingCities = eligibleCities;
      return;
    }
    advanceAfterMilestone(state, player);
    return;
  }

  const eligibleNobles = getEligibleNobles(state, player);
  if (eligibleNobles.length === 1) {
    awardNoble(state, player, eligibleNobles[0]);
    checkTradingPostUnlocks(state, player); // acquiring a noble can unlock +5 pts trading post
    advanceAfterMilestone(state, player);
    return;
  }
  if (eligibleNobles.length > 1) {
    state.phase = 'choose-noble';
    state.pendingNobles = eligibleNobles;
    return;
  }

  advanceAfterMilestone(state, player);
}

function awardNoble(state, player, nobleId) {
  const bIdx = state.nobles.indexOf(nobleId);
  if (bIdx !== -1) state.nobles.splice(bIdx, 1);
  const rIdx = (player.reservedNobles || []).indexOf(nobleId);
  if (rIdx !== -1) player.reservedNobles.splice(rIdx, 1);
  player.nobles.push(nobleId);
  const noble = NOBLE_BY_ID.get(nobleId);
  state.log.push({
    turn: state.turn,
    round: state.round,
    playerId: player.id,
    type: 'noble',
    text: `${player.name} 吸引了贵族「${noble ? noble.nameZh : nobleId}」拜访（+3 声望）！`,
  });
}

function awardCity(state, player, cityId) {
  const idx = state.cities.indexOf(cityId);
  if (idx !== -1) state.cities.splice(idx, 1);
  player.cities.push(cityId);
  const city = CITY_BY_ID.get(cityId);
  state.log.push({
    turn: state.turn,
    round: state.round,
    playerId: player.id,
    type: 'noble',
    text: `${player.name} 赢得了城市「${city ? city.nameZh : cityId}」的青睐！`,
  });
}

function computeWinners(state) {
  let pool = state.players;
  if (state.expansions?.cities) {
    const withCity = state.players.filter((p) => (p.cities || []).length > 0);
    if (withCity.length > 0) pool = withCity;
  }
  const ranked = pool.map((p) => ({
    id: p.id,
    prestige: getPlayerPrestige(p),
    cardCount: p.cards.length,
  }));
  ranked.sort((a, b) => {
    if (b.prestige !== a.prestige) return b.prestige - a.prestige;
    return a.cardCount - b.cardCount;
  });
  const best = ranked[0];
  return ranked
    .filter((r) => r.prestige === best.prestige && r.cardCount === best.cardCount)
    .map((r) => r.id);
}

function advanceAfterMilestone(state, player) {
  state.pendingNobles = [];
  state.pendingCities = [];

  if (state.expansions?.cities) {
    if (!state.finalRound && (player.cities || []).length > 0) {
      state.finalRound = true;
      state.finalRoundTriggerBy = player.id;
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'milestone',
        text: `${player.name} 率先赢得城市，触发最后一轮！所有玩家将完成相同回合数。`,
      });
    }
  } else {
    const pts = getPlayerPrestige(player);
    if (!state.finalRound && pts >= WIN_PRESTIGE) {
      state.finalRound = true;
      state.finalRoundTriggerBy = player.id;
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'milestone',
        text: `${player.name} 达到 ${pts} 声望，触发最后一轮！所有玩家将完成相同回合数。`,
      });
    }
  }

  const isLastPlayerOfRound = state.currentPlayer === state.players.length - 1;
  if (state.finalRound && isLastPlayerOfRound) {
    state.phase = 'game-over';
    state.winners = computeWinners(state);
    const names = state.winners
      .map((id) => state.players.find((p) => p.id === id)?.name || String(id))
      .join('、');
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: null,
      type: 'gameover',
      text: `对局结束！获胜者：${names}。`,
    });
    return;
  }

  state.turn += 1;
  if (isLastPlayerOfRound) {
    state.currentPlayer = 0;
    state.round += 1;
  } else {
    state.currentPlayer += 1;
  }
  state.phase = 'action';
}

function formatTokenSummary(tokens) {
  return ALL_TOKENS.filter((k) => tokens[k] > 0)
    .map((k) => `${GEM_NAMES_ZH[k]}×${tokens[k]}`)
    .join('、');
}

export function validateAction(state, action) {
  if (!action || typeof action !== 'object') return '无效操作。';
  if (state.phase === 'game-over') return '对局已结束。';
  const player = state.players[state.currentPlayer];

  if (state.phase === 'assign-satchel') {
    if (action.type !== 'assign-satchel') return '请先选择配袋附着的宝石颜色。';
    const eligible = getEligibleSatchelColors(player);
    if (!eligible.includes(action.color)) return '只能将配袋附着到你已拥有永久加成的宝石颜色上。';
    return null;
  }

  if (state.phase === 'cascade-pick') {
    if (action.type !== 'cascade-pick') return '请先免费选择一张联级发展卡。';
    const avail = getCascadeEligibleCards(state, player, state.pendingCascadeTier);
    if (!avail.includes(action.cardId)) return '该卡牌不在本次联级可选范围内。';
    return null;
  }

  if (state.phase === 'reserve-noble') {
    if (action.type !== 'reserve-noble') return '请先选择一位要预订的贵族。';
    if (!state.nobles.includes(action.nobleId)) return '场上不存在该贵族。';
    return null;
  }

  if (state.phase === 'bonus-gem') {
    if (action.type === 'skip-bonus-gem') return null;
    if (action.type !== 'bonus-gem') return '请先领取或跳过贸易站赠送的免费宝石。';
    if (!GEM_COLORS.includes(action.color)) return '不能免费拿取黄金。';
    if (state.pendingBonusGem?.excludeColor === action.color) return '不能拿取与刚才同色的宝石。';
    if ((state.bank[action.color] || 0) < 1) return `${GEM_NAMES_ZH[action.color]}库存不足。`;
    return null;
  }

  if (state.phase === 'return-tokens') {
    if (action.type !== 'return-tokens') return '筹码超过 10 枚，必须先归还多余筹码。';
    const ret = action.tokens || {};
    let retTotal = 0;
    for (const k of ALL_TOKENS) {
      const n = ret[k] || 0;
      if (!Number.isInteger(n) || n < 0) return '归还数量无效。';
      if (n > (player.tokens[k] || 0)) return `持有的${GEM_NAMES_ZH[k]}不足。`;
      retTotal += n;
    }
    const excess = totalTokens(player.tokens) - MAX_TOKENS;
    if (retTotal !== excess) return `需要恰好归还 ${excess} 枚筹码。`;
    return null;
  }

  if (state.phase === 'choose-noble') {
    if (action.type !== 'choose-noble') return '请先选择一位拜访的贵族。';
    if (!state.pendingNobles.includes(action.nobleId)) return '该贵族不在可选范围内。';
    return null;
  }

  if (state.phase === 'choose-city') {
    if (action.type !== 'choose-city') return '请先选择一座要赢得的城市。';
    if (!state.pendingCities.includes(action.cityId)) return '该城市不在可选范围内。';
    return null;
  }

  if (state.phase !== 'action') return '当前阶段不可执行该操作。';

  switch (action.type) {
    case 'take-different': {
      const colors = action.colors;
      if (!Array.isArray(colors) || colors.length < 1 || colors.length > 3) {
        return '请选择 1 至 3 种不同颜色的宝石。';
      }
      const unique = new Set(colors);
      if (unique.size !== colors.length) return '必须选择不同颜色的宝石。';
      for (const c of colors) {
        if (!GEM_COLORS.includes(c)) return '不能直接拿取黄金。';
        if ((state.bank[c] || 0) < 1) return `${GEM_NAMES_ZH[c]}库存不足。`;
      }
      return null;
    }
    case 'take-same': {
      const c = action.color;
      if (!GEM_COLORS.includes(c)) return '请选择一种基础宝石。';
      if ((state.bank[c] || 0) < 4) return `拿取 2 枚同色宝石要求该色库存至少为 4 枚（当前 ${state.bank[c]} 枚）。`;
      return null;
    }
    case 'reserve-market': {
      if (player.reserved.length >= MAX_RESERVED) return '最多只能同时保留 3 张发展卡。';
      if (!findMarketCard(state, action.cardId)) return '场上未找到该发展卡。';
      return null;
    }
    case 'reserve-deck': {
      if (player.reserved.length >= MAX_RESERVED) return '最多只能同时保留 3 张发展卡。';
      const tier = Number(action.tier);
      if (![1, 2, 3].includes(tier)) return '牌库等级无效。';
      const deck = action.isOrient ? state.orientDecks?.[tier] : state.decks[tier];
      if (!deck || deck.length === 0) return `该等级牌库已空。`;
      return null;
    }
    case 'buy-market': {
      const loc = findMarketCard(state, action.cardId);
      if (!loc) return '场上未找到该发展卡。';
      const card = CARD_BY_ID.get(action.cardId);
      const pay = computePayment(player, card);
      if (!pay.canAfford) return pay.reason || '宝石与折扣不足，无法购买该发展卡。';
      return null;
    }
    case 'buy-reserved': {
      const idx = player.reserved.findIndex((r) => r.cardId === action.cardId);
      if (idx === -1) return '保留区中未找到该发展卡。';
      const card = CARD_BY_ID.get(action.cardId);
      const pay = computePayment(player, card);
      if (!pay.canAfford) return pay.reason || '宝石与折扣不足，无法购买该保留卡。';
      return null;
    }
    case 'pass': {
      if (hasAnyStandardMove(state)) return '当前仍有可执行行动，不能跳过回合。';
      return null;
    }
    default:
      return '未知操作类型。';
  }
}

export function hasAnyStandardMove(state) {
  if (state.phase !== 'action') return false;
  const player = state.players[state.currentPlayer];
  if (GEM_COLORS.some((c) => state.bank[c] > 0)) return true;
  if (player.reserved.length < MAX_RESERVED) {
    if (
      [1, 2, 3].some(
        (t) =>
          state.market[t].length > 0 ||
          state.decks[t].length > 0 ||
          (state.orientMarket?.[t]?.length || 0) > 0 ||
          (state.orientDecks?.[t]?.length || 0) > 0,
      )
    ) {
      return true;
    }
  }
  for (const tier of [1, 2, 3]) {
    for (const cid of [...state.market[tier], ...(state.orientMarket?.[tier] || [])]) {
      if (canAffordCard(player, CARD_BY_ID.get(cid))) return true;
    }
  }
  for (const r of player.reserved) {
    if (canAffordCard(player, CARD_BY_ID.get(r.cardId))) return true;
  }
  return false;
}

export function applyAction(prevState, action) {
  const err = validateAction(prevState, action);
  if (err) throw new Error(err);

  const state = cloneState(prevState);
  const player = state.players[state.currentPlayer];
  state.lastAction = { ...action, playerId: player.id, turn: state.turn };

  if (action.type === 'assign-satchel') {
    const cid = state.pendingSatchelCardId;
    player.satchelColors[cid] = action.color;
    state.pendingSatchelCardId = null;
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'buy',
      text: `${player.name} 将配袋附着到了 ${GEM_NAMES_ZH[action.color]}（永久 +1）。`,
    });
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'cascade-pick') {
    const loc = findMarketCard(state, action.cardId);
    const card = CARD_BY_ID.get(action.cardId);
    refillMarketSlot(state, loc.tier, loc.idx, loc.isOrient);
    state.pendingCascadeTier = 0;
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'buy',
      text: `${player.name} 通过东方联级免费获得了等级 ${card.tier} 发展卡${card.bonus ? `（+${GEM_NAMES_ZH[card.bonus]}）` : ''}！`,
    });
    enqueueCardAcquisition(state, player, card);
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'reserve-noble') {
    const idx = state.nobles.indexOf(action.nobleId);
    if (idx !== -1) state.nobles.splice(idx, 1);
    player.reservedNobles.push(action.nobleId);
    const noble = NOBLE_BY_ID.get(action.nobleId);
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'reserve',
      text: `${player.name} 预订了贵族「${noble ? noble.nameZh : action.nobleId}」，其他玩家无法再吸引该贵族。`,
    });
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'bonus-gem') {
    state.bank[action.color] -= 1;
    player.tokens[action.color] += 1;
    state.pendingBonusGem = null;
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'take',
      text: `${player.name} 触发贸易站技能，免费额外拿取了 ${GEM_NAMES_ZH[action.color]}×1。`,
    });
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'skip-bonus-gem') {
    state.pendingBonusGem = null;
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'return-tokens') {
    const ret = action.tokens;
    for (const k of ALL_TOKENS) {
      const n = ret[k] || 0;
      if (n > 0) {
        player.tokens[k] -= n;
        state.bank[k] += n;
      }
    }
    state.log.push({
      turn: state.turn,
      round: state.round,
      playerId: player.id,
      type: 'return',
      text: `${player.name} 归还了 ${formatTokenSummary(ret)}。`,
    });
    continueTurnFlow(state, player);
    return state;
  }

  if (action.type === 'choose-noble') {
    awardNoble(state, player, action.nobleId);
    checkTradingPostUnlocks(state, player);
    advanceAfterMilestone(state, player);
    return state;
  }

  if (action.type === 'choose-city') {
    awardCity(state, player, action.cityId);
    advanceAfterMilestone(state, player);
    return state;
  }

  // Standard turn actions
  switch (action.type) {
    case 'take-different': {
      const gained = emptyTokens();
      for (const c of action.colors) {
        state.bank[c] -= 1;
        player.tokens[c] += 1;
        gained[c] = 1;
      }
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'take',
        text: `${player.name} 拿取了 ${formatTokenSummary(gained)}。`,
      });
      break;
    }
    case 'take-same': {
      const c = action.color;
      state.bank[c] -= 2;
      player.tokens[c] += 2;
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'take',
        text: `${player.name} 拿取了 ${GEM_NAMES_ZH[c]}×2。`,
      });
      if ((player.powers || []).includes('extra-after-same')) {
        state.pendingEffects.push({ type: 'bonus-gem', reason: 'extra-after-same', excludeColor: c });
      }
      break;
    }
    case 'reserve-market': {
      const loc = findMarketCard(state, action.cardId);
      const card = CARD_BY_ID.get(action.cardId);
      player.reserved.push({ cardId: action.cardId, blind: false, tier: card.tier });
      refillMarketSlot(state, loc.tier, loc.idx, loc.isOrient);
      let gotGold = false;
      if (state.bank.gold > 0) {
        state.bank.gold -= 1;
        player.tokens.gold += 1;
        gotGold = true;
      }
      const label = card.bonus ? GEM_NAMES_ZH[card.bonus] : card.kind === 'gold-bag' ? '双黄金袋' : '配袋';
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'reserve',
        text: `${player.name} 保留了${card.expansion === 'orient' ? '东方 ' : ''}等级 ${card.tier} 发展卡（${label}${card.points ? ` · ${card.points}分` : ''}）${gotGold ? '并获得黄金×1' : '（黄金已空）'}。`,
      });
      break;
    }
    case 'reserve-deck': {
      const tier = Number(action.tier);
      const deck = action.isOrient ? state.orientDecks[tier] : state.decks[tier];
      const cardId = deck.shift();
      player.reserved.push({ cardId, blind: true, tier });
      let gotGold = false;
      if (state.bank.gold > 0) {
        state.bank.gold -= 1;
        player.tokens.gold += 1;
        gotGold = true;
      }
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'reserve',
        text: `${player.name} 从${action.isOrient ? '东方 ' : ''}等级 ${tier} 牌库顶盲保留了 1 张发展卡${gotGold ? '并获得黄金×1' : '（黄金已空）'}。`,
      });
      break;
    }
    case 'buy-market':
    case 'buy-reserved': {
      const isMarket = action.type === 'buy-market';
      const loc = isMarket ? findMarketCard(state, action.cardId) : null;
      const rIdx = isMarket ? -1 : player.reserved.findIndex((r) => r.cardId === action.cardId);
      const card = CARD_BY_ID.get(action.cardId);
      const pay = computePayment(player, card);

      let payText = '';
      if (pay.bonusDiscard) {
        discardBonusCardsForCost(player, pay.bonusDiscard);
        payText = '弃置 ' + GEM_COLORS.filter((c) => pay.bonusDiscard[c] > 0).map((c) => `${GEM_NAMES_ZH[c]}发展卡×${pay.bonusDiscard[c]}`).join('、');
      } else {
        for (const k of ALL_TOKENS) {
          if (pay.payment[k] > 0) {
            player.tokens[k] -= pay.payment[k];
            state.bank[k] += pay.payment[k];
          }
        }
        if (pay.goldBagsUsed > 0) {
          player.goldBags.splice(0, pay.goldBagsUsed);
        }
        const parts = [];
        const tokStr = formatTokenSummary(pay.payment);
        if (tokStr) parts.push(tokStr);
        if (pay.goldBagsUsed > 0) parts.push(`黄金袋×${pay.goldBagsUsed}`);
        payText = parts.length > 0 ? `支付 ${parts.join(' + ')}` : '免费（全额折扣）';
      }

      if (isMarket) {
        refillMarketSlot(state, loc.tier, loc.idx, loc.isOrient);
      } else {
        player.reserved.splice(rIdx, 1);
      }

      const bonusDesc =
        card.kind === 'gold-bag'
          ? '双黄金袋'
          : card.kind === 'satchel' || card.kind === 'satchel-cascade'
            ? '配袋'
            : `+${GEM_NAMES_ZH[card.bonus]}${card.bonusCount > 1 ? `×${card.bonusCount}` : ''}`;

      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'buy',
        text: `${player.name} 购买了${isMarket ? '' : '保留区'}${card.expansion === 'orient' ? '东方 ' : ''}等级 ${card.tier} 发展卡（${bonusDesc}${card.points ? `，+${card.points}分` : ''}），${payText}。`,
      });

      const hadBuyPowerBefore = (player.powers || []).includes('extra-after-buy');
      enqueueCardAcquisition(state, player, card);
      if (hadBuyPowerBefore) {
        state.pendingEffects.push({ type: 'bonus-gem', reason: 'extra-after-buy', excludeColor: null });
      }
      break;
    }
    case 'pass': {
      state.log.push({
        turn: state.turn,
        round: state.round,
        playerId: player.id,
        type: 'pass',
        text: `${player.name} 无可用行动，跳过本回合。`,
      });
      break;
    }
  }

  continueTurnFlow(state, player);
  return state;
}
