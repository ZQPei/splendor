import {
  applyAction,
  createGame,
  normalizeExpansions,
  viewForPlayer,
} from './dist/engine/game.mjs';
import { chooseAIAction } from './dist/engine/ai.mjs';

export const roomLifetime = 24 * 60 * 60 * 1000;
const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const roomCodePattern = /^[A-HJ-NP-Z2-9]{6}$/;
export const roomRoute = /^\/api\/rooms\/([A-Za-z0-9]{6})(?:\/(join|config|reorder|kick|add-ai|remove-ai|leave|start|action|reset))?$/;

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function randomBytes(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}

function randomToken(length = 24) {
  return btoa(String.fromCharCode(...randomBytes(length)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

export function newRoomId() {
  const bytes = randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i++) code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  return code;
}

export function normalizeRoomCode(raw) {
  return String(raw ?? '').trim().toUpperCase();
}

export async function readJson(contentType, stream) {
  if (!contentType?.startsWith('application/json')) {
    throw new RequestError(415, '请求格式无效。');
  }
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  if (!stream) throw new RequestError(400, '请求格式无效。');
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > 16384) throw new RequestError(413, '请求体过大。');
    text += decoder.decode(chunk, { stream: true });
  }
  text += decoder.decode();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new RequestError(400, '请求 JSON 格式无效。');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new RequestError(400, '请求格式无效。');
  }
  return data;
}

function getOwnerId(room) {
  const human = room.members.find((m) => !m.isAI && m.id === room.ownerId);
  if (human) return human.id;
  const firstHuman = room.members.find((m) => !m.isAI);
  return firstHuman?.id ?? null;
}

function seatHuman(room, data) {
  const name = typeof data?.name === 'string' ? data.name.trim() : '';
  if (!name || [...name].length > 16 || /[\p{C}]/u.test(name)) {
    throw new RequestError(400, '请填写 1–16 个字符的昵称。');
  }
  if (room.members.some((m) => m.name === name)) {
    throw new RequestError(409, '房间里已有人使用这个昵称。');
  }
  const id = 'p' + room.nextMemberSeq++;
  const member = { id, name, isAI: false, difficulty: null, token: randomToken(24) };
  room.members.push(member);
  room.revision += 1;
  room.touched = Date.now();
  return member;
}

function runPendingAiTurns(room) {
  if (!room.game || room.game.phase === 'game-over') return;
  let guard = 0;
  while (room.game && room.game.phase !== 'game-over' && guard < 120) {
    const cur = room.game.players[room.game.currentPlayer];
    if (!cur || !cur.isAI) break;
    const aiAction = chooseAIAction(room.game, cur.difficulty || 'master');
    if (!aiAction) break;
    room.game = applyAction(room.game, aiAction);
    guard += 1;
  }
}

function buildView(room, member, publicOrigin) {
  return {
    id: room.id,
    owner: getOwnerId(room),
    you: member.id,
    options: room.options,
    members: room.members.map(({ id, name, isAI, difficulty }, index) => ({
      id,
      name,
      isAI: Boolean(isAI),
      difficulty: difficulty || null,
      seat: index + 1,
    })),
    revision: room.revision,
    publicOrigin,
    state: room.game ? viewForPlayer(room.game, member.id) : null,
  };
}

export function createRoom(id, data, publicOrigin = '') {
  const room = {
    id,
    ownerId: null,
    nextMemberSeq: 1,
    nextAiSeq: 1,
    members: [],
    options: {
      expansions: normalizeExpansions(data?.expansions),
    },
    game: null,
    revision: 1,
    touched: Date.now(),
  };
  const host = seatHuman(room, data);
  room.ownerId = host.id;
  return {
    room,
    body: {
      room: buildView(room, host, publicOrigin),
      token: host.token,
    },
  };
}

function authenticate(room, authorization) {
  const raw = String(authorization || '');
  const token = raw.startsWith('Bearer ') ? raw.slice(7).trim() : '';
  if (!token) throw new RequestError(401, '缺少房间身份令牌。');
  const member = room.members.find((m) => !m.isAI && m.token === token);
  if (!member) throw new RequestError(401, '你已不在该房间中。');
  return member;
}

function requireOwner(room, member) {
  if (getOwnerId(room) !== member.id) {
    throw new RequestError(403, '仅房主可执行此操作。');
  }
}

