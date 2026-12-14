import { AsyncLocalStorage } from 'node:async_hooks';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dispatchXeryuuFeatureBeforeHooks } from './xeryuuFeatureBridge.js';

const activeContext = new AsyncLocalStorage();
const loadedHandlers = new Map();
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function currentContext() { return activeContext.getStore() || null; }

function ensureGlobalCompatibility() {
  const apiRegistry = globalThis.APIs && typeof globalThis.APIs === 'object'
    ? globalThis.APIs
    : (globalThis.APIs = {});
  if (!apiRegistry.faa) apiRegistry.faa = String(process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/$/, '');
  if (!apiRegistry.deline) apiRegistry.deline = String(process.env.XERYUU_API_DELINE || 'https://api.deline.web.id').replace(/\/$/, '');
  if (!apiRegistry.kyzz) apiRegistry.kyzz = String(process.env.XERYUU_API_KYZZ || 'https://api.kyzzz.xyz').replace(/\/$/, '');
  if (!globalThis.APIKeys || typeof globalThis.APIKeys !== 'object') globalThis.APIKeys = {};
  if (typeof globalThis.API !== 'function') {
    globalThis.API = (name, apiPath = '/', query = {}, apiKeyQueryName) => {
      const baseUrl = apiRegistry[name] || String(name || '');
      const params = { ...(query && typeof query === 'object' ? query : {}) };
      if (apiKeyQueryName) {
        const key = globalThis.APIKeys[baseUrl] || globalThis.APIKeys[name];
        if (key) params[apiKeyQueryName] = key;
      }
      const search = new URLSearchParams(params).toString();
      return baseUrl + apiPath + (search ? (String(apiPath).includes('?') ? '&' : '?') + search : '');
    };
  }
  if (!globalThis.mess || typeof globalThis.mess !== 'object') globalThis.mess = {};
  globalThis.mess.wait ??= '⏳ Mohon tunggu sebentar, sedang diproses...';
  globalThis.mess.error ??= '❌ Terjadi kesalahan saat memproses permintaan. Silakan coba lagi.';
  globalThis.mess.owner ??= '⛔ Perintah ini khusus untuk owner bot.';

  if (typeof globalThis.replyv1 !== 'function') {
    try {
      Object.defineProperty(globalThis, 'replyv1', {
        configurable: true,
        enumerable: false,
        get() {
          return async (...args) => {
            const context = currentContext();
            if (typeof context?.replyV1 === 'function') return context.replyV1(...args);
            return undefined;
          };
        }
      });
    } catch {}
  }

  const db = globalThis.db || (globalThis.db = {});
  if (!db.users || typeof db.users !== 'object') db.users = {};
  if (!db.chats || typeof db.chats !== 'object') db.chats = {};
  const existing = Object.getOwnPropertyDescriptor(db, 'data');
  if (!existing || existing.configurable) {
    const dataBridge = {};
    Object.defineProperties(dataBridge, {
      users: {
        enumerable: true,
        get() {
          const active = currentContext();
          const users = db.users || (db.users = {});
          if (!active?.m?.sender) return users;
          const sender = String(active.m.sender);
          return new Proxy(users, {
            get(target, key, receiver) {
              const user = Reflect.get(target, key, receiver);
              if (String(key) !== sender || !user || typeof user !== 'object') return user;
              return new Proxy(user, {
                get(targetUser, field, userReceiver) {
                  if (field === 'premium') return Boolean(active.isPremium);
                  return Reflect.get(targetUser, field, userReceiver);
                },
                set(targetUser, field, value, userReceiver) {
                  return Reflect.set(targetUser, field, value, userReceiver);
                }
              });
            },
            set(target, key, value, receiver) { return Reflect.set(target, key, value, receiver); }
          });
        },
        set(value) { db.users = value; }
      },
      chats: {
        enumerable: true,
        get() { return db.chats || (db.chats = {}); },
        set(value) { db.chats = value; }
      }
    });
    try {
      Object.defineProperty(db, 'data', {
        configurable: true,
        enumerable: false,
        get() { return dataBridge; },
        set(value) {
          if (value?.users && typeof value.users === 'object') db.users = value.users;
          if (value?.chats && typeof value.chats === 'object') db.chats = value.chats;
        }
      });
    } catch {}
  }
}

