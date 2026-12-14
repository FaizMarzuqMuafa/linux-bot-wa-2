import crypto from 'node:crypto';
import hdService from '../../library/hd.js';

const SESSION_TTL_MS = 10 * 60 * 1000;
const SESSION_MAX = 100;
const sessions = new Map();

function pruneSessions() {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(token);
  }
  while (sessions.size >= SESSION_MAX) sessions.delete(sessions.keys().next().value);
}

function createSession({ sender, chat, target, kind }) {
  pruneSessions();
  const token = crypto.randomBytes(6).toString('hex');
  sessions.set(token, { sender, chat, target, kind, busy: false, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function findMedia(m) {
  for (const candidate of [m?.quoted, m]) {
    if (!candidate) continue;
    const mime = String((candidate.msg || candidate).mimetype || '');
    if (mime.startsWith('image/')) return { target: candidate, kind: 'image' };
    if (mime.startsWith('video/')) return { target: candidate, kind: 'video' };
  }
  return null;
}

async function processMedia({ conn, m, reply, target, kind, scale }) {
  const label = kind === 'video' ? 'video' : 'foto';
  await reply(`⏳ Memproses ${label} ke HD ${scale}x...${kind === 'video' ? '\nVideo bisa butuh beberapa menit, tunggu ya.' : ''}`);

  const buffer = await target.download();
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error(`Gagal mengunduh ${label} dari pesan.`);

  if (kind === 'video') {
    const result = await hdService.enhanceVideo(buffer, '1080', { scale });
    await conn.sendMessage(m.chat, {
      video: result.buffer,
      mimetype: 'video/mp4',
      caption: `✨ HD ${scale}x selesai (${result.resolution}p)\nEngine: ${result.provider}`
    }, { quoted: m });
    return;
  }

  const result = await hdService.enhanceImage(buffer, scale);
  await conn.sendMessage(m.chat, {
    document: result.buffer,
    mimetype: result.mimetype || 'image/png',
    fileName: `Xeryuu-HD-${result.scale}x-${result.width}x${result.height}.${result.ext || 'png'}`,
    caption: `✨ HD ${result.scale}x selesai (${result.source?.width}x${result.source?.height} → ${result.width}x${result.height})\nEngine: ${result.provider}`
  }, { quoted: m });
}

export default {
  name: 'hd',
  commands: ['hd'],
  async execute(context = {}) {
    const { conn, m } = context;
    const reply = context.replyV1 || context.reply;
    const prefix = context.prefix || '.';
    const legacy = context.__legacyEnv || {};
    const [first = '', second = ''] = Array.isArray(context.args) ? context.args : [];
    const scaleMatch = /^([24])x?$/i.exec(first);
    const scale = scaleMatch ? Number(scaleMatch[1]) : null;

    try {
      if (scale && /^[0-9a-f]{12}$/i.test(second)) {
        pruneSessions();
        const session = sessions.get(second.toLowerCase());
        if (!session) {
          await reply(`⌛ Pilihan HD sudah kedaluwarsa. Kirim ulang ${prefix}hd sambil reply foto/video.`);
          return true;
        }
        if (session.sender !== m.sender || session.chat !== m.chat) {
          await reply(`⛔ Tombol ini dibuat oleh pengguna lain. Reply foto/video sendiri lalu ketik ${prefix}hd.`);
          return true;
        }
        if (session.busy) {
          await reply('⏳ Media ini masih diproses, tunggu sampai selesai.');
          return true;
        }
        session.busy = true;
        try {
          await processMedia({ conn, m, reply, target: session.target, kind: session.kind, scale });
        } finally {
          session.busy = false;
        }
        return true;
      }

      const media = findMedia(m);
      if (!media) {
        await reply([
          `📸 Reply atau kirim foto/video dengan caption *${prefix}hd*`,
          `Langsung pilih skala: *${prefix}hd 2* atau *${prefix}hd 4*`
        ].join('\n'));
        return true;
      }

      if (first && !scale) {
        await reply(`❌ Skala cuma bisa 2 atau 4. Contoh: ${prefix}hd 2`);
        return true;
      }

      if (scale) {
        await processMedia({ conn, m, reply, target: media.target, kind: media.kind, scale });
        return true;
      }

      const token = createSession({ sender: m.sender, chat: m.chat, target: media.target, kind: media.kind });
      const label = media.kind === 'video' ? 'video' : 'foto';
      const text = [
        `✨ *HD ${label.toUpperCase()}*`,
        '',
        `Pilih seberapa besar resolusi ${label} mau dinaikkan:`,
        '• 2x — lebih cepat, hasil aman',
        '• 4x — paling tajam, proses lebih lama',
        '',
        '⏳ Pilihan aktif selama 10 menit.'
      ].join('\n');
      const fallbackText = `${text}\n\nTombol tidak muncul? Ketik manual:\n${prefix}hd 2\n${prefix}hd 4`;

      if (typeof legacy.sendWaQuickReplyMenu === 'function') {
        await legacy.sendWaQuickReplyMenu({
          text,
          footer: 'Xeryuu-MD V18 × Sendrich • HD',
          useDefaultImage: false,
          buttons: [
            { title: '✨ HD 2x', id: `${prefix}hd 2 ${token}` },
            { title: '🔥 HD 4x', id: `${prefix}hd 4 ${token}` }
          ],
          fallbackText
        });
      } else {
        await reply(fallbackText);
      }
    } catch (error) {
      console.error('[HD]', error?.stack || error);
      await reply(`❌ Gagal memproses HD: ${String(error?.message || error).slice(0, 200)}`);
    }
    return true;
  }
};