export function roomRequest(room, { method, endpoint, data, authorization, since, publicOrigin = '' }) {
  if (!room || Date.now() - room.touched >= roomLifetime) {
    throw new RequestError(404, '房间不存在或已过期。');
  }

  // Join does not require prior auth
  if (method === 'POST' && endpoint === 'join') {
    if (room.game) throw new RequestError(409, '对局已经开始，无法加入。');
    if (room.members.length >= 4) throw new RequestError(409, '房间已满（最多 4 人）。');
    const member = seatHuman(room, data);
    return {
      status: 200,
      body: {
        room: buildView(room, member, publicOrigin),
        token: member.token,
      },
    };
  }

  const member = authenticate(room, authorization);

  // Poll / fetch room state
  if (method === 'GET' && !endpoint) {
    const sinceNum = Number(since);
    if (Number.isInteger(sinceNum) && sinceNum === room.revision) {
      return { status: 200, body: { unchanged: true, revision: room.revision } };
    }
    return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
  }

  if (method !== 'POST') throw new RequestError(405, '请求方式无效。');

  switch (endpoint) {
    case 'config': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局进行中无法修改扩展配置。');
      room.options.expansions = normalizeExpansions(data?.expansions);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'add-ai': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局已经开始。');
      if (room.members.length >= 4) throw new RequestError(409, '房间最多 4 人。');
      const diff = ['easy', 'standard', 'master'].includes(data?.difficulty) ? data.difficulty : 'master';
      const diffName = diff === 'master' ? '大师' : diff === 'easy' ? '入门' : '标准';
      const seq = room.nextAiSeq++;
      const aiMember = {
        id: 'ai' + seq,
        name: `${diffName} AI ${seq}`,
        isAI: true,
        difficulty: diff,
        token: null,
      };
      room.members.push(aiMember);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'remove-ai': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局已经开始。');
      const idx = room.members.findIndex((m) => m.isAI && m.id === data?.memberId);
      if (idx === -1) throw new RequestError(404, '未找到该 AI 席位。');
      room.members.splice(idx, 1);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'kick': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局已经开始。');
      if (data?.memberId === member.id) throw new RequestError(400, '不能移出自己。');
      const idx = room.members.findIndex((m) => m.id === data?.memberId);
      if (idx === -1) throw new RequestError(404, '未找到该成员。');
      room.members.splice(idx, 1);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'reorder': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局已经开始。');
      const order = data?.order;
      if (!Array.isArray(order) || order.length !== room.members.length) {
        throw new RequestError(400, '顺位数据无效。');
      }
      const byId = new Map(room.members.map((m) => [m.id, m]));
      const next = [];
      for (const id of order) {
        if (!byId.has(id)) throw new RequestError(400, '顺位包含无效成员。');
        next.push(byId.get(id));
        byId.delete(id);
      }
      room.members = next;
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'leave': {
      const idx = room.members.findIndex((m) => m.id === member.id);
      if (idx !== -1) room.members.splice(idx, 1);
      if (!room.members.some((m) => !m.isAI)) {
        room.members = [];
      } else {
        room.ownerId = getOwnerId(room);
      }
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { left: true } };
    }

    case 'start': {
      requireOwner(room, member);
      if (room.game) throw new RequestError(409, '对局已经在进行中。');
      if (room.members.length < 2 || room.members.length > 4) {
        throw new RequestError(400, '需要 2–4 位玩家（可添加 AI 补位）才能开局。');
      }
      room.game = createGame({
        players: room.members.map((m) => ({
          id: m.id,
          name: m.name,
          isAI: m.isAI,
          difficulty: m.difficulty || 'master',
        })),
        expansions: room.options.expansions,
        seed: (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0,
        shufflePlayers: Boolean(data?.shufflePlayers),
      });
      runPendingAiTurns(room);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'action': {
      if (!room.game) throw new RequestError(409, '对局尚未开始。');
      if (room.game.phase === 'game-over') throw new RequestError(409, '对局已结束。');
      const cur = room.game.players[room.game.currentPlayer];
      if (!cur || cur.id !== member.id) {
        throw new RequestError(403, `当前轮到 ${cur?.name || '其他玩家'} 行动。`);
      }
      try {
        room.game = applyAction(room.game, data?.action);
      } catch (err) {
        throw new RequestError(400, err.message);
      }
      runPendingAiTurns(room);
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    case 'reset': {
      requireOwner(room, member);
      room.game = null;
      room.revision += 1;
      room.touched = Date.now();
      return { status: 200, body: { room: buildView(room, member, publicOrigin) } };
    }

    default:
      throw new RequestError(404, '未找到该接口。');
  }
}
