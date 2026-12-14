// Adapter kecil untuk fitur tambahan bergaya (m, { sock }) agar berjalan sebagai plugin ESM Xeryuu.
// Menyediakan: m.reply/m.react/m.args/m.prefix/m.command/m.pushName, sock.sendMedia,
// pesan error standar, dan helper HTTP (f).

const REQUEST_TIMEOUT = 60000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Kunci API dibaca dari settings.js (global.xeryuuApiKeys), bisa juga lewat ENV.
const keyMap = {
  neoxr: 'neoxrApiKey', cuki: 'cukiApiKey', firefly: 'fireflyApiKey', covenant: 'covenantApiKey',
  fgsi: 'fgsiApiKey', obscura: 'obscuraApiKey', lolhuman: 'lolhumanApiKey', betabotz: 'betabotzApiKey',
  onlym: 'onlymApiKey', google: 'googleApiKey', groq: 'groqApiKey', linode: 'linodeApiToken'
};
const apiKeys = {};
for (const [name, setting] of Object.entries(keyMap)) {
  Object.defineProperty(apiKeys, name, {
    enumerable: true,
    get: () => String(globalThis.xeryuuApiKeys?.[setting] || '').trim() || undefined
  });
}

export const config = {
  APIkey: apiKeys,
  errorTemplate: null
};

export function errorText(prefix, command, pushName) {
  const tpl = config.errorTemplate || '☢ *ᴇʀʀᴏʀ*\n\n> Terjadi kesalahan pada command `{prefix}{command}`\n> Silahkan coba lagi nanti, {pushName}\n\n_Jika masalah berlanjut, hubungi owner_';
  return tpl
    .replace(/\{prefix\}/g, prefix || '.')
    .replace(/\{command\}/g, command || '?')
    .replace(/\{pushName\}/g, pushName || 'User');
}

export async function f(url, responseType = 'json', method = 'GET', headers = {}, body = null) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const res = await fetch(url, { method, headers: { 'User-Agent': UA, ...headers }, body, signal: controller.signal });
    if (res.status >= 400) return null;
    if (responseType === 'json') return await res.json();
    if (responseType === 'text') return await res.text();
    if (responseType === 'arrayBuffer') return await res.arrayBuffer();
    if (responseType === 'buffer') return Buffer.from(await res.arrayBuffer());
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function collectMentions(m) {
  const direct = Array.isArray(m?.mentionedJid) ? m.mentionedJid : [];
  if (direct.length) return direct.filter(Boolean);
  const ctx = m?.message?.extendedTextMessage?.contextInfo || m?.msg?.contextInfo;
  const list = Array.isArray(ctx?.mentionedJid) ? ctx.mentionedJid : [];
  return list.filter(Boolean);
}

function buildMessage(context, rawArgs, prefix, command) {
  const original = context.m || context.msg || {};
  const conn = context.conn || context.sock;
  const chat = original.chat || context.from;
  const send = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
  const mentions = collectMentions(original);

  return new Proxy(original, {
    get(target, property, receiver) {
      switch (property) {
        case 'reply':
          return async (value, options = {}) => {
            const text = String(value);
            if (options?.mentions?.length && conn?.sendMessage && chat) {
              return conn.sendMessage(chat, { text, mentions: options.mentions }, { quoted: target });
            }
            if (typeof send === 'function') return send(text);
            return conn.sendMessage(chat, { text }, { quoted: target });
          };
        case 'react':
          return async emoji => {
            try { return await conn.sendMessage(chat, { react: { text: emoji, key: target.key } }); } catch { return null; }
          };
        case 'args': return rawArgs;
        case 'text': return rawArgs.join(' ');
        case 'prefix': return prefix;
        case 'command': return command;
        case 'pushName': return target.pushName || context.pushName || 'User';
        case 'mentionedJid': return mentions;
        case 'chat': return chat;
        default: return Reflect.get(target, property, receiver);
      }
    }
  });
}

function buildSock(context) {
  const conn = context.conn || context.sock;
  return new Proxy(conn, {
    get(target, property, receiver) {
      if (property === 'sendMedia') {
        return async (jid, source, caption, quoted, options = {}) => {
          const type = options.type || 'image';
          const payload = typeof source === 'string' ? { url: source } : source;
          const content = { [type]: payload };
          if (caption) content.caption = caption;
          if (type === 'audio') { content.mimetype = options.mimetype || 'audio/mpeg'; if (options.ptt) content.ptt = true; delete content.caption; }
          if (type === 'video' && options.mimetype) content.mimetype = options.mimetype;
          return target.sendMessage(jid, content, quoted ? { quoted } : undefined);
        };
      }
      const value = Reflect.get(target, property, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    }
  });
}

export function createPortedPlugin({ name, commands, pluginConfig = {}, handler }) {
  return {
    name,
    commands,
    async execute(context = {}) {
      const send = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
      if (pluginConfig.isOwner && !context.isOwner && !context.isCreator) {
        if (typeof send === 'function') await send('Fitur ini khusus owner.');
        return true;
      }
      if (pluginConfig.isPremium && !context.isPremium && !context.isOwner && !context.isCreator) {
        if (typeof send === 'function') await send('Fitur ini memerlukan status premium.');
        return true;
      }
      if (pluginConfig.isGroup && !context.isGroup && !String(context.m?.chat || '').endsWith('@g.us')) {
        if (typeof send === 'function') await send('Fitur ini hanya bisa dipakai di grup.');
        return true;
      }
      const args = Array.isArray(context.args)
        ? context.args
        : String(context.text || '').trim().split(/\s+/).filter(Boolean);
      const prefix = String(context.prefix || context.usedPrefix || '.');
      const command = String(context.command || name);
      const m = buildMessage(context, args, prefix, command);
      const sock = buildSock(context);
      await handler(m, {
        sock,
        conn: sock,
        args,
        text: args.join(' '),
        prefix,
        usedPrefix: prefix,
        command,
        isOwner: Boolean(context.isOwner || context.isCreator),
        isPremium: Boolean(context.isPremium)
      });
      return true;
    }
  };
}