function adaptConnection(originalConn, originalMessage) {
  if (!originalConn || typeof originalConn !== 'object') return originalConn;
  if (typeof originalConn.reply === 'function' && typeof originalConn.sendFile === 'function') return originalConn;
  const typeByExtension = {
    '.png': ['image', 'image/png'], '.jpg': ['image', 'image/jpeg'], '.jpeg': ['image', 'image/jpeg'],
    '.webp': ['image', 'image/webp'], '.gif': ['image', 'image/gif'], '.bmp': ['image', 'image/bmp'],
    '.mp4': ['video', 'video/mp4'], '.m4v': ['video', 'video/mp4'], '.mov': ['video', 'video/quicktime'],
    '.webm': ['video', 'video/webm'], '.mp3': ['audio', 'audio/mpeg'], '.m4a': ['audio', 'audio/mp4'],
    '.ogg': ['audio', 'audio/ogg'], '.opus': ['audio', 'audio/ogg'], '.wav': ['audio', 'audio/wav']
  };
  const compatReply = async (jid, payload, quoted, options = {}) => {
    if (typeof originalConn.sendMessage !== 'function') throw new TypeError('conn.sendMessage tidak tersedia untuk kompatibilitas conn.reply.');
    const content = (typeof payload === 'string' || typeof payload === 'number')
      ? { text: String(payload) }
      : (payload && typeof payload === 'object' ? payload : { text: '' });
    const sendOptions = { ...(options && typeof options === 'object' ? options : {}) };
    if (!('quoted' in sendOptions)) {
      if (quoted === false) {  }
      else sendOptions.quoted = quoted && typeof quoted === 'object' ? quoted : originalMessage;
    }
    return originalConn.sendMessage(jid || originalMessage?.chat, content, sendOptions);
  };
  const compatSendFile = async (jid, input, filename = '', caption = '', quoted = originalMessage, ptt = false, options = {}) => {
    if (typeof originalConn.sendMessage !== 'function') throw new TypeError('conn.sendMessage tidak tersedia untuk kompatibilitas conn.sendFile.');
    const opts = options && typeof options === 'object' ? options : {};
    let media = input;
    let sourceName = String(filename || '');
    let sourceMime = String(opts.mimetype || '');
    if (typeof media === 'string') {
      const cleanSource = media.split('?')[0].split('#')[0];
      if (!sourceName) sourceName = path.basename(cleanSource);
      if (/^https?:\/\//i.test(media) || /^data:/i.test(media)) {
        media = { url: media };
      } else if (fs.existsSync(media)) {
        if (!sourceName) sourceName = path.basename(media);
        media = fs.readFileSync(media);
      } else if (!sourceMime) {
        throw new Error(`File media tidak ditemukan: ${media}`);
      }
    }
    const ext = path.extname(sourceName).toLowerCase();
    let [kind, guessedMime] = typeByExtension[ext] || [];
    if (!kind && sourceMime.startsWith('image/')) kind = 'image';
    if (!kind && sourceMime.startsWith('video/')) kind = 'video';
    if (!kind && sourceMime.startsWith('audio/')) kind = 'audio';
    if (opts.asDocument || opts.asDocument === true) kind = 'document';
    if (!kind) kind = 'document';
    if (!sourceMime) sourceMime = guessedMime || (kind === 'document' ? 'application/octet-stream' : `${kind}/*`);
    const messageContent = { [kind]: media, ...opts };
    delete messageContent.asDocument;
    delete messageContent.asSticker;
    if (caption) messageContent.caption = String(caption);
    if (sourceMime && kind !== 'document') messageContent.mimetype = sourceMime;
    if (sourceName) messageContent.fileName = sourceName;
    if (kind === 'audio' && ptt) messageContent.ptt = true;
    const sendOptions = {};
    if (quoted !== false) sendOptions.quoted = quoted && typeof quoted === 'object' ? quoted : originalMessage;
    return originalConn.sendMessage(jid || originalMessage?.chat, messageContent, sendOptions);
  };
  return new Proxy(originalConn, {
    get(target, property, receiver) {
      if (property === 'reply' && typeof target.reply !== 'function') return compatReply;
      if (property === 'sendFile' && typeof target.sendFile !== 'function') return compatSendFile;
      const value = Reflect.get(target, property, target);
      return typeof value === 'function' ? value.bind(target) : value;
    }
  });
}
export { adaptConnection };

