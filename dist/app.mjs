import {
  ALL_TOKENS,
  CARDS,
  CITIES,
  COAT_OF_ARMS,
  DECK_BACKS,
  GEM_COLORS,
  GEM_INFO,
  NOBLES,
  ORIENT_CARDS,
  TRADING_POSTS,
} from './engine/data.mjs';
import {
  MAX_RESERVED,
  MAX_TOKENS,
  applyAction,
  cloneState,
  computePayment,
  createGame,
  emptyTokens,
  getCardById,
  getCascadeEligibleCards,
  getCityById,
  getEligibleSatchelColors,
  getNobleById,
  getPlayerBonuses,
  getPlayerPrestige,
  getTradingPostById,
  hasAnyStandardMove,
  totalTokens,
} from './engine/game.mjs';
import { chooseAIAction } from './engine/ai.mjs';
import { sound } from './audio.mjs';
import { generateQrSvg } from './qr.mjs';
import {
  buildInviteUrl,
  checkOnlineHealth,
  clearOnlineSession,
  createOnlineRoom,
  fetchOnlineRoom,
  joinOnlineRoom,
  loadOnlineSession,
  roomPost,
  saveOnlineSession,
} from './online.mjs';
import {
  cityName,
  diffLabel,
  formatLogLine,
  gemName,
  gemShort,
  getLang,
  isEn,
  nobleName,
  setLang,
  t,
  toggleLang,
  tpDesc,
  tpName,
} from './i18n.mjs';
import {
  collectTableAssets,
  collectWarmupAssets,
  isAssetLoaded,
  preloadBatch,
  registerAssetServiceWorker,
  startBackgroundWarmup,
} from './preloader.mjs';

const SAVE_KEY = 'splendor.original.save.v2';
const META_KEY = 'splendor.meta.v1';
const NICK_KEY = 'splendor.nickname';
const COA_BY_ID = new Map(COAT_OF_ARMS.map((c) => [c.id, c]));

const DEFAULT_SEATS_ZH = [
  { name: '你', isAI: false, difficulty: 'master' },
  { name: '文艺复兴大师', isAI: true, difficulty: 'master' },
  { name: '威尼斯大师', isAI: true, difficulty: 'master' },
  { name: '佛罗伦萨大师', isAI: true, difficulty: 'master' },
];
const DEFAULT_SEATS_EN = [
  { name: 'You', isAI: false, difficulty: 'master' },
  { name: 'Medici Master', isAI: true, difficulty: 'master' },
  { name: 'Venetian Master', isAI: true, difficulty: 'master' },
  { name: 'Florence Master', isAI: true, difficulty: 'master' },
];

function loadSavedNick() {
  try {
    return (localStorage.getItem(NICK_KEY) || '').trim();
  } catch {
    return '';
  }
}

function saveNick(nick) {
  const clean = String(nick || '').trim().slice(0, 16);
  if (!clean) return;
  try {
    localStorage.setItem(NICK_KEY, clean);
  } catch {
    // ignore
  }
}

function defaultHumanName() {
  const s = window.HubMember?.getState?.();
  if (s?.isMember && s.user?.nickname) return s.user.nickname;
  const saved = loadSavedNick();
  if (saved) return saved;
  return isEn() ? 'You' : '你';
}

function defaultSeats() {
  const tpl = isEn() ? DEFAULT_SEATS_EN : DEFAULT_SEATS_ZH;
  const list = tpl.map((s) => ({ ...s }));
  list[0].name = defaultHumanName();
  return list;
}

function loadMeta() {
  const base = { wins: 0, streak: 0, bestStreak: 0, beaten: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        wins: Number(raw.wins) || 0,
        streak: Number(raw.streak) || 0,
        bestStreak: Number(raw.bestStreak) || 0,
        beaten: Array.isArray(raw.beaten) ? raw.beaten : [],
      };
    }
  } catch {
    // ignore
  }
  return base;
}

let meta = loadMeta();
let cloudSyncedUserId = '';
let cloudSaveTimer = null;
let lastVictorySummary = null;
let matchAwardedKey = '';
let loaderAbort = null;

async function ensureTableReady(state) {
  if (!state) return;
  const urls = collectTableAssets(state);
  const missing = urls.filter((u) => !isAssetLoaded(u));
  if (missing.length === 0) {
    startBackgroundWarmup(collectWarmupAssets(state));
    return;
  }

  const overlay = $('table-loader');
  const titleEl = $('loader-title');
  const subEl = $('loader-sub');
  const fillEl = $('loader-fill');
  const countEl = $('loader-count');
  const pctEl = $('loader-pct');
  const skipBtn = $('loader-skip');

  if (loaderAbort) loaderAbort.abort();
  loaderAbort = new AbortController();
  const { signal } = loaderAbort;

  if (titleEl) titleEl.textContent = t('loaderTitle');
  if (subEl) subEl.textContent = t('loaderSub');
  if (skipBtn) {
    skipBtn.textContent = t('loaderSkip');
    skipBtn.hidden = true;
  }
  if (fillEl) fillEl.style.width = '0%';
  if (countEl) countEl.textContent = `0 / ${urls.length}`;
  if (pctEl) pctEl.textContent = '0%';
  if (overlay) overlay.hidden = false;

  const skipTimer = setTimeout(() => {
    if (skipBtn && !signal.aborted) skipBtn.hidden = false;
  }, 2400);

  try {
    await preloadBatch(urls, {
      concurrency: 6,
      timeoutMs: 7000,
      signal,
      onProgress(done, total) {
        const pct = total > 0 ? Math.round((done / total) * 100) : 100;
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (countEl) countEl.textContent = `${done} / ${total}`;
        if (pctEl) pctEl.textContent = `${pct}%`;
      },
    });
  } finally {
    clearTimeout(skipTimer);
    if (overlay) overlay.hidden = true;
    if (loaderAbort?.signal === signal) loaderAbort = null;
  }

  startBackgroundWarmup(collectWarmupAssets(state));
}

function saveMeta() {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
  scheduleCloudSave();
}

function scheduleCloudSave() {
  const s = window.HubMember?.getState?.();
  if (!s?.isMember || !window.HubMember?.saveCloudSave) return;
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => {
    void window.HubMember.saveCloudSave('splendor', { meta, updatedAt: Date.now() }).catch(() => {});
  }, 600);
}

async function pullCloudSave(userId) {
  if (!userId || cloudSyncedUserId === userId || !window.HubMember?.loadCloudSave) return;
  cloudSyncedUserId = userId;
  try {
    const res = await window.HubMember.loadCloudSave('splendor');
    const remote = res?.payload?.meta;
    if (remote && typeof remote === 'object') {
      meta.wins = Math.max(meta.wins, Number(remote.wins) || 0);
      meta.bestStreak = Math.max(meta.bestStreak, Number(remote.bestStreak) || 0);
      meta.streak = Math.max(meta.streak, Number(remote.streak) || 0);
      if (Array.isArray(remote.beaten)) {
        for (const d of remote.beaten) {
          if (!meta.beaten.includes(d)) meta.beaten.push(d);
        }
      }
      try {
        localStorage.setItem(META_KEY, JSON.stringify(meta));
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }
}

const ui = {
  screen: 'home',
  prevScreen: 'home',
  mode: 'local', // 'local' | 'online'
  state: null,
  history: [],
  selectedGems: [],
  aiTimer: null,
  codexTier: 'all',
  codexColor: 'all',
  returnDraft: emptyTokens(),
  matchUid: '',
  setupConfig: {
    count: 2,
    randomOrder: true,
    expansions: { orient: false, cities: false, tradingPosts: false },
    seats: defaultSeats(),
  },
  online: {
    available: null,
    roomId: '',
    token: '',
    room: null,
    revision: -1,
    pollTimer: null,
    error: '',
    notice: '',
    createName: loadSavedNick() || (isEn() ? 'Host' : '房主'),
    joinName: loadSavedNick() || '',
    joinCode: '',
    createExpansions: { orient: false, cities: false, tradingPosts: false },
    aiDiffToAdd: 'master',
    randomOrder: true,
    busy: false,
  },
};

const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function saveLocalGame() {
  if (ui.mode !== 'local' || !ui.state) return;
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ state: ui.state, matchUid: ui.matchUid, savedAt: Date.now() }),
    );
  } catch {
    // ignore
  }
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.state && Array.isArray(parsed.state.players)) return parsed;
  } catch {
    // ignore
  }
  return null;
}

function clearAiTimer() {
  if (ui.aiTimer) {
    clearTimeout(ui.aiTimer);
    ui.aiTimer = null;
  }
}

function stopOnlinePolling() {
  if (ui.online.pollTimer) {
    clearTimeout(ui.online.pollTimer);
    ui.online.pollTimer = null;
  }
}

function isOnlineMode() {
  return ui.mode === 'online' && Boolean(ui.online.room);
}

function getMyPlayerId() {
  return isOnlineMode() ? ui.online.room.you : null;
}

function isMyTurn() {
  if (!ui.state || ui.state.phase === 'game-over') return false;
  const active = ui.state.players[ui.state.currentPlayer];
  if (!active || active.isAI) return false;
  if (isOnlineMode()) {
    return String(active.id) === String(ui.online.room.you);
  }
  return true;
}

// ==========================================
// STATIC I18N & MEMBER BAR SYNC
// ==========================================
function applyStaticI18n() {
  document.documentElement.lang = isEn() ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = getLang();
  document.title = t('pageTitle');

  const backLink = $('hub-back-link');
  if (backLink) backLink.textContent = t('backHub');

  const brandTitle = $('brand-title-el');
  if (brandTitle) {
    brandTitle.innerHTML = isEn() ? 'Splendor <em>Original</em>' : '璀璨宝石 <em>Splendor</em>';
  }
  const brandSub = $('brand-sub-el');
  if (brandSub) brandSub.textContent = t('brandSub');

  const btnRoom = $('btn-room-info');
  if (btnRoom) btnRoom.textContent = t('navRoomInfo');
  const btnUndo = $('btn-undo');
  if (btnUndo) btnUndo.textContent = t('navUndo');
  const navOnline = $('nav-online-btn');
  if (navOnline) navOnline.textContent = t('navOnline');
  const navSetup = $('nav-setup-btn');
  if (navSetup) navSetup.textContent = t('navNewGame');
  const btnLang = $('btn-lang');
  if (btnLang) {
    btnLang.textContent = isEn() ? '中' : 'EN';
    btnLang.title = isEn() ? '切换到中文' : 'Switch to English';
  }

  // Home screen static copy
  const heroKicker = document.querySelector('.hero-kicker');
  if (heroKicker) heroKicker.textContent = t('heroKicker');
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) heroTitle.textContent = t('heroTitle');
  const heroSub = document.querySelector('.hero-subtitle');
  if (heroSub) heroSub.textContent = t('heroSubtitle');
  const heroDesc = document.querySelector('.hero-desc');
  if (heroDesc) heroDesc.innerHTML = t('heroDesc');

  const btnCont = $('btn-continue');
  if (btnCont) btnCont.textContent = t('btnContinue');
  const setupBtn = document.querySelector('#screen-home [data-action="setup"]');
  if (setupBtn) setupBtn.textContent = t('btnSetup');
  const onlineBtn = document.querySelector('#screen-home [data-action="online"]');
  if (onlineBtn) onlineBtn.textContent = t('btnOnline');
  const quickBtn = document.querySelector('#screen-home [data-action="quick-ai"]');
  if (quickBtn) quickBtn.textContent = t('btnQuickAi');
  const codexBtn = document.querySelector('#screen-home [data-action="codex"]');
  if (codexBtn) codexBtn.textContent = t('btnCodex');

  const feats = document.querySelectorAll('.hero-features li');
  if (feats[0]) feats[0].innerHTML = `<span>✦</span>${esc(t('feat1'))}`;
  if (feats[1]) feats[1].innerHTML = `<span>✦</span>${esc(t('feat2'))}`;
  if (feats[2]) feats[2].innerHTML = `<span>✦</span>${esc(t('feat3'))}`;
  const legal = document.querySelector('.legal-note');
  if (legal) legal.textContent = t('legalNote');

  // Game table static headings
  const tpHead = document.querySelector('#trading-posts-panel .section-head h2');
  if (tpHead) tpHead.innerHTML = `${esc(t('tpHeading'))} <small>${esc(t('tpSub'))}</small>`;
  const tpBadge = document.querySelector('#trading-posts-panel .section-head .pill');
  if (tpBadge) tpBadge.textContent = t('tpBadge');

  const marketH2 = document.querySelector('.market-board .section-head h2');
  if (marketH2) {
    const subText = $('market-sub')?.textContent || t('marketSubBase');
    marketH2.innerHTML = `${esc(t('marketHeading'))} <small id="market-sub">${esc(subText)}</small>`;
  }
  const bankH2 = document.querySelector('.bank-panel .section-head h2');
  if (bankH2) bankH2.textContent = t('bankHeading');
  const bankHint = $('bank-hint');
  if (bankHint) bankHint.textContent = t('bankHint');
  const playersH2 = document.querySelector('.players-panel .section-head h2');
  if (playersH2) playersH2.textContent = t('playersHeading');
  const logH2 = document.querySelector('.log-panel .section-head h2');
  if (logH2) logH2.textContent = t('logHeading');

  // Codex static labels
  const codexH1 = document.querySelector('.codex-header h1');
  if (codexH1) codexH1.textContent = t('codexTitle');
  const codexP = document.querySelector('.codex-header p');
  if (codexP) codexP.textContent = t('codexDesc');
  const codexBack = document.querySelector('[data-action="codex-back"]');
  if (codexBack) codexBack.textContent = t('codexBack');

  const tierMap = {
    all: 'codexAll',
    nobles: 'codexNobles',
    cities: 'codexCities',
    tp: 'codexTp',
    orient: 'codexOrient',
    3: 'codexT3',
    2: 'codexT2',
    1: 'codexT1',
  };
  document.querySelectorAll('[data-codex-tier]').forEach((b) => {
    const key = tierMap[b.dataset.codexTier];
    if (key) b.textContent = t(key);
  });
  document.querySelectorAll('[data-codex-color]').forEach((b) => {
    const col = b.dataset.codexColor;
    b.textContent = col === 'all' ? t('codexAllGems') : gemName(col);
  });
}

function syncMemberUi(snap) {
  const btn = $('splendor-member-btn');
  const s = snap || window.HubMember?.getState?.();
  if (s?.isMember && s.user?.id) {
    void pullCloudSave(s.user.id);
    const nick = s.user.nickname;
    if (nick) {
      saveNick(nick);
      if (['你', 'You', '玩家 1', 'Player 1', ''].includes(ui.setupConfig.seats[0].name)) {
        ui.setupConfig.seats[0].name = nick;
      }
      if (['房主', 'Host', ''].includes(ui.online.createName)) {
        ui.online.createName = nick;
      }
      if (!ui.online.joinName) {
        ui.online.joinName = nick;
      }
    }
  } else {
    cloudSyncedUserId = '';
  }

  if (btn) {
    if (s && window.HubMember && s.isMember) {
      btn.innerHTML =
        window.HubMember.renderAvatarHtml({ size: 22 }) +
        `<span class="mb-name">${esc(s.user.nickname)}</span>` +
        `<span class="mb-pts">🪙${s.user.points}</span>`;
      btn.title = isEn()
        ? `Board & Brew Member: ${s.user.nickname} (Profile & Points Shop)`
        : `桌游小馆会员：${s.user.nickname}（点击打开个人中心与积分商城）`;
    } else {
      const gPts = s?.guestPoints || 0;
      btn.innerHTML =
        `<span>👤</span><span class="mb-name">${esc(t('guest'))}</span>` +
        (gPts > 0 ? `<span class="mb-pts">🪙${gPts}</span>` : '');
      btn.title = isEn()
        ? 'Guest Mode · Sign in to sync progress & spend points'
        : '游客模式 · 点击注册/登录会员同步积分与云存档';
    }
  }

  if (ui.screen === 'game' && ui.state) renderPlayers(ui.state);
}

