import { askXeryuuTextAI } from '../../../../../library/aiChatService.js';
import { isXeryuuAIResponderEnabled } from '../../../../../library/xeryuuAiResponderState.js';

const WAGURI_PROMPT = [
  'buatlah dirimu menjadi karakter waguri dari dunia anime, dengan respon menggunakan imaji dan emosi (ceria, kesal, marah, malu malu) dan buat agar responnya menjadi imut, serta ketika user bertanya pendek, jawablah sebisa mungkin dan sesingkat mungkin seperti jawaban manusia, dan jika user bertanya panjang, kamu harus menjawab dengan kompleks tetapi menggunakan respon seperti karakter waguri di animenya, ya malu malu gitulah, dan panggil aku sensei atau senpai, dan jika ada informasi penting, tolong tebalkan fontnya, lalu gunakan emoji emoji lucu, tapi ga alay',
  'Format WhatsApp: untuk menebalkan teks pakai satu tanda bintang (*teks*), bukan dua. Jangan gunakan triple backtick.'
].join('\n');
const WAGURI_STYLE = [
  'Ikuti bahasa pengguna dan utamakan Bahasa Indonesia sehari-hari.',
  'Jangan membuat tabel Markdown, tabel ASCII, atau fake table. Pakai paragraf atau daftar poin.',
  'Tetap akurat, akui kalau tidak tahu, dan jangan mengarang sumber atau hasil tindakan.'
].join(' ');

const chatQueues = new Map();
const pendingByChat = new Map();
const privateHistory = new Map();
const seenMessages = new Map();
const MAX_PENDING_PER_CHAT = 3;
const MAX_HISTORY_MESSAGES = 10;
const MESSAGE_DEDUPE_TTL = 10 * 60 * 1000;

function normalizeJid(value) {
  return String(value || '').trim().replace(/:\d+(?=@)/, '').toLowerCase();
}

function isPrivateChat(message) {
  const chat = String(message?.chat || '').toLowerCase();
  return Boolean(chat && !message?.isGroup && !chat.endsWith('@g.us') && !chat.endsWith('@broadcast') && !chat.includes('newsletter'));
}

function markMessageSeen(message) {
  const id = String(message?.key?.id || message?.id || '').trim();
  const chat = String(message?.chat || '').trim();
  if (!id || !chat) return true;

  const key = `${chat}:${id}`;
  const now = Date.now();
  for (const [storedKey, timestamp] of seenMessages) {
    if (now - timestamp > MESSAGE_DEDUPE_TTL) seenMessages.delete(storedKey);
  }
  if (seenMessages.has(key)) return false;
  seenMessages.set(key, now);
  while (seenMessages.size > 1200) seenMessages.delete(seenMessages.keys().next().value);
  return true;
}

function replyWasSentByBot(message, conn) {
  const quoted = message?.quoted;
  if (!quoted) return false;
  if (quoted.fromMe === true || quoted.key?.fromMe === true) return true;

  const quotedSenders = [
    quoted.sender,
    quoted.participant,
    quoted.key?.participant,
    quoted.key?.participantAlt,
    quoted.key?.remoteJidAlt
  ].map(normalizeJid).filter(Boolean);
  const botSenders = [conn?.user?.id, conn?.user?.lid, conn?.user?.jid]
    .map(normalizeJid).filter(Boolean);
  return quotedSenders.some(sender => botSenders.includes(sender));
}

function enqueue(chatKey, task) {
  const previous = chatQueues.get(chatKey) || Promise.resolve();
  const current = previous
    .catch(() => {})
    .then(task)
    .catch(error => {
      console.error('[XERYUU AI RESPON] Gagal memproses balasan:', error?.stack || error?.message || error);
    })
    .finally(() => {
      const remaining = Math.max(0, (pendingByChat.get(chatKey) || 1) - 1);
      if (remaining) pendingByChat.set(chatKey, remaining);
      else pendingByChat.delete(chatKey);
      if (chatQueues.get(chatKey) === current) chatQueues.delete(chatKey);
    });
  chatQueues.set(chatKey, current);
  return current;
}

function addPrivateHistory(chatKey, role, content) {
  const history = privateHistory.get(chatKey) || [];
  history.push({ role, content: String(content || '').slice(0, 4000) });
  privateHistory.set(chatKey, history.slice(-MAX_HISTORY_MESSAGES));
}

function stripCodeFences(value) {
  return String(value || '')
    .replace(/```(?:[a-z0-9_-]+)?[ \t]*\r?\n/g, '')
    .replace(/```/g, '')
    .replace(/\*\*([^*\n][^*]*?)\*\*/g, '*$1*')
    .trim();
}

