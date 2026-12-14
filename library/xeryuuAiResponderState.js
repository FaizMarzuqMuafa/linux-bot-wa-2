import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(PROJECT_ROOT, 'data');
const STATE_FILE = path.join(DATA_DIR, 'xeryuu-ai-responder.json');

function normalizeChatId(chatId) {
  return String(chatId || '').trim().replace(/:\d+(?=@)/, '').toLowerCase();
}

export function isPrivateAIChat(chatId) {
  const id = normalizeChatId(chatId);
  if (!id || !id.includes('@')) return false;
  return !/@(?:g\.us|broadcast|newsletter|status)$/i.test(id);
}

function readState() {
  try {
    const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const chats = parsed.chats && typeof parsed.chats === 'object' && !Array.isArray(parsed.chats)
        ? parsed.chats
        : {};
      return {
        privateEnabled: typeof parsed.privateEnabled === 'boolean' ? parsed.privateEnabled : null,
        chats
      };
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      console.warn('[XERYUU AI RESPON] State rusak/tidak terbaca; memakai status default:', error?.message || error);
    }
  }
  return { privateEnabled: null, chats: {} };
}

function writeState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporaryFile = `${STATE_FILE}.tmp`;
  fs.writeFileSync(temporaryFile, `${JSON.stringify(state, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temporaryFile, STATE_FILE);
}

export function isXeryuuAIResponderEnabled(chatId, defaultEnabled = false) {
  const normalized = normalizeChatId(chatId);
  if (!normalized) return false;
  const state = readState();
  if (isPrivateAIChat(normalized)) {
    return state.privateEnabled === null ? Boolean(defaultEnabled) : state.privateEnabled;
  }
  return Object.prototype.hasOwnProperty.call(state.chats, normalized)
    ? state.chats[normalized] === true
    : Boolean(defaultEnabled);
}

export function setXeryuuAIResponderEnabled(chatId, enabled) {
  const normalized = normalizeChatId(chatId);
  if (!normalized) throw new TypeError('Chat ID kosong; status AI responder tidak bisa disimpan.');
  const state = readState();
  if (isPrivateAIChat(normalized)) {
    state.privateEnabled = Boolean(enabled);
  } else {
    state.chats[normalized] = Boolean(enabled);
  }
  writeState(state);
  return Boolean(enabled);
}

export function getXeryuuAIResponderStatus(chatId, defaultEnabled = false) {
  const privateChat = isPrivateAIChat(chatId);
  return {
    scope: privateChat ? 'global-private' : 'group',
    enabled: isXeryuuAIResponderEnabled(chatId, defaultEnabled)
  };
}
