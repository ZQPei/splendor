import {
  ALL_TOKENS,
  GEM_COLORS,
  MAX_RESERVED,
  MAX_TOKENS,
  WIN_PRESTIGE,
  applyAction,
  canAffordCard,
  computePayment,
  emptyTokens,
  getCardById,
  getCascadeEligibleCards,
  getCityById,
  getEligibleSatchelColors,
  getNobleById,
  getPlayerBonuses,
  getPlayerPrestige,
  totalTokens,
} from './game.mjs';
import { TRADING_POSTS } from './data.mjs';

function combinations(arr, k) {
  const result = [];
  function helper(start, current) {
    if (current.length === k) {
      result.push(current.slice());
      return;
    }
    for (let i = start; i < arr.length; i++) {
      current.push(arr[i]);
      helper(i + 1, current);
      current.pop();
    }
  }
  helper(0, []);
  return result;
}

function getGoalColorWeights(state, player) {
  const bonuses = getPlayerBonuses(player);
  const weights = { white: 0, blue: 0, green: 0, red: 0, black: 0 };

  if (state.expansions?.cities) {
    for (const cid of state.cities || []) {
      const city = getCityById(cid);
      if (!city) continue;
      let rem = 0;
      for (const c of GEM_COLORS) rem += Math.max(0, (city.req[c] || 0) - bonuses[c]);
      const urgency = rem <= 3 ? 4.5 : rem <= 5 ? 2.6 : 1.4;
      for (const c of GEM_COLORS) {
        const need = Math.max(0, (city.req[c] || 0) - bonuses[c]);
        if (need > 0) weights[c] += urgency * (need / Math.max(1, rem));
      }
      if (city.sameColorReq > 0) {
        // Reward whichever non-req color is closest to sameColorReq
        let bestC = null;
        let bestHave = -1;
        for (const c of GEM_COLORS) {
          if (city.req[c] > 0) continue;
          if (bonuses[c] > bestHave) {
            bestHave = bonuses[c];
            bestC = c;
          }
        }
        if (bestC && bestHave < city.sameColorReq) {
          weights[bestC] += 3.2;
        }
      }
    }
  } else {
    const noblePool = [...state.nobles, ...(player.reservedNobles || [])];
    for (const nid of noblePool) {
      const noble = getNobleById(nid);
      if (!noble) continue;
      let remaining = 0;
      for (const c of GEM_COLORS) {
        remaining += Math.max(0, (noble.req[c] || 0) - bonuses[c]);
      }
      const isReserved = (player.reservedNobles || []).includes(nid);
      const urgency = (remaining <= 2 ? 3.5 : remaining <= 4 ? 2.0 : 1.0) * (isReserved ? 1.4 : 1.0);
      for (const c of GEM_COLORS) {
        const need = Math.max(0, (noble.req[c] || 0) - bonuses[c]);
        if (need > 0) weights[c] += urgency * (need / Math.max(1, remaining));
      }
    }
  }

  if (state.expansions?.tradingPosts) {
    for (const tp of TRADING_POSTS) {
      if ((player.powers || []).includes(tp.id)) continue;
      let rem = 0;
      for (const c of GEM_COLORS) rem += Math.max(0, (tp.req[c] || 0) - bonuses[c]);
      if (rem > 0 && rem <= 3) {
        for (const c of GEM_COLORS) {
          const need = Math.max(0, (tp.req[c] || 0) - bonuses[c]);
          if (need > 0) weights[c] += 1.6 * (need / rem);
        }
      }
    }
  }

  return weights;
}

function getAllVisibleCards(state) {
  const out = [];
  for (const tier of [1, 2, 3]) {
    for (const cid of state.market[tier]) out.push(getCardById(cid));
    for (const cid of state.orientMarket?.[tier] || []) out.push(getCardById(cid));
  }
  return out.filter(Boolean);
}

function cardDeficit(player, card) {
  const bonuses = getPlayerBonuses(player);
  if (card.costType === 'bonuses') {
    let miss = 0;
    for (const c of GEM_COLORS) miss += Math.max(0, (card.cost[c] || 0) - bonuses[c]);
    return { totalMissing: miss * 3, netDeficit: miss * 3, needByColor: { white: 0, blue: 0, green: 0, red: 0, black: 0 } };
  }
  let totalMissing = 0;
  const needByColor = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const c of GEM_COLORS) {
    const rem = Math.max(0, (card.cost[c] || 0) - bonuses[c]);
    const miss = Math.max(0, rem - (player.tokens[c] || 0));
    needByColor[c] = miss;
    totalMissing += miss;
  }
  const goldPower = (player.powers || []).includes('double-gold') ? 2 : 1;
  const wildCap = (player.tokens.gold || 0) * goldPower + (player.goldBags || []).length * 2;
  const netDeficit = Math.max(0, totalMissing - wildCap);
  return { totalMissing, netDeficit, needByColor };
}

