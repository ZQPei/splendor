// Bilingual i18n (Chinese / English) for Original Splendor, synced with Board & Brew hub ("play-hub-lang")

const LANG_KEY = 'play-hub-lang';

function detectInitialLang() {
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang === 'en' || urlLang === 'zh') return urlLang;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // ignore
  }
  return 'zh';
}

let currentLang = detectInitialLang();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === 'en';
}

export function setLang(next) {
  currentLang = next === 'en' ? 'en' : 'zh';
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.documentElement.dataset.lang = currentLang;
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch {
    // ignore
  }
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'en' ? 'zh' : 'en');
}

export const GEM_NAMES_EN = {
  white: 'Diamond',
  blue: 'Sapphire',
  green: 'Emerald',
  red: 'Ruby',
  black: 'Onyx',
  gold: 'Gold',
};

export const GEM_NAMES_ZH = {
  white: '钻石',
  blue: '蓝宝石',
  green: '祖母绿',
  red: '红宝石',
  black: '玛瑙',
  gold: '黄金',
};

export const GEM_SHORT_EN = {
  white: 'W',
  blue: 'U',
  green: 'G',
  red: 'R',
  black: 'K',
  gold: 'Au',
};

export const GEM_SHORT_ZH = {
  white: '白',
  blue: '蓝',
  green: '绿',
  red: '红',
  black: '黑',
  gold: '金',
};

export function gemName(color) {
  return isEn() ? GEM_NAMES_EN[color] || color : GEM_NAMES_ZH[color] || color;
}

export function gemShort(color) {
  return isEn() ? GEM_SHORT_EN[color] || color : GEM_SHORT_ZH[color] || color;
}

export function nobleName(noble) {
  if (!noble) return '';
  return isEn() ? noble.nameEn || noble.nameZh : noble.nameZh;
}

export function cityName(city) {
  if (!city) return '';
  return isEn() ? city.nameEn || city.nameZh : city.nameZh;
}

export function tpName(tp) {
  if (!tp) return '';
  return isEn() ? tp.nameEn || tp.nameZh : tp.nameZh;
}

const TP_DESC_EN = {
  'extra-after-buy': 'After buying a development card, take 1 free gem token from the bank.',
  'extra-after-same': 'After taking 2 identical gems, take 1 additional gem of a different color.',
  'double-gold': 'Each Gold token counts as 2 gems of the same color when buying a card.',
  'five-points': 'Requires 5 Emerald bonuses + 1 Noble (5 Emeralds only in Cities mode) for +5 Prestige.',
  'points-per-coa': 'Gain +1 Prestige for each Trading Post Coat of Arms you unlock (including this one).',
};

export function tpDesc(tp) {
  if (!tp) return '';
  return isEn() ? TP_DESC_EN[tp.id] || tp.desc : tp.desc;
}

export function diffLabel(diff) {
  if (isEn()) {
    return diff === 'master' ? 'Master AI' : diff === 'easy' ? 'Novice AI' : 'Standard AI';
  }
  return diff === 'master' ? '大师 AI' : diff === 'easy' ? '入门 AI' : '标准 AI';
}

