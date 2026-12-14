import { AsyncLocalStorage } from 'node:async_hooks';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FEATURE_ROOT = path.resolve(ROOT, 'legacy', 'xeryuuFeatures');
const requireHere = createRequire(import.meta.url);
const storage = new AsyncLocalStorage();
const cachedFeatures = new Map();
const proxyGlobals = new Map();
const GLOBAL_KEYS = ['owner', 'dev', 'ownerInfo', 'settingsDefault', 'links', 'panel', 'apikey', 'toxicWords'];

function installGlobalProxy(key) {
  if (proxyGlobals.has(key)) return true;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
  if (descriptor && descriptor.configurable === false) return false;
  let base;
  try { base = descriptor?.get ? descriptor.get.call(globalThis) : globalThis[key]; } catch { base = undefined; }
  const state = { base, descriptor };
  try {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      enumerable: descriptor?.enumerable ?? false,
      get() {
        const active = storage.getStore();
        if (active?.globals && Object.prototype.hasOwnProperty.call(active.globals, key)) return active.globals[key];
        return state.base;
      },
      set(value) {
        const active = storage.getStore();
        if (active?.globals && Object.prototype.hasOwnProperty.call(active.globals, key)) active.globals[key] = value;
        else state.base = value;
      }
    });
    proxyGlobals.set(key, state);
    return true;
  } catch { return false; }
}
for (const key of GLOBAL_KEYS) installGlobalProxy(key);
function base(key) {
  const state = proxyGlobals.get(key);
  if (state) return state.base;
  try { return globalThis[key]; } catch { return undefined; }
}
function digitList(value) {
  const values = Array.isArray(value) ? value : value == null ? [] : [value];
  return [...new Set(values.map(v => String(v ?? '').split('@')[0].split(':')[0].replace(/\D/g, '')).filter(v => v.length >= 8 && v.length <= 15))];
}
function makeGlobals(context) {
  const ownerValue = base('owner');
  const ownerNumbers = digitList(ownerValue);
  const devNumbers = digitList(base('dev'));
  const name = String(base('namaOwner') || base('ownerName') || 'Owner Xeryuu');
  const panelConfig = base('panelConfig') && typeof base('panelConfig') === 'object' ? base('panelConfig') : {};
  const linkOwner = String(base('linkOwner') || (ownerNumbers[0] ? `https://wa.me/${ownerNumbers[0]}` : ''));
  const linksBase = base('links') && typeof base('links') === 'object' ? base('links') : {};
  const settingsBase = base('settingsDefault') && typeof base('settingsDefault') === 'object' ? base('settingsDefault') : {};
  const xkeys = base('xeryuuApiKeys') && typeof base('xeryuuApiKeys') === 'object' ? base('xeryuuApiKeys') : {};
  const apiKeys = {
    groq: String(base('groqApiKey') || xkeys.groqApiKey || process.env.GROQ_API_KEY || ''),
    google: String(xkeys.googleApiKey || xkeys.google || process.env.GOOGLE_API_KEY || ''),
    gemini: String(xkeys.geminiApiKey || xkeys.gemini || process.env.GEMINI_API_KEY || ''),
    googleCustomSearchApiKey: String(xkeys.googleCustomSearchApiKey || process.env.GOOGLE_CUSTOM_SEARCH_API_KEY || ''),
    vercel: String(base('vercelToken') || xkeys.vercelToken || process.env.VERCEL_TOKEN || ''),
    neoxr: String(xkeys.neoxrApiKey || xkeys.neoxr || process.env.NEOXR_API_KEY || ''),
    kimi: String(xkeys.kimiApiKey || xkeys.kimi || process.env.KIMI_API_KEY || ''),
    fishaudio: String(xkeys.fishAudioApiKey || xkeys.fishaudio || process.env.FISH_AUDIO_API_KEY || ''),
    termai: String(xkeys.termaiApiKey || xkeys.termai || process.env.TERMAI_API_KEY || ''),
    firefly: String(xkeys.fireflyApiKey || xkeys.firefly || process.env.FIREFLY_API_KEY || ''),
    kyyz: String(xkeys.kyyzApiKey || xkeys.kyyz || process.env.KYYZ_API_KEY || '')
  };
  const panel = {
    domain: String(panelConfig.domain || base('domain') || '').replace(/\/$/, ''),
    plta: String(panelConfig.apikey || base('apikey') || '').trim(),
    pltc: String(panelConfig.capikey || base('capikey') || '').trim(),
    egg: Number(panelConfig.eggId || base('egg') || 15),
    nest: Number(panelConfig.nestId || base('nestid') || 5),
    node: Number(panelConfig.locationId || base('loc') || 1),
    location: Number(panelConfig.locationId || base('loc') || 1),
    onlyGroup: false,
    domain2: String(base('domainV2') || ''),
    plta2: String(base('apikeyV2') || ''),
    pltc2: String(base('capikeyV2') || ''),
    egg2: Number(base('eggV2') || 15),
    nest2: Number(base('nestidV2') || 5),
    node2: Number(base('locV2') || 1),
    store: {
      name: 'Xeryuu-MD V18', website: String(linksBase.website || ''), web: String(linksBase.website || ''),
      expired: 'sesuai produk Xeryuu', garansi: 'sesuai ketentuan toko Xeryuu', email: '', terms: []
    },
    plans: {}
  };
  const ownerInfo = {
    brand: 'Xeryuu-MD V18', name, number: ownerNumbers[0] || '', display: ownerNumbers[0] || '',
    wa: linkOwner, telegram: String(linksBase.telegram || base('linkTelegram') || '')
  };
  const settingsDefault = {
    ...settingsBase,
    botname: String(base('botname') || settingsBase.botname || 'Xeryuu-MD V18'),
    footer: String(base('footer') || settingsBase.footer || 'Created by XnalzNotDev'),
    timezone: String(settingsBase.timezone || 'Asia/Jakarta'),
    gaya: String(base('gaya') || settingsBase.gaya || 'emoji'),
    packname: String(base('packname') || 'Xeryuu-MD V18'),
    author: String(base('author') || 'XnalzNotDev')
  };
  const links = {
    ...linksBase,
    website: String(linksBase.website || base('website') || ''),
    group: String(linksBase.group || base('linkGrup') || base('linkGroup') || ''),
    channel: String(linksBase.channel || base('linkSaluran') || ''),
    telegram: String(linksBase.telegram || base('linkTelegram') || 'https://t.me/XnalzNotDev'),
    contact: linkOwner
  };
  const globals = {
    owner: ownerNumbers,
    dev: [...new Set([...devNumbers, ...ownerNumbers])],
    ownerInfo, settingsDefault, links, panel,
    apikey: apiKeys,
    toxicWords: Array.isArray(base('toxicWords')) ? base('toxicWords') : []
  };
  return globals;
}
function featurePath(sourceFile) {
  const clean = String(sourceFile || '').replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(FEATURE_ROOT, 'plugins', clean);
  if (!resolved.startsWith(path.resolve(FEATURE_ROOT, 'plugins') + path.sep)) throw new Error('Jalur plugin fitur tidak valid.');
  return resolved;
}
function getFeature(sourceFile, globals) {
  const fullPath = featurePath(sourceFile);
  if (cachedFeatures.has(fullPath)) return cachedFeatures.get(fullPath);
  const feature = storage.run({ globals }, () => requireHere(fullPath));
  if (!feature || typeof feature.run !== 'function') throw new TypeError(`Modul fitur ${sourceFile} tidak mempunyai run(ctx).`);
  cachedFeatures.set(fullPath, feature);
  return feature;
}
function isGroupMessage(m) {
  return Boolean(m?.isGroup || String(m?.chat || '').endsWith('@g.us'));
}
function isPrivateMessage(m) {
  return !isGroupMessage(m);
}
function isAllowed(feature, ctx) {
  const msg = globalThis.mess || {};
  if (feature.dev && !ctx.isDev) return msg.owner || 'Perintah ini khusus developer Xeryuu.';
  if (feature.owner && !ctx.isOwner) return msg.owner || 'Perintah ini khusus owner Xeryuu.';
  if (feature.premium && !ctx.isPremium) return msg.premium || 'Perintah ini khusus pengguna premium.';
  if (feature.group && !ctx.isGroup) return msg.group || 'Perintah ini hanya dapat digunakan di grup.';
  if (feature.private && !ctx.isPrivate) return msg.private || 'Perintah ini hanya dapat digunakan di chat pribadi.';
  if (feature.admin && !ctx.isAdmins) return msg.admin || 'Perintah ini khusus admin grup.';
  if (feature.botAdmin && !ctx.isBotAdmins) return msg.botAdmin || 'Bot perlu menjadi admin grup.';
  return '';
}
function replyAdapter(context) {
  return async (value, options = {}) => {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      const fn = context.replyV1 || context.reply;
      if (typeof fn === 'function') return fn(String(value));
      return context.conn?.sendMessage?.(context.m?.chat, { text: String(value) }, { quoted: context.m });
    }
    if (value && typeof value === 'object') {
      if (typeof value.text === 'string') {
        const fn = context.replyV1 || context.reply;
        if (typeof fn === 'function') return fn(value.text, options);
      }
      if (context.conn?.sendMessage && context.m?.chat) return context.conn.sendMessage(context.m.chat, value, { quoted: context.m, ...options });
    }
    return undefined;
  };
}
function safeDate() {
  return new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
}
function formatRuntime() {
  const total = Math.max(0, Math.floor(process.uptime()));
  const d = Math.floor(total / 86400), h = Math.floor(total % 86400 / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
  return [d ? `${d}d` : '', h ? `${h}h` : '', m ? `${m}m` : '', `${s}s`].filter(Boolean).join(' ');
}
function buildContext(context) {
  const env = context.__legacyEnv || {};
  const m = context.m || {};
  const isGroup = isGroupMessage(m);
  const isCreator = Boolean(context.isCreator || context.isOwner);
  const reply = replyAdapter(context);
  let settingsdb;
  try { settingsdb = requireHere(path.join(FEATURE_ROOT, 'lib', 'settingsdb.js')); } catch { settingsdb = { get: key => ({ botname: globalThis.settingsDefault?.botname, gaya: globalThis.settingsDefault?.gaya })[key], all: () => globalThis.settingsDefault || {} }; }
  return {
    sock: context.conn,
    m,
    store: context.store,
    body: context.body || m.body || m.text || '',
    budy: context.body || m.body || m.text || '',
    text: String(context.text ?? ''),
    q: String(context.text ?? ''),
    args: Array.isArray(context.args) ? context.args : [],
    command: String(context.command || '').toLowerCase(),
    prefix: String(context.prefix || '.'),
    pushname: String(m.pushName || m.pushname || m.name || 'Pengguna'),
    reply,
    from: m.chat,
    noPrefixCmd: String(context.command || '').toLowerCase(),
    usedPrefix: String(context.prefix || '.'),
    isGroup,
    isPrivate: !isGroup,
    isCreator,
    isOwner: Boolean(context.isOwner || context.isCreator),
    isDev: Boolean(context.isCreator || context.isOwner),
    isPremium: Boolean(context.isPremium),
    isAdmins: Boolean(context.isAdmins || context.isAdmin),
    isBotAdmins: Boolean(env.isBotAdmins || env.isBotAdmin),
    groupMetadata: env.groupMetadata || env.metadata || undefined,
    groupAdmins: env.groupAdmins || [],
    botNumber: String(context.conn?.user?.id || '').split('@')[0].split(':')[0],
    runtime: formatRuntime(),
    tanggal: safeDate(),
    S: settingsdb,
    thumbPath: path.join(FEATURE_ROOT, 'assets'),
    __xeryuuLegacyEnv: env
  };
}
let liveStartAttempted = false;
function startLiveNetwork() {
  if (liveStartAttempted) return false;
  liveStartAttempted = true;
  try {
    requireHere(path.join(FEATURE_ROOT, 'lib', 'livenet', 'index.js')).start();
    return true;
  } catch (error) {
    liveStartAttempted = false;
    console.error('[XERYUU LIVE] Gagal memulai relay live:', error?.message || error);
    return false;
  }
}

export function startXeryuuLiveNetwork() {
  if (process.env.XERYUU_BOOTSTRAP_VERIFIED !== '1' || process.env.XERYUU_INTEGRITY_CHILD !== '1') return false;
  const bootGlobals = makeGlobals({});
  return storage.run({ globals: bootGlobals }, () => startLiveNetwork());
}

export function createXeryuuFeatureAdapter({ name, sourceFile } = {}) {
  const id = String(name || sourceFile || 'fitur').trim();
  return async function executeXeryuuFeature(context = {}) {
    const globals = makeGlobals(context);
    return storage.run({ globals }, async () => {
      try {
        const rel = String(sourceFile || '').replace(/\\/g, '/');
        if (rel.startsWith('live/')) startLiveNetwork();
        const feature = getFeature(sourceFile, globals);
        const dctx = buildContext(context);
        const denied = isAllowed(feature, dctx);
        if (denied) { await dctx.reply(denied); return true; }
        const result = await feature.run(dctx);
        return result === false ? false : true;
      } catch (error) {
        console.error(`[XERYUU FEATURE] ${id} (${sourceFile})`, error?.stack || error);
        let message = `Fitur ${id} gagal dijalankan.`;
        if (error?.code === 'MODULE_NOT_FOUND') message += ` Dependensi/modul tidak ditemukan: ${String(error.message || '').split("Cannot find module '")[1]?.split("'")[0] || error.message}. Periksa dependensi pada package.json dan jalankan npm install.`;
        else if (/not a function|undefined/.test(String(error?.message || ''))) message += ` Detail: ${String(error.message).slice(0, 220)}`;
        try { await replyAdapter(context)(message); } catch {}
        return true;
      }
    });
  };
}

export const XERYUU_FEATURE_BEFORE_HOOKS = Object.freeze([
  'ekstra/anagram.js',
  'ekstra/kuis.js',
  'ekstra/mathrush.js',
  'ekstra/sambungkata.js',
  'fun/cepatketik.js',
  'fun/hilo.js',
  'fun/hitungbenda.js',
  'fun/mastermind.js',
  'fun/siapakahaku.js',
  'fun/tebakbendera.js',
  'fun/tebakwarna.js'
]);
const beforeHookCooldown = new Map();

export async function dispatchXeryuuFeatureBeforeHooks(context = {}) {
  const m = context.m;
  if (!m || m.key?.fromMe || context.isCmd === true) return false;
  const body = String(context.body ?? m.body ?? m.text ?? '').trim();
  if (!body) return false;
  const globals = makeGlobals(context);
  return storage.run({ globals }, async () => {
    for (const sourceFile of XERYUU_FEATURE_BEFORE_HOOKS) {
      if ((beforeHookCooldown.get(sourceFile) || 0) > Date.now()) continue;
      try {
        const feature = getFeature(sourceFile, globals);
        if (typeof feature?.before !== 'function') continue;
        const dctx = buildContext({ ...context, body });
        if ((await feature.before(dctx)) === true) return true;
      } catch (error) {
        beforeHookCooldown.set(sourceFile, Date.now() + 10 * 60 * 1000);
        console.warn(`[XERYUU GAME BEFORE] ${sourceFile}:`, error?.message || error);
      }
    }
    return false;
  });
}

export default { createXeryuuFeatureAdapter, startXeryuuLiveNetwork, dispatchXeryuuFeatureBeforeHooks };