function chooseReturnTokens(state, player) {
  const excess = totalTokens(player.tokens) - MAX_TOKENS;
  const ret = emptyTokens();
  if (excess <= 0) return { type: 'return-tokens', tokens: ret };

  const bonuses = getPlayerBonuses(player);
  const keepScore = { white: 0, blue: 0, green: 0, red: 0, black: 0, gold: 100 };
  const targets = [
    ...player.reserved.map((r) => ({ card: getCardById(r.cardId), mult: 3.0 })),
    ...getAllVisibleCards(state).map((card) => ({ card, mult: 1.0 })),
  ];

  for (const { card, mult } of targets) {
    if (!card || card.costType === 'bonuses') continue;
    const { netDeficit, needByColor } = cardDeficit(player, card);
    if (netDeficit <= 4) {
      const w = mult * ((card.points + 1.2) / (netDeficit + 1));
      for (const c of GEM_COLORS) {
        const afterBonus = Math.max(0, (card.cost[c] || 0) - bonuses[c]);
        if (afterBonus > 0) keepScore[c] += w * (needByColor[c] > 0 ? 1.5 : 0.8);
      }
    }
  }

  const owned = { ...player.tokens };
  const justTook = new Set();
  if (state.lastAction) {
    if (state.lastAction.type === 'take-different') {
      for (const c of state.lastAction.colors || []) justTook.add(c);
    } else if (state.lastAction.type === 'take-same' && state.lastAction.color) {
      justTook.add(state.lastAction.color);
    } else if (state.lastAction.type === 'bonus-gem' && state.lastAction.color) {
      justTook.add(state.lastAction.color);
    }
  }
  for (let i = 0; i < excess; i++) {
    let bestColor = null;
    let lowest = Infinity;
    for (const k of ALL_TOKENS) {
      if ((owned[k] || 0) <= 0) continue;
      const score = keepScore[k] - (owned[k] > 3 ? 0.5 : 0) + (justTook.has(k) ? 1.2 : 0);
      if (score < lowest) {
        lowest = score;
        bestColor = k;
      }
    }
    owned[bestColor] -= 1;
    ret[bestColor] += 1;
  }

  return { type: 'return-tokens', tokens: ret };
}

function chooseSatchelColor(state, player) {
  const eligible = getEligibleSatchelColors(player);
  const weights = getGoalColorWeights(state, player);
  eligible.sort((a, b) => (weights[b] || 0) - (weights[a] || 0));
  return { type: 'assign-satchel', color: eligible[0] };
}

function chooseCascadeCard(state, player) {
  const avail = getCascadeEligibleCards(state, player, state.pendingCascadeTier);
  const weights = getGoalColorWeights(state, player);
  let best = avail[0];
  let bestScore = -Infinity;
  for (const cid of avail) {
    const c = getCardById(cid);
    const sc =
      c.points * 15 +
      (c.bonusCount || 1) * 6 +
      (c.bonus ? (weights[c.bonus] || 0) * 4 : 3) +
      (c.cascadeTier > 0 ? 12 : 0) +
      (c.reserveNoble ? 8 : 0);
    if (sc > bestScore) {
      bestScore = sc;
      best = cid;
    }
  }
  return { type: 'cascade-pick', cardId: best };
}

function chooseReserveNoble(state, player) {
  const bonuses = getPlayerBonuses(player);
  let best = state.nobles[0];
  let lowestRem = Infinity;
  for (const nid of state.nobles) {
    const n = getNobleById(nid);
    let rem = 0;
    for (const c of GEM_COLORS) rem += Math.max(0, (n.req[c] || 0) - bonuses[c]);
    if (rem < lowestRem) {
      lowestRem = rem;
      best = nid;
    }
  }
  return { type: 'reserve-noble', nobleId: best };
}

function chooseBonusGem(state, player) {
  const exclude = state.pendingBonusGem?.excludeColor || null;
  const avail = GEM_COLORS.filter((c) => c !== exclude && state.bank[c] > 0);
  if (avail.length === 0) return { type: 'skip-bonus-gem' };
  if (totalTokens(player.tokens) >= MAX_TOKENS) return { type: 'skip-bonus-gem' };

  const weights = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const card of [...player.reserved.map((r) => getCardById(r.cardId)), ...getAllVisibleCards(state)]) {
    if (!card || card.costType === 'bonuses') continue;
    const { netDeficit, needByColor } = cardDeficit(player, card);
    if (netDeficit <= 3) {
      const w = (card.points + 1.5) / (netDeficit + 1);
      for (const c of avail) {
        if (needByColor[c] > 0) weights[c] += w;
      }
    }
  }
  avail.sort((a, b) => weights[b] - weights[a]);
  return { type: 'bonus-gem', color: avail[0] };
}