const DICT = {
  zh: {
    pageTitle: '璀璨宝石 · Splendor 原版与全扩展',
    brandTitle: '璀璨宝石',
    brandSub: '2014 原版 · 东方 · 城市 · 贸易站 · 联机',
    backHub: '← 桌游小馆',
    navRoomInfo: '房间邀请',
    navUndo: '撤销',
    navOnline: '联机对战',
    navNewGame: '新对局',
    guest: '游客',
    heroKicker: 'RENAISSANCE GEM TRADE · ORIGINAL + CITIES OF SPLENDOR',
    heroTitle: '璀璨宝石',
    heroSubtitle: 'Splendor 原版 & 三大官方扩展',
    heroDesc:
      '完整收录 2014 原版 <strong>90 张发展卡</strong> + <strong>10 位贵族</strong>，并支持自由组合开启 <strong>东方扩展（30 张东方卡）</strong>、<strong>城市扩展（14 座城市）</strong>与<strong>贸易站扩展（5 项家族纹章技能）</strong>。支持单人三档 AI、本地同屏热座与 <strong>2–4 人扫码/链接实时联机</strong>。',
    btnContinue: '继续上次对局',
    btnSetup: '单机 / 同屏开局',
    btnOnline: '好友联机对战',
    btnQuickAi: '快速 1v1 大师 AI',
    btnCodex: '原版全图鉴 (149)',
    btnShop: '✨ 积分商城',
    feat1: '100% 原版 120 张发展卡 + 10 贵族 + 14 城市 + 5 贸易站高清素材',
    feat2: '支持 2–4 人局：入门 / 标准 / 大师三档 AI、同屏热座与实时联机',
    feat3: '接入桌游小馆会员与积分体系，单人胜局可赢取全站通用积分与头像框',
    legalNote: '非盈利个人学习与娱乐项目。原作《Splendor》及《Cities of Splendor》版权归 Space Cowboys / Asmodee 及设计师 Marc André 所有。',
    savePrefix: '本地存档',
    roundN: '第 {n} 轮',
    ptsUnit: '分',
    expBase: '2014 原版基础',
    expOrient: '东方扩展',
    expCities: '城市扩展',
    expTp: '贸易站扩展',
    expOrientShort: '东方',
    expCitiesShort: '城市',
    expTpShort: '贸易站',
    expOrientDesc: '每层 +2 张红背东方卡（配袋/双黄金袋/双倍宝石/贵族预订/弃卡换分/联级）',
    expCitiesDesc: '14 座原版城市替代贵族，率先满足任意城市声望与宝石要求即触发终局',
    expTpDesc: '5 项原版家族纹章技能（购卡补石/同色加赠/双倍黄金/+5 分/纹章加分）',
    goalsNobles: '贵族板块',
    goalsNoblesSub: '满足永久宝石加成自动拜访 · +3 声望',
    goalsCities: '城市板块',
    goalsCitiesSub: '率先满足任意城市声望与永久宝石条件即触发终局',
    noblesLeft: '剩余 {n} 位',
    citiesOnBoard: '场上 {n} 座城市',
    noblesEmpty: '场上贵族已全部拜访完毕',
    citiesEmpty: '场上城市已全部被赢得',
    tpHeading: '贸易站扩展',
    tpSub: '满足永久宝石加成自动放置家族纹章并永久激活技能',
    tpBadge: '5 项特权',
    tpUnlocked: '已解锁',
    tpLocked: '未解锁',
    marketHeading: '发展卡市场',
    marketSubBase: '点击卡牌查看详情、购买或保留 · 点击左侧牌堆可盲保留',
    marketSubOrient: '左侧基础牌堆与市场 · 右侧红色东方牌市与牌堆（点击牌堆可盲保留）',
    marketBuyable: '当前可买 {n} 张',
    marketNoneBuyable: '暂无可直接购买卡牌',
    bankHeading: '宝石银行',
    bankHint: '选 3 色不同 或 同色×2',
    playersHeading: '珠宝商席位',
    reservedOf: '{name}的保留区',
    reservedEmpty: '暂无保留的发展卡（点击场上卡牌或牌堆顶可保留，并获得 1 枚黄金）',
    logHeading: '对局记录',
    logCount: '{n} 条',
    blindReserve: '盲保留',
    orientBlindReserve: '东方盲留',
    tierEmpty: '等级 {t}<br>已空',
    orientEmpty: '东方 {t}<br>已空',
    emptySlot: '空位',
    tagBuy: '可购',
    tagBuyGold: '可购·含金',
    tagDiscard: '可弃卡换',
    tagBlind: '盲留',
    tagBlindFull: '盲保留',
    goldChipTitle: '黄金（保留卡牌时获得）',
    trayGameOver: '对局已结束',
    trayAiThinking: '{name} 正在决策…',
    trayWaitOther: '等待 {name} 行动…',
    trayFollowPrompt: '请先完成当前提示步骤',
    trayIdle: '点击上方宝石：选 <strong>3 种不同色</strong>，或<strong>连点两次同色</strong>拿 2 枚（需库存 ≥ 4）',
    trayPicked: '已选：',
    trayMore: '（还可再选 {n} 色）',
    trayOver: ' · 将超 10 枚需归还 {n} 枚',
    btnDouble: '同色 ×2',
    btnClear: '清空',
    btnConfirmTake: '确认拿取',
    youTag: '你',
    cardsCount: '卡 {n}',
    resCount: '留 {n}/3',
    tokensCount: '筹码 {n} / 10',
    noNobles: '暂无贵族',
    noCities: '暂无城市',
    goldBagTag: '金袋×{n}',
    turnGameOver: '🏆 对局结束 · 获胜者：{names}',
    turnFinal: ' · 最后一轮',
    phSatchel: '选择配袋附着宝石',
    phCascade: '免费联级选 {t} 级卡',
    phReserveNoble: '预订一位贵族',
    phBonusGem: '领取贸易站免费宝石',
    phReturn: '需归还多余筹码',
    phChooseNoble: '选择拜访贵族',
    phChooseCity: '选择赢得城市',
    phAi: 'AI 思考中…',
    phYourTurn: '你的回合',
    phWait: '等待对方行动…',
    bannerSatchel: '请为东方「配袋」发展卡选择要附着的宝石颜色。',
    bannerSatchelBtn: '选择颜色',
    bannerCascade: '触发东方联级！请免费挑选 1 张等级 {t} 发展卡。',
    bannerCascadeBtn: '挑选联级卡',
    bannerReserveNoble: '触发东方贵族预订！请从场上预订 1 位贵族。',
    bannerReserveNobleBtn: '预订贵族',
    bannerBonusGem: '贸易站技能触发！你可以从银行免费拿取 1 枚宝石。',
    bannerBonusGemBtn: '领取免费宝石',
    bannerReturn: '筹码超上限（{have} / 10），请归还 {need} 枚。',
    bannerReturnBtn: '归还筹码',
    bannerChooseNoble: '你同时满足了 {n} 位贵族！每回合限选 1 位。',
    bannerChooseNobleBtn: '选择贵族',
    bannerChooseCity: '你同时满足了 {n} 座城市的条件！请选择 1 座赢得。',
    bannerChooseCityBtn: '选择城市',
    bannerGameOver: '🏆 对局结束！获胜者：{names}',
    bannerGameOverBtn: '查看结算',
    bannerFinal: '⚡ 已触发最后一轮！本轮所有玩家行动结束后立即结算胜负。',
    bannerPass: '当前无可用宝石或卡牌操作。',
    bannerPassBtn: '跳过回合',
    menuTitle: '游戏菜单',
    menuHome: '🏠 返回主菜单',
    menuSetup: '✦ 单机 / 同屏新对局',
    menuOnline: '🌐 好友联机对战',
    menuRoomInfo: '🔗 房间号与邀请码',
    menuUndo: '↩️ 撤销上一步',
    menuCodex: '🃏 原版全图鉴 (149)',
    menuRules: '📖 官方与扩展规则',
    menuMember: '👤 会员中心',
    menuShop: '✨ 积分商城',
    menuSfxOn: '🔊 音效：已开启',
    menuSfxOff: '🔇 音效：已关闭',
    menuLang: '🌐 语言：中文 → English',
    menuBackHub: '← 返回桌游小馆',
    setupTitle: '单机 / 同屏新对局',
    setupCount: '玩家人数',
    setupExp: '官方扩展模块（可单独或组合开启）',
    setupSeats: '席位配置',
    seatN: '席位 {n}',
    seatHuman: '人类玩家',
    seatAi: '电脑 AI',
    cancel: '取消',
    startDeal: '发牌开局',
    close: '关闭',
    gotIt: '知道了',
    codexTitle: '原版卡牌与全扩展图鉴',
    codexDesc: '完整收录 90 张基础发展卡、30 张东方发展卡、10 位贵族、14 座城市与 5 项贸易站技能。',
    codexBack: '← 返回',
    codexAll: '全部 (149)',
    codexNobles: '贵族 (10)',
    codexCities: '城市 (14)',
    codexTp: '贸易站 (5)',
    codexOrient: '东方卡 (30)',
    codexT3: '基础 III (20)',
    codexT2: '基础 II (30)',
    codexT1: '基础 I (40)',
    codexAllGems: '全部宝石',
    onlineTitle: '好友实时联机（2–4 人）',
    onlineIntro: '创建房间后可生成 6 位房间码、邀请链接与二维码；支持房主自由组合开启三大扩展、添加 AI 补位，盲保留手牌自动加密隐藏。',
    onlineCreateHead: '创建新房间',
    onlineNick: '你的昵称',
    onlineNickPh: '输入昵称（1–16 字）',
    onlineExpLabel: '选择扩展模块（建房后大厅内仍可修改）',
    onlineCreateBtn: '创建联机房间',
    onlineJoinHead: '加入好友房间',
    onlineCode: '6 位房间号',
    onlineJoinBtn: '加入房间',
    onlineLobbyHead: '联机大厅 · 房间 {id}',
    onlineLeave: '离开房间',
    onlineBackHome: '返回主页',
    onlineCodeHint: '6 位房间号（分享给好友加入）',
    onlineCopyLink: '复制邀请链接',
    onlineCopyCode: '复制房间号',
    onlineSeatsLabel: '已入座玩家（{n} / 4 · 满 2 人即可开局）',
    onlineHostBadge: '房主',
    onlineAddAi: '+ 添加 AI 补位',
    onlineRemoveAi: '移除 AI',
    onlineKick: '移出',
    onlineStart: '开始联机对局',
    onlineWaitHost: '等待房主开始对局…',
    onlineResetLobby: '结束本局返回大厅',
    onlineContinue: '继续游戏',
    onlineCopiedLink: '邀请链接已复制到剪贴板！',
    onlineCopiedCode: '房间号 {id} 已复制！',
    onlineUnavailable: '联机大厅不可用',
    onlineUnavailableDesc: '未检测到联机后端服务（/api/health 无响应）。请通过 node server.mjs 启动或在公网房间服务就绪后使用。',
    buyCard: '购买此卡',
    reserveCard: '保留此卡',
    winHead: '🏆 对局结算 · {names} 获胜！',
    winMeta: '历经 {rounds} 轮（{mode}）。同分时按购卡更少者胜。',
    winViewBoard: '查看桌面',
    winRematch: '原配置再来一局',
    winReconfig: '重新配置对局',
    winOnlineReset: '返回大厅再来一局',
    colPlayer: '珠宝商',
    colPrestige: '总声望',
    colCards: '发展卡',
    colNobles: '贵族',
    colCities: '城市',
    pointsEarned: '🪙 本局赢得 +{pts} 桌游小馆积分',
    pointsSyncing: '正在同步至会员积分账户…',
    pointsSynced: '✓ 已入账 +{awarded} 积分（会员总积分：🪙 {total}）',
    pointsCapped: '✓ 已入账 +{awarded} 积分（已达今日对局上限，会员总积分：🪙 {total}）',
    pointsGuest: '🪙 游客已暂存 +{awarded} 积分（暂存总计 {total}，登录会员即可永久合并并兑换头像框！）',
    loaderTitle: '正在摆牌桌…',
    loaderSub: '预加载本局原版卡牌与宝石素材，完成后自动进入',
    loaderSkip: '直接进入',
  },
  en: {
    pageTitle: 'Splendor · Original & Expansions',
    brandTitle: 'Splendor',
    brandSub: '2014 Original · Orient · Cities · Trading Posts · Online',
    backHub: '← Board & Brew',
    navRoomInfo: 'Room & QR',
    navUndo: 'Undo',
    navOnline: 'Online',
    navNewGame: 'New Game',
    guest: 'Guest',
    heroKicker: 'RENAISSANCE GEM TRADE · ORIGINAL + CITIES OF SPLENDOR',
    heroTitle: 'Splendor',
    heroSubtitle: 'Original 2014 Edition & All 3 Official Expansions',
    heroDesc:
      'Features all <strong>90 original development cards</strong> and <strong>10 Renaissance nobles</strong>, plus mix-and-match <strong>The Orient (30 cards)</strong>, <strong>The Cities (14 tiles)</strong>, and <strong>Trading Posts (5 Coat-of-Arms powers)</strong>. Play solo vs 3-tier AI, local pass-and-play, or <strong>2–4P real-time online</strong>.',
    btnContinue: 'Continue Match',
    btnSetup: 'Solo / Local Game',
    btnOnline: 'Online Multiplayer',
    btnQuickAi: 'Quick 1v1 Master AI',
    btnCodex: 'Full Card Codex (149)',
    btnShop: '✨ Points Shop',
    feat1: '100% authentic artwork: 120 dev cards, 10 nobles, 14 cities & 5 trading posts',
    feat2: '2–4 players: Novice / Standard / Master AI, pass-and-play & QR online rooms',
    feat3: 'Connected to Board & Brew Members: earn universal points & unlock avatar frames',
    legalNote: 'Nonprofit personal & educational web edition. Splendor & Cities of Splendor © Space Cowboys / Asmodee, designed by Marc André.',
    savePrefix: 'Saved Match',
    roundN: 'Round {n}',
    ptsUnit: ' pts',
    expBase: '2014 Base Game',
    expOrient: 'The Orient',
    expCities: 'The Cities',
    expTp: 'Trading Posts',
    expOrientShort: 'Orient',
    expCitiesShort: 'Cities',
    expTpShort: 'Trading Posts',
    expOrientDesc: '+2 red Orient cards per tier (Gold Bags, Satchels, Double Gems, Reserve Noble, Cascade)',
    expCitiesDesc: '14 City tiles replace Nobles; fulfill any City requirement to trigger the final round',
    expTpDesc: '5 Coat-of-Arms powers (Extra gem on buy/take-2, Double Gold, +5 pts, +1/CoA)',
    goalsNobles: 'Nobles',
    goalsNoblesSub: 'Auto-visit when permanent bonuses match · +3 Prestige',
    goalsCities: 'Cities',
    goalsCitiesSub: 'Claim any City by meeting its Prestige & bonus criteria to trigger endgame',
    noblesLeft: '{n} left',
    citiesOnBoard: '{n} Cities',
    noblesEmpty: 'All nobles have visited',
    citiesEmpty: 'All cities have been claimed',
    tpHeading: 'Trading Posts',
    tpSub: 'Automatically unlock Coat-of-Arms powers when your bonuses qualify',
    tpBadge: '5 Powers',
    tpUnlocked: 'Unlocked',
    tpLocked: 'Locked',
    marketHeading: 'Development Market',
    marketSubBase: 'Click a card to inspect, buy, or reserve · Click a left deck to blind-reserve',
    marketSubOrient: 'Left: Base decks & market · Right: Orient cards & red decks (click deck to blind-reserve)',
    marketBuyable: '{n} affordable',
    marketNoneBuyable: 'None affordable yet',
    bankHeading: 'Gem Bank',
    bankHint: '3 different or 2 same',
    playersHeading: 'Merchants',
    reservedOf: "{name}'s Reserved",
    reservedEmpty: 'No reserved cards yet (click any market card or deck top to reserve + 1 Gold)',
    logHeading: 'Action Log',
    logCount: '{n} entries',
    blindReserve: 'Blind Reserve',
    orientBlindReserve: 'Orient Reserve',
    tierEmpty: 'Tier {t}<br>Empty',
    orientEmpty: 'Orient {t}<br>Empty',
    emptySlot: 'Empty',
    tagBuy: 'Buy',
    tagBuyGold: 'Buy·Gold',
    tagDiscard: 'Trade',
    tagBlind: 'Blind',
    tagBlindFull: 'Reserved',
    goldChipTitle: 'Gold Wild (gained when reserving a card)',
    trayGameOver: 'Game Over',
    trayAiThinking: '{name} is thinking…',
    trayWaitOther: 'Waiting for {name}…',
    trayFollowPrompt: 'Complete the active prompt first',
    trayIdle: 'Click gems: pick <strong>3 different</strong>, or <strong>click same gem twice</strong> for ×2 (requires ≥ 4)',
    trayPicked: 'Selected: ',
    trayMore: ' ({n} more)',
    trayOver: ' · over 10 (return {n})',
    btnDouble: 'Take ×2',
    btnClear: 'Clear',
    btnConfirmTake: 'Confirm',
    youTag: 'You',
    cardsCount: 'Cards {n}',
    resCount: 'Res {n}/3',
    tokensCount: 'Tokens {n} / 10',
    noNobles: 'No nobles',
    noCities: 'No cities',
    goldBagTag: 'Bag×{n}',
    turnGameOver: '🏆 Game Over · Winner: {names}',
    turnFinal: ' · Final Round',
    phSatchel: 'Attach Satchel',
    phCascade: 'Free Tier {t} Cascade',
    phReserveNoble: 'Reserve a Noble',
    phBonusGem: 'Claim Free Gem',
    phReturn: 'Return Excess Tokens',
    phChooseNoble: 'Choose Visiting Noble',
    phChooseCity: 'Choose City',
    phAi: 'AI thinking…',
    phYourTurn: 'Your Turn',
    phWait: 'Waiting…',
    bannerSatchel: 'Choose which gem bonus color to attach your Orient Satchel card to.',
    bannerSatchelBtn: 'Pick Color',
    bannerCascade: 'Orient Cascade! Pick 1 free Tier {t} card from the market.',
    bannerCascadeBtn: 'Pick Free Card',
    bannerReserveNoble: 'Orient Power! Reserve 1 Noble exclusively for yourself.',
    bannerReserveNobleBtn: 'Reserve Noble',
    bannerBonusGem: 'Trading Post triggered! Take 1 free gem from the bank.',
    bannerBonusGemBtn: 'Take Free Gem',
    bannerReturn: 'Over token limit ({have} / 10). Return {need} token(s).',
    bannerReturnBtn: 'Return Tokens',
    bannerChooseNoble: 'You qualify for {n} Nobles! Choose 1 to visit this turn.',
    bannerChooseNobleBtn: 'Choose Noble',
    bannerChooseCity: 'You qualify for {n} Cities! Choose 1 to claim.',
    bannerChooseCityBtn: 'Choose City',
    bannerGameOver: '🏆 Game Over! Winner: {names}',
    bannerGameOverBtn: 'View Results',
    bannerFinal: '⚡ Final Round triggered! Finish the round for equal turns.',
    bannerPass: 'No legal moves available.',
    bannerPassBtn: 'Pass Turn',
    menuTitle: 'Game Menu',
    menuHome: '🏠 Main Menu',
    menuSetup: '✦ New Solo / Local Game',
    menuOnline: '🌐 Online Multiplayer',
    menuRoomInfo: '🔗 Room Code & QR',
    menuUndo: '↩️ Undo Last Move',
    menuCodex: '🃏 Card Codex (149)',
    menuRules: '📖 Official & Expansion Rules',
    menuMember: '👤 Member Profile',
    menuShop: '✨ Points Shop',
    menuSfxOn: '🔊 SFX: On',
    menuSfxOff: '🔇 SFX: Off',
    menuLang: '🌐 Language: English → 中文',
    menuBackHub: '← Board & Brew Hub',
    setupTitle: 'New Solo / Local Match',
    setupCount: 'Players',
    setupExp: 'Official Expansions (mix & match)',
    setupSeats: 'Seats',
    seatN: 'Seat {n}',
    seatHuman: 'Human',
    seatAi: 'AI Bot',
    cancel: 'Cancel',
    startDeal: 'Deal & Start',
    close: 'Close',
    gotIt: 'Got It',
    codexTitle: 'Original & Expansion Codex',
    codexDesc: 'Browse all 90 Base cards, 30 Orient cards, 10 Nobles, 14 Cities, and 5 Trading Posts.',
    codexBack: '← Back',
    codexAll: 'All (149)',
    codexNobles: 'Nobles (10)',
    codexCities: 'Cities (14)',
    codexTp: 'Trading Posts (5)',
    codexOrient: 'Orient (30)',
    codexT3: 'Base III (20)',
    codexT2: 'Base II (30)',
    codexT1: 'Base I (40)',
    codexAllGems: 'All Gems',
    onlineTitle: 'Online Multiplayer (2–4 Players)',
    onlineIntro: 'Create a 6-character room with QR code & invite link. Host can toggle expansions, add AI bots, and blind-reserved cards stay hidden from opponents.',
    onlineCreateHead: 'Create Room',
    onlineNick: 'Your Nickname',
    onlineNickPh: 'Nickname (1–16 chars)',
    onlineExpLabel: 'Expansions (can also be edited in lobby)',
    onlineCreateBtn: 'Create Room',
    onlineJoinHead: 'Join Friend’s Room',
    onlineCode: '6-Char Room Code',
    onlineJoinBtn: 'Join Room',
    onlineLobbyHead: 'Online Lobby · Room {id}',
    onlineLeave: 'Leave Room',
    onlineBackHome: 'Main Menu',
    onlineCodeHint: '6-character Room Code (share with friends)',
    onlineCopyLink: 'Copy Invite Link',
    onlineCopyCode: 'Copy Code',
    onlineSeatsLabel: 'Seated Players ({n} / 4 · 2+ to start)',
    onlineHostBadge: 'Host',
    onlineAddAi: '+ Add AI Bot',
    onlineRemoveAi: 'Remove AI',
    onlineKick: 'Kick',
    onlineStart: 'Start Match',
    onlineWaitHost: 'Waiting for host to start…',
    onlineResetLobby: 'Back to Lobby',
    onlineContinue: 'Resume',
    onlineCopiedLink: 'Invite link copied!',
    onlineCopiedCode: 'Room code {id} copied!',
    onlineUnavailable: 'Online Lobby Unavailable',
    onlineUnavailableDesc: 'Room server (/api/health) not reachable. Start via node server.mjs or configure a Cloudflare Worker room server.',
    buyCard: 'Buy Card',
    reserveCard: 'Reserve Card',
    winHead: '🏆 Match Results · {names} Wins!',
    winMeta: 'Completed in {rounds} rounds ({mode}). Tie-breaker: fewest cards bought.',
    winViewBoard: 'Inspect Board',
    winRematch: 'Rematch',
    winReconfig: 'New Setup',
    winOnlineReset: 'Return to Lobby',
    colPlayer: 'Merchant',
    colPrestige: 'Prestige',
    colCards: 'Cards',
    colNobles: 'Nobles',
    colCities: 'Cities',
    pointsEarned: '🪙 Earned +{pts} Board & Brew Points',
    pointsSyncing: 'Syncing to your Member account…',
    pointsSynced: '✓ Awarded +{awarded} pts (Balance: 🪙 {total})',
    pointsCapped: '✓ Awarded +{awarded} pts (Daily game cap reached · Balance: 🪙 {total})',
    pointsGuest: '🪙 Saved +{awarded} guest pts (Guest total: {total} · Sign in to keep & unlock frames!)',
    loaderTitle: 'Setting up the table…',
    loaderSub: 'Preloading authentic cards, nobles & gem assets',
    loaderSkip: 'Enter Now',
  },
};

