import { lookupGameNickname } from '../../library/gameIdValidator.js';

function getReply(context) {
  if (typeof context?.replyV1 === 'function') return context.replyV1;
  if (typeof context?.reply === 'function') return context.reply;
  if (typeof context?.conn?.sendMessage === 'function' && context?.m?.chat) {
    return text => context.conn.sendMessage(context.m.chat, { text: String(text) }, { quoted: context.m });
  }
  return null;
}

function helpText(prefix) {
  return [
    '🎮 *VALIDASI ID GAME*',
    '',
    `Format: ${prefix}cekidgame <game> <ID> [zone/server]`,
    `Contoh ML: ${prefix}cekidgame ml 1264042367 15139`,
    `Contoh FF: ${prefix}cekidgame ff 1234567890`,
    '',
    'Game: ml, ff, gi, hi, hsr, la, ld, mcgg, pb, pgr, sm, sus, valo, zzz, aov, cod',
    'Khusus ML wajib mengisi User ID dan Zone ID.',
    'Bot hanya menyatakan valid jika provider mengembalikan success=true dan nickname.'
  ].join('\n');
}

async function verify(reply, game, id, server = '') {
  try {
    const result = await lookupGameNickname(game, id, server);
    const lines = [
      '✅ *AKUN GAME DITEMUKAN*',
      '',
      `🎮 Game: ${result.game}`,
      `🆔 ID: ${result.id}`,
    ];
    if (result.server) lines.push(`🌐 Zone/Server: ${result.server}`);
    lines.push(
      `👤 Nickname: *${result.nickname}*`,
      '🔎 Status: Valid menurut hasil lookup provider'
    );
    if (result.regionNote) lines.push(`📍 Cakupan provider: ${result.regionNote}`);
    lines.push(
      '',
      'Sumber: Isan Nickname API, layanan pihak ketiga yang mendokumentasikan lookup berbasis Codashop; bukan API resmi publisher.',
      'Pastikan nickname cocok dengan akun tujuan sebelum melakukan top-up.'
    );
    await reply(lines.join('\n'));
  } catch (error) {
    if (error?.code === 'NOT_FOUND') {
      await reply(`❌ *AKUN TIDAK DITEMUKAN*\n\nGame: ${game}\nID: ${id}${server ? `\nZone/Server: ${server}` : ''}\n\nProvider tidak menemukan nickname untuk kombinasi tersebut.`);
      return;
    }
    if (error?.code === 'INVALID') {
      await reply(`⚠️ Format input tidak valid.\n${error.message}`);
      return;
    }
    await reply(`⚠️ *BELUM BISA MEMVERIFIKASI ID*\n\n${error?.message || 'Provider sedang bermasalah.'}\n\nIni bukan berarti akun tidak ada. Jangan lanjutkan top-up sampai pengecekan berhasil.`);
  }
}

export default {
  name: 'game-id-check',
  commands: ['cekidgame', 'cekidff', 'cekidml'],
  async execute(context = {}) {
    const command = String(context.command || '').trim().toLowerCase();
    const prefix = String(context.prefix || '.');
    const reply = getReply(context);
    if (!reply) return false;

    const raw = String(context.text || (Array.isArray(context.args) ? context.args.join(' ') : '')).trim();
    if (command === 'cekidml') {
      const parts = raw.split(/[|\s:]+/).filter(Boolean);
      if (parts.length < 2) {
        await reply(`Format: ${prefix}cekidml <User ID> <Zone ID>\nContoh: ${prefix}cekidml 1264042367 15139`);
        return true;
      }
      await verify(reply, 'ml', parts[0], parts[1]);
      return true;
    }

    if (command === 'cekidff') {
      const id = raw.split(/\s+/).filter(Boolean)[0] || '';
      if (!id) {
        await reply(`Format: ${prefix}cekidff <Player ID>\nContoh: ${prefix}cekidff 1234567890`);
        return true;
      }
      await verify(reply, 'ff', id);
      return true;
    }

    const parts = raw.split(/\s+/).filter(Boolean);
    if (!parts.length || /^list$/i.test(parts[0])) {
      await reply(helpText(prefix));
      return true;
    }
    const game = parts[0];
    const id = parts[1] || '';
    const server = parts[2] || '';
    if (!id) {
      await reply(`Masukkan ID game. Contoh: ${prefix}cekidgame ml 1264042367 15139`);
      return true;
    }
    await verify(reply, game, id, server);
    return true;
  }
};
