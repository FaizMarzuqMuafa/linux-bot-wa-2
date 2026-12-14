import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as axiosModule from "axios";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict';

import { parseDifficulty, pickByDifficulty, sendDifficultyPicker } from './difficultyPicker.js';

const fs = (fsModule.default ?? fsModule);
const path = (pathModule.default ?? pathModule);

const QUESTION_URL = 'https://raw.githubusercontent.com/BochilTeam/database/master/games/caklontong.json';
const CACHE_FILE = path.join(__dirname, 'database', 'caklontong-questions.json');
const SESSION_TIMEOUT_MS = 60_000;
const MAX_ACTIVE_SESSIONS = 100;
const sessions = new Map();
let cachedQuestions = null;
let cachedAt = 0;
const MEMORY_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

function normalizeAnswer(value) {
  return String(value || '')
    .normalize('NFKD')
    .toLocaleLowerCase('id-ID')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function validateQuestions(value) {
  if (!Array.isArray(value)) return [];
  return value.map(item => {
    if (!item || typeof item !== 'object') return null;
    const soal = String(item.soal || '').trim();
    const jawaban = String(item.jawaban || '').trim();
    const deskripsi = String(item.deskripsi || '').trim();
    if (!soal || !jawaban || !deskripsi || soal.length > 1000 || jawaban.length > 250 || deskripsi.length > 2000) return null;
    return { soal, jawaban, deskripsi };
  }).filter(Boolean);
}

function readQuestionCache() {
  try {
    const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    const questions = validateQuestions(parsed);
    return questions.length ? questions : null;
  } catch (error) {
    return null;
  }
}

function writeQuestionCache(questions) {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    const temporaryFile = `${CACHE_FILE}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(questions, null, 2));
    fs.renameSync(temporaryFile, CACHE_FILE);
    return true;
  } catch (error) {
    console.warn('[CAKLONTONG] Tidak dapat menyimpan cache soal:', error?.message || error);
    return false;
  }
}

async function getQuestions(options = {}) {
  const now = Date.now();
  if (!options.forceRefresh && cachedQuestions && now - cachedAt < MEMORY_CACHE_TTL_MS) return cachedQuestions;

  const diskCache = !options.forceRefresh ? readQuestionCache() : null;
  if (diskCache?.length) {
    cachedQuestions = diskCache;
    cachedAt = now;
    return cachedQuestions;
  }

  let lastError = null;
  try {
    const axios = (axiosModule.default ?? axiosModule);
    const response = await axios.get(QUESTION_URL, {
      timeout: 12000,
      maxContentLength: 5 * 1024 * 1024,
      headers: { 'User-Agent': 'Xeryuu-MD/18.0 CakLontong game' },
      validateStatus: status => status >= 200 && status < 300
    });
    const questions = validateQuestions(response?.data);
    if (questions.length < 10) throw new Error('Dataset Cak Lontong tidak berisi cukup soal yang valid.');
    writeQuestionCache(questions);
    cachedQuestions = questions;
    cachedAt = Date.now();
    return cachedQuestions;
  } catch (error) {
    lastError = error;
  }

  const fallbackCache = readQuestionCache();
  if (fallbackCache?.length) {
    cachedQuestions = fallbackCache;
    cachedAt = Date.now();
    return cachedQuestions;
  }
  throw new Error(`Dataset soal Cak Lontong tidak dapat diakses dan cache lokal belum tersedia${lastError?.message ? `: ${String(lastError.message).slice(0, 180)}` : '.'}`);
}

function sessionKey(chat, sender) {
  return `${String(chat || '')}|${String(sender || '')}`;
}

function clearSession(key) {
  const session = sessions.get(key);
  if (session?.timer) clearTimeout(session.timer);
  sessions.delete(key);
}

async function sendTextReply(ctx, text, options = {}) {
  if (typeof ctx?.reply === 'function') return ctx.reply(String(text ?? ''), options);
  const conn = ctx?.conn;
  const chat = options.chatOverride || ctx?.m?.chat;
  if (!conn || !chat) throw new Error('Konteks balasan Cak Lontong tidak lengkap.');
  const quoted = Object.prototype.hasOwnProperty.call(options, 'quoted') ? options.quoted : ctx?.m;
  const sendOptions = quoted ? { quoted } : {};
  return conn.sendMessage(chat, { text: String(text ?? '') }, sendOptions);
}

async function start(ctx) {
  const { default: gameHub } = await import('./games.js');
  return gameHub.startLegacyGameForCase('caklontong', ctx);
}

async function processAnswer() {
  return false;
}

function getActiveSessionCount() {
  return sessions.size;
}

export default {
  QUESTION_URL,
  SESSION_TIMEOUT_MS,
  normalizeAnswer,
  validateQuestions,
  getQuestions,
  start,
  processAnswer,
  getActiveSessionCount
};
