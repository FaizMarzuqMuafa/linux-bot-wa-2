import { AI_VISION_COMMANDS, handleAIImageCommand } from './aiVisionService.js';

const CHAT_STYLE_COMMANDS = new Set([
  'ai', 'ask', 'pix', 'chatgpt', 'chatgpt2', 'openai', 'gpt', 'gemini', 'gem', 'gai',
  'claude', 'bard', 'copilotthink', 'agent', 'agen', 'omp', 'aiagent', 'dolphin',
  'epsilon', 'felo', 'gita', 'jeeves', 'kurumi', 'muslim-ai', 'powerbrain', 'publicai',
  'airealtime', 'paimon', 'aipaimon', 'dion', 'duckai', 'duck', 'duckchat', 'ddgai',
  'kimi', 'koding', 'kode', 'code', 'coding', 'ngoding', 'metaai', 'richaim',
  'characterai', 'cai', 'cchat', 'privateai', 'xnalzairespon', 'waguri', 'fixerror'
]);

const STYLE_SUFFIX = [
  '',
  '[GAYA JAWABAN XERYUU]',
  'Balas dengan gaya ngobrol yang santai, gaul sewajarnya, natural, dan tidak kaku. Ikuti bahasa pengguna; utamakan Bahasa Indonesia sehari-hari. Jangan memaksakan slang atau emoji.',
  'Jangan membuat tabel Markdown, tabel ASCII, atau fake table. Gunakan paragraf atau daftar poin biasa.',
  'Tetap akurat, jangan mengarang fakta/sumber/hasil tindakan, dan jangan membuat hubungan romantis atau posesif dengan pengguna.'
].join('\n');

function isToolMode(command, text) {
  const value = String(text || '').trim();
  if (!value) return true;
  if (['cai', 'characterai'].includes(command) && /^(?:search|cari|import|impor|info|reset|ganti)\b/i.test(value)) return true;
  if (['dion', 'dionreset', 'dionclear'].includes(command) && /^(?:reset|clear|lupa|lupakan|hapus|ulang)$/i.test(value)) return true;
  if (/^(?:on|off|status|help|bantuan)$/i.test(value)) return true;
  if (/(?:buat|bikin|generate|edit|ubah|ganti|hapus|tambah).{0,35}(?:gambar|foto|image|background|latar|ilustrasi)/i.test(value)) return true;
  return false;
}

function deriveLegacyEnv(base, overrides) {
  const derived = Object.create(Object.getPrototypeOf(base));
  for (const key of Reflect.ownKeys(base)) {
    if (Object.prototype.hasOwnProperty.call(overrides, key)) continue;
    const descriptor = Object.getOwnPropertyDescriptor(base, key);
    if (descriptor) Object.defineProperty(derived, key, { ...descriptor, configurable: true });
  }
  for (const [key, value] of Object.entries(overrides)) {
    Object.defineProperty(derived, key, { value, writable: true, enumerable: true, configurable: true });
  }
  return derived;
}

function styleContext(context, command) {
  const text = String(context.text || '').trim();
  if (!CHAT_STYLE_COMMANDS.has(command) || isToolMode(command, text)) return context;
  const styledText = `${text}\n\n${STYLE_SUFFIX}`;
  const legacy = context.__legacyEnv && typeof context.__legacyEnv === 'object'
    ? deriveLegacyEnv(context.__legacyEnv, { text: styledText, q: styledText })
    : context.__legacyEnv;
  const args = Array.isArray(context.args) && context.args.length
    ? [...context.args.slice(0, -1), `${context.args.at(-1)}\n\n${STYLE_SUFFIX}`]
    : context.args;
  return { ...context, text: styledText, args, ...(legacy ? { __legacyEnv: legacy } : {}) };
}

export function withAIImageSupport(plugin) {
  if (!plugin || typeof plugin !== 'object' || typeof plugin.execute !== 'function') {
    throw new TypeError('Plugin AI harus menyediakan execute(context).');
  }
  const originalExecute = plugin.execute;
  return {
    ...plugin,
    async execute(context = {}) {
      const command = String(context.command || plugin.commands?.[0] || '').trim().toLowerCase();
      if (AI_VISION_COMMANDS.has(command) && await handleAIImageCommand(command, context)) return true;
      return (await originalExecute(styleContext(context, command))) === true;
    }
  };
}

export default withAIImageSupport;
