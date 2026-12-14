// Pemuat Baileys yang tahan berbagai bentuk paket (ESM murni, CommonJS, atau fork dengan export berbeda).
// Mencegah error init seperti "makeWASocket is not a function" / "makeInMemoryStore is not a function".
const cache = new WeakMap();

function pickSocketFactory(ns, def) {
  const candidates = [
    typeof def === 'function' ? def : null,
    def?.default,
    def?.default?.default,
    ns?.makeWASocket,
    def?.makeWASocket,
    ns?.default?.makeWASocket,
  ];
  return candidates.find(item => typeof item === 'function') || null;
}

// Penyimpan pesan/kontak minimal; dipakai bila fork Baileys tidak menyediakan makeInMemoryStore.
function createMemoryStore({ maxPerChat = 200 } = {}) {
  const store = {
    contacts: {},
    chats: new Map(),
    messages: {},
    groupMetadata: {},
    presences: {},
    bind(ev) {
      if (!ev || typeof ev.on !== 'function') return;
      const upsertContact = item => {
        if (!item?.id) return;
        store.contacts[item.id] = { ...(store.contacts[item.id] || {}), ...item };
      };
      ev.on('contacts.upsert', list => (list || []).forEach(upsertContact));
      ev.on('contacts.update', list => (list || []).forEach(upsertContact));
      ev.on('chats.upsert', list => (list || []).forEach(chat => chat?.id && store.chats.set(chat.id, { ...(store.chats.get(chat.id) || {}), ...chat })));
      ev.on('chats.update', list => (list || []).forEach(chat => chat?.id && store.chats.set(chat.id, { ...(store.chats.get(chat.id) || {}), ...chat })));
      ev.on('groups.upsert', list => (list || []).forEach(meta => meta?.id && (store.groupMetadata[meta.id] = meta)));
      ev.on('groups.update', list => (list || []).forEach(meta => meta?.id && (store.groupMetadata[meta.id] = { ...(store.groupMetadata[meta.id] || {}), ...meta })));
      ev.on('messages.upsert', ({ messages } = {}) => {
        for (const msg of messages || []) {
          const jid = msg?.key?.remoteJid;
          const id = msg?.key?.id;
          if (!jid || !id) continue;
          const bucket = store.messages[jid] || (store.messages[jid] = new Map());
          bucket.set(id, msg);
          while (bucket.size > maxPerChat) bucket.delete(bucket.keys().next().value);
        }
      });
    },
    async loadMessage(jid, id) {
      return store.messages[jid]?.get(id) || undefined;
    },
    async fetchGroupMetadata(jid, sock) {
      if (!store.groupMetadata[jid] && sock?.groupMetadata) store.groupMetadata[jid] = await sock.groupMetadata(jid);
      return store.groupMetadata[jid];
    },
  };
  return store;
}

// ── Log Baileys yang tidak berbahaya ────────────────────────────────────────────────────────────
// 1) "unexpected error in 'handling notification': Cannot read properties of undefined (reading 'attrs')"
//    Notifikasi WhatsApp tanpa isi (child node kosong) membuat parser Baileys melempar TypeError.
//    Notifikasi itu memang tidak punya data untuk diproses, jadi tidak ada fungsi bot yang hilang.
// 2) "unexpected error in 'init queries'" (timeout 408) hanya menunda pengambilan props/blocklist/privasi.
// Keduanya dibuang di level logger supaya console tidak dipenuhi error palsu. Error lain tetap tampil.
const BENIGN_LOG_RULES = [
  { match: /handling notification/i, also: /reading ['"]attrs['"]/i },
  { match: /init queries/i }
];

function logArgsToText(args) {
  return args.map(part => {
    if (typeof part === 'string') return part;
    if (part && typeof part === 'object') {
      return [part.msg, part.message, part.err?.message, part.error?.message, part.trace, part.stack].filter(Boolean).join(' ');
    }
    return '';
  }).join(' ');
}

export function isBenignBaileysLog(args) {
  const text = logArgsToText(Array.isArray(args) ? args : [args]);
  return BENIGN_LOG_RULES.some(rule => rule.match.test(text) && (!rule.also || rule.also.test(text)));
}

const WRAPPED_LOGGERS = new WeakSet();

export function wrapBaileysLogger(logger) {
  if (!logger || typeof logger !== 'object' || WRAPPED_LOGGERS.has(logger)) return logger;
  const wrap = target => {
    const proxy = new Proxy(target, {
      get(obj, prop) {
        const value = Reflect.get(obj, prop, obj);
        if (typeof value !== 'function') return value;
        if (prop === 'child') return (...args) => wrap(value.apply(obj, args));
        if (prop === 'error' || prop === 'warn' || prop === 'fatal') {
          return (...args) => { if (isBenignBaileysLog(args)) return undefined; return value.apply(obj, args); };
        }
        return value.bind(obj);
      },
      set(obj, prop, value) { obj[prop] = value; return true; }
    });
    WRAPPED_LOGGERS.add(proxy);
    return proxy;
  };
  return wrap(logger);
}

function wrapSocketFactory(factory) {
  if (typeof factory !== 'function' || factory.__xeryuuSafeFactory) return factory;
  const safe = function makeWASocketSafe(config = {}, ...rest) {
    const cfg = config && typeof config === 'object' ? { ...config } : config;
    if (cfg && typeof cfg === 'object' && cfg.logger) cfg.logger = wrapBaileysLogger(cfg.logger);
    return factory(cfg, ...rest);
  };
  try { Object.assign(safe, factory); } catch {}
  Object.defineProperty(safe, '__xeryuuSafeFactory', { value: true });
  return safe;
}

export function resolveBaileys(ns) {
  if (!ns || (typeof ns !== 'object' && typeof ns !== 'function')) throw new Error('Paket Baileys tidak ditemukan. Jalankan ulang instalasi dependency (npm install).');
  if (cache.has(ns)) return cache.get(ns);

  const def = ns.default;
  const out = {};
  for (const key of Object.keys(ns)) out[key] = ns[key];
  if (def && (typeof def === 'object' || typeof def === 'function')) {
    for (const key of Object.keys(def)) {
      if (out[key] === undefined) out[key] = def[key];
    }
  }

  const factory = pickSocketFactory(ns, def);
  if (!factory) {
    throw new Error('Baileys terpasang tetapi fungsi makeWASocket tidak ditemukan. Hapus node_modules lalu pasang ulang dependency (npm install), atau pakai versi Baileys yang kompatibel.');
  }
  const safeFactory = wrapSocketFactory(factory);
  out.default = safeFactory;
  out.makeWASocket = safeFactory;
  if (typeof out.makeInMemoryStore !== 'function') out.makeInMemoryStore = () => createMemoryStore();

  cache.set(ns, out);
  return out;
}

export default { resolveBaileys, createMemoryStore, wrapBaileysLogger, isBenignBaileysLog };
