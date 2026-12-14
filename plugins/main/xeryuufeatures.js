import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const REPORT_PATH = path.join(ROOT, 'library/database/XERYUU-FEATURES-INTEGRATION.json');
const OSINT_FIRST = ['cekosint', 'osint', 'telusur', 'phoneinfoga', 'ghunt', 'emailosint', 'ipinfo', 'iplookup', 'username', 'usernamecheck', 'usersearch'];
const TITLES = {
  ai: 'AI', ajaib: 'Ajaib', anime: 'Anime', dunia: 'Dunia', ekstra: 'Ekstra', fun: 'Fun',
  game: 'Game', group: 'Grup', kreasi: 'Kreasi', live: 'Live', spotifylive: 'SpotifyLive', rpglive: 'RPG Live', toolslive: 'ToolsLive', main: 'Utama', npc: 'NPC',
  owner: 'Owner', panel: 'Panel', praktis: 'Praktis', rpg: 'RPG', saluran: 'Saluran',
  sticker: 'Stiker', system: 'Sistem', tools: 'Tools & OSINT', unduh: 'Downloader'
};

const FOLDER_CATEGORY = {
  root: 'main', system: 'system', main: 'main', notif: 'system',
  admin: 'group', group: 'group',
  ai: 'ai', ajaib: 'ajaib', anime: 'anime',
  bypass: 'tools', search: 'tools', stalk: 'tools', tools: 'tools', web: 'tools',
  cewerandom: 'ekstra', ekstra: 'ekstra', media: 'ekstra', misc: 'ekstra',
  channel: 'saluran', saluran: 'saluran',
  converter: 'praktis', praktis: 'praktis', text: 'praktis', utilities: 'praktis',
  downloader: 'unduh', music: 'unduh',
  dunia: 'dunia', islamic: 'dunia', news: 'dunia',
  economy: 'game', education: 'game', game: 'game',
  fun: 'fun', quotes: 'fun', relationship: 'fun',
  image: 'kreasi', kreasi: 'kreasi', maker: 'kreasi',
  live: 'live', owner: 'owner', premium: 'owner',
  panel: 'panel', store: 'panel',
  rpg: 'rpg', sticker: 'sticker'
};