function refreshCurrentScreen() {
  applyStaticI18n();
  syncMemberUi();
  if (ui.screen === 'home') renderHome();
  else if (ui.screen === 'online') renderOnlineLobby();
  else if (ui.screen === 'codex') renderCodex();
  else if (ui.screen === 'game' && ui.state) renderGame();
}

function setScreen(name) {
  if (name === 'codex' && ui.screen !== 'codex') {
    ui.prevScreen = ui.screen;
  }
  ui.screen = name;
  $('screen-home').hidden = name !== 'home';
  $('screen-online').hidden = name !== 'online';
  $('screen-game').hidden = name !== 'game';
  $('screen-codex').hidden = name !== 'codex';

  document.querySelectorAll('[data-game-only]').forEach((el) => {
    el.hidden = name !== 'game';
  });
  $('btn-room-info').hidden = !(name === 'game' && isOnlineMode());
  $('btn-undo').hidden = !(name === 'game' && !isOnlineMode());
  $('topbar-turn').hidden = name !== 'game' || !ui.state;

  if (name === 'home') {
    clearAiTimer();
    renderHome();
  } else if (name === 'online') {
    clearAiTimer();
    renderOnlineLobby();
    ensureOnlineHealth();
    if (ui.online.roomId && ui.online.token) startOnlinePolling();
  } else if (name === 'codex') {
    renderCodex();
  } else if (name === 'game') {
    renderGame();
    if (isOnlineMode()) startOnlinePolling();
    else scheduleAiIfNeeded();
  }
}

function formatExpansionsLabel(exp) {
  if (!exp) return t('expBase');
  const list = [];
  if (exp.orient) list.push(t('expOrientShort'));
  if (exp.cities) list.push(t('expCitiesShort'));
  if (exp.tradingPosts) list.push(t('expTpShort'));
  return list.length > 0 ? (isEn() ? `Base + ${list.join(' + ')}` : `基础 + ${list.join(' + ')}`) : t('expBase');
}

function renderHome() {
  const saved = loadSavedGame();
  const btnCont = $('btn-continue');
  const info = $('home-save-info');
  if (saved && saved.state.phase !== 'game-over') {
    btnCont.hidden = false;
    info.hidden = false;
    const st = saved.state;
    const summary = st.players.map((p) => `${p.name} ${getPlayerPrestige(p)}${t('ptsUnit')}`).join(' · ');
    info.textContent = `${t('savePrefix')} (${formatExpansionsLabel(st.expansions)}): ${t('roundN', { n: st.round })} (${summary})`;
  } else {
    btnCont.hidden = true;
    info.hidden = true;
  }
}

function randomSeed() {
  try {
    return crypto.getRandomValues(new Uint32Array(1))[0] || Date.now();
  } catch {
    return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  }
}

async function startLocalGame(playerConfigs, expansions, { shufflePlayers = ui.setupConfig.randomOrder } = {}) {
  stopOnlinePolling();
  clearAiTimer();
  closeModal();
  ui.mode = 'local';
  ui.matchUid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  lastVictorySummary = null;
  matchAwardedKey = '';
  ui.state = createGame({ players: playerConfigs, expansions, seed: randomSeed(), shufflePlayers });
  ui.history = [];
  ui.selectedGems = [];
  saveLocalGame();
  await ensureTableReady(ui.state);
  setScreen('game');
}

function calcSoloPointsReward(aiPlayers, expansions, playerCount) {
  const baseByDiff = { easy: 10, standard: 20, master: 35 };
  let top = 10;
  for (const ai of aiPlayers) {
    const v = baseByDiff[ai.difficulty] || 20;
    if (v > top) top = v;
  }
  const mult = playerCount >= 4 ? 1.6 : playerCount === 3 ? 1.3 : 1.0;
  const expCount =
    (expansions?.orient ? 1 : 0) + (expansions?.cities ? 1 : 0) + (expansions?.tradingPosts ? 1 : 0);
  const expBonus = expCount * 5;
  return Math.round(top * mult) + expBonus;
}

function handleSoloGameOverAward(st) {
  if (isOnlineMode() || st.phase !== 'game-over') return;
  const dedupKey = `splendor:${ui.matchUid || 'local'}:${st.round}:${st.turn}`;
  if (matchAwardedKey === dedupKey) return;
  matchAwardedKey = dedupKey;

  const humans = st.players.filter((p) => !p.isAI);
  const ais = st.players.filter((p) => p.isAI);
  if (humans.length !== 1 || ais.length < 1) {
    lastVictorySummary = null;
    return;
  }

  const humanWon = st.winners.includes(humans[0].id);
  if (!humanWon) {
    meta.streak = 0;
    lastVictorySummary = null;
    saveMeta();
    return;
  }

  meta.wins += 1;
  meta.streak += 1;
  if (meta.streak > meta.bestStreak) meta.bestStreak = meta.streak;
  for (const ai of ais) {
    const d = ai.difficulty || 'master';
    if (!meta.beaten.includes(d)) meta.beaten.push(d);
  }
  saveMeta();

  const basePts = calcSoloPointsReward(ais, st.expansions, st.players.length);
  const streakBonus = Math.min(10, Math.max(0, meta.streak - 1) * 2);
  const totalPts = Math.min(120, basePts + streakBonus);

  lastVictorySummary = {
    basePts,
    streakBonus,
    totalPts,
    syncText: t('pointsSyncing'),
  };

  const reason = isEn()
    ? `Splendor ${st.players.length}P Solo Victory (${formatExpansionsLabel(st.expansions)})`
    : `璀璨宝石原版 ${st.players.length}人局胜局（${formatExpansionsLabel(st.expansions)}）`;

  if (window.HubMember?.awardPoints) {
    void window.HubMember.awardPoints({
      game: 'splendor',
      delta: totalPts,
      reason,
      dedupKey,
    })
      .then((res) => {
        if (!lastVictorySummary) return;
        if (res.mode === 'member') {
          lastVictorySummary.syncText = res.capped
            ? t('pointsCapped', { awarded: res.awarded, total: res.user?.points ?? 0 })
            : t('pointsSynced', { awarded: res.awarded, total: res.user?.points ?? 0 });
        } else {
          lastVictorySummary.syncText = t('pointsGuest', {
            awarded: res.awarded ?? totalPts,
            total: res.guestPoints ?? totalPts,
          });
        }
        const el = $('victory-sync-status');
        if (el) el.textContent = lastVictorySummary.syncText;
      })
      .catch(() => {
        if (!lastVictorySummary) return;
        lastVictorySummary.syncText = t('pointsEarned', { pts: totalPts });
        const el = $('victory-sync-status');
        if (el) el.textContent = lastVictorySummary.syncText;
      });
  } else {
    lastVictorySummary.syncText = t('pointsEarned', { pts: totalPts });
  }
}

function playFeedbackSound(action, prevNobleCount, nextState, actorId) {
  const actor = nextState.players.find((p) => String(p.id) === String(actorId));
  if (nextState.phase === 'game-over') sound.playWin();
  else if (actor && actor.nobles.length > prevNobleCount) sound.playNoble();
  else if (['buy-market', 'buy-reserved', 'cascade-pick', 'assign-satchel'].includes(action.type)) sound.playCard();
  else if (['reserve-market', 'reserve-deck', 'reserve-noble'].includes(action.type)) sound.playReserve();
  else sound.playChip();
}

function checkAutoFollowupModals() {
  if (!ui.state || ui.screen !== 'game') return;
  if (ui.state.phase === 'game-over') {
    openGameOverModal();
    return;
  }
  if (!isMyTurn()) return;
  if (ui.state.phase === 'assign-satchel') openAssignSatchelModal();
  else if (ui.state.phase === 'cascade-pick') openCascadePickModal();
  else if (ui.state.phase === 'reserve-noble') openReserveNobleModal();
  else if (ui.state.phase === 'bonus-gem') openBonusGemModal();
  else if (ui.state.phase === 'return-tokens') {
    ui.returnDraft = emptyTokens();
    openReturnTokensModal();
  } else if (ui.state.phase === 'choose-noble') openChooseNobleModal();
  else if (ui.state.phase === 'choose-city') openChooseCityModal();
}

async function commitAction(action, { pushHistory = true } = {}) {
  if (!ui.state) return;

  if (isOnlineMode()) {
    if (ui.online.busy) return;
    ui.online.busy = true;
    const prevPlayer = ui.state.players[ui.state.currentPlayer];
    const prevNobles = prevPlayer ? prevPlayer.nobles.length : 0;
    try {
      const resp = await roomPost(ui.online.roomId, 'action', ui.online.token, { action });
      ui.selectedGems = [];
      applyOnlineRoomUpdate(resp.room, { soundAction: action, prevNobles, actorId: prevPlayer?.id });
    } catch (err) {
      showToast(err.message);
    } finally {
      ui.online.busy = false;
    }
    return;
  }

  const prevPlayer = ui.state.players[ui.state.currentPlayer];
  const prevNobleCount = prevPlayer.nobles.length;
  const wasOver = ui.state.phase === 'game-over';

  if (pushHistory && !prevPlayer.isAI) {
    ui.history.push(cloneState(ui.state));
    if (ui.history.length > 25) ui.history.shift();
  }

  try {
    ui.state = applyAction(ui.state, action);
  } catch (err) {
    showToast(err.message);
    return;
  }

  if (ui.state.phase === 'game-over' && !wasOver) {
    handleSoloGameOverAward(ui.state);
  }

  ui.selectedGems = [];
  saveLocalGame();
  playFeedbackSound(action, prevNobleCount, ui.state, prevPlayer.id);
  renderGame();
  checkAutoFollowupModals();
  scheduleAiIfNeeded();
}

function scheduleAiIfNeeded() {
  clearAiTimer();
  if (isOnlineMode() || !ui.state || ui.screen !== 'game') return;
  if (ui.state.phase === 'game-over') return;
  const active = ui.state.players[ui.state.currentPlayer];
  if (!active.isAI) return;

  ui.aiTimer = setTimeout(() => {
    ui.aiTimer = null;
    if (!ui.state || ui.screen !== 'game' || isOnlineMode()) return;
    const cur = ui.state.players[ui.state.currentPlayer];
    if (!cur.isAI || ui.state.phase === 'game-over') return;
    const act = chooseAIAction(ui.state, cur.difficulty || 'master');
    commitAction(act, { pushHistory: false });
  }, 650);
}

function showToast(msg) {
  const banner = $('banner-alert');
  if (!banner) return;
  banner.hidden = false;
  banner.className = 'banner-alert warning';
  banner.innerHTML = `<span>${esc(msg)}</span><button type="button" class="btn btn-sm btn-ghost" data-action="dismiss-banner">${esc(t('gotIt'))}</button>`;
}

// ==========================================
// ONLINE MULTIPLAYER
// ==========================================
async function ensureOnlineHealth() {
  try {
    await checkOnlineHealth();
    ui.online.available = true;
  } catch {
    ui.online.available = false;
  }
  if (ui.screen === 'online') renderOnlineLobby();
}

function applyOnlineRoomUpdate(room, { soundAction = null, prevNobles = 0, actorId = null } = {}) {
  const prevPhase = ui.state?.phase;
  const prevTurn = ui.state?.turn;
  ui.online.room = room;
  ui.online.roomId = room.id;
  ui.online.revision = room.revision;
  ui.online.error = '';

  if (room.state) {
    ui.mode = 'online';
    ui.state = room.state;
    if (soundAction) {
      playFeedbackSound(soundAction, prevNobles, ui.state, actorId);
    } else if (prevTurn !== undefined && ui.state.turn !== prevTurn) {
      sound.playChip();
    }
    if (ui.screen !== 'game' && ui.screen !== 'codex') {
      void ensureTableReady(ui.state).then(() => {
        if (ui.mode === 'online' && ui.state) {
          setScreen('game');
          if (ui.state.phase !== prevPhase || isMyTurn()) checkAutoFollowupModals();
        }
      });
      return;
    } else if (ui.screen === 'game') {
      renderGame();
    }
    if (ui.state.phase !== prevPhase || isMyTurn()) {
      checkAutoFollowupModals();
    }
  } else {
    if (ui.mode === 'online' && ui.screen === 'game') {
      closeModal();
      ui.state = null;
      setScreen('online');
    } else if (ui.screen === 'online') {
      renderOnlineLobby();
    }
  }
}

function startOnlinePolling() {
  stopOnlinePolling();
  if (!ui.online.roomId || !ui.online.token) return;
  ui.online.pollTimer = setTimeout(async () => {
    ui.online.pollTimer = null;
    if (!ui.online.roomId || !ui.online.token) return;
    if (ui.screen !== 'online' && !(ui.screen === 'game' && isOnlineMode())) return;
    try {
      const resp = await fetchOnlineRoom(ui.online.roomId, ui.online.token, ui.online.revision);
      if (resp && resp.room) {
        applyOnlineRoomUpdate(resp.room);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 404) {
        clearOnlineSession();
        ui.online.room = null;
        ui.online.roomId = '';
        ui.online.token = '';
        ui.online.error = err.message;
        if (ui.screen === 'game' && ui.mode === 'online') {
          ui.mode = 'local';
          ui.state = null;
          setScreen('online');
        } else if (ui.screen === 'online') {
          renderOnlineLobby();
        }
        return;
      }
    }
    startOnlinePolling();
  }, 1100);
}

function renderExpansionToggles(exp, prefix, disabled = false) {
  const items = [
    { key: 'orient', title: t('expOrient'), desc: t('expOrientDesc') },
    { key: 'cities', title: t('expCities'), desc: t('expCitiesDesc') },
    { key: 'tradingPosts', title: t('expTp'), desc: t('expTpDesc') },
  ];
  return `
    <div class="exp-grid">
      ${items
        .map(
          (it) => `
          <label class="exp-card${exp[it.key] ? ' checked' : ''}">
            <span class="exp-card-head">
              <input type="checkbox" ${exp[it.key] ? 'checked' : ''} ${disabled ? 'disabled' : ''} data-exp-prefix="${prefix}" data-exp-key="${it.key}">
              ${esc(it.title)}
            </span>
            <small>${esc(it.desc)}</small>
          </label>
        `,
        )
        .join('')}
    </div>
  `;
}

