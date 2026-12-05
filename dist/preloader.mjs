// Tiered image preloader & idle background warmer for Original Splendor
import {
  ALL_CARDS,
  CITIES,
  COAT_OF_ARMS,
  DECK_BACKS,
  GEM_INFO,
  NOBLES,
  TRADING_POSTS,
} from './engine/data.mjs';
import { getCardById, getCityById, getNobleById } from './engine/game.mjs';

const loadedUrls = new Set();
const inFlight = new Map();
let bgQueue = [];
let bgRunning = false;
let bgIdleHandle = null;

function dedup(urls) {
  const seen = new Set();
  const out = [];
  for (const u of urls) {
    if (u && !seen.has(u)) {
      seen.add(u);
      out.push(u);
    }
  }
  return out;
}

export function isAssetLoaded(url) {
  return loadedUrls.has(url);
}

export function preloadImage(url, { timeoutMs = 8000 } = {}) {
  if (!url) return Promise.resolve();
  if (loadedUrls.has(url)) return Promise.resolve();
  if (inFlight.has(url)) return inFlight.get(url);

  const p = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (ok) loadedUrls.add(url);
      inFlight.delete(url);
      resolve();
    };

    const timer = setTimeout(() => finish(false), timeoutMs);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish(true), () => finish(true));
      } else {
        finish(true);
      }
    };
    img.onerror = () => finish(false);
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      finish(true);
    }
  });

  inFlight.set(url, p);
  return p;
}

/**
 * Preload a batch of image URLs with bounded concurrency and progress callbacks.
 * Returns immediately if every URL is already in loadedUrls.
 */
export async function preloadBatch(urls, { concurrency = 6, onProgress = null, timeoutMs = 8000, signal = null } = {}) {
  const unique = dedup(urls);
  const missing = unique.filter((u) => !loadedUrls.has(u));
  if (missing.length === 0) {
    if (onProgress) onProgress(unique.length, unique.length);
    return { total: unique.length, fetched: 0 };
  }

  let done = unique.length - missing.length;
  const total = unique.length;
  if (onProgress) onProgress(done, total);

  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, missing.length) }, async () => {
    while (cursor < missing.length) {
      if (signal?.aborted) return;
      const url = missing[cursor++];
      await preloadImage(url, { timeoutMs });
      done += 1;
      if (onProgress && !signal?.aborted) onProgress(done, total);
    }
  });

  await Promise.all(workers);
  return { total, fetched: missing.length };
}

/**
 * Collect every image immediately visible on the active game board.
 */
export function collectTableAssets(state) {
  if (!state) return [];
  const urls = [];

  // Gem bank tokens
  for (const info of Object.values(GEM_INFO)) {
    urls.push(info.image);
  }

  // Deck backs
  urls.push(DECK_BACKS[1], DECK_BACKS[2], DECK_BACKS[3]);
  if (state.expansions?.orient) {
    urls.push(DECK_BACKS.orient1, DECK_BACKS.orient2, DECK_BACKS.orient3);
  }

  // Face-up market cards
  for (const tier of [3, 2, 1]) {
    for (const cid of state.market?.[tier] || []) {
      const card = cid && getCardById(cid);
      if (card) urls.push(card.image);
    }
    if (state.expansions?.orient) {
      for (const cid of state.orientMarket?.[tier] || []) {
        const card = cid && getCardById(cid);
        if (card) urls.push(card.image);
      }
    }
  }

  // Goals: Nobles or Cities
  if (state.expansions?.cities) {
    for (const cid of state.cities || []) {
      const city = getCityById(cid);
      if (city) urls.push(city.image);
    }
  } else {
    for (const nid of state.nobles || []) {
      const noble = getNobleById(nid);
      if (noble) urls.push(noble.image);
    }
  }

  // Trading posts & coats of arms
  if (state.expansions?.tradingPosts) {
    for (const tp of TRADING_POSTS) urls.push(tp.image);
    for (const coa of COAT_OF_ARMS) urls.push(coa.image);
  }

  // Any visible reserved cards / earned goals on players
  for (const p of state.players || []) {
    for (const entry of p.reserved || []) {
      if (entry.cardId) {
        const card = getCardById(entry.cardId);
        if (card) urls.push(card.image);
      }
    }
    for (const nid of [...(p.nobles || []), ...(p.reservedNobles || [])]) {
      const noble = getNobleById(nid);
      if (noble) urls.push(noble.image);
    }
    for (const cid of p.cities || []) {
      const city = getCityById(cid);
      if (city) urls.push(city.image);
    }
  }

  return dedup(urls);
}