function resolveImmediateSubPhases(state, playerIndex) {
  let st = state;
  let guard = 0;
  while (
    guard < 12 &&
    st.currentPlayer === playerIndex &&
    st.phase !== 'action' &&
    st.phase !== 'game-over'
  ) {
    const p = st.players[playerIndex];
    if (st.phase === 'assign-satchel') st = applyAction(st, chooseSatchelColor(st, p));
    else if (st.phase === 'cascade-pick') st = applyAction(st, chooseCascadeCard(st, p));
    else if (st.phase === 'reserve-noble') st = applyAction(st, chooseReserveNoble(st, p));
    else if (st.phase === 'bonus-gem') st = applyAction(st, chooseBonusGem(st, p));
    else if (st.phase === 'return-tokens') st = applyAction(st, chooseReturnTokens(st, p));
    else if (st.phase === 'choose-noble') st = applyAction(st, { type: 'choose-noble', nobleId: st.pendingNobles[0] });
    else if (st.phase === 'choose-city') st = applyAction(st, { type: 'choose-city', cityId: st.pendingCities[0] });
    else break;
    guard += 1;
  }
  return st;
}

function enumerateCandidateActions(state, difficulty) {
  const player = state.players[state.currentPlayer];
  const actions = [];

  for (const r of player.reserved) {
    const card = getCardById(r.cardId);
    if (canAffordCard(player, card)) {
      actions.push({ type: 'buy-reserved', cardId: r.cardId });
    }
  }

  for (const card of getAllVisibleCards(state)) {
    if (canAffordCard(player, card)) {
      actions.push({ type: 'buy-market', cardId: card.id });
    }
  }

  const availColors = GEM_COLORS.filter((c) => state.bank[c] > 0);
  if (availColors.length >= 3) {
    for (const combo of combinations(availColors, 3)) {
      actions.push({ type: 'take-different', colors: combo });
    }
  } else if (availColors.length > 0) {
    actions.push({ type: 'take-different', colors: availColors.slice() });
  }

  for (const c of GEM_COLORS) {
    if (state.bank[c] >= 4) {
      actions.push({ type: 'take-same', color: c });
    }
  }

  if (player.reserved.length < MAX_RESERVED) {
    for (const card of getAllVisibleCards(state)) {
      if (difficulty === 'easy' && card.points === 0 && card.expansion === 'base') continue;
      actions.push({ type: 'reserve-market', cardId: card.id });
    }
    if (state.bank.gold > 0 && actions.length < 4) {
      for (const tier of [2, 1, 3]) {
        if (state.decks[tier].length > 0) {
          actions.push({ type: 'reserve-deck', tier, isOrient: false });
          break;
        }
      }
    }
  }

  if (actions.length === 0) actions.push({ type: 'pass' });
  return actions;
}