function adaptMessage(original, context) {
  const conn = context.conn;
  const reply = async (payload, options = {}) => {
    if (typeof payload === 'string' || typeof payload === 'number') {
      if (typeof context.replyV1 === 'function' && !Object.keys(options || {}).length) {
        return context.replyV1(String(payload));
      }
      return conn.sendMessage(original.chat, { text: String(payload) }, { quoted: original, ...(options || {}) });
    }
    if (payload && typeof payload === 'object') {
      return conn.sendMessage(original.chat, payload, { quoted: original, ...(options || {}) });
    }
    return undefined;
  };
  const group = Boolean(original?.isGroup || String(original?.chat || '').endsWith('@g.us'));
  const cache = new WeakMap();
  const wrap = target => {
    if (!target || typeof target !== 'object') return target;
    if (cache.has(target)) return cache.get(target);
    const proxy = new Proxy(Object.create(target), {
      get(shadow, property) {
        if (property === 'reply') return reply;
        if (property === 'isGroup') return group;
        if (property === 'quoted') return wrap(target.quoted);
        if (property === 'react' && typeof target.react !== 'function') {
          return async emoji => conn.sendMessage(target.chat, { react: { text: String(emoji || ''), key: target.key } });
        }
        if (property === 'getQuotedObj' && typeof target.getQuotedObj !== 'function') {
          return async () => wrap(target.quoted || target);
        }
        const value = Reflect.get(target, property, target);
        if (property === 'download' && typeof value !== 'function') {
          return async () => {
            const direct = target?.download;
            if (typeof direct === 'function') return direct.call(target);
            const mediaMessage = target?._rawMessage || target?.rawMessage || target;
            const baileysNamespace = await import('@whiskeysockets/baileys');
            const { resolveBaileys } = await import('./baileysLoader.js');
            const baileys = resolveBaileys(baileysNamespace);
            const downloader = baileys.downloadMediaMessage;
            if (typeof downloader !== 'function') throw new Error('Downloader Baileys tidak tersedia.');
            return downloader(mediaMessage, 'buffer', {}, { reuploadRequest: conn?.updateMediaMessage });
          };
        }
        return typeof value === 'function' ? value.bind(target) : value;
      },
      set(shadow, property, value) { target[property] = value; return true; },
      has(shadow, property) { return property === 'reply' || property === 'isGroup' || property === 'react' || property === 'getQuotedObj' || property in target; }
    });
    cache.set(target, proxy);
    return proxy;
  };
  return wrap(original || {});
}

async function loadHandler(sourceFile) {
  if (loadedHandlers.has(sourceFile)) return loadedHandlers.get(sourceFile);
  const absolute = path.resolve(PROJECT_ROOT, 'legacy', sourceFile);
  const namespace = await import(pathToFileURL(absolute).href);
  if (typeof namespace.default !== 'function') {
    throw new TypeError(`Handler Xeryuu tidak memiliki export default berupa fungsi: ${sourceFile}`);
  }
  loadedHandlers.set(sourceFile, namespace.default);
  return namespace.default;
}

export function createLegacyHandlerPlugin({ name, commands, sourceFile, overrideCommand = null, disabledMessage = '', persistAfter = false }) {
  const normalized = [...new Set((Array.isArray(commands) ? commands : [commands]).map(v => String(v || '').toLowerCase().trim()).filter(Boolean))];
  if (!normalized.length) throw new TypeError(`Plugin ${name || sourceFile} tidak memiliki command.`);
  return {
    name: name || `xeryuu:${sourceFile}`,
    commands: normalized,
    async execute(context = {}) {
      if (disabledMessage) {
        const reply = context.replyV1 || context.reply;
        if (typeof reply === 'function') await reply(disabledMessage);
        return true;
      }
      ensureGlobalCompatibility();
      const command = overrideCommand || context.command;
      const adapted = {
        ...context,
        conn: adaptConnection(context.conn, context.m),
        command,
        args: Array.isArray(context.args) ? context.args : String(context.text || '').trim().split(/\s+/).filter(Boolean),
        text: String(context.text || ''),
        usedPrefix: context.prefix || '.',
        prefix: context.prefix || '.',
        isOwner: Boolean(context.isOwner || context.isCreator),
        isCreator: Boolean(context.isCreator),
        isAdmin: Boolean(context.isAdmin || context.isAdmins || context.isCreator),
        isAdmins: Boolean(context.isAdmins || context.isAdmin || context.isCreator),
        isPremium: Boolean(context.isPremium),
        isGroup: Boolean(context.m?.isGroup || String(context.m?.chat || '').endsWith('@g.us')),
        replyv1: context.replyV1 || context.reply
      };
      adapted.m = adaptMessage(context.m, adapted);
      return activeContext.run(adapted, async () => {
        const handler = await loadHandler(sourceFile);
        await handler(adapted.m, adapted);
        if (persistAfter && typeof context.saveGlobalDb === 'function') await context.saveGlobalDb();
        return true;
      });
    }
  };
}

const XERYUU_PASSIVE_HOOKS = Object.freeze([
  'xeryuu/xeryuuAi/plugins/fun/funCap.js',
  'xeryuu/xeryuuAi/plugins/ai/xeryuurespon.js',
  'xeryuu/xeryuuAi/plugins/game/akinator.js',
  'xeryuu/xeryuuAi/plugins/game/gameBomAns.js',
  'xeryuu/xeryuuAi/plugins/game/gameSambungkata.js',
  'xeryuu/xeryuuAi/plugins/game/gameSuitpvpAns.js',
  'xeryuu/xeryuuAi/plugins/group/antiUnadmin.js',
  'xeryuu/xeryuuAi/plugins/group/autosholat.js',
  'xeryuu/xeryuuAi/plugins/group/bungkam.js',
  'xeryuu/xeryuuAi/plugins/owner/swch.js',
  'xeryuu/xeryuuAi/plugins/sticker/stickerly.js',
  'xeryuu/xeryuuAi/plugins/tools/toolsAntidana.js',
  'xeryuu/xeryuuAi/plugins/tools/tth.js'
]);
const passiveHookFailures = new Map();
const loadedPassiveHandlers = new Map();