const EXTRA_COMMANDS = {
  game: ['tebakhitung', 'tebakibukota', 'tebakperibahasa', 'petunjuk', 'nyerah', 'skortebak'],
  ai: ['aicostum', 'blackboxai', 'asyntai'],
  group: ['cadmin2', 'createadmin2'],
  panel: ['panelsell'],
  tools: ['algolia', 'callandro', 'callios', 'codesnap', 'fakechapi', 'fakeff2', 'fakeffapi', 'fakeffduo', 'fakegcapi']
};
const PLUGIN_DIR = path.join(ROOT, 'plugins');
let derivedCache = null;
let derivedAt = 0;
function walkPlugins(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walkPlugins(path.join(dir, entry.name), rel));
    else if (entry.name.endsWith('.js')) out.push(rel);
  }
  return out;
}
function derivedCategories() {
  if (derivedCache && Date.now() - derivedAt < 5 * 60 * 1000) return derivedCache;
  const result = {};
  const seen = new Set();
  const add = (category, command) => {
    if (!command || seen.has(command)) return;
    seen.add(command);
    (result[category] ||= []).push(command);
  };
  try {
    for (const file of walkPlugins(PLUGIN_DIR).sort()) {
      if (file === 'xeryuu-command-engine.js') continue;
      let text = '';
      try { text = fs.readFileSync(path.join(PLUGIN_DIR, file), 'utf8'); } catch { continue; }

      const match = text.match(/\bcommands?\s*:\s*\[\s*["'`]([^"'`\n]+)["'`]/);
      if (!match) continue;
      const command = match[1].trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9_-]*$/.test(command) || command.startsWith('legacy-')) continue;
      const folder = file.includes('/') ? file.split('/')[0] : 'root';
      add(FOLDER_CATEGORY[folder] || 'ekstra', command);
    }
  } catch (error) {
    console.warn('[XERYUU FEATURES] Gagal memindai plugin:', error?.message || error);
  }
  for (const [category, commands] of Object.entries(EXTRA_COMMANDS)) for (const command of commands) add(category, command);
  derivedCache = result;
  derivedAt = Date.now();
  return result;
}
function readCategories() {
  let raw = {};
  try {
    const data = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
    if (data.featureMenuCategories && typeof data.featureMenuCategories === 'object') raw = data.featureMenuCategories;
  } catch {  }
  const result = {};
  const listed = new Set();
  for (const [key, items] of Object.entries(raw)) {
    const category = String(key).toLowerCase();
    const commands = [...new Set((Array.isArray(items) ? items : []).map(x => String(x).toLowerCase()).filter(Boolean))];
    result[category] = commands;
    commands.forEach(command => listed.add(command));
  }

  for (const [category, commands] of Object.entries(derivedCategories())) {
    for (const command of commands) {
      if (listed.has(command)) continue;
      listed.add(command);
      (result[category] ||= []).push(command);
    }
  }
  return result;
}
function sortCommands(category, commands) {
  const items = [...commands];
  if (category === 'tools') {
    const rank = new Map(OSINT_FIRST.map((command, i) => [command, i]));
    items.sort((a, b) => (rank.get(a) ?? 999) - (rank.get(b) ?? 999) || a.localeCompare(b, 'en'));
  } else items.sort((a, b) => a.localeCompare(b, 'en'));
  return items;
}
async function send(context, message) {
  const fn = context.replyV1 || context.reply;
  if (typeof fn === 'function') return fn(message);
  if (context.conn?.sendMessage && context.m?.chat) return context.conn.sendMessage(context.m.chat, { text: message }, { quoted: context.m });
}
function footer(category) {
  return category === 'tools'
    ? '\n\n> ᴄʀᴇᴀᴛᴇᴅ by XnalzNotDev'
    : '\n\n> ᴄʀᴇᴀᴛᴇᴅ by XnalzNotDev\n╚─═─═─═─═─═─═⪩';
}

export default {
  name: 'command:xeryuufeatures',
  commands: ['xeryuufeatures'],
  async execute(context = {}) {
    let categories;
    try { categories = readCategories(); }
    catch (error) {
      await send(context, `❌ Daftar fitur belum bisa dibaca: ${error.message}`);
      return true;
    }
    const input = String(context.text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!input.length) {
      const lines = Object.entries(categories).map(([key, commands]) => `• ${TITLES[key] || key} — ${commands.length} command utama`);
      const message = [
        '╔─═⪩ XERYUU FITUR TAMBAHAN',
        `Total entri command utama: ${Object.values(categories).reduce((sum, list) => sum + list.length, 0)}`,
        '',
        ...lines,
        '',
        'Gunakan: .xeryuufeatures <kategori>',
        'Contoh: .xeryuufeatures live',
        'Contoh: .xeryuufeatures tools',
        'Setiap kategori menampilkan seluruh command dalam satu daftar.'
      ].join('\n') + footer();
      await send(context, message);
      return true;
    }
    const asked = input[0] === 'osint' ? 'tools' : input[0];
    const aliases = { game: 'game', games: 'game', permainan: 'game', grup: 'group', kelompok: 'group', sticker: 'sticker', stiker: 'sticker', downloader: 'unduh', download: 'unduh', saluran: 'saluran', praktis: 'praktis', ai: 'ai', live: 'live', 'spotify-live': 'spotifylive', 'rpg-live': 'rpglive', 'tools-live': 'toolslive' };
    const category = aliases[asked] || asked;
    if (!Object.prototype.hasOwnProperty.call(categories, category)) {
      await send(context, `Kategori tidak ditemukan: ${asked}\nKetik .xeryuufeatures untuk melihat seluruh kategori.`);
      return true;
    }
    const all = sortCommands(category, categories[category]);
    const rows = all.map(command => `.${command}`);
    const heading = `╔═⪩ 𝐗𝐄𝐑𝐘𝐔𝐔 ${String(TITLES[category] || category).toUpperCase()}`;
    const message = [
      heading,
      `│ TOTAL: ${all.length} COMMAND`,
      '╟────────────────────',
      ...rows,
      '╚────────────────────',
      'Daftar kategori: .xeryuufeatures'
    ].join('\n') + footer(category);
    await send(context, message);
    return true;
  }
};