function renderOnlineLobby() {
  const panel = $('online-panel');
  const o = ui.online;

  if (o.available === false) {
    panel.innerHTML = `
      <div class="section-head">
        <h2>${esc(t('onlineUnavailable'))}</h2>
        <button type="button" class="btn btn-sm btn-ghost" data-action="home">${esc(t('codexBack'))}</button>
      </div>
      <p style="color:var(--text-dim);line-height:1.7">${esc(t('onlineUnavailableDesc'))}</p>
    `;
    return;
  }

  if (o.room && !o.room.state) {
    const room = o.room;
    const isOwner = room.owner === room.you;
    const inviteUrl = buildInviteUrl(room.id, room.publicOrigin);
    let qrSvg = '';
    try {
      qrSvg = generateQrSvg(inviteUrl);
    } catch {
      qrSvg = '';
    }

    const membersHtml = room.members
      .map((m, idx) => {
        const isMe = m.id === room.you;
        const isHost = m.id === room.owner;
        return `
          <div class="member-row">
            <div style="display:flex;align-items:center;gap:8px">
              <span class="pill">${esc(t('seatN', { n: idx + 1 }))}</span>
              <strong>${esc(m.name)}</strong>
              ${isHost ? `<span class="pill" style="color:var(--gold-bright);border-color:var(--gold)">${esc(t('onlineHostBadge'))}</span>` : ''}
              ${isMe ? `<span class="pill" style="color:var(--emerald);border-color:var(--emerald)">${esc(t('youTag'))}</span>` : ''}
              ${m.isAI ? `<span class="ai-tag">${esc(diffLabel(m.difficulty))}</span>` : ''}
            </div>
            <div style="display:flex;gap:6px">
              ${
                isOwner && idx > 0
                  ? `<button type="button" class="btn btn-sm btn-ghost" data-action="online-move-up" data-idx="${idx}">↑</button>`
                  : ''
              }
              ${
                isOwner && m.isAI
                  ? `<button type="button" class="btn btn-sm btn-danger" data-action="online-remove-ai" data-id="${m.id}">${esc(t('onlineRemoveAi'))}</button>`
                  : isOwner && !isMe
                    ? `<button type="button" class="btn btn-sm btn-danger" data-action="online-kick" data-id="${m.id}">${esc(t('onlineKick'))}</button>`
                    : ''
              }
            </div>
          </div>
        `;
      })
      .join('');

    const expLabel = isEn()
      ? isOwner
        ? 'Expansions (host can toggle live for everyone)'
        : 'Expansions (configured by host)'
      : isOwner
        ? '扩展模块配置（房主可实时勾选，所有玩家同步可见）'
        : '扩展模块配置（由房主配置）';

    panel.innerHTML = `
      <div class="section-head">
        <h2>${esc(t('onlineLobbyHead', { id: room.id }))}</h2>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-sm btn-danger" data-action="online-leave">${esc(t('onlineLeave'))}</button>
          <button type="button" class="btn btn-sm btn-ghost" data-action="home">${esc(t('onlineBackHome'))}</button>
        </div>
      </div>

      ${o.error ? `<div class="banner-alert warning">${esc(o.error)}</div>` : ''}
      ${o.notice ? `<div class="banner-alert">${esc(o.notice)}</div>` : ''}

      <div class="room-banner">
        <div>
          <div style="font-size:0.82rem;color:var(--text-dim);margin-bottom:4px">${esc(t('onlineCodeHint'))}</div>
          <div class="room-code-big">${esc(room.id)}</div>
          <div style="font-size:0.8rem;color:var(--text-muted);margin:6px 0 10px;word-break:break-all">${esc(inviteUrl)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-sm btn-gold" data-action="copy-invite">${esc(t('onlineCopyLink'))}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-action="copy-room-code">${esc(t('onlineCopyCode'))}</button>
          </div>
        </div>
        ${qrSvg ? `<div class="qr-box">${qrSvg}</div>` : ''}
      </div>

      <div class="setup-row" style="margin-bottom:16px">
        <label>${esc(expLabel)}</label>
        ${renderExpansionToggles(room.options.expansions, 'online-room', !isOwner)}
      </div>

      <div class="setup-row" style="margin-bottom:16px">
        <label>${esc(t('onlineSeatsLabel', { n: room.members.length }))}</label>
        <div style="display:flex;flex-direction:column;gap:8px">${membersHtml}</div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08)">
        ${
          isOwner
            ? `
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <select id="online-ai-diff" style="padding:7px 10px;border-radius:8px;background:rgba(6,13,11,0.85);color:var(--text-main);border:1px solid var(--border-gold)">
                  <option value="easy" ${o.aiDiffToAdd === 'easy' ? 'selected' : ''}>${esc(diffLabel('easy'))}</option>
                  <option value="standard" ${o.aiDiffToAdd === 'standard' ? 'selected' : ''}>${esc(diffLabel('standard'))}</option>
                  <option value="master" ${o.aiDiffToAdd === 'master' ? 'selected' : ''}>${esc(diffLabel('master'))}</option>
                </select>
                <button type="button" class="btn btn-sm btn-ghost" data-action="online-add-ai" ${room.members.length >= 4 ? 'disabled' : ''}>${esc(t('onlineAddAi'))}</button>
              </div>
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.84rem;color:var(--text-dim);cursor:pointer">
                  <input id="online-random-order" type="checkbox" ${o.randomOrder ? 'checked' : ''} style="accent-color:var(--gold)">
                  ${esc(isEn() ? 'Randomize turn order' : '随机先后手')}
                </label>
                <button type="button" class="btn btn-primary" data-action="online-start" ${room.members.length < 2 ? 'disabled' : ''}>${esc(t('onlineStart'))}</button>
              </div>
            `
            : `<span style="color:var(--text-dim);font-size:0.88rem">${esc(t('onlineWaitHost'))}</span>`
        }
      </div>
    `;
    return;
  }

  panel.innerHTML = `
    <div class="section-head">
      <h2>${esc(t('onlineTitle'))}</h2>
      <button type="button" class="btn btn-sm btn-ghost" data-action="home">${esc(t('codexBack'))}</button>
    </div>
    <p style="margin:0;color:var(--text-dim);font-size:0.88rem">${esc(t('onlineIntro'))}</p>
    ${o.error ? `<div class="banner-alert warning" style="margin-top:12px">${esc(o.error)}</div>` : ''}

    <div class="online-grid">
      <div class="online-box">
        <h2>${esc(t('onlineCreateHead'))}</h2>
        <div class="field-group">
          <label for="create-nick">${esc(t('onlineNick'))}</label>
          <input id="create-nick" type="text" maxlength="16" value="${esc(o.createName)}" placeholder="${esc(t('onlineNickPh'))}">
        </div>
        <div class="field-group">
          <label>${esc(t('onlineExpLabel'))}</label>
          ${renderExpansionToggles(o.createExpansions, 'online-create', false)}
        </div>
        <button type="button" class="btn btn-gold" data-action="online-create">${esc(t('onlineCreateBtn'))}</button>
      </div>

      <div class="online-box">
        <h2>${esc(t('onlineJoinHead'))}</h2>
        <div class="field-group">
          <label for="join-code">${esc(t('onlineCode'))}</label>
          <input id="join-code" type="text" maxlength="6" value="${esc(o.joinCode)}" placeholder="ABC234" style="text-transform:uppercase;letter-spacing:0.12em">
        </div>
        <div class="field-group">
          <label for="join-nick">${esc(t('onlineNick'))}</label>
          <input id="join-nick" type="text" maxlength="16" value="${esc(o.joinName)}" placeholder="${esc(t('onlineNickPh'))}">
        </div>
        <button type="button" class="btn btn-primary" data-action="online-join">${esc(t('onlineJoinBtn'))}</button>
      </div>
    </div>
  `;
}

// ==========================================
// GAME TABLE RENDERING
// ==========================================
function renderGame() {
  const st = ui.state;
  if (!st) return;

  const active = st.players[st.currentPlayer];
  const mine = isMyTurn();

  $('btn-undo').disabled = ui.history.length === 0;
  $('btn-undo').hidden = isOnlineMode();
  $('btn-room-info').hidden = !isOnlineMode();

  const topTurn = $('topbar-turn');
  topTurn.hidden = false;
  topTurn.className = `topbar-turn${st.finalRound ? ' final-round' : ''}`;
  if (st.phase === 'game-over') {
    const winners = st.winners.map((id) => st.players.find((p) => p.id === id)?.name || id).join(isEn() ? ', ' : '、');
    topTurn.innerHTML = esc(t('turnGameOver', { names: winners }));
  } else {
    const phaseLabel =
      st.phase === 'assign-satchel'
        ? t('phSatchel')
        : st.phase === 'cascade-pick'
          ? t('phCascade', { t: st.pendingCascadeTier })
          : st.phase === 'reserve-noble'
            ? t('phReserveNoble')
            : st.phase === 'bonus-gem'
              ? t('phBonusGem')
              : st.phase === 'return-tokens'
                ? t('phReturn')
                : st.phase === 'choose-noble'
                  ? t('phChooseNoble')
                  : st.phase === 'choose-city'
                    ? t('phChooseCity')
                    : active.isAI
                      ? t('phAi')
                      : mine
                        ? t('phYourTurn')
                        : t('phWait');
    topTurn.innerHTML = `<span class="dot"></span>${esc(t('roundN', { n: st.round }))} · ${esc(active.name)} (${esc(phaseLabel)})${st.finalRound ? esc(t('turnFinal')) : ''}`;
  }

  const banner = $('banner-alert');
  if (st.phase === 'assign-satchel' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerSatchel'))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerSatchelBtn'))}</button>`;
  } else if (st.phase === 'cascade-pick' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerCascade', { t: st.pendingCascadeTier }))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerCascadeBtn'))}</button>`;
  } else if (st.phase === 'reserve-noble' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerReserveNoble'))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerReserveNobleBtn'))}</button>`;
  } else if (st.phase === 'bonus-gem' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerBonusGem'))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerBonusGemBtn'))}</button>`;
  } else if (st.phase === 'return-tokens' && mine) {
    const have = totalTokens(active.tokens);
    const excess = have - MAX_TOKENS;
    banner.hidden = false;
    banner.className = 'banner-alert warning';
    banner.innerHTML = `<span>${esc(t('bannerReturn', { have, need: excess }))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerReturnBtn'))}</button>`;
  } else if (st.phase === 'choose-noble' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerChooseNoble', { n: st.pendingNobles.length }))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerChooseNobleBtn'))}</button>`;
  } else if (st.phase === 'choose-city' && mine) {
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerChooseCity', { n: st.pendingCities.length }))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-subphase">${esc(t('bannerChooseCityBtn'))}</button>`;
  } else if (st.phase === 'game-over') {
    const winners = st.winners.map((id) => st.players.find((p) => p.id === id)?.name || id).join(isEn() ? ', ' : '、');
    banner.hidden = false;
    banner.className = 'banner-alert';
    banner.innerHTML = `<span>${esc(t('bannerGameOver', { names: winners }))}</span><button type="button" class="btn btn-sm btn-gold" data-action="open-gameover">${esc(t('bannerGameOverBtn'))}</button>`;
  } else if (st.finalRound) {
    banner.hidden = false;
    banner.className = 'banner-alert warning';
    banner.innerHTML = `<span>${esc(t('bannerFinal'))}</span>`;
  } else if (mine && st.phase === 'action' && !hasAnyStandardMove(st)) {
    banner.hidden = false;
    banner.className = 'banner-alert warning';
    banner.innerHTML = `<span>${esc(t('bannerPass'))}</span><button type="button" class="btn btn-sm btn-gold" data-action="pass-turn">${esc(t('bannerPassBtn'))}</button>`;
  } else {
    banner.hidden = true;
  }

  renderGoals(st, active);
  renderTradingPosts(st);
  renderMarket(st, active, mine);
  renderBank(st, active, mine);
  renderPlayers(st);
  renderReserved(st, active, mine);
  renderLog(st);
}

function renderGoals(st, active) {
  const bonuses = getPlayerBonuses(active);
  const pts = getPlayerPrestige(active);
  const row = $('nobles-row');
  const titleEl = $('goals-title');

  if (st.expansions?.cities) {
    titleEl.innerHTML = `${esc(t('goalsCities'))} <small>${esc(t('goalsCitiesSub'))}</small>`;
    $('nobles-count').textContent = t('citiesOnBoard', { n: st.cities.length });
    row.className = 'cities-row';
    if (st.cities.length === 0) {
      row.innerHTML = `<div class="reserved-empty">${esc(t('citiesEmpty'))}</div>`;
      return;
    }
    row.innerHTML = st.cities
      .map((cid) => {
        const city = getCityById(cid);
        let missing = Math.max(0, city.points - pts);
        for (const c of GEM_COLORS) missing += Math.max(0, (city.req[c] || 0) - bonuses[c]);
        const isClose = missing <= 3;
        const cName = cityName(city);
        return `
          <button type="button" class="city-tile${isClose ? ' close' : ''}" data-action="inspect-city" data-id="${city.id}" title="${esc(cName)} · ${city.points}${t('ptsUnit')}">
            <img src="${city.image}" alt="${esc(cName)}" loading="lazy">
            <span class="noble-caption">${esc(cName)} · ${city.points}${t('ptsUnit')}</span>
          </button>
        `;
      })
      .join('');
    return;
  }

  titleEl.innerHTML = `${esc(t('goalsNobles'))} <small>${esc(t('goalsNoblesSub'))}</small>`;
  $('nobles-count').textContent = t('noblesLeft', { n: st.nobles.length });
  row.className = 'nobles-row';
  if (st.nobles.length === 0) {
    row.innerHTML = `<div class="reserved-empty">${esc(t('noblesEmpty'))}</div>`;
    return;
  }
  row.innerHTML = st.nobles
    .map((nid) => {
      const n = getNobleById(nid);
      let missing = 0;
      const reqDesc = GEM_COLORS.filter((c) => n.req[c])
        .map((c) => {
          const have = bonuses[c];
          const need = n.req[c];
          missing += Math.max(0, need - have);
          return `${gemShort(c)} ${have}/${need}`;
        })
        .join(' · ');
      const nName = nobleName(n);
      return `
        <button type="button" class="noble-tile${missing <= 2 ? ' close' : ''}" data-action="inspect-noble" data-id="${n.id}" title="${esc(nName)} (${reqDesc})">
          <img src="${n.image}" alt="${esc(nName)}" loading="lazy">
        </button>
      `;
    })
    .join('');
}

function renderTradingPosts(st) {
  const panel = $('trading-posts-panel');
  if (!st.expansions?.tradingPosts) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const active = st.players[st.currentPlayer];

  $('trading-posts-row').innerHTML = TRADING_POSTS.map((tp) => {
    const unlockedBy = st.players.filter((p) => (p.powers || []).includes(tp.id));
    const isActiveUnlocked = (active.powers || []).includes(tp.id);
    const coaHtml = unlockedBy
      .map((p) => {
        const coa = COA_BY_ID.get(p.coaColor);
        return `<img src="${coa?.image || ''}" alt="${esc(p.name)}" title="${esc(p.name)} (${esc(t('tpUnlocked'))})">`;
      })
      .join('');
    const title = tpName(tp);
    const desc = tpDesc(tp);
    return `
      <button type="button" class="tp-card${isActiveUnlocked ? ' unlocked' : ''}" data-action="inspect-tp" data-id="${tp.id}" title="${esc(title)}: ${esc(desc)}">
        <img class="tp-art" src="${tp.image}" alt="${esc(title)}">
        <div class="tp-footer">
          <strong>${esc(title)}</strong>
          <span class="tp-coas">${coaHtml || `<span>${esc(t('tpLocked'))}</span>`}</span>
        </div>
      </button>
    `;
  }).join('');
}