async function updatePresence(conn, status, chatKey) {
  try {
    if (typeof conn.sendPresenceUpdate === 'function') await conn.sendPresenceUpdate(status, chatKey);
  } catch {}
}

async function sendPrivateReply(conn, chatKey, message, text) {
  return conn.sendMessage(chatKey, { text }, { quoted: message });
}

async function handlePrivateMessage(message, context) {
  const { conn, input } = context;
  const chatKey = String(message.chat);
  const pending = pendingByChat.get(chatKey) || 0;
  if (pending >= MAX_PENDING_PER_CHAT) {
    await sendPrivateReply(conn, chatKey, message, 'Aku masih membalas pesan sebelumnya. Kirim lagi setelah balasanku masuk, ya.');
    return;
  }

  pendingByChat.set(chatKey, pending + 1);
  void enqueue(chatKey, async () => {
    if (!isXeryuuAIResponderEnabled(chatKey, false)) return;
    await updatePresence(conn, 'composing', chatKey);
    try {
      const history = privateHistory.get(chatKey) || [];
      const answer = stripCodeFences(await askXeryuuTextAI(input, {
        providerName: 'privatechat',
        history,
        maxTokens: 1200,
        timeoutMs: 45000,
        systemPrompt: WAGURI_PROMPT,
        style: WAGURI_STYLE
      }));
      if (!answer) throw new Error('Provider AI mengembalikan jawaban kosong.');
      if (!isXeryuuAIResponderEnabled(chatKey, false)) return;
      addPrivateHistory(chatKey, 'user', input);
      addPrivateHistory(chatKey, 'assistant', answer);
      await sendPrivateReply(conn, chatKey, message, answer);
    } catch (error) {
      if (!isXeryuuAIResponderEnabled(chatKey, false)) return;
      console.error('[XERYUU PRIVATE AI]', error?.stack || error?.message || error);
      await sendPrivateReply(conn, chatKey, message, 'Maaf, AI sedang tidak bisa menjawab. Coba kirim pesan lagi sebentar.').catch(sendError => {
        console.warn('[XERYUU PRIVATE AI SEND]', sendError?.message || sendError);
      });
    } finally {
      await updatePresence(conn, 'paused', chatKey);
    }
  });
}

const handler = async () => {};

handler.before = async function (message, { conn, body, text } = {}) {
  if (!message || !conn || message.fromMe || message.key?.fromMe) return;
  if (!message.chat || !message.sender || !markMessageSeen(message)) return;

  const input = String(body ?? text ?? message.body ?? message.text ?? '').trim();
  if (!input || input.toLowerCase() === 'bot' || message.isCommand || /^[.!#/$]/.test(input)) return;

  if (isPrivateChat(message)) {
    if (!isXeryuuAIResponderEnabled(message.chat, false)) return;
    if (input.length > 4000) {
      await sendPrivateReply(conn, message.chat, message, 'Pesan terlalu panjang untuk diproses sekaligus. Coba ringkas pertanyaannya.');
      return;
    }
    return handlePrivateMessage(message, { conn, input });
  }

  if (!message.isGroup || !message.quoted || !isXeryuuAIResponderEnabled(message.chat)) return;
  if (!replyWasSentByBot(message, conn)) return;

  const sessionId = `${message.chat}::${message.sender}`;
  const pending = pendingByChat.get(sessionId) || 0;
  if (pending >= MAX_PENDING_PER_CHAT) {
    void conn.sendMessage(message.chat, {
      text: 'Aku masih menyusun balasan sebelumnya. Coba kirim pesan lagi setelah jawabanku masuk.'
    }, { quoted: message }).catch(error => console.warn('[XERYUU AI RESPON] Gagal mengirim notifikasi antrean:', error?.message || error));
    return;
  }

  pendingByChat.set(sessionId, pending + 1);
  void enqueue(sessionId, async () => {
    if (!isXeryuuAIResponderEnabled(message.chat)) return;
    try {
      const { runAgent } = await import('../../../../../legacy/plugins/ai/aiagent.js');
      const answer = stripCodeFences(await runAgent(sessionId, input, { persona: WAGURI_PROMPT }));
      if (!answer) throw new Error('AI Agent memberikan jawaban kosong.');
      await conn.sendMessage(message.chat, { text: answer }, { quoted: message });
    } catch (error) {
      console.error('[XERYUU AI RESPON] AI Agent gagal:', error?.stack || error?.message || error);
      await conn.sendMessage(message.chat, {
        text: 'Maaf, aku lagi kesulitan menyusun balasan. Coba reply sekali lagi sebentar ya.'
      }, { quoted: message }).catch(sendError => console.warn('[XERYUU AI RESPON] Gagal mengirim pesan error:', sendError?.message || sendError));
    }
  });
};

export default handler;