function evaluateState(nextState, prevState, playerIndex, action, difficulty) {
  const player = nextState.players[playerIndex];
  const prevPlayer = prevState.players[playerIndex];
  const prestige = getPlayerPrestige(player);
  const prevPrestige = getPlayerPrestige(prevPlayer);
  const bonuses = getPlayerBonuses(player);
  const totalBonuses = GEM_COLORS.reduce((s, c) => s + bonuses[c], 0);
  const goalWeights = getGoalColorWeights(nextState, player);

  if (nextState.phase === 'game-over') {
    if (nextState.winners.includes(player.id)) {
      return nextState.winners.length === 1 ? 100000 : 50000;
    }
    return -50000 + prestige * 100;
  }

  let score = 0;
  const lateGame = prestige >= 9 || nextState.finalRound;
  score += prestige * (lateGame ? 32 : 22);
  if (nextState.expansions?.cities) {
    score += (player.cities?.length || 0) * 450;
  } else if (prestige >= WIN_PRESTIGE) {
    score += 300 + (prestige - WIN_PRESTIGE) * 30 - player.cards.length * 2;
  }

  // Nobles & Trading Posts unlocked
  score += (player.nobles.length - prevPlayer.nobles.length) * 60;
  score += ((player.powers?.length || 0) - (prevPlayer.powers?.length || 0)) * 38;
  score += (player.goldBags?.length || 0) * 6.5;

  // Permanent discount engine value
  const engineMult = totalBonuses < 7 ? 12.0 : totalBonuses < 12 ? 8.5 : 5.5;
  score += totalBonuses * engineMult;

  for (const c of GEM_COLORS) {
    score += Math.min(bonuses[c], 5) * (1.8 + goalWeights[c] * 2.5);
  }

  // Proximity to best reachable cards
  const candidateTargets = [
    ...player.reserved.map((r) => ({ card: getCardById(r.cardId), reserved: true })),
    ...getAllVisibleCards(nextState).map((card) => ({ card, reserved: false })),
  ];

  const targetScores = [];
  for (const { card, reserved } of candidateTargets) {
    if (!card) continue;
    const { netDeficit } = cardDeficit(player, card);
    const bonusWorth = card.bonus ? (goalWeights[card.bonus] || 0) * 3.8 * (card.bonusCount || 1) : 3.0;
    const cardValue = card.points * (lateGame ? 15 : 10) + (totalBonuses < 9 ? 7.0 : 3.0) + bonusWorth;
    const proximity = netDeficit === 0 ? 1.45 : 1 / (netDeficit + 0.9);
    targetScores.push(cardValue * proximity * (reserved ? 1.35 : 1.0));
  }
  targetScores.sort((a, b) => b - a);
  score += (targetScores[0] || 0) * 1.9 + (targetScores[1] || 0) * 0.85 + (targetScores[2] || 0) * 0.35;

  // Token economy value
  const tokCount = totalTokens(player.tokens);
  const prevTokCount = totalTokens(prevPlayer.tokens);
  score += Math.min(tokCount, 7) * 1.05 + Math.max(0, tokCount - 7) * 0.35 + (player.tokens.gold || 0) * 1.8;

  if (action.type === 'buy-market' || action.type === 'buy-reserved') {
    const card = getCardById(action.cardId);
    const pay = computePayment(prevPlayer, card);
    score += 7.5 + card.points * 3.5;
    score -= (pay.goldNeeded || 0) * 0.5;
    if (action.type === 'buy-reserved') score += 4.5;
    if (card.points === 0 && totalBonuses < 7 && card.costType === 'tokens') {
      const rawCost = GEM_COLORS.reduce((s, c) => s + (card.cost[c] || 0), 0);
      score += Math.max(0, 5 - rawCost) * 1.5;
    }
  } else if (action.type === 'take-different' || action.type === 'take-same') {
    const netGain = tokCount - prevTokCount;
    if (netGain <= 0) score -= 9.0;
    else if (prevTokCount >= 8) score -= 2.5;
    if (action.type === 'take-same') score += (prevPlayer.powers || []).includes('extra-after-same') ? 3.5 : 0.5;
  } else if (action.type === 'reserve-market') {
    const card = getCardById(action.cardId);
    const { netDeficit } = cardDeficit(prevPlayer, card);
    score -= 5.5 + prevPlayer.reserved.length * 2.5;
    if (prevState.bank.gold > 0) score += 3.2;
    if (card.points >= 2 && netDeficit <= 4) score += 5.0;
    else if (netDeficit > 6) score -= 5.0;

    if (difficulty === 'master') {
      for (const opp of prevState.players) {
        if (opp.id === prevPlayer.id) continue;
        const oppPts = getPlayerPrestige(opp);
        if (canAffordCard(opp, card)) {
          if (oppPts + card.points >= WIN_PRESTIGE) score += 48;
          else if (card.points >= 3) score += 14;
        }
      }
    }
  }

  score += (prestige - prevPrestige) * 4;
  return score;
}

export function chooseAIAction(state, difficulty = 'master') {
  const playerIndex = state.currentPlayer;
  const player = state.players[playerIndex];

  if (state.phase === 'assign-satchel') return chooseSatchelColor(state, player);
  if (state.phase === 'cascade-pick') return chooseCascadeCard(state, player);
  if (state.phase === 'reserve-noble') return chooseReserveNoble(state, player);
  if (state.phase === 'bonus-gem') return chooseBonusGem(state, player);
  if (state.phase === 'return-tokens') return chooseReturnTokens(state, player);
  if (state.phase === 'choose-noble') return { type: 'choose-noble', nobleId: state.pendingNobles[0] };
  if (state.phase === 'choose-city') return { type: 'choose-city', cityId: state.pendingCities[0] };

  const candidates = enumerateCandidateActions(state, difficulty);
  if (candidates.length === 1) return candidates[0];

  const scored = candidates.map((action) => {
    let next = applyAction(state, action);
    next = resolveImmediateSubPhases(next, playerIndex);
    const base = evaluateState(next, state, playerIndex, action, difficulty);
    const noise =
      difficulty === 'easy'
        ? (Math.random() - 0.5) * 26
        : difficulty === 'standard'
          ? (Math.random() - 0.5) * 4.5
          : (Math.random() - 0.5) * 0.6;
    return { action, score: base + noise };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].action;
}