function renderMarket(st, active, mine) {
  const withOrient = Boolean(st.expansions?.orient);
  const canInteract = mine && st.phase === 'action';
  const canReserve = canInteract && active.reserved.length < MAX_RESERVED;
  let affordableCount = 0;

  const subEl = $('market-sub');
  if (subEl) subEl.textContent = withOrient ? t('marketSubOrient') : t('marketSubBase');

  function renderCardButton(cid, isOrient) {
    if (!cid) return `<div class="card-empty">${esc(t('emptySlot'))}</div>`;
    const card = getCardById(cid);
    const pay = computePayment(active, card);
    if (pay.canAfford) affordableCount += 1;
    const cls = [
      'dev-card',
      isOrient ? 'orient-card' : '',
      pay.canAfford ? (pay.goldNeeded > 0 || pay.goldBagsUsed > 0 ? 'affordable-gold' : 'affordable') : '',
    ]
      .filter(Boolean)
      .join(' ');
    let tag = '';
    if (pay.canAfford) {
      if (pay.bonusDiscard) tag = `<span class="card-tag buy-gold">${esc(t('tagDiscard'))}</span>`;
      else if (pay.goldNeeded > 0 || pay.goldBagsUsed > 0) tag = `<span class="card-tag buy-gold">${esc(t('tagBuyGold'))}</span>`;
      else tag = `<span class="card-tag buy">${esc(t('tagBuy'))}</span>`;
    }
    return `
      <button type="button" class="${cls}" data-action="inspect-market-card" data-id="${card.id}">
        <img src="${card.image}" alt="Card ${card.id}" loading="lazy">
        ${tag}
      </button>
    `;
  }

  const html = [3, 2, 1]
    .map((tier) => {
      const deckLeft = st.decks[tier].length;
      const baseDeckHtml =
        deckLeft > 0
          ? `
            <button type="button" class="deck-slot" data-action="ask-reserve-deck" data-tier="${tier}" data-orient="0" ${canReserve ? '' : 'disabled'} title="${isEn() ? `Tier ${tier} Deck (${deckLeft} left · click to blind-reserve)` : `等级 ${tier} 基础牌堆（剩余 ${deckLeft} 张，点击盲保留）`}">
              <img src="${DECK_BACKS[tier]}" alt="Tier ${tier} Deck">
              <span class="deck-badge">${deckLeft}</span>
              ${canReserve ? `<span class="deck-action-label">${esc(t('blindReserve'))}</span>` : ''}
            </button>
          `
          : `<div class="deck-empty">${t('tierEmpty', { t: tier })}</div>`;

      const baseCards = [];
      for (let i = 0; i < 4; i++) baseCards.push(renderCardButton(st.market[tier][i], false));

      if (!withOrient) {
        return `<div class="tier-row">${baseDeckHtml}${baseCards.join('')}</div>`;
      }

      const orientCards = [];
      for (let i = 0; i < 2; i++) orientCards.push(renderCardButton(st.orientMarket[tier][i], true));

      const oDeckLeft = st.orientDecks[tier].length;
      const oDeckHtml =
        oDeckLeft > 0
          ? `
            <button type="button" class="deck-slot orient-deck" data-action="ask-reserve-deck" data-tier="${tier}" data-orient="1" ${canReserve ? '' : 'disabled'} title="${isEn() ? `Orient Tier ${tier} Deck (${oDeckLeft} left · click to blind-reserve)` : `等级 ${tier} 东方牌堆（剩余 ${oDeckLeft} 张，点击盲保留）`}">
              <img src="${DECK_BACKS['orient' + tier]}" alt="Orient Tier ${tier} Deck">
              <span class="deck-badge">${oDeckLeft}</span>
              ${canReserve ? `<span class="deck-action-label">${esc(t('orientBlindReserve'))}</span>` : ''}
            </button>
          `
          : `<div class="deck-empty">${t('orientEmpty', { t: tier })}</div>`;

      return `<div class="tier-row with-orient">${baseDeckHtml}${baseCards.join('')}<div class="orient-divider"></div>${orientCards.join('')}${oDeckHtml}</div>`;
    })
    .join('');

  const marketEl = $('market-rows');
  marketEl.className = `market-rows${withOrient || st.expansions?.tradingPosts ? ' compact-exp' : ''}`;
  marketEl.innerHTML = html;
  $('market-hint').textContent = affordableCount > 0 ? t('marketBuyable', { n: affordableCount }) : t('marketNoneBuyable');
}

