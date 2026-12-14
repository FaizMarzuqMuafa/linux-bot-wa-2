import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDirectory } from '../../scripts/build-command-directory.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FILE = path.join(ROOT, 'library', 'database', 'command-directory.json');
const PAGE_SIZE = 60;
const PER_LINE = 3;

let cache = null;
function directory() {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    cache = buildDirectory();
  }
  return cache;
}

function findCategory(dir, input) {
  const q = String(input || '').toLowerCase().trim();
  if (!q) return null;
  const entries = Object.entries(dir.categories);
  return entries.find(([key, c]) => key === q || c.label.toLowerCase() === q)
    || entries.find(([key, c]) => key.includes(q) || c.label.toLowerCase().includes(q))
    || null;
}

function overview(dir, prefix) {
  const lines = ['╭──「 📚 *DAFTAR FITUR* 」', '│', `│ Total *${dir.total.toLocaleString('id-ID')}* command · ${Object.keys(dir.categories).length} kategori`, '│'];
  for (const [key, c] of Object.entries(dir.categories)) {
    lines.push(`│ ${c.emoji} ${c.label} — ${c.commands.length}  ▸ ${prefix}daftarfitur ${key.replace(/^_/, '')}`);
  }
  lines.push('│', '├─ 🔎 Cari command: ' + prefix + 'carifitur <kata>', `╰─ 🛠️ Sisa limit tools: ${prefix}limittools`);
  return lines.join('\n');
}

function categoryPage(key, cat, page, prefix) {
  const pages = Math.max(1, Math.ceil(cat.commands.length / PAGE_SIZE));
  const p = Math.min(Math.max(1, page), pages);
  const slice = cat.commands.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
  const rows = [];
  for (let i = 0; i < slice.length; i += PER_LINE) rows.push('│ ' + slice.slice(i, i + PER_LINE).map(c => `${prefix}${c}`).join('   '));
  return [
    `╭──「 ${cat.emoji} *${cat.label.toUpperCase()}* 」`,
    '│',
    `│ ${cat.commands.length} command · halaman ${p}/${pages}`,
    '│',
    ...rows,
    '│',
    p < pages ? `├─ Halaman berikutnya: ${prefix}daftarfitur ${key} ${p + 1}` : '├─ Itu semua command di kategori ini',
    `╰─ Semua kategori: ${prefix}daftarfitur`
  ].join('\n');
}

export default {
  name: 'main:daftarfitur',
  commands: ["daftarfitur", "carifitur", "cariperintah"],
  async execute(ctx = {}) {
    const reply = ctx.replyV1 || ctx.reply;
    if (typeof reply !== 'function') return true;
    const prefix = ctx.prefix || '.';
    const dir = directory();
    const args = Array.isArray(ctx.args) ? ctx.args : [];
    const command = String(ctx.command || '').toLowerCase();

    if (command === 'carifitur' || command === 'cariperintah') {
      const q = args.join(' ').toLowerCase().trim();
      if (!q) { await reply(`Contoh: *${prefix}carifitur sticker*`); return true; }
      const hits = [];
      for (const [key, c] of Object.entries(dir.categories)) {
        for (const name of c.commands) if (name.includes(q)) hits.push({ name, c });
      }
      if (!hits.length) { await reply(`🔎 Tidak ada command yang mengandung "${q}".`); return true; }
      const shown = hits.slice(0, 40);
      const lines = shown.map(h => `│ ${h.c.emoji} ${prefix}${h.name}  _(${h.c.label})_`);
      await reply(['╭──「 🔎 *HASIL PENCARIAN* 」', '│', `│ "${q}" · ${hits.length} command${hits.length > shown.length ? ` (tampil ${shown.length})` : ''}`, '│', ...lines, '╰─ Persempit dengan kata yang lebih spesifik'].join('\n'));
      return true;
    }

    if (!args.length) { await reply(overview(dir, prefix)); return true; }
    const found = findCategory(dir, args[0]);
    if (!found) {
      await reply(`❌ Kategori "${args[0]}" tidak ditemukan.\n\n${overview(dir, prefix)}`);
      return true;
    }
    await reply(categoryPage(found[0], found[1], Number(args[1]) || 1, prefix));
    return true;
  }
};
