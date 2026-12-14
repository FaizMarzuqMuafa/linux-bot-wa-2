import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN_DIR = path.join(ROOT, 'plugins');
const OUT = path.join(ROOT, 'library', 'database', 'command-directory.json');

export const CATEGORY_LABELS = {
  system: ['⚙️', 'Sistem'], admin: ['🛡️', 'Admin'], ai: ['🤖', 'AI & Chat'], ajaib: ['✨', 'Ajaib'], anime: ['🎌', 'Anime'],
  bypass: ['🔓', 'Bypass'], cewerandom: ['📸', 'Random Pic'], channel: ['📢', 'Channel'], converter: ['🔄', 'Converter'],
  downloader: ['⬇️', 'Downloader'], dunia: ['🌏', 'Dunia'], economy: ['💰', 'Ekonomi'], education: ['🧠', 'Tebak & Kuis'],
  ekstra: ['🧰', 'Ekstra'], fun: ['🎭', 'Fun'], game: ['🎮', 'Game'], group: ['👥', 'Grup'], image: ['🖼️', 'Gambar'],
  islamic: ['🕌', 'Islami'], kreasi: ['🎨', 'Kreasi'], live: ['🌐', 'Live'], main: ['📌', 'Utama & Menu'], maker: ['🧩', 'Maker'],
  media: ['🎞️', 'Media'], misc: ['🧷', 'Lainnya'], music: ['🎵', 'Musik'], news: ['📰', 'Berita'], notif: ['🔔', 'Notifikasi'],
  owner: ['👑', 'Owner'], panel: ['🖥️', 'Panel'], praktis: ['🧮', 'Praktis'], premium: ['💎', 'Premium'], quotes: ['💬', 'Quotes'],
  relationship: ['💞', 'Relationship'], rpg: ['⚔️', 'RPG'], saluran: ['📣', 'Saluran'], search: ['🔎', 'Pencarian'],
  stalk: ['🕵️', 'Stalk'], sticker: ['🧩', 'Stiker'], store: ['🛒', 'Store'], text: ['✍️', 'Teks'], tools: ['🛠️', 'Tools'],
  utilities: ['🧰', 'Utilitas'], web: ['🌍', 'Web'], root: ['📦', 'Lain-lain']
};

function walk(dir, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walk(path.join(dir, entry.name), rel));
    else if (entry.name.endsWith('.js')) out.push(rel);
  }
  return out;
}

function commandsOf(file) {
  const text = fs.readFileSync(path.join(PLUGIN_DIR, file), 'utf8');
  const found = [];
  for (const match of text.matchAll(/\bcommands?\s*:\s*\[([^\]]*)\]/g)) {
    for (const item of match[1].matchAll(/["'`]([^"'`\n]+)["'`]/g)) found.push(item[1].trim().toLowerCase());
  }
  return found.filter(name => name && !name.startsWith('legacy-') && !/\s/.test(name));
}

export function buildDirectory() {
  let priority = [];
  try { priority = JSON.parse(fs.readFileSync(path.join(ROOT, 'library', 'plugin-priority.json'), 'utf8')).priorityPlugins || []; } catch {}
  const files = walk(PLUGIN_DIR).filter(f => f !== 'xeryuu-command-engine.js').sort();
  const prioritySet = new Set(priority);
  const order = [
    ...priority.filter(f => files.includes(f)),
    ...files.filter(f => !prioritySet.has(f) && !f.includes('/')),
    ...files.filter(f => !prioritySet.has(f) && f.includes('/'))
  ];
  const owner = new Map();
  for (const file of order) {
    for (const name of commandsOf(file)) if (!owner.has(name)) owner.set(name, file);
  }
  const categories = {};
  for (const [name, file] of owner) {
    const key = file.includes('/') ? file.split('/')[0] : 'root';
    (categories[key] ||= []).push(name);
  }
  const result = { generatedAt: new Date().toISOString(), total: owner.size, categories: {} };
  for (const key of Object.keys(categories).sort()) {
    const [emoji, label] = CATEGORY_LABELS[key] || ['📁', key];
    result.categories[key] = { emoji, label, commands: categories[key].sort((a, b) => a.localeCompare(b, 'id')) };
  }
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = buildDirectory();
  fs.writeFileSync(OUT, JSON.stringify(dir, null, 1));
  console.log(`[DIRECTORY] ${dir.total} command dalam ${Object.keys(dir.categories).length} kategori → ${path.relative(ROOT, OUT)}`);
  for (const [key, cat] of Object.entries(dir.categories)) console.log(`  ${cat.emoji} ${cat.label.padEnd(16)} ${cat.commands.length}`);
}