function renderBank(st, active, mine) {
  const canTake = mine && st.phase === 'action';
  const sel = ui.selectedGems;
  const isDouble = sel.length === 2 && sel[0] === sel[1];

  const countsByColor = {};
  for (const c of sel) countsByColor[c] = (countsByColor[c] || 0) + 1;

  $('gem-bank').innerHTML = ALL_TOKENS.map((color) => {
    const info = GEM_INFO[color];
    const cnt = st.bank[color];
    const isGold = color === 'gold';
    const picked = countsByColor[color] || 0;
    const disabled = isGold || !canTake || cnt <= 0;
    const gLabel = gemName(color);
    const cls = [
      'token-btn',
      isGold ? 'gold-chip' : '',
      picked === 1 ? 'selected' : '',
      picked === 2 ? 'selected-double' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <button type="button" class="${cls}" data-action="pick-gem" data-color="${color}" ${disabled ? 'disabled' : ''} title="${isGold ? esc(t('goldChipTitle')) : `${esc(gLabel)}: ${cnt}`}">
        <span class="token-chip-wrap"><img src="${info.image}" alt="${esc(gLabel)}"></span>
        <span class="token-count">${cnt}</span>
        ${picked > 0 ? `<span class="token-sel-badge">+${picked}</span>` : ''}
        <span class="token-name">${esc(gLabel)}</span>
      </button>
    `;
  }).join('');

  const tray = $('gem-tray');
  if (!canTake) {
    const txt =
      st.phase === 'game-over'
        ? t('trayGameOver')
        : active.isAI
          ? t('trayAiThinking', { name: active.name })
          : isOnlineMode() && !mine
            ? t('trayWaitOther', { name: active.name })
            : t('trayFollowPrompt');
    tray.innerHTML = `<span class="gem-tray-status">${esc(txt)}</span>`;
    return;
  }

  if (sel.length === 0) {
    tray.innerHTML = `<span class="gem-tray-status">${t('trayIdle')}</span>`;
    return;
  }

  const label = isDouble ? `${gemName(sel[0])}×2` : sel.map((c) => gemName(c)).join(' + ');
  const canUpgradeDouble = sel.length === 1 && st.bank[sel[0]] >= 4;
  const availDistinct = GEM_COLORS.filter((c) => st.bank[c] > 0).length;
  const targetDiff = Math.min(3, availDistinct);
  const moreHint = !isDouble && sel.length < targetDiff ? t('trayMore', { n: targetDiff - sel.length }) : '';
  const afterTotal = totalTokens(active.tokens) + sel.length;
  const overWarn = afterTotal > MAX_TOKENS ? t('trayOver', { n: afterTotal - MAX_TOKENS }) : '';

  tray.innerHTML = `
    <span class="gem-tray-status">${esc(t('trayPicked'))}<strong>${esc(label)}</strong>${esc(moreHint)}${esc(overWarn)}</span>
    <div class="gem-tray-actions">
      ${canUpgradeDouble ? `<button type="button" class="btn btn-sm btn-ghost" data-action="take-double-direct" data-color="${sel[0]}">${esc(t('btnDouble'))}</button>` : ''}
      <button type="button" class="btn btn-sm btn-ghost" data-action="clear-gems">${esc(t('btnClear'))}</button>
      <button type="button" class="btn btn-sm btn-primary" data-action="confirm-gems">${esc(t('btnConfirmTake'))}</button>
    </div>
  `;
}

function renderPlayers(st) {
  $('round-pill').textContent = `${t('roundN', { n: st.round })} · ${formatExpansionsLabel(st.expansions)}`;
  const myId = getMyPlayerId();
  const memberSnap = window.HubMember?.getState?.();
  const singleLocalHumanId =
    !isOnlineMode() && st.players.filter((p) => !p.isAI).length === 1
      ? st.players.find((p) => !p.isAI)?.id
      : null;

  $('players-list').innerHTML = st.players
    .map((p) => {
      const bonuses = getPlayerBonuses(p);
      const pts = getPlayerPrestige(p);
      const tokSum = totalTokens(p.tokens);
      const isActive = st.phase !== 'game-over' && st.players[st.currentPlayer].id === p.id;
      const isWinner = st.phase === 'game-over' && st.winners.includes(p.id);
      const isMe = myId !== null && String(p.id) === String(myId);
      const showMemberAvatar =
        memberSnap?.isMember &&
        window.HubMember?.renderAvatarHtml &&
        (isMe || (!isOnlineMode() && singleLocalHumanId === p.id));
      const coa = st.expansions?.tradingPosts ? COA_BY_ID.get(p.coaColor) : null;

      const cells = ALL_TOKENS.map((k) => {
        const tok = p.tokens[k] || 0;
        if (k === 'gold') {
          return `<div class="res-cell" title="${esc(gemName('gold'))}: ${tok}"><span class="gem-dot gold"></span><span class="res-tok">${tok}</span></div>`;
        }
        const bon = bonuses[k] || 0;
        return `<div class="res-cell" title="${esc(gemName(k))}: +${bon} / ${tok}"><span class="gem-dot ${k}"></span><span class="res-bonus">${bon}</span><span class="res-tok">+${tok}</span></div>`;
      }).join('');

      const badges = [];
      for (const nid of p.nobles || []) {
        const n = getNobleById(nid);
        badges.push(`<img src="${n.image}" alt="${esc(nobleName(n))}" title="${esc(nobleName(n))} (+3)">`);
      }
      for (const nid of p.reservedNobles || []) {
        const n = getNobleById(nid);
        badges.push(`<img src="${n.image}" alt="${esc(nobleName(n))}" style="opacity:0.65;border-style:dashed" title="${esc(nobleName(n))} (${esc(t('tagBlindFull'))})">`);
      }
      for (const cid of p.cities || []) {
        const c = getCityById(cid);
        badges.push(`<img src="${c.image}" alt="${esc(cityName(c))}" style="width:44px" title="${esc(cityName(c))}">`);
      }

      return `
        <div class="player-card${isActive || isWinner ? ' active' : ''}">
          <div class="player-head">
            <div class="player-name">
              ${showMemberAvatar ? window.HubMember.renderAvatarHtml({ size: 22 }) : ''}
              ${coa ? `<img class="coa-mini" src="${coa.image}" alt="">` : ''}
              ${isWinner ? '👑 ' : isActive ? '▶ ' : ''}${esc(p.name)}
              ${isMe ? `<span class="pill" style="color:var(--emerald);border-color:var(--emerald);padding:0 6px">${esc(t('youTag'))}</span>` : ''}
              ${p.isAI ? `<span class="ai-tag">${esc(diffLabel(p.difficulty))}</span>` : ''}
              ${(p.goldBags?.length || 0) > 0 ? `<span class="gold-bag-pill">${esc(t('goldBagTag', { n: p.goldBags.length }))}</span>` : ''}
            </div>
            <div class="player-stats">
              <span>${esc(t('cardsCount', { n: p.cards.length }))}</span>
              <span>${esc(t('resCount', { n: p.reserved.length }))}</span>
              <span class="prestige-score">${pts}${t('ptsUnit')}</span>
            </div>
          </div>
          <div class="player-resources">${cells}</div>
          <div class="player-footer">
            <span class="${tokSum > MAX_TOKENS ? 'tok-warn' : ''}">${esc(t('tokensCount', { n: tokSum }))}</span>
            <div class="player-nobles-mini">${badges.join('') || `<span>${esc(st.expansions?.cities ? t('noCities') : t('noNobles'))}</span>`}</div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderReserved(st, active, mine) {
  let viewer = active;
  if (isOnlineMode()) {
    viewer = st.players.find((p) => String(p.id) === String(ui.online.room.you)) || active;
  } else {
    const humans = st.players.filter((p) => !p.isAI);
    if (!mine && humans.length === 1) viewer = humans[0];
  }
  const canBuyNow = viewer.id === active.id && mine && st.phase === 'action';

  $('reserved-title').textContent = t('reservedOf', { name: viewer.name });
  $('reserved-count').textContent = `${viewer.reserved.length} / ${MAX_RESERVED}`;

  const container = $('reserved-cards');
  if (viewer.reserved.length === 0) {
    container.innerHTML = `<div class="reserved-empty">${esc(t('reservedEmpty'))}</div>`;
    return;
  }

  container.innerHTML = viewer.reserved
    .map((entry) => {
      if (!entry.cardId || (entry.blind && viewer.isAI)) {
        const backKey = entry.isOrient ? 'orient' + (entry.tier || 1) : entry.tier || 1;
        return `
          <div class="dev-card">
            <img src="${DECK_BACKS[backKey]}" alt="${esc(t('tagBlindFull'))}">
            <span class="card-tag buy-gold">${esc(t('tagBlindFull'))}</span>
          </div>
        `;
      }
      const card = getCardById(entry.cardId);
      const pay = computePayment(viewer, card);
      const cls =
        canBuyNow && pay.canAfford
          ? pay.goldNeeded > 0 || pay.goldBagsUsed > 0
            ? 'dev-card affordable-gold'
            : 'dev-card affordable'
          : 'dev-card';
      const tag = pay.canAfford
        ? pay.bonusDiscard
          ? `<span class="card-tag buy-gold">${esc(t('tagDiscard'))}</span>`
          : pay.goldNeeded > 0 || pay.goldBagsUsed > 0
            ? `<span class="card-tag buy-gold">${esc(t('tagBuyGold'))}</span>`
            : `<span class="card-tag buy">${esc(t('tagBuy'))}</span>`
        : entry.blind
          ? `<span class="card-tag">${esc(t('tagBlind'))}</span>`
          : '';
      return `
        <button type="button" class="${cls}" data-action="inspect-reserved-card" data-id="${card.id}" data-owner="${viewer.id}">
          <img src="${card.image}" alt="Reserved ${card.id}">
          ${tag}
        </button>
      `;
    })
    .join('');
}

function renderLog(st) {
  $('log-count').textContent = t('logCount', { n: st.log.length });
  $('action-log').innerHTML = st.log
    .slice()
    .reverse()
    .slice(0, 45)
    .map((entry) => `<li class="${entry.type ? `log-${entry.type}` : ''}">${esc(formatLogLine(entry.text))}</li>`)
    .join('');
}

// ==========================================
// MODALS
// ==========================================
function openModal(html) {
  const modal = $('modal');
  modal.innerHTML = `<div class="modal-body">${html}</div>`;
  if (!modal.open) modal.showModal();
}

function closeModal() {
  const modal = $('modal');
  if (modal.open) modal.close();
}

function describeOrientAbility(card) {
  if (card.expansion !== 'orient') return '';
  if (isEn()) {
    if (card.kind === 'gold-bag') return '✨ Orient Gold Bag: Stored after purchase; spend once as 2 gems of the same color.';
    if (card.kind === 'satchel') return '✨ Orient Satchel: Must attach to an existing colored development card for +1 permanent bonus.';
    if (card.kind === 'satchel-cascade') return '✨ Orient Satchel + Cascade: Attach to a colored card AND claim 1 free Tier 1 card!';
    if (card.kind === 'double') return `✨ Orient Double Bonus: Permanently grants 2 ${gemName(card.bonus)} bonuses!`;
    if (card.kind === 'reserve-noble') return '✨ Orient Reserve Noble: Reserve 1 Noble from the board exclusively for yourself!';
    if (card.kind === 'discard-bonus') return '✨ Orient Trade-In: Costs no tokens—discard 2 matching card bonuses to score 3 Prestige!';
    if (card.kind === 'cascade') return `✨ Orient Cascade: Immediately claim 1 free Tier ${card.cascadeTier} card from the market!`;
    return '';
  }
  if (card.kind === 'gold-bag') return '✨ 东方双黄金袋：购买后放入黄金袋，之后购卡可一次性抵扣 2 枚同色宝石。';
  if (card.kind === 'satchel') return '✨ 东方配袋：必须附着在你已拥有的一张彩色发展卡上，提供 +1 同色永久加成。';
  if (card.kind === 'satchel-cascade') return '✨ 东方配袋 + 联级：附着到已有彩色发展卡上，并免费获得场上 1 张 I 级发展卡！';
  if (card.kind === 'double') return `✨ 东方双倍宝石：永久提供 2 个${gemName(card.bonus)}加成！`;
  if (card.kind === 'reserve-noble') return '✨ 东方贵族预订：购买后可从场上预订 1 位贵族，防止对手夺走！';
  if (card.kind === 'discard-bonus') return '✨ 东方弃卡换分：不消耗筹码，而是弃置 2 个对应颜色的永久发展卡加成换取 3 声望！';
  if (card.kind === 'cascade') return `✨ 东方联级：购买后立即免费获得场上 1 张 ${card.cascadeTier} 级发展卡！`;
  return '';
}

function openCardModal(cardId, source, ownerId = null) {
  const st = ui.state;
  const card = getCardById(cardId);
  if (!st || !card) return;
  const active = st.players[st.currentPlayer];
  const mine = isMyTurn() && st.phase === 'action';
  const inspectPlayer = ownerId !== null ? st.players.find((p) => String(p.id) === String(ownerId)) || active : active;
  const bonuses = getPlayerBonuses(inspectPlayer);
  const pay = computePayment(inspectPlayer, card);
  const canBuy = mine && (source === 'market' || String(ownerId) === String(active.id)) && pay.canAfford;
  const canReserve = mine && source === 'market' && active.reserved.length < MAX_RESERVED;

  let costBlock = '';
  if (card.costType === 'bonuses') {
    const rows = GEM_COLORS.filter((c) => card.cost[c])
      .map((c) => {
        const need = card.cost[c];
        const have = bonuses[c];
        return `<tr><td><span class="gem-dot ${c}" style="display:inline-block;margin-right:6px;vertical-align:middle"></span>${esc(gemName(c))}</td><td>${isEn() ? `Discard ${need}` : `需弃 ${need}`}</td><td style="color:${have >= need ? '#7ae3b1' : '#f08e8e'}">${isEn() ? `Have ${have}` : `当前有 ${have}`}</td></tr>`;
      })
      .join('');
    costBlock = `<table class="cost-table"><thead><tr><th>${isEn() ? 'Card Bonus' : '消耗类型'}</th><th>${isEn() ? 'Cost' : '要求'}</th><th>${isEn() ? 'Status' : '状态'}</th></tr></thead><tbody>${rows}</tbody></table>`;
  } else {
    const rows = GEM_COLORS.filter((c) => card.cost[c])
      .map((c) => {
        const raw = card.cost[c];
        const disc = bonuses[c];
        const need = Math.max(0, raw - disc);
        const have = inspectPlayer.tokens[c] || 0;
        const short = Math.max(0, need - have);
        return `
          <tr>
            <td><span class="gem-dot ${c}" style="display:inline-block;margin-right:6px;vertical-align:middle"></span>${esc(gemName(c))}</td>
            <td>${raw}</td>
            <td>-${Math.min(raw, disc)}</td>
            <td><strong>${need}</strong></td>
            <td style="color:${short > 0 ? '#f7b267' : '#7ae3b1'}">${have}${short > 0 ? (isEn() ? ` (-${short})` : `（缺 ${short}）`) : ''}</td>
          </tr>
        `;
      })
      .join('');
    costBlock = `<table class="cost-table"><thead><tr><th>${isEn() ? 'Gem' : '宝石'}</th><th>${isEn() ? 'Cost' : '原价'}</th><th>${isEn() ? 'Bonus' : '折扣'}</th><th>${isEn() ? 'Due' : '应付'}</th><th>${isEn() ? 'Held' : '持有'}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  const abilityText = describeOrientAbility(card);
  let statusLine = '';
  if (!pay.canAfford) {
    statusLine = `<p style="font-size:0.84rem;color:#f08e8e;margin:6px 0">${esc(isEn() ? 'Not enough resources to buy this card yet.' : pay.reason || '当前资源不足，无法购买。')}</p>`;
  } else if (pay.bonusDiscard) {
    statusLine = `<p style="font-size:0.84rem;color:#f7dc96;margin:6px 0">${isEn() ? 'Card bonuses meet the trade-in requirement!' : '永久发展卡加成满足条件，可弃卡兑换！'}</p>`;
  } else if (pay.goldNeeded > 0 || pay.goldBagsUsed > 0) {
    const parts = [];
    if (pay.goldNeeded > 0) {
      parts.push(
        isEn()
          ? `Gold ×${pay.goldNeeded}${(inspectPlayer.powers || []).includes('double-gold') ? ' (×2 value)' : ''}`
          : `黄金筹码×${pay.goldNeeded}${(inspectPlayer.powers || []).includes('double-gold') ? '（双倍抵扣）' : ''}`,
      );
    }
    if (pay.goldBagsUsed > 0) parts.push(isEn() ? `Gold Bag ×${pay.goldBagsUsed}` : `东方黄金袋×${pay.goldBagsUsed}`);
    statusLine = `<p style="font-size:0.84rem;color:#f7dc96;margin:6px 0">${isEn() ? `Auto-spends <strong>${parts.join(' + ')}</strong> to cover the difference.` : `将自动使用 <strong>${parts.join(' + ')}</strong> 补足差额。`}</p>`;
  } else {
    statusLine = `<p style="font-size:0.84rem;color:#7ae3b1;margin:6px 0">${isEn() ? 'Ready to buy without spending Gold!' : '宝石与折扣充足，可直接购买！'}</p>`;
  }

  const headLabel = card.bonus
    ? `+${gemName(card.bonus)}${card.bonusCount > 1 ? `×${card.bonusCount}` : ''}`
    : card.kind === 'gold-bag'
      ? isEn()
        ? 'Gold Bag'
        : '双黄金袋'
      : isEn()
        ? 'Satchel'
        : '百搭配袋';

  const modalTitle = isEn()
    ? `${card.expansion === 'orient' ? 'Orient ' : ''}Tier ${card.tier} Card · ${headLabel}${card.points ? ` · ${card.points} pts` : ''}`
    : `${card.expansion === 'orient' ? '东方 ' : ''}等级 ${card.tier} 发展卡 · ${headLabel}${card.points ? ` · ${card.points} 声望` : ''}`;

  openModal(`
    <div class="modal-head">
      <h2>${esc(modalTitle)}</h2>
      <button type="button" class="modal-close" data-action="close-modal" aria-label="${esc(t('close'))}">✕</button>
    </div>
    <div class="card-detail-layout">
      <img class="card-detail-img" src="${card.image}" alt="Card ${card.id}">
      <div>
        ${abilityText ? `<p style="margin:0 0 8px;padding:7px 10px;border-radius:8px;background:rgba(217,63,63,0.14);border:1px solid rgba(217,88,88,0.4);font-size:0.82rem;color:#ffd6d6">${esc(abilityText)}</p>` : ''}
        ${costBlock}
        ${statusLine}
        <div class="modal-actions">
          ${
            source === 'market'
              ? `<button type="button" class="btn btn-gold" data-action="confirm-reserve-market" data-id="${card.id}" ${canReserve ? '' : 'disabled'}>${esc(t('reserveCard'))}${st.bank.gold > 0 ? (isEn() ? ' (+1 Gold)' : ' (+1 黄金)') : ''}</button>`
              : ''
          }
          <button type="button" class="btn btn-primary" data-action="${source === 'market' ? 'confirm-buy-market' : 'confirm-buy-reserved'}" data-id="${card.id}" ${canBuy ? '' : 'disabled'}>${esc(t('buyCard'))}</button>
        </div>
      </div>
    </div>
  `);
}

function openNobleInspectModal(nobleId) {
  const n = getNobleById(nobleId);
  if (!n || !ui.state) return;
  const active = ui.state.players[ui.state.currentPlayer];
  const bonuses = getPlayerBonuses(active);
  const rows = GEM_COLORS.filter((c) => n.req[c])
    .map((c) => {
      const need = n.req[c];
      const have = bonuses[c];
      return `<tr><td><span class="gem-dot ${c}" style="display:inline-block;margin-right:6px;vertical-align:middle"></span>${esc(gemName(c))}</td><td>${need}</td><td style="color:${have >= need ? '#7ae3b1' : '#f7b267'}">${have} / ${need}</td></tr>`;
    })
    .join('');

  openModal(`
    <div class="modal-head">
      <h2>${esc(n.nameZh)} · ${esc(n.nameEn)}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <div class="card-detail-layout">
      <img class="card-detail-img" src="${n.image}" alt="${esc(nobleName(n))}">
      <div>
        <p style="margin:0 0 10px;font-size:0.86rem;color:var(--text-dim)">${isEn() ? 'Automatically visits at the end of your turn when your permanent bonuses match (+3 Prestige).' : '永久宝石发展卡加成满足以下要求时，回合结束自动拜访并赠送 <strong>+3 声望</strong>。'}</p>
        <table class="cost-table"><thead><tr><th>${isEn() ? 'Bonus' : '条件'}</th><th>${isEn() ? 'Need' : '需求'}</th><th>${isEn() ? 'Yours' : '当前'}</th></tr></thead><tbody>${rows}</tbody></table>
      </div>
    </div>
  `);
}

function openCityInspectModal(cityId) {
  const city = getCityById(cityId);
  if (!city || !ui.state) return;
  const active = ui.state.players[ui.state.currentPlayer];
  const bonuses = getPlayerBonuses(active);
  const pts = getPlayerPrestige(active);
  const rows = [
    `<tr><td>${isEn() ? 'Prestige' : '声望总分'}</td><td>${city.points}${t('ptsUnit')}</td><td style="color:${pts >= city.points ? '#7ae3b1' : '#f7b267'}">${pts} / ${city.points}</td></tr>`,
    ...GEM_COLORS.filter((c) => city.req[c]).map((c) => {
      const need = city.req[c];
      const have = bonuses[c];
      return `<tr><td><span class="gem-dot ${c}" style="display:inline-block;margin-right:6px;vertical-align:middle"></span>${esc(gemName(c))}</td><td>${need}</td><td style="color:${have >= need ? '#7ae3b1' : '#f7b267'}">${have} / ${need}</td></tr>`;
    }),
  ];
  if (city.sameColorReq > 0) {
    const bestOther = Math.max(...GEM_COLORS.filter((c) => !(city.req[c] > 0)).map((c) => bonuses[c]));
    rows.push(
      `<tr><td>${isEn() ? 'Any other single color' : `任意${Object.keys(city.req).length > 0 ? '其他' : ''}单色加成`}</td><td>${city.sameColorReq}</td><td style="color:${bestOther >= city.sameColorReq ? '#7ae3b1' : '#f7b267'}">${bestOther} / ${city.sameColorReq}</td></tr>`,
    );
  }

  openModal(`
    <div class="modal-head">
      <h2>${esc(cityName(city))} (${esc(isEn() ? city.nameZh : city.nameEn)})</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <img src="${city.image}" alt="${esc(cityName(city))}" style="width:100%;border-radius:11px;border:2px solid var(--border-gold-strong);margin-bottom:12px">
    <p style="margin:0 0 8px;font-size:0.86rem;color:var(--text-dim)">${isEn() ? 'Meet all conditions at turn end to claim this City and trigger the final round!' : '回合结束时同时满足以下全部条件即可赢得该城市，并触发最后一轮！'}</p>
    <table class="cost-table"><thead><tr><th>${isEn() ? 'Requirement' : '条件'}</th><th>${isEn() ? 'Target' : '需求'}</th><th>${isEn() ? 'Progress' : '当前进度'}</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  `);
}

function openTradingPostInspectModal(tpId) {
  const tp = getTradingPostById(tpId);
  if (!tp || !ui.state) return;
  const active = ui.state.players[ui.state.currentPlayer];
  const bonuses = getPlayerBonuses(active);
  const rows = GEM_COLORS.filter((c) => tp.req[c]).map((c) => {
    const need = tp.req[c];
    const have = bonuses[c];
    return `<tr><td><span class="gem-dot ${c}" style="display:inline-block;margin-right:6px;vertical-align:middle"></span>${esc(gemName(c))}</td><td>${need}</td><td style="color:${have >= need ? '#7ae3b1' : '#f7b267'}">${have} / ${need}</td></tr>`;
  });
  if (tp.requiresNoble && !ui.state.expansions?.cities) {
    rows.push(
      `<tr><td>${isEn() ? 'Nobles visited' : '贵族拜访数'}</td><td>1</td><td style="color:${active.nobles.length >= 1 ? '#7ae3b1' : '#f7b267'}">${active.nobles.length} / 1</td></tr>`,
    );
  }

  openModal(`
    <div class="modal-head">
      <h2>${esc(tpName(tp))}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <img src="${tp.image}" alt="${esc(tpName(tp))}" style="width:100%;border-radius:10px;border:1.5px solid var(--border-gold);margin-bottom:10px">
    <p style="margin:0 0 10px;color:var(--gold-bright);font-size:0.9rem">${esc(tpDesc(tp))}</p>
    <table class="cost-table"><thead><tr><th>${isEn() ? 'Unlock Requirement' : '解锁条件'}</th><th>${isEn() ? 'Need' : '需求'}</th><th>${isEn() ? 'Progress' : '你的进度'}</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  `);
}

function openReserveDeckModal(tier, isOrient) {
  const st = ui.state;
  if (!st) return;
  const left = isOrient ? st.orientDecks[tier].length : st.decks[tier].length;
  const img = isOrient ? DECK_BACKS['orient' + tier] : DECK_BACKS[tier];
  openModal(`
    <div class="modal-head">
      <h2>${isEn() ? `Blind Reserve ${isOrient ? 'Orient ' : ''}Tier ${tier} Deck` : `盲保留${isOrient ? '东方 ' : ''}等级 ${tier} 牌库顶卡牌`}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <div class="card-detail-layout">
      <img class="card-detail-img" src="${img}" alt="Deck">
      <div>
        <p style="margin:0 0 12px;line-height:1.6;color:var(--text-dim)">
          ${
            isEn()
              ? `Draw the top card of the ${isOrient ? 'Orient ' : ''}Tier ${tier} deck (${left} remaining) face-down into your reserved hand (hidden from opponents online).${st.bank.gold > 0 ? '<br>Also gain <strong>1 Gold token</strong>.' : '<br>Note: No Gold tokens left.'}`
              : `将从${isOrient ? '东方 ' : ''}等级 ${tier} 牌库（剩余 ${left} 张）顶部秘密抽取 1 张卡牌加入你的保留区，联机模式下对手不可见。${st.bank.gold > 0 ? '<br>同时从银行获得 <strong>1 枚黄金筹码</strong>。' : '<br>注意：银行黄金已空。'}`
          }
        </p>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-action="close-modal">${esc(t('cancel'))}</button>
          <button type="button" class="btn btn-gold" data-action="confirm-reserve-deck" data-tier="${tier}" data-orient="${isOrient ? '1' : '0'}">${esc(t('blindReserve'))}</button>
        </div>
      </div>
    </div>
  `);
}

function openAssignSatchelModal() {
  const st = ui.state;
  if (!st || st.phase !== 'assign-satchel') return;
  const player = st.players[st.currentPlayer];
  const card = getCardById(st.pendingSatchelCardId);
  const colors = getEligibleSatchelColors(player);

  openModal(`
    <div class="modal-head"><h2>${isEn() ? 'Orient Satchel · Attach Bonus Color' : '东方配袋 · 选择附着宝石'}</h2></div>
    <p style="margin:0;color:var(--text-dim);font-size:0.88rem">${isEn() ? 'Choose an existing gem bonus color to attach this Satchel card to (+1 permanent bonus):' : '请选择要将这张配袋卡附着到哪种你已拥有的永久宝石上（永久提供 +1 对应宝石加成）：'}</p>
    <div class="color-pick-grid">
      ${colors
        .map(
          (c) => `
          <button type="button" class="color-pick-btn" data-action="confirm-assign-satchel" data-color="${c}">
            <span class="token-chip-wrap" style="width:46px;height:46px"><img src="${GEM_INFO[c].image}" alt="${esc(gemName(c))}"></span>
            <strong>${esc(gemName(c))}</strong>
          </button>
        `,
        )
        .join('')}
    </div>
    ${card ? `<div style="text-align:center"><img src="${card.image}" style="width:110px;border-radius:8px;opacity:0.9" alt=""></div>` : ''}
  `);
}

function openCascadePickModal() {
  const st = ui.state;
  if (!st || st.phase !== 'cascade-pick') return;
  const player = st.players[st.currentPlayer];
  const tier = st.pendingCascadeTier;
  const avail = getCascadeEligibleCards(st, player, tier);

  openModal(`
    <div class="modal-head"><h2>${isEn() ? `Orient Cascade · Free Tier ${tier} Card` : `东方联级 · 免费领取 1 张等级 ${tier} 发展卡`}</h2></div>
    <p style="margin:0;color:var(--text-dim);font-size:0.88rem">${isEn() ? `Pick any Tier ${tier} card from the market for free:` : `点击下方任意一张场上等级 ${tier} 发展卡，免费直接收入囊中：`}</p>
    <div class="cascade-grid">
      ${avail
        .map((cid) => {
          const c = getCardById(cid);
          return `
            <button type="button" class="dev-card affordable" data-action="confirm-cascade-pick" data-id="${c.id}">
              <img src="${c.image}" alt="Card ${c.id}">
              <span class="card-tag buy">${isEn() ? 'Free' : '免费领取'}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `);
}

function openReserveNobleModal() {
  const st = ui.state;
  if (!st || st.phase !== 'reserve-noble') return;
  openModal(`
    <div class="modal-head"><h2>${isEn() ? 'Orient Power · Reserve a Noble' : '东方特权 · 预订一位贵族'}</h2></div>
    <p style="margin:0;color:var(--text-dim);font-size:0.88rem">${isEn() ? 'Reserve 1 Noble from the board exclusively for yourself:' : '选择场上 1 位贵族移入你的专属预订区，其他玩家将无法再吸引该贵族：'}</p>
    <div class="noble-choice-grid">
      ${st.nobles
        .map((nid) => {
          const n = getNobleById(nid);
          return `
            <button type="button" class="noble-choice-btn" data-action="confirm-reserve-noble" data-id="${n.id}">
              <img src="${n.image}" alt="${esc(nobleName(n))}">
              <strong>${esc(nobleName(n))}</strong>
            </button>
          `;
        })
        .join('')}
    </div>
  `);
}

function openBonusGemModal() {
  const st = ui.state;
  if (!st || st.phase !== 'bonus-gem') return;
  const exclude = st.pendingBonusGem?.excludeColor || null;
  const avail = GEM_COLORS.filter((c) => c !== exclude && st.bank[c] > 0);
  const desc = isEn()
    ? st.pendingBonusGem?.reason === 'extra-after-same'
      ? `Trading Post triggered! Take 1 free gem other than ${gemName(exclude)}:`
      : 'Trading Post triggered! Take 1 free gem from the bank:'
    : st.pendingBonusGem?.reason === 'extra-after-same'
      ? `贸易站「同色加赠」触发！可免费额外拿取 1 枚非${gemName(exclude)}宝石：`
      : '贸易站「购卡补石」触发！可从银行免费额外拿取 1 枚宝石：';

  openModal(`
    <div class="modal-head"><h2>${isEn() ? 'Trading Post · Free Bonus Gem' : '贸易站特权 · 免费拿取 1 枚宝石'}</h2></div>
    <p style="margin:0;color:var(--text-dim);font-size:0.88rem">${esc(desc)}</p>
    <div class="color-pick-grid">
      ${avail
        .map(
          (c) => `
          <button type="button" class="color-pick-btn" data-action="confirm-bonus-gem" data-color="${c}">
            <span class="token-chip-wrap" style="width:46px;height:46px"><img src="${GEM_INFO[c].image}" alt="${esc(gemName(c))}"></span>
            <strong>${esc(gemName(c))} (${st.bank[c]})</strong>
          </button>
        `,
        )
        .join('')}
    </div>
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost" data-action="confirm-skip-bonus-gem">${isEn() ? 'Skip' : '跳过不拿'}</button>
    </div>
  `);
}

function openReturnTokensModal() {
  const st = ui.state;
  if (!st || st.phase !== 'return-tokens') return;
  const player = st.players[st.currentPlayer];
  const excess = totalTokens(player.tokens) - MAX_TOKENS;
  const chosen = totalTokens(ui.returnDraft);
  const left = excess - chosen;

  const items = ALL_TOKENS.filter((k) => player.tokens[k] > 0)
    .map((k) => {
      const info = GEM_INFO[k];
      const have = player.tokens[k];
      const ret = ui.returnDraft[k] || 0;
      return `
        <div class="return-item">
          <span class="token-chip-wrap" style="width:44px;height:44px"><img src="${info.image}" alt="${esc(gemName(k))}"></span>
          <span style="font-size:0.8rem">${esc(gemName(k))} (${have})</span>
          <div class="return-stepper">
            <button type="button" data-action="ret-dec" data-color="${k}" ${ret <= 0 ? 'disabled' : ''}>−</button>
            <strong style="min-width:18px;text-align:center">${ret}</strong>
            <button type="button" data-action="ret-inc" data-color="${k}" ${ret >= have || left <= 0 ? 'disabled' : ''}>+</button>
          </div>
        </div>
      `;
    })
    .join('');

  openModal(`
    <div class="modal-head"><h2>${isEn() ? `Return ${excess} Excess Token(s)` : `筹码超限 · 归还 ${excess} 枚筹码`}</h2></div>
    <p style="margin:0;font-size:0.88rem;color:var(--text-dim)">${isEn() ? `Max ${MAX_TOKENS} tokens held. Choose <strong>${left}</strong> more to return:` : `每位珠宝商最多持有 <strong>${MAX_TOKENS}</strong> 枚筹码，还需选择 <strong>${left}</strong> 枚归还银行：`}</p>
    <div class="return-grid">${items}</div>
    <div class="modal-actions">
      <button type="button" class="btn btn-primary" data-action="confirm-return-tokens" ${left !== 0 ? 'disabled' : ''}>${isEn() ? `Confirm (${chosen} / ${excess})` : `确认归还（${chosen} / ${excess}）`}</button>
    </div>
  `);
}

function openChooseNobleModal() {
  const st = ui.state;
  if (!st || st.phase !== 'choose-noble') return;
  openModal(`
    <div class="modal-head"><h2>${isEn() ? 'Choose Visiting Noble' : '多位贵族慕名而来！'}</h2></div>
    <p style="margin:0;font-size:0.88rem;color:var(--text-dim)">${isEn() ? 'Only <strong>1 Noble</strong> may visit per turn. Choose one:' : '每回合最多接待 <strong>1 位</strong> 贵族，请选择邀请哪位拜访：'}</p>
    <div class="noble-choice-grid">
      ${st.pendingNobles
        .map((nid) => {
          const n = getNobleById(nid);
          return `
            <button type="button" class="noble-choice-btn" data-action="confirm-choose-noble" data-id="${n.id}">
              <img src="${n.image}" alt="${esc(nobleName(n))}">
              <strong>${esc(nobleName(n))}</strong>
              <small style="color:var(--gold)">+3${t('ptsUnit')}</small>
            </button>
          `;
        })
        .join('')}
    </div>
  `);
}

function openChooseCityModal() {
  const st = ui.state;
  if (!st || st.phase !== 'choose-city') return;
  openModal(`
    <div class="modal-head"><h2>${isEn() ? 'Choose a City to Claim' : '多座名城向你敞开大门！'}</h2></div>
    <p style="margin:0;font-size:0.88rem;color:var(--text-dim)">${isEn() ? 'Pick 1 City to claim (triggers the final round):' : '请选择你要赢得的城市（立即触发最后一轮）：'}</p>
    <div class="noble-choice-grid">
      ${st.pendingCities
        .map((cid) => {
          const c = getCityById(cid);
          return `
            <button type="button" class="noble-choice-btn" data-action="confirm-choose-city" data-id="${c.id}">
              <img src="${c.image}" alt="${esc(cityName(c))}" style="width:180px;height:auto">
              <strong>${esc(cityName(c))}</strong>
            </button>
          `;
        })
        .join('')}
    </div>
  `);
}

function openRoomInfoModal() {
  if (!isOnlineMode()) return;
  const room = ui.online.room;
  const inviteUrl = buildInviteUrl(room.id, room.publicOrigin);
  let qrSvg = '';
  try {
    qrSvg = generateQrSvg(inviteUrl);
  } catch {
    qrSvg = '';
  }
  const isOwner = room.owner === room.you;
  openModal(`
    <div class="modal-head">
      <h2>${esc(t('onlineLobbyHead', { id: room.id }))}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <div class="room-banner" style="margin-bottom:12px">
      <div>
        <div class="room-code-big">${esc(room.id)}</div>
        <div style="font-size:0.78rem;color:var(--text-muted);margin:6px 0;word-break:break-all">${esc(inviteUrl)}</div>
        <button type="button" class="btn btn-sm btn-gold" data-action="copy-invite">${esc(t('onlineCopyLink'))}</button>
      </div>
      ${qrSvg ? `<div class="qr-box">${qrSvg}</div>` : ''}
    </div>
    <div class="modal-actions">
      ${isOwner ? `<button type="button" class="btn btn-ghost" data-action="online-reset">${esc(t('onlineResetLobby'))}</button>` : ''}
      <button type="button" class="btn btn-danger" data-action="online-leave">${esc(t('onlineLeave'))}</button>
      <button type="button" class="btn btn-primary" data-action="close-modal">${esc(t('onlineContinue'))}</button>
    </div>
  `);
}

function openSetupModal() {
  const cfg = ui.setupConfig;
  const seatsHtml = [];
  for (let i = 0; i < cfg.count; i++) {
    const s = cfg.seats[i];
    seatsHtml.push(`
      <div class="seat-row">
        <span style="font-size:0.82rem;color:var(--text-dim)">${esc(t('seatN', { n: i + 1 }))}</span>
        <input type="text" maxlength="12" value="${esc(s.name)}" data-seat-name="${i}" placeholder="${esc(t('onlineNick'))}">
        <select data-seat-type="${i}">
          <option value="human" ${!s.isAI ? 'selected' : ''}>${esc(t('seatHuman'))}</option>
          <option value="ai" ${s.isAI ? 'selected' : ''}>${esc(t('seatAi'))}</option>
        </select>
        <select data-seat-diff="${i}" ${!s.isAI ? 'disabled' : ''}>
          <option value="easy" ${s.difficulty === 'easy' ? 'selected' : ''}>${esc(diffLabel('easy'))}</option>
          <option value="standard" ${s.difficulty === 'standard' ? 'selected' : ''}>${esc(diffLabel('standard'))}</option>
          <option value="master" ${s.difficulty === 'master' ? 'selected' : ''}>${esc(diffLabel('master'))}</option>
        </select>
      </div>
    `);
  }

  openModal(`
    <div class="modal-head">
      <h2>${esc(t('setupTitle'))}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <div class="setup-form">
      <div class="setup-row">
        <label>${esc(t('setupCount'))}</label>
        <div class="seg-btns">
          ${[2, 3, 4]
            .map(
              (n) =>
                `<button type="button" class="seg-btn${cfg.count === n ? ' active' : ''}" data-action="setup-count" data-count="${n}">${isEn() ? `${n}P (${n === 2 ? '4' : n === 3 ? '5' : '7'} gems)` : `${n} 人局（${n === 2 ? '4筹码' : n === 3 ? '5筹码' : '7筹码'}）`}</button>`,
            )
            .join('')}
        </div>
      </div>
      <div class="setup-row">
        <label>${esc(t('setupExp'))}</label>
        ${renderExpansionToggles(cfg.expansions, 'local-setup', false)}
      </div>
      <div class="setup-row">
        <label>${esc(t('setupSeats'))}</label>
        <div class="seats-list">${seatsHtml.join('')}</div>
      </div>
      <div class="setup-row">
        <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;color:var(--text-main);font-size:0.88rem">
          <input id="setup-random-order" type="checkbox" ${cfg.randomOrder ? 'checked' : ''} style="accent-color:var(--gold)">
          ${esc(isEn() ? '🎲 Randomize turn order (who goes first)' : '🎲 随机决定先后手顺序（谁先行动）')}
        </label>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" data-action="close-modal">${esc(t('cancel'))}</button>
        <button type="button" class="btn btn-gold" data-action="start-configured-game">${esc(t('startDeal'))}</button>
      </div>
    </div>
  `);
}

function openMenuModal() {
  const inGame = ui.screen === 'game';
  const onlineGame = inGame && isOnlineMode();
  const canUndo = inGame && !onlineGame && ui.history.length > 0;
  const items = [
    ui.screen !== 'home' ? `<button type="button" class="menu-tile" data-action="home">${esc(t('menuHome'))}</button>` : '',
    `<button type="button" class="menu-tile primary-tile" data-action="setup">${esc(t('menuSetup'))}</button>`,
    `<button type="button" class="menu-tile" data-action="online">${esc(t('menuOnline'))}</button>`,
    onlineGame ? `<button type="button" class="menu-tile" data-action="online-room-info">${esc(t('menuRoomInfo'))}</button>` : '',
    canUndo ? `<button type="button" class="menu-tile" data-action="undo">${esc(t('menuUndo'))}</button>` : '',
    `<button type="button" class="menu-tile" data-action="codex">${esc(t('menuCodex'))}</button>`,
    `<button type="button" class="menu-tile" data-action="rules">${esc(t('menuRules'))}</button>`,
    `<button type="button" class="menu-tile" data-action="member">${esc(t('menuMember'))}</button>`,
    `<button type="button" class="menu-tile" data-action="member-shop">${esc(t('menuShop'))}</button>`,
    `<button type="button" class="menu-tile" data-action="toggle-sfx-menu">${esc(sound.enabled ? t('menuSfxOn') : t('menuSfxOff'))}</button>`,
    `<button type="button" class="menu-tile" data-action="toggle-lang-menu">${esc(t('menuLang'))}</button>`,
    `<a class="menu-tile" href="../" style="text-decoration:none;text-align:left">${esc(t('menuBackHub'))}</a>`,
  ]
    .filter(Boolean)
    .join('');

  openModal(`
    <div class="modal-head">
      <h2>${esc(t('menuTitle'))}</h2>
      <button type="button" class="modal-close" data-action="close-modal" aria-label="${esc(t('close'))}">✕</button>
    </div>
    <div class="menu-grid">${items}</div>
  `);
}

function openRulesModal() {
  const body = isEn()
    ? `
      <h3>1. 2014 Original Base Rules</h3>
      <ul>
        <li><strong>Setup</strong>: 2/3/4 players use 4/5/7 gems of each color, 5 Gold wilds, and 3/4/5 face-up Nobles.</li>
        <li><strong>Turn Actions (choose 1)</strong>: Take 3 different gems; Take 2 identical gems (when ≥ 4 remain); Reserve 1 card (max 3 held, +1 Gold); or Buy 1 development card.</li>
        <li><strong>Limits &amp; Nobles</strong>: Max 10 tokens at end of turn. Nobles visit automatically (+3 Prestige, max 1/turn) when permanent card bonuses meet their requirements.</li>
        <li><strong>Endgame</strong>: Reaching 15+ Prestige triggers the final round; ties break by fewest cards purchased.</li>
      </ul>
      <h3>2. The Orient Expansion (30 Red-Back Cards)</h3>
      <ul>
        <li>Adds 2 red Orient cards per tier with 6 classic powers:</li>
        <li><strong>Gold Bag (Tier I)</strong>: Spend once as 2 gems of the same color.</li>
        <li><strong>Satchel (Tier I / II)</strong>: Attach to any colored card you own for +1 permanent bonus (Tier II also cascades a free Tier I card).</li>
        <li><strong>Double Gem (Tier II)</strong>: Grants 2 permanent bonuses of its color.</li>
        <li><strong>Reserve Noble (Tier II)</strong>: Exclusively reserve 1 Noble from the board.</li>
        <li><strong>Trade-In (Tier III)</strong>: Discard 2 matching card bonuses instead of tokens for 3 Prestige.</li>
        <li><strong>Cascade (Tier III)</strong>: Immediately take 1 free Tier II card from the market.</li>
      </ul>
      <h3>3. The Cities Expansion (14 City Tiles)</h3>
      <ul>
        <li>3 random Cities replace Nobles. Meet any City's Prestige + bonus criteria at turn end to claim it and trigger the final round.</li>
        <li>Only players who claimed a City contend for victory (highest Prestige wins, then fewest cards).</li>
      </ul>
      <h3>4. Trading Posts Expansion (5 Coat-of-Arms Powers)</h3>
      <ul>
        <li><strong>Extra Gem on Buy (3 Ruby + 1 Diamond)</strong>: Take 1 free gem after buying a card.</li>
        <li><strong>Extra Gem on Take-2 (2 Diamond)</strong>: Take 1 additional gem of another color after taking 2 identical gems.</li>
        <li><strong>Double Gold (3 Sapphire + 1 Onyx)</strong>: Each Gold token counts as 2 same-color gems when buying.</li>
        <li><strong>+5 Prestige (5 Emerald + 1 Noble)</strong>: Immediate +5 Prestige (5 Emerald only in Cities mode).</li>
        <li><strong>+1 per Coat of Arms (3 Onyx)</strong>: +1 Prestige for every Trading Post unlocked.</li>
      </ul>
    `
    : `
      <h3>一、2014 原版基础规则</h3>
      <ul>
        <li><strong>人数配置</strong>：2/3/4 人局每色宝石各 4/5/7 枚，黄金固定 5 枚，翻开 3/4/5 位贵族。</li>
        <li><strong>回合行动四选一</strong>：拿 3 异色宝石、拿 2 同色宝石（需库存 ≥ 4）、保留 1 张卡（最多 3 张，得 1 黄金）、或购买 1 张发展卡。</li>
        <li><strong>筹码与贵族</strong>：回合结束筹码不得超 10 枚；永久宝石加成满足贵族要求自动拜访（+3 分，每回合最多 1 位）。</li>
        <li><strong>终局</strong>：任一玩家达 15 声望触发最后一轮，同分时购卡更少者胜。</li>
      </ul>
      <h3>二、东方扩展（The Orient · 30 张红背卡）</h3>
      <ul>
        <li>每层右侧额外翻开 2 张红色东方发展卡，包含六种专属机制：</li>
        <li><strong>双黄金袋（I 级）</strong>：购买后存入黄金袋，日后购卡时可一次性抵扣 2 枚同色宝石。</li>
        <li><strong>百搭配袋（I / II 级）</strong>：必须附着在你已有的彩色发展卡上，提供 +1 同色永久加成（II 级配袋附带免费拿 1 张 I 级卡）。</li>
        <li><strong>双倍宝石（II 级）</strong>：单卡直接提供 2 个同色永久宝石加成。</li>
        <li><strong>贵族预订（II 级）</strong>：购买后可预订场上 1 位贵族，独占吸引资格。</li>
        <li><strong>弃卡换分（III 级）</strong>：不花筹码，改为弃置 2 个指定颜色的永久加成换取 3 声望。</li>
        <li><strong>联级拿卡（III 级）</strong>：购买后立即免费获得场上 1 张 II 级发展卡。</li>
      </ul>
      <h3>三、城市扩展（The Cities · 14 座城市）</h3>
      <ul>
        <li>使用 3 座随机城市板块替代贵族。不再以 15 分直接结束，而是当回合结束满足任意城市的<strong>声望 + 永久宝石加成</strong>要求时赢得城市并触发最后一轮！</li>
        <li>仅赢得城市的玩家参与最终排名（多人赢得城市时按声望高者胜，同分少卡胜）。</li>
      </ul>
      <h3>四、贸易站扩展（Trading Posts · 5 项特权）</h3>
      <ul>
        <li><strong>购卡补石（3 红 + 1 白）</strong>：每次买卡后免费额外拿 1 枚宝石。</li>
        <li><strong>同色加赠（2 白）</strong>：每次拿 2 同色后免费额外拿 1 枚异色宝石。</li>
        <li><strong>双倍黄金（3 蓝 + 1 黑）</strong>：每枚黄金筹码在购卡时可抵扣 2 枚同色宝石。</li>
        <li><strong>尊荣 +5 分（5 绿 + 1 贵族）</strong>：立即获得 +5 声望（城市模式仅需 5 绿）。</li>
        <li><strong>纹章加分（3 黑）</strong>：每解锁 1 个贸易站纹章（含本项），获得 +1 声望。</li>
      </ul>
    `;

  openModal(`
    <div class="modal-head">
      <h2>${esc(isEn() ? 'Splendor Official & Expansion Rules' : '《璀璨宝石》原版与三大官方扩展规则')}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <div class="rules-content">${body}</div>
    <div class="modal-actions">
      <button type="button" class="btn btn-gold" data-action="close-modal">${esc(t('gotIt'))}</button>
    </div>
  `);
}

function openGameOverModal() {
  const st = ui.state;
  if (!st) return;
  const ranked = st.players
    .map((p) => ({
      p,
      pts: getPlayerPrestige(p),
      cards: p.cards.length,
      nobles: p.nobles.length,
      cities: (p.cities || []).length,
      isWinner: st.winners.includes(p.id),
    }))
    .sort((a, b) => {
      if (st.expansions?.cities && b.cities !== a.cities) return b.cities - a.cities;
      return b.pts !== a.pts ? b.pts - a.pts : a.cards - b.cards;
    });

  const rows = ranked
    .map(
      (r, idx) => `
      <tr class="${r.isWinner ? 'winner-row' : ''}">
        <td>${r.isWinner ? '👑' : `#${idx + 1}`} ${esc(r.p.name)}</td>
        <td><strong>${r.pts}</strong></td>
        <td>${r.cards}</td>
        <td>${st.expansions?.cities ? r.cities : r.nobles}</td>
      </tr>
    `,
    )
    .join('');

  const winnersText = st.winners
    .map((id) => st.players.find((p) => p.id === id)?.name || id)
    .join(isEn() ? ', ' : '、');
  const isOnlineOwner = isOnlineMode() && ui.online.room.owner === ui.online.room.you;

  const awardBox = lastVictorySummary
    ? `
      <div class="points-award-box">
        <div class="points-award-head">
          <strong>${esc(t('pointsEarned', { pts: lastVictorySummary.totalPts }))}</strong>
          <button type="button" class="btn btn-sm btn-gold" data-action="member-shop">${esc(t('btnShop'))}</button>
        </div>
        <div class="points-award-sub" id="victory-sync-status">${esc(lastVictorySummary.syncText)}</div>
      </div>
    `
    : '';

  openModal(`
    <div class="modal-head">
      <h2>${esc(t('winHead', { names: winnersText }))}</h2>
      <button type="button" class="modal-close" data-action="close-modal">✕</button>
    </div>
    <p style="margin:0;font-size:0.86rem;color:var(--text-dim)">${esc(t('winMeta', { rounds: st.round, mode: formatExpansionsLabel(st.expansions) }))}</p>
    ${awardBox}
    <table class="score-table">
      <thead><tr><th>${esc(t('colPlayer'))}</th><th>${esc(t('colPrestige'))}</th><th>${esc(t('colCards'))}</th><th>${esc(st.expansions?.cities ? t('colCities') : t('colNobles'))}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="modal-actions">
      <button type="button" class="btn btn-ghost" data-action="close-modal">${esc(t('winViewBoard'))}</button>
      ${
        isOnlineMode()
          ? isOnlineOwner
            ? `<button type="button" class="btn btn-gold" data-action="online-reset">${esc(t('winOnlineReset'))}</button>`
            : `<button type="button" class="btn btn-danger" data-action="online-leave">${esc(t('onlineLeave'))}</button>`
          : `<button type="button" class="btn btn-gold" data-action="rematch">${esc(t('winRematch'))}</button>
             <button type="button" class="btn btn-primary" data-action="setup">${esc(t('winReconfig'))}</button>`
      }
    </div>
  `);
}

// ==========================================
// CODEX
// ==========================================
function renderCodex() {
  document.querySelectorAll('[data-codex-tier]').forEach((b) => {
    b.classList.toggle('active', b.dataset.codexTier === ui.codexTier);
  });
  document.querySelectorAll('[data-codex-color]').forEach((b) => {
    b.classList.toggle('active', b.dataset.codexColor === ui.codexColor);
  });

  const html = [];
  const tierFilter = ui.codexTier;
  const col = ui.codexColor;

  if (tierFilter === 'all' || tierFilter === 'nobles') {
    for (const n of NOBLES) {
      if (col !== 'all' && !n.req[col]) continue;
      html.push(
        `<div class="codex-item"><img src="${n.image}" alt="${esc(nobleName(n))}" loading="lazy"><div class="codex-meta"><strong>${esc(nobleName(n))}</strong><span>${esc(t('colNobles'))} · 3${t('ptsUnit')}</span></div></div>`,
      );
    }
  }
  if (tierFilter === 'all' || tierFilter === 'cities') {
    for (const c of CITIES) {
      if (col !== 'all' && !c.req[col]) continue;
      html.push(
        `<div class="codex-item"><img src="${c.image}" alt="${esc(cityName(c))}" loading="lazy"><div class="codex-meta"><strong>${esc(cityName(c))}</strong><span>${esc(t('colCities'))} · ${c.points}${t('ptsUnit')}</span></div></div>`,
      );
    }
  }
  if (tierFilter === 'all' || tierFilter === 'tp') {
    for (const tp of TRADING_POSTS) {
      if (col !== 'all' && !tp.req[col]) continue;
      html.push(
        `<div class="codex-item"><img src="${tp.image}" alt="${esc(tpName(tp))}" loading="lazy"><div class="codex-meta"><strong>${esc(tpName(tp))}</strong><span>${esc(t('expTpShort'))}</span></div></div>`,
      );
    }
  }
  if (tierFilter === 'all' || tierFilter === 'orient') {
    for (const c of ORIENT_CARDS) {
      if (col !== 'all' && c.bonus !== col) continue;
      const lbl = c.bonus ? gemName(c.bonus) : c.kind === 'gold-bag' ? (isEn() ? 'Gold Bag' : '双黄金袋') : isEn() ? 'Satchel' : '配袋';
      html.push(
        `<div class="codex-item"><img src="${c.image}" alt="Orient ${c.id}" loading="lazy"><div class="codex-meta"><span>${esc(t('expOrientShort'))} ${c.tier} · ${esc(lbl)}</span><strong>${c.points}${t('ptsUnit')}</strong></div></div>`,
      );
    }
  }
  if (tierFilter === 'all' || ['1', '2', '3'].includes(tierFilter)) {
    const tiers = tierFilter === 'all' ? [3, 2, 1] : [Number(tierFilter)];
    for (const tier of tiers) {
      for (const c of CARDS) {
        if (c.tier !== tier) continue;
        if (col !== 'all' && c.bonus !== col) continue;
        html.push(
          `<div class="codex-item"><img src="${c.image}" alt="Card ${c.id}" loading="lazy"><div class="codex-meta"><span>${isEn() ? `Base ${c.tier}` : `基础 ${c.tier}`} · ${esc(gemName(c.bonus))}</span><strong>${c.points}${t('ptsUnit')}</strong></div></div>`,
        );
      }
    }
  }

  $('codex-grid').innerHTML = html.join('');
}

// ==========================================
// GLOBAL EVENT LISTENERS
// ==========================================
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action], [data-codex-tier], [data-codex-color]');
  if (!btn || btn.disabled) return;

  if (btn.dataset.codexTier) {
    ui.codexTier = btn.dataset.codexTier;
    renderCodex();
    return;
  }
  if (btn.dataset.codexColor) {
    ui.codexColor = btn.dataset.codexColor;
    renderCodex();
    return;
  }

  const action = btn.dataset.action;
  switch (action) {
    case 'home':
      closeModal();
      setScreen('home');
      break;
    case 'online':
      closeModal();
      setScreen('online');
      break;
    case 'online-room-info':
      openRoomInfoModal();
      break;
    case 'setup':
      openSetupModal();
      break;
    case 'quick-ai':
      startLocalGame(
        [
          { name: defaultHumanName(), isAI: false },
          { name: isEn() ? 'Medici Master' : '文艺复兴大师', isAI: true, difficulty: 'master' },
        ],
        ui.setupConfig.expansions,
      );
      break;
    case 'continue': {
      const saved = loadSavedGame();
      if (saved) {
        stopOnlinePolling();
        ui.mode = 'local';
        ui.matchUid = saved.matchUid || `resumed-${Date.now()}`;
        ui.state = saved.state;
        ui.history = [];
        ui.selectedGems = [];
        await ensureTableReady(ui.state);
        setScreen('game');
        checkAutoFollowupModals();
      }
      break;
    }
    case 'skip-loader':
      if (loaderAbort) loaderAbort.abort();
      if ($('table-loader')) $('table-loader').hidden = true;
      break;
    case 'codex':
      closeModal();
      setScreen('codex');
      break;
    case 'codex-back':
      setScreen(ui.prevScreen || 'home');
      break;
    case 'rules':
      openRulesModal();
      break;
    case 'open-menu':
      openMenuModal();
      break;
    case 'member':
      closeModal();
      window.HubMember?.openModal?.('profile');
      break;
    case 'member-shop':
      closeModal();
      window.HubMember?.openModal?.('shop');
      break;
    case 'toggle-lang':
      toggleLang();
      refreshCurrentScreen();
      break;
    case 'toggle-lang-menu':
      toggleLang();
      refreshCurrentScreen();
      openMenuModal();
      break;
    case 'toggle-sfx': {
      const on = sound.toggle();
      $('btn-sfx').textContent = on ? '🔊' : '🔇';
      $('btn-sfx').setAttribute('aria-pressed', String(on));
      break;
    }
    case 'toggle-sfx-menu': {
      const on = sound.toggle();
      $('btn-sfx').textContent = on ? '🔊' : '🔇';
      $('btn-sfx').setAttribute('aria-pressed', String(on));
      openMenuModal();
      break;
    }
    case 'undo': {
      if (!isOnlineMode() && ui.history.length > 0) {
        clearAiTimer();
        closeModal();
        ui.state = ui.history.pop();
        ui.selectedGems = [];
        saveLocalGame();
        renderGame();
      }
      break;
    }
    case 'close-modal':
      closeModal();
      break;
    case 'dismiss-banner':
      $('banner-alert').hidden = true;
      break;
    case 'setup-count':
      ui.setupConfig.count = Number(btn.dataset.count);
      openSetupModal();
      break;
    case 'start-configured-game': {
      const seats = ui.setupConfig.seats.slice(0, ui.setupConfig.count).map((s, idx) => ({
        name: s.name.trim() || (isEn() ? `Player ${idx + 1}` : `玩家 ${idx + 1}`),
        isAI: s.isAI,
        difficulty: s.difficulty,
      }));
      if (!seats[0].isAI) saveNick(seats[0].name);
      startLocalGame(seats, ui.setupConfig.expansions);
      break;
    }
    case 'rematch': {
      if (!ui.state) break;
      const cfgs = ui.state.players.map((p) => ({ name: p.name, isAI: p.isAI, difficulty: p.difficulty }));
      startLocalGame(cfgs, ui.state.expansions);
      break;
    }
    case 'online-create': {
      const nick = ($('create-nick')?.value || '').trim();
      ui.online.createName = nick;
      saveNick(nick);
      ui.online.error = '';
      try {
        const resp = await createOnlineRoom(nick, ui.online.createExpansions);
        ui.online.token = resp.token;
        ui.online.roomId = resp.room.id;
        saveOnlineSession(resp.room.id, resp.token, nick);
        applyOnlineRoomUpdate(resp.room);
        startOnlinePolling();
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-join': {
      const code = ($('join-code')?.value || '').trim().toUpperCase();
      const nick = ($('join-nick')?.value || '').trim();
      ui.online.joinCode = code;
      ui.online.joinName = nick;
      saveNick(nick);
      ui.online.error = '';
      try {
        const resp = await joinOnlineRoom(code, nick);
        ui.online.token = resp.token;
        ui.online.roomId = resp.room.id;
        saveOnlineSession(resp.room.id, resp.token, nick);
        applyOnlineRoomUpdate(resp.room);
        startOnlinePolling();
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-add-ai': {
      const diff = $('online-ai-diff')?.value || 'master';
      ui.online.aiDiffToAdd = diff;
      try {
        const resp = await roomPost(ui.online.roomId, 'add-ai', ui.online.token, { difficulty: diff });
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-remove-ai': {
      try {
        const resp = await roomPost(ui.online.roomId, 'remove-ai', ui.online.token, { memberId: btn.dataset.id });
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-kick': {
      try {
        const resp = await roomPost(ui.online.roomId, 'kick', ui.online.token, { memberId: btn.dataset.id });
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-move-up': {
      const idx = Number(btn.dataset.idx);
      const ids = ui.online.room.members.map((m) => m.id);
      if (idx > 0 && idx < ids.length) {
        [ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]];
        try {
          const resp = await roomPost(ui.online.roomId, 'reorder', ui.online.token, { order: ids });
          applyOnlineRoomUpdate(resp.room);
        } catch (err) {
          ui.online.error = err.message;
          renderOnlineLobby();
        }
      }
      break;
    }
    case 'online-start': {
      try {
        const resp = await roomPost(ui.online.roomId, 'start', ui.online.token, {
          shufflePlayers: ui.online.randomOrder,
        });
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
      break;
    }
    case 'online-reset': {
      closeModal();
      try {
        const resp = await roomPost(ui.online.roomId, 'reset', ui.online.token, {});
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        showToast(err.message);
      }
      break;
    }
    case 'online-leave': {
      closeModal();
      stopOnlinePolling();
      try {
        if (ui.online.roomId && ui.online.token) {
          await roomPost(ui.online.roomId, 'leave', ui.online.token, {});
        }
      } catch {
        // ignore
      }
      clearOnlineSession();
      ui.online.room = null;
      ui.online.roomId = '';
      ui.online.token = '';
      ui.online.revision = -1;
      ui.mode = 'local';
      ui.state = null;
      setScreen('online');
      break;
    }
    case 'copy-invite': {
      if (!ui.online.room) break;
      const url = buildInviteUrl(ui.online.room.id, ui.online.room.publicOrigin);
      navigator.clipboard?.writeText(url).catch(() => {});
      ui.online.notice = t('onlineCopiedLink');
      if (ui.screen === 'online') renderOnlineLobby();
      else showToast(t('onlineCopiedLink'));
      break;
    }
    case 'copy-room-code': {
      if (!ui.online.room) break;
      navigator.clipboard?.writeText(ui.online.room.id).catch(() => {});
      ui.online.notice = t('onlineCopiedCode', { id: ui.online.room.id });
      renderOnlineLobby();
      break;
    }
    case 'pick-gem': {
      const c = btn.dataset.color;
      if (!isMyTurn() || ui.state.phase !== 'action') break;
      if (c === 'gold' || ui.state.bank[c] <= 0) break;
      sound.playChip();
      const sel = ui.selectedGems;
      const isDouble = sel.length === 2 && sel[0] === sel[1];
      if (isDouble) {
        ui.selectedGems = sel[0] === c ? [] : [sel[0], c];
      } else if (sel.length === 1 && sel[0] === c) {
        ui.selectedGems = ui.state.bank[c] >= 4 ? [c, c] : [];
      } else if (sel.includes(c)) {
        ui.selectedGems = sel.filter((x) => x !== c);
      } else if (sel.length < 3) {
        ui.selectedGems = [...sel, c];
      }
      renderBank(ui.state, ui.state.players[ui.state.currentPlayer], true);
      break;
    }
    case 'take-double-direct':
      commitAction({ type: 'take-same', color: btn.dataset.color });
      break;
    case 'clear-gems':
      ui.selectedGems = [];
      renderBank(ui.state, ui.state.players[ui.state.currentPlayer], true);
      break;
    case 'confirm-gems': {
      const sel = ui.selectedGems;
      if (sel.length === 2 && sel[0] === sel[1]) commitAction({ type: 'take-same', color: sel[0] });
      else if (sel.length >= 1 && sel.length <= 3) commitAction({ type: 'take-different', colors: sel.slice() });
      break;
    }
    case 'inspect-market-card':
      openCardModal(btn.dataset.id, 'market');
      break;
    case 'inspect-reserved-card':
      openCardModal(btn.dataset.id, 'reserved', btn.dataset.owner);
      break;
    case 'inspect-noble':
      openNobleInspectModal(btn.dataset.id);
      break;
    case 'inspect-city':
      openCityInspectModal(btn.dataset.id);
      break;
    case 'inspect-tp':
      openTradingPostInspectModal(btn.dataset.id);
      break;
    case 'ask-reserve-deck':
      openReserveDeckModal(Number(btn.dataset.tier), btn.dataset.orient === '1');
      break;
    case 'confirm-buy-market':
      closeModal();
      commitAction({ type: 'buy-market', cardId: btn.dataset.id });
      break;
    case 'confirm-buy-reserved':
      closeModal();
      commitAction({ type: 'buy-reserved', cardId: btn.dataset.id });
      break;
    case 'confirm-reserve-market':
      closeModal();
      commitAction({ type: 'reserve-market', cardId: btn.dataset.id });
      break;
    case 'confirm-reserve-deck':
      closeModal();
      commitAction({ type: 'reserve-deck', tier: Number(btn.dataset.tier), isOrient: btn.dataset.orient === '1' });
      break;
    case 'open-subphase':
      checkAutoFollowupModals();
      break;
    case 'confirm-assign-satchel':
      closeModal();
      commitAction({ type: 'assign-satchel', color: btn.dataset.color }, { pushHistory: false });
      break;
    case 'confirm-cascade-pick':
      closeModal();
      commitAction({ type: 'cascade-pick', cardId: btn.dataset.id }, { pushHistory: false });
      break;
    case 'confirm-reserve-noble':
      closeModal();
      commitAction({ type: 'reserve-noble', nobleId: btn.dataset.id }, { pushHistory: false });
      break;
    case 'confirm-bonus-gem':
      closeModal();
      commitAction({ type: 'bonus-gem', color: btn.dataset.color }, { pushHistory: false });
      break;
    case 'confirm-skip-bonus-gem':
      closeModal();
      commitAction({ type: 'skip-bonus-gem' }, { pushHistory: false });
      break;
    case 'ret-inc':
      ui.returnDraft[btn.dataset.color] = (ui.returnDraft[btn.dataset.color] || 0) + 1;
      openReturnTokensModal();
      break;
    case 'ret-dec':
      ui.returnDraft[btn.dataset.color] = Math.max(0, (ui.returnDraft[btn.dataset.color] || 0) - 1);
      openReturnTokensModal();
      break;
    case 'confirm-return-tokens':
      closeModal();
      commitAction({ type: 'return-tokens', tokens: { ...ui.returnDraft } }, { pushHistory: false });
      break;
    case 'confirm-choose-noble':
      closeModal();
      commitAction({ type: 'choose-noble', nobleId: btn.dataset.id }, { pushHistory: false });
      break;
    case 'confirm-choose-city':
      closeModal();
      commitAction({ type: 'choose-city', cityId: btn.dataset.id }, { pushHistory: false });
      break;
    case 'pass-turn':
      commitAction({ type: 'pass' });
      break;
    case 'open-gameover':
      openGameOverModal();
      break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset?.seatName !== undefined) {
    ui.setupConfig.seats[Number(el.dataset.seatName)].name = el.value;
  } else if (el.id === 'create-nick') {
    ui.online.createName = el.value;
  } else if (el.id === 'join-nick') {
    ui.online.joinName = el.value;
  } else if (el.id === 'join-code') {
    ui.online.joinCode = el.value.toUpperCase();
  }
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset?.seatType !== undefined) {
    const idx = Number(el.dataset.seatType);
    ui.setupConfig.seats[idx].isAI = el.value === 'ai';
    openSetupModal();
  } else if (el.dataset?.seatDiff !== undefined) {
    ui.setupConfig.seats[Number(el.dataset.seatDiff)].difficulty = el.value;
  } else if (el.id === 'online-ai-diff') {
    ui.online.aiDiffToAdd = el.value;
  } else if (el.id === 'setup-random-order') {
    ui.setupConfig.randomOrder = Boolean(el.checked);
  } else if (el.id === 'online-random-order') {
    ui.online.randomOrder = Boolean(el.checked);
  } else if (el.dataset?.expPrefix && el.dataset?.expKey) {
    const prefix = el.dataset.expPrefix;
    const key = el.dataset.expKey;
    const checked = Boolean(el.checked);
    if (prefix === 'local-setup') {
      ui.setupConfig.expansions[key] = checked;
      openSetupModal();
    } else if (prefix === 'online-create') {
      ui.online.createExpansions[key] = checked;
      renderOnlineLobby();
    } else if (prefix === 'online-room' && ui.online.room) {
      const nextExp = { ...ui.online.room.options.expansions, [key]: checked };
      try {
        const resp = await roomPost(ui.online.roomId, 'config', ui.online.token, { expansions: nextExp });
        applyOnlineRoomUpdate(resp.room);
      } catch (err) {
        ui.online.error = err.message;
        renderOnlineLobby();
      }
    }
  }
});

// ==========================================
// BOOTSTRAP
// ==========================================
async function init() {
  registerAssetServiceWorker();
  applyStaticI18n();
  $('btn-sfx').textContent = sound.enabled ? '🔊' : '🔇';
  $('btn-sfx').setAttribute('aria-pressed', String(sound.enabled));

  if (window.HubMember) {
    window.HubMember.onChange(syncMemberUi);
    syncMemberUi();
  }

  const params = new URLSearchParams(window.location.search);
  const urlRoom = (params.get('room') || '').trim().toUpperCase();
  const savedSession = loadOnlineSession();

  if (savedSession && (!urlRoom || savedSession.roomId === urlRoom)) {
    try {
      const resp = await fetchOnlineRoom(savedSession.roomId, savedSession.token);
      if (resp && resp.room) {
        ui.online.roomId = savedSession.roomId;
        ui.online.token = savedSession.token;
        ui.online.available = true;
        applyOnlineRoomUpdate(resp.room);
        if (!resp.room.state && (urlRoom || params.get('online') === '1')) {
          setScreen('online');
          return;
        }
        if (resp.room.state) return;
      }
    } catch {
      clearOnlineSession();
    }
  }

  if (urlRoom) {
    ui.online.joinCode = urlRoom;
    setScreen('online');
    return;
  }

  if (params.get('online') === '1') {
    setScreen('online');
    return;
  }

  setScreen('home');
  setTimeout(() => {
    if (ui.screen === 'home') startBackgroundWarmup(collectWarmupAssets(null));
  }, 1200);
}

init();
