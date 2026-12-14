import { addPremiumUser } from './premiumUsers.js';
import { parseDuration, splitTargetAndDuration, formatRemaining, formatExpiryDate } from './premiumExpiry.js';

export async function runAddPremium(context = {}, logTag = 'ADDPREM') {
  const reply = context.replyV1 || context.reply;
  const send = async text => { if (typeof reply === 'function') await reply(text); };
  const prefix = context.prefix || '.';

  if (!context.isCreator) {
    await send('⛔ Perintah ini khusus owner bot.');
    return true;
  }

  const { target, durationText } = splitTargetAndDuration(context.text);
  let durationMs = null;
  if (durationText) {
    durationMs = parseDuration(durationText);
    if (!durationMs) {
      await send([
        '❌ Format waktu tidak valid.',
        '',
        'd = detik, m = menit, j = jam, h = hari',
        `Contoh: ${prefix}addprem 62812345678 | 2h`,
        `Gabungan boleh: ${prefix}addprem 62812345678 | 1h12j`
      ].join('\n'));
      return true;
    }
  }

  try {
    const legacy = context.__legacyEnv || {};
    const result = await addPremiumUser({
      conn: context.conn,
      message: context.m,
      mentionedJids: context.m?.mentionedJid,
      quoted: context.m?.quoted,
      input: target,
      premiumList: legacy.premium,
      ownerJids: [globalThis.owner, legacy.owner, ...(Array.isArray(legacy.owners) ? legacy.owners : [])],
      botJids: [legacy.botNumber, context.conn?.user?.id, context.conn?.user?.lid],
      metadata: legacy.groupMetadata || legacy.metadata,
      durationMs
    });

    const until = result.expiresAt ? `\nBerakhir: ${formatExpiryDate(result.expiresAt)}` : '';
    const messages = {
      invalid: '❌ Targetnya belum kebaca. Tag user, reply pesannya, atau masukin nomor lengkap (7–15 digit).',
      bot: '⚠️ Akun bot tidak bisa ditambahkan sebagai premium.',
      exists: 'ℹ️ User itu sudah terdaftar sebagai premium permanen.',
      permanent: `ℹ️ User itu sudah premium permanen, jadi tidak diberi batas waktu.\nHapus dulu premiumnya kalau mau diganti jadi premium berwaktu.`,
      upgraded: `✅ Batas waktu dihapus, user ini sekarang premium permanen.\nJID: ${result.primary}`,
      extended: `✅ Premium diperpanjang ${durationMs ? formatRemaining(durationMs) : ''}.${until}\nJID: ${result.primary}`,
      added: durationMs
        ? `✅ Premium ditambahkan selama ${formatRemaining(durationMs)}.${until}\nJID: ${result.primary}`
        : `✅ Premium permanen berhasil ditambahkan.\nJID: ${result.primary}`
    };
    await send(messages[result.status] || '❌ Gagal memproses premium.');
  } catch (error) {
    console.error(`[${logTag}]`, error?.stack || error);
    await send(`❌ Gagal menyimpan premium: ${String(error?.message || error).slice(0, 180)}`);
  }
  return true;
}

export default { runAddPremium };
