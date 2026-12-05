import {
  ALL_TOKENS,
  GEM_COLORS,
  MAX_RESERVED,
  MAX_TOKENS,
  WIN_PRESTIGE,
  applyAction,
  canAffordCard,
  cloneState,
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

function getAllVisibleCards(state) {
  const out = [];
  for (const tier of [1, 2, 3]) {
    for (const cid of state.market[tier]) {
      if (cid) out.push(getCardById(cid));
    }
    for (const cid of state.orientMarket?.[tier] || []) {
      if (cid) out.push(getCardById(cid));
    }
  }
  return out;
}

function getVisibleCardsForPlayer(state, playerIndex) {
  const p = state.players[playerIndex];
  const out = [];
  for (const r of p.reserved) {
    if (r.cardId) {
      const c = getCardById(r.cardId);
      if (c) out.push({ card: c, reserved: true });
    }
  }
  for (const c of getAllVisibleCards(state)) {
    out.push({ card: c, reserved: false });
  }
  return out;
}

/**
 * Exact minimum-turn estimator to acquire `card` given player's tokens, bonuses, powers, and bank stock.
 */
function turnsToAfford(player, bank, card) {
  const bonuses = getPlayerBonuses(player);
  const needByColor = { white: 0, blue: 0, green: 0, red: 0, black: 0 };

  if (!card) {
    return { turns: 99, totalMissing: 99, netDeficit: 99, needByColor };
  }

  if (card.costType === 'bonuses') {
    let miss = 0;
    for (const c of GEM_COLORS) {
      const m = Math.max(0, (card.cost[c] || 0) - bonuses[c]);
      needByColor[c] = m;
      miss += m;
    }
    return { turns: miss === 0 ? 0 : miss * 2.5, totalMissing: miss * 3, netDeficit: miss * 3, needByColor };
  }

  if (card.kind === 'satchel' || card.kind === 'satchel-cascade') {
    if (getEligibleSatchelColors(player).length === 0) {
      return { turns: 99, totalMissing: 99, netDeficit: 99, needByColor };
    }
  }

  let totalMissing = 0;
  for (const c of GEM_COLORS) {
    const rem = Math.max(0, (card.cost[c] || 0) - bonuses[c]);
    const miss = Math.max(0, rem - (player.tokens[c] || 0));
    needByColor[c] = miss;
    totalMissing += miss;
  }

  if (totalMissing === 0) {
    return { turns: 0, totalMissing: 0, netDeficit: 0, needByColor };
  }

  // Greedily apply Gold Bags + Gold tokens to bottleneck/scarce colors
  const rem = { ...needByColor };
  const goldVal = (player.powers || []).includes('double-gold') ? 2 : 1;
  let goldBags = (player.goldBags || []).length;
  let goldTokens = player.tokens.gold || 0;

  const pickWildTarget = (preferTwo) => {
    let bestC = null;
    let bestPrio = -1;
    for (const c of GEM_COLORS) {
      if (rem[c] <= 0) continue;
      const bankShort = (bank[c] || 0) < rem[c] ? 100 : (bank[c] || 0) < 4 && rem[c] >= 2 ? 25 : 0;
      const twoBonus = preferTwo && rem[c] >= 2 ? 15 : 0;
      const prio = bankShort + twoBonus + rem[c] * 6;
      if (prio > bestPrio) {
        bestPrio = prio;
        bestC = c;
      }
    }
    return bestC;
  };

  while (goldBags > 0) {
    const c = pickWildTarget(true);
    if (!c) break;
    rem[c] = Math.max(0, rem[c] - 2);
    goldBags -= 1;
  }
  while (goldTokens > 0) {
    const c = pickWildTarget(goldVal >= 2);
    if (!c) break;
    rem[c] = Math.max(0, rem[c] - goldVal);
    goldTokens -= 1;
  }

  let netDeficit = 0;
  for (const c of GEM_COLORS) netDeficit += rem[c];
  if (netDeficit === 0) {
    return { turns: 0, totalMissing, netDeficit: 0, needByColor };
  }

  // Simulate minimum gem-taking turns against bank
  const simBank = { ...bank };
  const simRem = { ...rem };
  let turns = 0;
  let left = netDeficit;
  const hasExtraSame = (player.powers || []).includes('extra-after-same');

  while (left > 0 && turns < 10) {
    const neededColors = GEM_COLORS.filter((c) => simRem[c] > 0);
    const availNeeded = neededColors.filter((c) => (simBank[c] || 0) > 0);

    if (availNeeded.length === 0) {
      if ((simBank.gold || 0) > 0) {
        simBank.gold -= 1;
        let topC = neededColors[0];
        for (const c of neededColors) if (simRem[c] > simRem[topC]) topC = c;
        const cut = Math.min(simRem[topC], goldVal);
        simRem[topC] -= cut;
        left -= cut;
        turns += 1.25;
      } else {
        turns += 6 + left * 2;
        break;
      }
      continue;
    }

    availNeeded.sort((a, b) => simRem[b] - simRem[a]);
    const top = availNeeded[0];
    const canDoubleTop = simRem[top] >= 2 && (simBank[top] || 0) >= 4;
    const distinctGain = Math.min(3, availNeeded.length);

    if (canDoubleTop && (distinctGain <= 2 || simRem[top] > Math.ceil(left / 3) || hasExtraSame)) {
      simBank[top] -= 2;
      simRem[top] -= 2;
      left -= 2;
      if (hasExtraSame && left > 0) {
        const extra = availNeeded.find((c) => c !== top && simRem[c] > 0 && (simBank[c] || 0) > 0);
        if (extra) {
          simBank[extra] -= 1;
          simRem[extra] -= 1;
          left -= 1;
        }
      }
      turns += 1;
    } else {
      const picks = availNeeded.slice(0, 3);
      for (const c of picks) {
        simBank[c] -= 1;
        simRem[c] -= 1;
        left -= 1;
      }
      turns += 1;
    }
  }

  let tokensRequiredToPay = 0;
  for (const c of GEM_COLORS) tokensRequiredToPay += Math.max(0, (card.cost[c] || 0) - bonuses[c]);
  const maxWildSave = (player.goldBags || []).length * 2 + (player.tokens.gold || 0) * Math.max(0, goldVal - 1);
  if (tokensRequiredToPay - maxWildSave > MAX_TOKENS) {
    turns += 5;
  }

  return { turns, totalMissing, netDeficit, needByColor };
}

function getFocusedGoalWeights(state, player) {
  const bonuses = getPlayerBonuses(player);
  const weights = { white: 0, blue: 0, green: 0, red: 0, black: 0 };

  if (state.expansions?.cities) {
    const scoredCities = (state.cities || [])
      .map((cid) => {
        const city = getCityById(cid);
        if (!city) return null;
        let rem = 0;
        for (const c of GEM_COLORS) rem += Math.max(0, (city.req[c] || 0) - bonuses[c]);
        let bestSameC = null;
        let bestSameRem = 0;
        if (city.sameColorReq > 0) {
          let bestHave = -1;
          for (const c of GEM_COLORS) {
            if (city.req[c] > 0) continue;
            if (bonuses[c] > bestHave) {
              bestHave = bonuses[c];
              bestSameC = c;
            }
          }
          bestSameRem = Math.max(0, city.sameColorReq - Math.max(0, bestHave));
          rem += bestSameRem;
        }
        const ptsRem = Math.max(0, city.points - getPlayerPrestige(player));
        return { city, rem, bestSameC, bestSameRem, dist: rem + ptsRem * 0.5 };
      })
      .filter(Boolean)
      .sort((a, b) => a.dist - b.dist);

    scoredCities.slice(0, 2).forEach((entry, rank) => {
      const rankMult = rank === 0 ? 1.5 : 0.5;
      const urgency = (entry.rem <= 2 ? 6.0 : entry.rem <= 4 ? 3.5 : 1.8) * rankMult;
      for (const c of GEM_COLORS) {
        const need = Math.max(0, (entry.city.req[c] || 0) - bonuses[c]);
        if (need > 0) weights[c] += urgency * (need / Math.max(1, entry.rem));
      }
      if (entry.bestSameC && entry.bestSameRem > 0) {
        weights[entry.bestSameC] += urgency * 0.85;
      }
    });
  } else {
    const noblePool = [...state.nobles, ...(player.reservedNobles || [])];
    const scoredNobles = noblePool
      .map((nid) => {
        const noble = getNobleById(nid);
        if (!noble) return null;
        let rem = 0;
        for (const c of GEM_COLORS) rem += Math.max(0, (noble.req[c] || 0) - bonuses[c]);
        const isReserved = (player.reservedNobles || []).includes(nid);
        return { noble, rem, effRem: rem - (isReserved ? 1.0 : 0) };
      })
      .filter(Boolean)
      .sort((a, b) => a.effRem - b.effRem);

    scoredNobles.slice(0, 2).forEach((entry, rank) => {
      const rankMult = rank === 0 ? 1.45 : 0.65;
      const urgency = (entry.rem <= 1 ? 8.5 : entry.rem === 2 ? 5.2 : entry.rem <= 4 ? 2.6 : 1.2) * rankMult;
      for (const c of GEM_COLORS) {
        const need = Math.max(0, (entry.noble.req[c] || 0) - bonuses[c]);
        if (need > 0) weights[c] += urgency * (need / Math.max(1, entry.rem));
      }
    });
  }

  if (state.expansions?.tradingPosts) {
    const tpPrio = {
      'extra-after-buy': 2.8,
      'extra-after-same': 2.3,
      'double-gold': 1.9,
      'five-points': 2.4,
      'points-per-coa': 1.3,
    };
    for (const tp of TRADING_POSTS) {
      if ((player.powers || []).includes(tp.id)) continue;
      let rem = 0;
      for (const c of GEM_COLORS) rem += Math.max(0, (tp.req[c] || 0) - bonuses[c]);
      if (rem > 0 && rem <= 3) {
        const base = (tpPrio[tp.id] || 1.5) * (rem === 1 ? 2.2 : rem === 2 ? 1.3 : 0.7);
        for (const c of GEM_COLORS) {
          const need = Math.max(0, (tp.req[c] || 0) - bonuses[c]);
          if (need > 0) weights[c] += base * (need / rem);
        }
      }
    }
  }

  return weights;
}

function immediateGoalGain(state, player, bonusColor, bonusAmount, extraPts) {
  const bonuses = getPlayerBonuses(player);
  if (bonusColor) bonuses[bonusColor] = (bonuses[bonusColor] || 0) + (bonusAmount || 1);
  const newPts = getPlayerPrestige(player) + extraPts;

  if (state.expansions?.cities) {
    for (const cid of state.cities || []) {
      const city = getCityById(cid);
      if (!city || newPts < city.points) continue;
      let ok = true;
      for (const c of GEM_COLORS) {
        if (bonuses[c] < (city.req[c] || 0)) {
          ok = false;
          break;
        }
      }
      if (ok && city.sameColorReq > 0) {
        ok = GEM_COLORS.some((c) => !(city.req[c] > 0) && bonuses[c] >= city.sameColorReq);
      }
      if (ok) return { noblePts: 0, winsCity: true };
    }
    return { noblePts: 0, winsCity: false };
  }

  const pool = [...(player.reservedNobles || []), ...state.nobles];
  for (const nid of pool) {
    const n = getNobleById(nid);
    if (!n) continue;
    let ok = true;
    for (const c of GEM_COLORS) {
      if (bonuses[c] < (n.req[c] || 0)) {
        ok = false;
        break;
      }
    }
    if (ok) return { noblePts: 3, winsCity: false };
  }
  return { noblePts: 0, winsCity: false };
}

function analyzePlan(state, playerIndex) {
  const player = state.players[playerIndex];
  const bonuses = getPlayerBonuses(player);
  const totalBonuses = GEM_COLORS.reduce((s, c) => s + bonuses[c], 0);
  const prestige = getPlayerPrestige(player);
  const goalWeights = getFocusedGoalWeights(state, player);
  const lateGame = prestige >= 8 || state.finalRound || totalBonuses >= 7;

  const visible = getVisibleCardsForPlayer(state, playerIndex);
  const targets = [];

  for (const { card, reserved } of visible) {
    const info = turnsToAfford(player, state.bank, card);
    if (info.turns > 5.5) continue;

    const imm = immediateGoalGain(state, player, card.bonus, card.bonusCount || 1, card.points);
    const effPts = card.points + imm.noblePts + (imm.winsCity ? 12 : 0);
    const bonusSynergy = card.bonus ? (goalWeights[card.bonus] || 0) * (card.bonusCount || 1) : 1.0;

    let specialVal = 0;
    if (card.kind === 'double') specialVal = 16;
    else if (card.kind === 'cascade' || card.kind === 'satchel-cascade') specialVal = 19;
    else if (card.kind === 'reserve-noble') specialVal = 10;
    else if (card.kind === 'gold-bag') specialVal = 9;

    const engineWorth = totalBonuses < 4 ? 12.5 : totalBonuses < 6 ? 8.0 : totalBonuses < 8 ? 3.5 : 0.8;
    const rawValue =
      effPts * (lateGame ? 26.0 : 19.0) +
      (card.points >= 2 ? card.points * 3.0 : 0) +
      engineWorth +
      bonusSynergy * 1.8 +
      specialVal;

    // Tiny 1.05x nudge for reserved cards (real value, NOT fake reserve inflation!)
    const tempo = (rawValue / (info.turns + 1.0)) * (reserved ? 1.05 : 1.0);
    targets.push({ card, reserved, info, effPts, rawValue, tempo });
  }

  targets.sort((a, b) => b.tempo - a.tempo);

  const colorSynergy = { ...goalWeights };
  const anchorCards = targets.filter((t) => t.reserved || t.card.points >= 2 || t.card.tier >= 2).slice(0, 3);
  for (const tgt of anchorCards) {
    if (tgt.card.costType !== 'tokens') continue;
    const mult = (tgt.reserved ? 1.4 : 0.95) * ((tgt.card.points + 1.5) / (tgt.info.turns + 1.4));
    for (const c of GEM_COLORS) {
      const rem = Math.max(0, (tgt.card.cost[c] || 0) - bonuses[c]);
      if (rem > 0) colorSynergy[c] += mult * Math.min(rem, 4) * 0.35;
    }
  }

  return { bonuses, totalBonuses, prestige, lateGame, goalWeights, colorSynergy, targets };
}

/**
 * Pure static board evaluation for `playerIndex` (zero double-counting of move types!).
 */
function evaluateBoard(state, playerIndex) {
  const player = state.players[playerIndex];
  const prestige = getPlayerPrestige(player);

  if (state.phase === 'game-over') {
    if (state.winners.includes(player.id)) {
      return state.winners.length === 1 ? 100000 + prestige * 60 - player.cards.length * 6 : 40000;
    }
    return -50000 + prestige * 100 - player.cards.length * 2;
  }

  const plan = analyzePlan(state, playerIndex);
  const { bonuses, totalBonuses, lateGame, goalWeights, colorSynergy, targets } = plan;

  let score = 0;

  // 1. Prestige (dominates as game progresses)
  const ptsWeight = state.finalRound ? 64 : prestige >= 10 ? 54 : prestige >= 6 ? 44 : 36;
  score += prestige * ptsWeight;

  if (state.expansions?.cities) {
    score += (player.cities?.length || 0) * 700;
  } else if (prestige >= WIN_PRESTIGE) {
    score += 520 + (prestige - WIN_PRESTIGE) * 60 - player.cards.length * 5;
  }

  // 2. Permanent discount engine (strong for first 5 cards, rapidly tapers after 7!)
  let engineVal = 0;
  for (let i = 0; i < totalBonuses; i++) {
    engineVal += i < 3 ? 15.5 : i < 5 ? 11.5 : i < 7 ? 6.5 : i < 9 ? 2.5 : 0.8;
  }
  score += engineVal;

  for (const c of GEM_COLORS) {
    const b = bonuses[c];
    if (b <= 0) continue;
    score += Math.min(b, 5) * (0.8 + (colorSynergy[c] || 0) * 1.1 + (goalWeights[c] || 0) * 1.3);
  }

  // Trading Post powers & Orient Gold Bags
  const powers = player.powers || [];
  if (powers.includes('extra-after-buy')) score += lateGame ? 20 : 48;
  if (powers.includes('extra-after-same')) score += lateGame ? 16 : 38;
  if (powers.includes('double-gold')) score += 28;
  if (powers.includes('five-points')) score += 10;
  if (powers.includes('points-per-coa')) score += 12;
  score += (player.goldBags?.length || 0) * 12;

  // 3. Tempo proximity to our best 2 reachable cards (exact turnsToAfford!)
  if (targets.length > 0) {
    score += (targets[0]?.tempo || 0) * 1.85;
    score += (targets[1]?.tempo || 0) * 0.75;
  }

  // Explicit reward for being able to BUY a strong card NEXT turn (turns === 0)
  const bestReady = targets.find((t) => t.info.turns === 0);
  if (bestReady) {
    score += 9 + bestReady.effPts * (lateGame ? 8.5 : 5.0) + (bestReady.reserved ? 6.5 : 0);
  }

  // 4. Token economy: 3 useful colored gems (~10.2) > 1 Gold (~4.8) so AI NEVER spams reserves early!
  const tokCount = totalTokens(player.tokens);
  const goldCount = player.tokens.gold || 0;
  const goldVal = powers.includes('double-gold') ? 9.2 : 4.8;
  score += goldCount * goldVal;

  const topNeed = { white: 0, blue: 0, green: 0, red: 0, black: 0 };
  for (const tgt of targets.slice(0, 3)) {
    if (tgt.card.costType !== 'tokens') continue;
    for (const c of GEM_COLORS) {
      const need = Math.max(0, (tgt.card.cost[c] || 0) - bonuses[c]);
      if (need > topNeed[c]) topNeed[c] = need;
    }
  }
  for (const c of GEM_COLORS) {
    const held = player.tokens[c] || 0;
    if (held <= 0) continue;
    const useful = Math.min(held, topNeed[c]);
    const excess = held - useful;
    score += useful * 3.5 + excess * 1.0;
  }

  // Hand-cap penalty encourages converting tokens into cards instead of stalling at 10!
  if (tokCount >= 9) {
    score -= (tokCount - 8) * 3.5;
  }

  // 5. Reserved hand discipline: penalize clogging with unreachable reserves
  for (const r of player.reserved) {
    if (!r.cardId) continue;
    const rc = getCardById(r.cardId);
    const rt = turnsToAfford(player, state.bank, rc);
    if (rt.turns <= 1.2 && rc.points >= 2) score += 3.5 + rc.points * 1.4;
    else if (rt.turns >= 3.5) score -= 7.5;
  }
  if (player.reserved.length >= 3) {
    score -= 6.0;
  }

  // 6. Noble proximity bonus
  if (!state.expansions?.cities) {
    for (const nid of [...state.nobles, ...(player.reservedNobles || [])]) {
      const n = getNobleById(nid);
      if (!n) continue;
      let rem = 0;
      for (const c of GEM_COLORS) rem += Math.max(0, (n.req[c] || 0) - bonuses[c]);
      if (rem === 1) score += 26;
      else if (rem === 2) score += 11;
      else if (rem === 3) score += 3.5;
    }
  }

  return score;
}

/**
 * Exact search over token-return combinations (at most ~30 combos for excess <= 3)
 * so AI NEVER discards saved gems needed for its top reachable card!
 */
function chooseReturnTokens(state, player) {
  const excess = totalTokens(player.tokens) - MAX_TOKENS;
  const ret = emptyTokens();
  if (excess <= 0) return { type: 'return-tokens', tokens: ret };

  const pIdx = state.players.findIndex((p) => p.id === player.id);
  const idx = pIdx >= 0 ? pIdx : state.currentPlayer;

  const justTook = new Set();
  if (state.lastAction) {
    if (state.lastAction.type === 'take-different') {
      for (const c of state.lastAction.colors || []) justTook.add(c);
    } else if ((state.lastAction.type === 'take-same' || state.lastAction.type === 'bonus-gem') && state.lastAction.color) {
      justTook.add(state.lastAction.color);
    }
  }

  // Enumerate all distinct color combinations of size `excess` from non-gold (and gold only if forced)
  const combos = [];
  const colorsAvail = GEM_COLORS.filter((c) => (player.tokens[c] || 0) > 0);
  const totalNonGold = colorsAvail.reduce((s, c) => s + player.tokens[c], 0);
  const poolOrder = totalNonGold >= excess ? colorsAvail : [...colorsAvail, 'gold'];

  function gen(pos, left, cur) {
    if (left === 0) {
      combos.push({ ...cur });
      return;
    }
    if (pos >= poolOrder.length) return;
    const c = poolOrder[pos];
    const maxTake = Math.min(left, player.tokens[c] || 0);
    for (let k = 0; k <= maxTake; k++) {
      if (k > 0) cur[c] = k;
      else delete cur[c];
      gen(pos + 1, left - k, cur);
    }
    delete cur[c];
  }
  gen(0, excess, {});

  // Fast target-based scoring of every return combo
  const visible = getVisibleCardsForPlayer(state, idx).filter((x) => x.card.costType === 'tokens');
  let bestCombo = combos[0] || {};
  let bestScore = -Infinity;

  for (const combo of combos) {
    const testTokens = { ...player.tokens };
    let returnedJustTook = 0;
    for (const [c, cnt] of Object.entries(combo)) {
      testTokens[c] -= cnt;
      if (justTook.has(c)) returnedJustTook += cnt;
    }
    const testPlayer = { ...player, tokens: testTokens };

    let bestCardScore = -Infinity;
    let secondCardScore = -Infinity;
    let minDeficit = 99;
    let affordableBonus = 0;

    for (const { card, reserved } of visible) {
      const t = turnsToAfford(testPlayer, state.bank, card);
      if (t.netDeficit < minDeficit) minDeficit = t.netDeficit;
      if (t.turns === 0) {
        affordableBonus = Math.max(affordableBonus, 35 + card.points * 15 + (reserved ? 12 : 0));
      }
      const val = ((card.points * 16 + 8) / (t.turns + 0.85)) * (reserved ? 1.15 : 1.0);
      if (val > bestCardScore) {
        secondCardScore = bestCardScore;
        bestCardScore = val;
      } else if (val > secondCardScore) {
        secondCardScore = val;
      }
    }

    const sc =
      affordableBonus +
      (bestCardScore === -Infinity ? 0 : bestCardScore * 1.4) +
      (secondCardScore === -Infinity ? 0 : secondCardScore * 0.45) -
      minDeficit * 6 -
      returnedJustTook * 14 -
      (combo.gold || 0) * 120;

    if (sc > bestScore) {
      bestScore = sc;
      bestCombo = combo;
    }
  }

  for (const [c, cnt] of Object.entries(bestCombo)) {
    ret[c] = cnt;
  }
  return { type: 'return-tokens', tokens: ret };
}

function chooseSatchelColor(state, player) {
  const eligible = getEligibleSatchelColors(player);
  const pIdx = state.players.findIndex((p) => p.id === player.id);
  const plan = analyzePlan(state, pIdx >= 0 ? pIdx : state.currentPlayer);

  let bestC = eligible[0];
  let bestScore = -Infinity;
  for (const c of eligible) {
    const imm = immediateGoalGain(state, player, c, 1, 0);
    const sc =
      (imm.winsCity ? 500 : 0) +
      imm.noblePts * 45 +
      (plan.colorSynergy[c] || 0) * 6 +
      (plan.goalWeights[c] || 0) * 8;
    if (sc > bestScore) {
      bestScore = sc;
      bestC = c;
    }
  }
  return { type: 'assign-satchel', color: bestC };
}

function chooseCascadeCard(state, player) {
  const avail = getCascadeEligibleCards(state, player, state.pendingCascadeTier);
  const pIdx = state.players.findIndex((p) => p.id === player.id);
  const plan = analyzePlan(state, pIdx >= 0 ? pIdx : state.currentPlayer);
  let best = avail[0];
  let bestScore = -Infinity;
  for (const cid of avail) {
    const c = getCardById(cid);
    const imm = immediateGoalGain(state, player, c.bonus, c.bonusCount || 1, c.points);
    const sc =
      (imm.winsCity ? 500 : 0) +
      (c.points + imm.noblePts) * 26 +
      (c.bonusCount || 1) * 8 +
      (c.bonus ? (plan.colorSynergy[c.bonus] || 0) * 5 : 4) +
      (c.cascadeTier > 0 ? 20 : 0) +
      (c.reserveNoble ? 11 : 0);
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
  let bestScore = -Infinity;
  for (const nid of state.nobles) {
    const n = getNobleById(nid);
    let myRem = 0;
    for (const c of GEM_COLORS) myRem += Math.max(0, (n.req[c] || 0) - bonuses[c]);
    let oppThreat = 0;
    for (const opp of state.players) {
      if (opp.id === player.id) continue;
      const ob = getPlayerBonuses(opp);
      let oppRem = 0;
      for (const c of GEM_COLORS) oppRem += Math.max(0, (n.req[c] || 0) - ob[c]);
      if (oppRem <= 2) oppThreat = Math.max(oppThreat, (3 - oppRem) * 9);
    }
    const sc = (10 - myRem) * 5 + oppThreat;
    if (sc > bestScore) {
      bestScore = sc;
      best = nid;
    }
  }
  return { type: 'reserve-noble', nobleId: best };
}

function chooseBonusGem(state, player) {
  const exclude = state.pendingBonusGem?.excludeColor || null;
  const avail = GEM_COLORS.filter((c) => c !== exclude && state.bank[c] > 0);
  if (avail.length === 0 || totalTokens(player.tokens) >= MAX_TOKENS) {
    return { type: 'skip-bonus-gem' };
  }

  const pIdx = state.players.findIndex((p) => p.id === player.id);
  const plan = analyzePlan(state, pIdx >= 0 ? pIdx : state.currentPlayer);
  const weights = { white: 0, blue: 0, green: 0, red: 0, black: 0 };

  for (const tgt of plan.targets.slice(0, 5)) {
    if (tgt.card.costType === 'bonuses') continue;
    const w = (tgt.reserved ? 2.2 : 1.0) * (tgt.tempo / 10);
    for (const c of avail) {
      if (tgt.info.needByColor[c] > 0) weights[c] += w;
    }
  }
  avail.sort((a, b) => weights[b] - weights[a]);
  return { type: 'bonus-gem', color: avail[0] };
}

function chooseBestCity(state) {
  let best = state.pendingCities[0];
  let bestPts = -1;
  for (const cid of state.pendingCities) {
    const city = getCityById(cid);
    if (city && city.points > bestPts) {
      bestPts = city.points;
      best = cid;
    }
  }
  return { type: 'choose-city', cityId: best };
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
    else if (st.phase === 'choose-city') st = applyAction(st, chooseBestCity(st));
    else break;
    guard += 1;
  }
  return st;
}

function maskHiddenInfo(state, viewerIndex) {
  const copy = cloneState(state);
  copy.decks = { 1: [], 2: [], 3: [] };
  if (copy.orientDecks) copy.orientDecks = { 1: [], 2: [], 3: [] };
  copy.players.forEach((p, idx) => {
    if (idx === viewerIndex) return;
    p.reserved = p.reserved.map((r) => (r.blind ? { cardId: null, blind: true, tier: r.tier, isOrient: r.isOrient } : r));
  });
  return copy;
}

function enumerateCandidateActions(state, difficulty, { compact = false } = {}) {
  const player = state.players[state.currentPlayer];
  const actions = [];

  for (const r of player.reserved) {
    if (!r.cardId) continue;
    const card = getCardById(r.cardId);
    if (canAffordCard(player, card)) {
      actions.push({ type: 'buy-reserved', cardId: r.cardId });
    }
  }

  const marketCards = getAllVisibleCards(state);
  for (const card of marketCards) {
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
    for (const card of marketCards) {
      if (difficulty === 'easy' && card.points === 0 && card.expansion === 'base') continue;
      if (compact && card.points === 0 && card.expansion === 'base') continue;
      actions.push({ type: 'reserve-market', cardId: card.id });
    }
    if (!compact && state.bank.gold > 0 && actions.length < 4) {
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

function minReachableDeficit(state, playerIndex) {
  const p = state.players[playerIndex];
  let best = 99;
  for (const { card } of getVisibleCardsForPlayer(state, playerIndex)) {
    const t = turnsToAfford(p, state.bank, card);
    if (t.turns < best) best = t.turns;
  }
  return best;
}

/**
 * Clean 1-ply action score: pure post-move board evaluation + minimal anti-churn & denial guards.
 */
function evaluateMove(nextState, prevState, playerIndex, action, difficulty) {
  let score = evaluateBoard(nextState, playerIndex);
  if (nextState.phase === 'game-over') return score;

  const prevPlayer = prevState.players[playerIndex];
  const nextPlayer = nextState.players[playerIndex];
  const prevTokCount = totalTokens(prevPlayer.tokens);
  const nextTokCount = totalTokens(nextPlayer.tokens);

  if (action.type === 'take-different' || action.type === 'take-same') {
    const netGain = nextTokCount - prevTokCount;
    if (netGain <= 0) {
      let sameHand = true;
      for (const k of ALL_TOKENS) {
        if ((prevPlayer.tokens[k] || 0) !== (nextPlayer.tokens[k] || 0)) {
          sameHand = false;
          break;
        }
      }
      if (sameHand) {
        score -= 180;
      } else {
        const beforeT = minReachableDeficit(prevState, playerIndex);
        const afterT = minReachableDeficit(nextState, playerIndex);
        score += afterT < beforeT - 0.15 ? -6 : -60;
      }
    }
  } else if (action.type === 'reserve-market') {
    const card = getCardById(action.cardId);
    const nextT = turnsToAfford(nextPlayer, nextState.bank, card);

    // Reserve only when it actually earns tempo (locks a card buyable in <=1 turn) or blocks an opponent!
    if (card.points === 0 && card.expansion === 'base') {
      score -= 16;
    } else if (nextT.turns === 0 && card.points >= 2 && prevState.bank.gold > 0) {
      score += 8 + card.points * 1.8;
    } else if (nextT.turns > 2.5) {
      score -= 12;
    }

    if (difficulty !== 'easy') {
      const blockScale = difficulty === 'master' ? 1.0 : 0.6;
      let blockBonus = 0;
      for (let i = 0; i < prevState.players.length; i++) {
        if (i === playerIndex) continue;
        const opp = prevState.players[i];
        const oppT = turnsToAfford(opp, prevState.bank, card);
        if (oppT.turns > 0) continue;

        const oppPts = getPlayerPrestige(opp);
        const oppImm = immediateGoalGain(prevState, opp, card.bonus, card.bonusCount || 1, card.points);
        const oppGainPts = card.points + oppImm.noblePts;

        if (oppImm.winsCity || (!prevState.expansions?.cities && oppPts + oppGainPts >= WIN_PRESTIGE)) {
          blockBonus = Math.max(blockBonus, 190 * blockScale);
        } else if (oppGainPts >= 4) {
          blockBonus = Math.max(blockBonus, 34 * blockScale);
        } else if (oppGainPts >= 3 && nextT.turns <= 2.5) {
          blockBonus = Math.max(blockBonus, 18 * blockScale);
        }
      }
      score += blockBonus;
    }
  } else if (action.type === 'reserve-deck') {
    score -= 15;
  }

  return score;
}

function pickTopMoves(state, pIdx, k, difficulty = 'master') {
  const candidates = enumerateCandidateActions(state, difficulty, { compact: true });
  const scored = [];
  for (const action of candidates) {
    let next = applyAction(state, action);
    next = resolveImmediateSubPhases(next, pIdx);
    const sc = evaluateMove(next, state, pIdx, action, difficulty);
    scored.push({ action, next, score: sc });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

function bestFollowupScore(state, myIndex) {
  if (state.phase === 'game-over' || state.currentPlayer !== myIndex) {
    return evaluateBoard(state, myIndex);
  }
  const top = pickTopMoves(state, myIndex, 1, 'master');
  if (top.length === 0) return evaluateBoard(state, myIndex);
  const myVal = top[0].score;

  let bestOppVal = -Infinity;
  for (let i = 0; i < top[0].next.players.length; i++) {
    if (i === myIndex) continue;
    const ov = evaluateBoard(top[0].next, i);
    if (ov > bestOppVal) bestOppVal = ov;
  }
  const oppWeight = top[0].next.players.length === 2 ? 0.38 : 0.20;
  return myVal - oppWeight * (bestOppVal === -Infinity ? 0 : bestOppVal);
}

function lookaheadMaster(maskedRoot, topCandidates, myIndex) {
  const numPlayers = maskedRoot.players.length;
  let bestAction = topCandidates[0].action;
  let bestCombined = -Infinity;

  for (const cand of topCandidates) {
    const s1 = cand.next;
    let ply2Score;

    if (s1.phase === 'game-over') {
      ply2Score = evaluateBoard(s1, myIndex);
    } else if (numPlayers === 2) {
      const oppIdx = s1.currentPlayer;
      const oppReplies = pickTopMoves(s1, oppIdx, 3, 'master');
      if (oppReplies.length === 0) {
        ply2Score = evaluateBoard(s1, myIndex);
      } else {
        let worstForMe = Infinity;
        for (const rep of oppReplies) {
          const val = bestFollowupScore(rep.next, myIndex);
          if (val < worstForMe) worstForMe = val;
        }
        ply2Score = worstForMe;
      }
    } else {
      let cur = s1;
      let steps = 0;
      while (cur.phase !== 'game-over' && cur.currentPlayer !== myIndex && steps < numPlayers) {
        const oppIdx = cur.currentPlayer;
        const oppTop = pickTopMoves(cur, oppIdx, 1, 'master');
        if (oppTop.length === 0) break;
        cur = oppTop[0].next;
        steps += 1;
      }
      ply2Score = bestFollowupScore(cur, myIndex);
    }

    const combined = cand.score * 0.30 + ply2Score * 0.70 + (Math.random() - 0.5) * 0.04;
    if (combined > bestCombined) {
      bestCombined = combined;
      bestAction = cand.action;
    }
  }

  return bestAction;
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
  if (state.phase === 'choose-city') return chooseBestCity(state);

  const candidates = enumerateCandidateActions(state, difficulty);
  if (candidates.length === 1) return candidates[0];

  const masked = maskHiddenInfo(state, playerIndex);

  const scored = candidates.map((action) => {
    const simBase = action.type === 'reserve-deck' ? state : masked;
    let next = applyAction(simBase, action);
    next = resolveImmediateSubPhases(next, playerIndex);
    const base = evaluateMove(next, simBase, playerIndex, action, difficulty);
    const noise =
      difficulty === 'easy'
        ? (Math.random() - 0.5) * 24
        : difficulty === 'standard'
          ? (Math.random() - 0.5) * 2.5
          : 0;
    return { action, next, score: base + noise };
  });

  scored.sort((a, b) => b.score - a.score);

  if (difficulty !== 'master') {
    return scored[0].action;
  }

  if (scored[0].score >= 90000) {
    return scored[0].action;
  }

  const beam = scored.slice(0, 6);
  const topBuy = scored.find((s) => s.action.type === 'buy-market' || s.action.type === 'buy-reserved');
  if (topBuy && !beam.includes(topBuy)) beam.push(topBuy);
  const topReserve = scored.find((s) => s.action.type === 'reserve-market');
  if (topReserve && !beam.includes(topReserve) && topReserve.score >= scored[0].score - 16) {
    beam.push(topReserve);
  }

  return lookaheadMaster(masked, beam, playerIndex);
}