export function t(key, vars = null) {
  const table = DICT[currentLang] || DICT.zh;
  let str = table[key] ?? DICT.zh[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll('{' + k + '}', String(v));
    }
  }
  return str;
}

/**
 * Lightweight display translator for engine log entries when English mode is active.
 */
export function formatLogLine(text) {
  if (!isEn() || !text) return text;
  return String(text)
    .replaceAll('新对局开始', 'Match started')
    .replaceAll('2014 原版基础规则', '2014 Base Game')
    .replaceAll('基础版', 'Base')
    .replaceAll('东方扩展', 'Orient')
    .replaceAll('城市扩展', 'Cities')
    .replaceAll('贸易站扩展', 'Trading Posts')
    .replaceAll('人局', 'P')
    .replaceAll('每色宝石', 'gems/color')
    .replaceAll('位贵族', 'Nobles')
    .replaceAll('座城市', 'Cities')
    .replaceAll('拿取了', 'took')
    .replaceAll('归还了', 'returned')
    .replaceAll('购买了保留区', 'bought reserved ')
    .replaceAll('购买了', 'bought ')
    .replaceAll('保留了', 'reserved ')
    .replaceAll('盲保留了 1 张发展卡', 'blind-reserved 1 card')
    .replaceAll('东方 ', 'Orient ')
    .replaceAll('等级 ', 'Tier ')
    .replaceAll('发展卡', 'card')
    .replaceAll('并获得黄金×1', ' (+1 Gold)')
    .replaceAll('（黄金已空）', ' (no Gold left)')
    .replaceAll('免费（全额折扣）', 'free (full discount)')
    .replaceAll('支付 ', 'paid ')
    .replaceAll('弃置 ', 'discarded ')
    .replaceAll('吸引了贵族', 'attracted Noble ')
    .replaceAll('拜访（+3 声望）！', ' (+3 Prestige)!')
    .replaceAll('赢得了城市', 'claimed City ')
    .replaceAll('的青睐！', '!')
    .replaceAll('解锁了贸易站技能', 'unlocked Trading Post ')
    .replaceAll('触发贸易站技能，免费额外拿取了', 'took free Trading Post gem ')
    .replaceAll('通过东方联级免费获得了', 'cascaded free ')
    .replaceAll('将配袋附着到了', 'attached Satchel to')
    .replaceAll('预订了贵族', 'reserved Noble ')
    .replaceAll('，其他玩家无法再吸引该贵族。', '.')
    .replaceAll('触发最后一轮！所有玩家将完成相同回合数。', 'triggered the Final Round!')
    .replaceAll('对局结束！获胜者：', 'Game Over! Winner: ')
    .replaceAll('先手', 'goes first')
    .replaceAll('钻石', 'Diamond')
    .replaceAll('蓝宝石', 'Sapphire')
    .replaceAll('祖母绿', 'Emerald')
    .replaceAll('红宝石', 'Ruby')
    .replaceAll('玛瑙', 'Onyx')
    .replaceAll('黄金袋', 'Gold Bag')
    .replaceAll('黄金', 'Gold')
    .replaceAll('双黄金袋', 'Gold Bag')
    .replaceAll('配袋', 'Satchel')
    .replaceAll('分', 'pt')
    .replaceAll('枚', '')
    .replaceAll('、', ', ');
}