/**
 * Collect upcoming deck cards (top of each deck first!) + remaining game assets for silent warmup.
 */
export function collectWarmupAssets(state = null) {
  const urls = [];

  if (state) {
    // Priority 1: top 4 cards of every active deck so refills are instant
    for (let depth = 0; depth < 4; depth++) {
      for (const tier of [1, 2, 3]) {
        const cid = state.decks?.[tier]?.[depth];
        const card = cid && getCardById(cid);
        if (card) urls.push(card.image);
        if (state.expansions?.orient) {
          const ocid = state.orientDecks?.[tier]?.[depth];
          const ocard = ocid && getCardById(ocid);
          if (ocard) urls.push(ocard.image);
        }
      }
    }
    // Priority 2: rest of active decks
    for (const tier of [1, 2, 3]) {
      for (const cid of (state.decks?.[tier] || []).slice(4)) {
        const card = getCardById(cid);
        if (card) urls.push(card.image);
      }
      if (state.expansions?.orient) {
        for (const ocid of (state.orientDecks?.[tier] || []).slice(4)) {
          const ocard = getCardById(ocid);
          if (ocard) urls.push(ocard.image);
        }
      }
    }
  } else {
    // Home screen idle warmup: core tokens, backs, nobles first
    for (const info of Object.values(GEM_INFO)) urls.push(info.image);
    urls.push(DECK_BACKS[1], DECK_BACKS[2], DECK_BACKS[3]);
    for (const n of NOBLES) urls.push(n.image);
  }

  // Priority 3: remaining assets for Codex / future matches
  for (const c of ALL_CARDS) urls.push(c.image);
  for (const n of NOBLES) urls.push(n.image);
  for (const city of CITIES) urls.push(city.image);
  for (const tp of TRADING_POSTS) urls.push(tp.image);
  for (const coa of COAT_OF_ARMS) urls.push(coa.image);

  return dedup(urls).filter((u) => !loadedUrls.has(u));
}

function scheduleIdle(fn) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    bgIdleHandle = window.requestIdleCallback(fn, { timeout: 1800 });
  } else {
    bgIdleHandle = setTimeout(fn, 250);
  }
}

/**
 * Silently pre-warm assets in the background at low concurrency without blocking UI interaction.
 */
export function startBackgroundWarmup(urls) {
  const pending = dedup(urls).filter((u) => !loadedUrls.has(u));
  if (pending.length === 0) return;

  // Put newly prioritized URLs at the front of the queue
  const frontSet = new Set(pending);
  bgQueue = [...pending, ...bgQueue.filter((u) => !frontSet.has(u) && !loadedUrls.has(u))];

  if (bgRunning) return;
  bgRunning = true;

  const pump = async () => {
    while (bgQueue.length > 0) {
      const batch = [];
      while (batch.length < 3 && bgQueue.length > 0) {
        const next = bgQueue.shift();
        if (next && !loadedUrls.has(next)) batch.push(next);
      }
      if (batch.length > 0) {
        await Promise.all(batch.map((u) => preloadImage(u, { timeoutMs: 10000 })));
      }
      if (bgQueue.length > 0) {
        await new Promise((res) => scheduleIdle(res));
      }
    }
    bgRunning = false;
  };

  scheduleIdle(() => {
    void pump();
  });
}

export function registerAssetServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