async function loadPassiveHandler(sourceFile) {
  if (loadedPassiveHandlers.has(sourceFile)) return loadedPassiveHandlers.get(sourceFile);
  const absolute = path.resolve(PROJECT_ROOT, 'legacy', sourceFile);
  const namespace = await import(pathToFileURL(absolute).href);
  const candidate = namespace?.default;
  const passive = {
    before: (typeof candidate === 'function' ? candidate.before : candidate?.before) || namespace?.before,
    all: (typeof candidate === 'function' ? candidate.all : candidate?.all) || namespace?.all
  };
  loadedPassiveHandlers.set(sourceFile, passive);
  return passive;
}

export async function dispatchXeryuuPassiveHooks(context = {}, sourceFiles = XERYUU_PASSIVE_HOOKS) {
  const originalMessage = context.m || context.msg;
  const originalConn = context.conn || context.sock;
  if (!originalMessage || !originalConn) return false;

  const body = String(context.body ?? originalMessage.body ?? originalMessage.text ?? '').trim();
  if (originalMessage.fromMe && !body) return false;

  if (!context.isCommand && !/^[.!#/$]/.test(body)) {
    try {
      await dispatchXeryuuFeatureBeforeHooks({ ...context, conn: originalConn, m: originalMessage, body, isCmd: false });
    } catch (error) {
      console.warn('[XERYUU GAME BEFORE DISPATCH]', error?.message || error);
    }
  }

  ensureGlobalCompatibility();
  const conn = adaptConnection(originalConn, originalMessage);
  const commandPrefix = /^[.!#/$]/.test(body) ? body[0] : (context.prefix || '.');
  const command = String(context.command || body.split(/\s+/)[0]?.replace(/^[.!#/$]/, '') || '').trim().toLowerCase();
  const args = body ? body.split(/\s+/).slice(1) : [];
  const sourceMessage = {
    ...originalMessage,
    body,
    text: body,
    isCommand: /^[.!#/$]/.test(body),
    isGroup: Boolean(originalMessage.isGroup || String(originalMessage.chat || '').endsWith('@g.us'))
  };
  const adapted = {
    ...context,
    conn,
    command,
    args,
    body,
    text: body,
    prefix: String(context.prefix || commandPrefix || '.'),
    usedPrefix: String(context.prefix || commandPrefix || '.'),
    isOwner: Boolean(context.isOwner || context.isCreator),
    isCreator: Boolean(context.isCreator || context.isOwner),
    isAdmin: Boolean(context.isAdmin || context.isAdmins || context.isCreator || context.isOwner),
    isAdmins: Boolean(context.isAdmins || context.isAdmin || context.isCreator || context.isOwner),
    isBotAdmin: Boolean(context.isBotAdmin || context.isBotAdmins),
    isBotAdmins: Boolean(context.isBotAdmins || context.isBotAdmin),
    isPremium: Boolean(context.isPremium),
    isGroup: Boolean(sourceMessage.isGroup),
    replyv1: context.replyV1 || context.reply,
    groupMetadata: context.groupMetadata || originalMessage.metadata || null
  };
  adapted.m = adaptMessage(sourceMessage, adapted);

  return activeContext.run(adapted, async () => {
    for (const sourceFile of sourceFiles) {
      const relative = String(sourceFile || '').replace(/\\/g, '/');
      if (!relative.startsWith('xeryuu/xeryuuAi/plugins/') || relative.split('/').includes('..')) continue;
      if (passiveHookFailures.get(relative) > Date.now()) continue;
      try {
        const handler = await loadPassiveHandler(relative);
        if (typeof handler?.before !== 'function' && typeof handler?.all !== 'function') continue;
        const extra = {
          ...adapted,
          m: adapted.m,
          conn,
          usedPrefix: adapted.prefix,
          text: body,
          args,
          command,
          isCommand: Boolean(sourceMessage.isCommand),
          groupMetadata: adapted.groupMetadata
        };
        if (typeof handler.all === 'function') await handler.all.call(conn, adapted.m, extra);
        if (typeof handler.before === 'function') await handler.before.call(conn, adapted.m, extra);
        passiveHookFailures.delete(relative);
      } catch (error) {
        passiveHookFailures.set(relative, Date.now() + 10 * 60 * 1000);
        console.warn(`[XERYUU PASSIVE HOOK] ${relative}:`, error?.stack || error?.message || error);
      }
    }
    return false;
  });
}

export default { createLegacyHandlerPlugin };
