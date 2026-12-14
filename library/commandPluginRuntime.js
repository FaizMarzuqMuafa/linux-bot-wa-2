import { askRinTextAI } from './rinAiClient.js';
import { buildImageCategoryUrl } from './imageCategoryIndex.js';

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const compiled = new Map();

const LEGACY_MESSAGE_FALLBACKS = Object.freeze({
  wait: '⏳ Mohon tunggu sebentar, sedang diproses...',
  error: '❌ Terjadi kesalahan saat memproses permintaan. Silakan coba lagi.',
  owner: '⛔ Perintah ini khusus untuk owner bot.'
});

function createLegacyRuntimeEnvironment(env, effectiveCommand) {
  const runtimeEnv = Object.create(env || null);
  // Alias (mis. .nokosservices -> nokosservice) diteruskan dengan command asli plugin. Tanpa ini `command`
  // di dalam source tetap berisi nama alias, tidak ada `case` yang cocok, dan bot hanya react tanpa membalas.
  if (effectiveCommand) {
    Object.defineProperty(runtimeEnv, 'command', { value: effectiveCommand, writable: true, configurable: true, enumerable: true });
  }
  runtimeEnv.askRinTextAI = askRinTextAI;
  runtimeEnv.relayPinInChatMessage = globalThis.sharedServices.relayPinInChatMessage;
  runtimeEnv.PIN_IN_CHAT_TYPE = globalThis.sharedServices.PIN_IN_CHAT_TYPE;
  // Dipakai oleh plugin kategori gambar (hacker, rose, naruto, dst.) yang sebelumnya
  // masing-masing membawa salinan daftar ~100 kategori sendiri-sendiri.
  runtimeEnv.fetchImageCategory = command => {
    const url = buildImageCategoryUrl(command);
    return url ? runtimeEnv.fetchJson(url) : undefined;
  };
  Object.defineProperties(runtimeEnv, {
    q: {
      configurable: true,
      enumerable: true,
      get() {
        if (typeof env?.q === 'string') return env.q;
        if (typeof env?.text === 'string') return env.text;
        if (Array.isArray(env?.args)) return env.args.join(' ');
        return '';
      }
    },
    mess: {
      configurable: true,
      enumerable: true,
      get() {
        const current = env?.mess || globalThis.mess || {};
        return Object.assign({}, LEGACY_MESSAGE_FALLBACKS, current);
      }
    }
  });
  return runtimeEnv;
}

function pluginContext(env, command) {
  return {
    conn: env.conn, m: env.m, command, args: env.args, text: env.text, prefix: env.prefix, body: env.body,
    chatUpdate: env.chatUpdate, store: env.store, reply: env.replyV1, replyV1: env.replyV1, qtoko: env.qtoko,
    reactChannel: env.reactChannel, isCreator: Boolean(env.isCreator), isOwner: Boolean(env.isOwner),
    isAdmin: Boolean(env.isCreator || env.isAdmins), isAdmins: Boolean(env.isAdmins), isPremium: Boolean(env.isPremium),
    economy: env.economy, db: global.db, saveGlobalDb: () => env.saveDB(global.db)
  };
}

async function delegate(name, context) {
  let url;
  if (name === 'core-utility-tools') url = '../plugins/coreUtilityTools.js';
  else if (name === 'rpg-fun') url = '../plugins/rpgFun.js';
  else if (name === 'v18-addons') url = '../plugins/v18Addons.js';
  else return false;
  const namespace = await import(url);
  const plugin = namespace.default;
  if (!plugin || typeof plugin.execute !== 'function') return false;
  return (await plugin.execute(context)) === true;
}

export function createLegacyCommandPlugin({ name, commands, source = '', delegates = [], disabledMessage = '', fallbackIfUnmatched = false }) {
  const normalizedCommands = (Array.isArray(commands) ? commands : [commands]).map(value => String(value || '').trim().toLowerCase()).filter(Boolean);
  if (!normalizedCommands.length) throw new TypeError('Plugin command harus punya tepat satu command.');
  if (normalizedCommands.length !== 1) throw new TypeError('Plugin per-command hanya boleh mendaftarkan satu command.');
  const command = normalizedCommands[0];
  if (source && !compiled.has(command)) {
    compiled.set(command, new AsyncFunction('ctx', 'with (ctx) { return (async function () {\n' + source + '\n}).call(ctx); }'));
  }
  return {
    name: String(name || 'legacy-command'),
    commands: normalizedCommands,
    async execute(context = {}) {
      const baseEnv = context.__legacyEnv;
      if (!baseEnv) throw new Error('Konteks legacy tidak tersedia untuk plugin ' + command);
      const env = createLegacyRuntimeEnvironment(baseEnv, command);
      if (disabledMessage) { const send = env.replyV1 || env.reply; if (typeof send === 'function') await send(disabledMessage); return true; }
      const ctx = pluginContext(env, command);
      for (const delegateName of delegates) {
        try { if (await delegate(delegateName, ctx)) return true; }
        catch (error) { console.error('woi ada yang error nih njing', command, error?.stack || error); }
      }
      if (!source) return fallbackIfUnmatched ? false : true;
      const runner = compiled.get(command);
      if (!runner) throw new Error('Source command belum dikompilasi: ' + command);
      await runner(env);
      return true;
    }
  };
}

export async function executeLegacyUnknownFallback(env, source) {
  const runner = new AsyncFunction('ctx', 'with (ctx) {\n' + source + '\n}');
  return runner(env);
}

export default { createLegacyCommandPlugin, executeLegacyUnknownFallback };
