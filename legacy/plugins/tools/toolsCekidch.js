
// .cekidch <link saluran> — info saluran + tombol salin ID + tanggal pembuatan saluran.

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const textOf = value => (value && typeof value === 'object' ? value.text ?? '' : value ?? '');

// creation_time dari WhatsApp berupa detik (kadang milidetik / string). Kembalikan ms atau 0.
function toMillis(raw) {
    const number = Number(typeof raw === 'object' && raw !== null ? raw.low ?? raw.toString?.() : raw);
    if (!Number.isFinite(number) || number <= 0) return 0;
    return number < 1e12 ? number * 1000 : number;
}

function formatDateWib(ms) {
    // Geser +7 jam lalu baca sebagai UTC supaya selalu WIB, apa pun zona server.
    const d = new Date(ms + 7 * 3600 * 1000);
    const pad = n => String(n).padStart(2, '0');
    return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} • ${pad(d.getUTCHours())}.${pad(d.getUTCMinutes())} WIB`;
}

function formatAge(ms) {
    const diff = Date.now() - ms;
    if (diff < 0) return '';
    const days = Math.floor(diff / 86400000);
    if (days < 1) return 'hari ini';
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    const rest = days - years * 365 - months * 30;
    const parts = [];
    if (years) parts.push(`${years} tahun`);
    if (months) parts.push(`${months} bulan`);
    if (!years && rest) parts.push(`${rest} hari`);
    return `${parts.join(' ')} lalu`;
}

function buildInfoText(result, inviteCode) {
    const createdMs = toMillis(result.creation_time ?? result.thread_metadata?.creation_time ?? result.creationTime);
    const verified = /verified/i.test(String(result.verification || result.thread_metadata?.verification || ''));
    const subs = result.subscribers ?? result.thread_metadata?.subscribers_count;
    const state = String(result.state?.type ?? result.state ?? '').trim();
    const name = String(textOf(result.name) || textOf(result.thread_metadata?.name) || textOf(result.subject) || '-');
    const desc = String(textOf(result.description) || textOf(result.thread_metadata?.description) || '').trim();

    const lines = [
        '✨ *INFO SALURAN*',
        '',
        `📛 *Nama:* ${name}`,
        `🆔 *ID:* ${result.id}`,
        `👥 *Pengikut:* ${subs === undefined || subs === null ? '-' : Number(subs).toLocaleString('id-ID')}`,
        `✅ *Verifikasi:* ${verified ? 'Terverifikasi' : 'Belum'}`
    ];
    if (state) lines.push(`📡 *Status:* ${state}`);
    lines.push(createdMs
        ? `📅 *Dibuat:* ${formatDateWib(createdMs)}${formatAge(createdMs) ? `\n⏳ *Usia saluran:* ${formatAge(createdMs)}` : ''}`
        : '📅 *Dibuat:* tidak tersedia dari WhatsApp');
    lines.push(`🔗 *Link:* https://whatsapp.com/channel/${inviteCode}`);
    if (desc) lines.push('', `📝 ${desc.slice(0, 300)}${desc.length > 300 ? '…' : ''}`);
    return lines.join('\n');
}

async function sendWithCopyButton(client, m, text, channelId, inviteCode) {
    const ns = await import('@whiskeysockets/baileys');
    const pick = key => ns[key] ?? ns.default?.[key];
    const proto = pick('proto');
    const generateWAMessageFromContent = pick('generateWAMessageFromContent');
    if (!proto || typeof generateWAMessageFromContent !== 'function' || typeof client.relayMessage !== 'function') {
        throw new Error('Baileys tidak mendukung pesan interaktif.');
    }
    const buttons = [
        { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: '📋 Salin ID Saluran', id: 'copy_channel_id', copy_code: String(channelId) }) },
        { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '🔗 Buka Saluran', url: `https://whatsapp.com/channel/${inviteCode}`, merchant_url: `https://whatsapp.com/channel/${inviteCode}` }) }
    ];
    const waMessage = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
            message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                    body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
                    footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-MD • Cek ID Saluran' }),
                    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons, messageParamsJson: '{}' })
                })
            }
        }
    }, { userJid: client.user?.id, quoted: m });
    await client.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id });
}

const handler = async (m, { text, sock, conn }) => {
    const client = sock || conn || global.conn;
    const input = String(text || '').trim();
    if (!input) return m.reply('🍌 Harap masukkan link saluran WhatsApp!\n\nContoh: .cekidch https://whatsapp.com/channel/xxxxx');

    const match = input.match(/(?:https?:\/\/)?(?:www\.)?whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i);
    if (!match) return m.reply('Link tautan tidak valid! Contoh: https://whatsapp.com/channel/xxxxx');
    if (!client || typeof client.newsletterMetadata !== 'function') {
        return m.reply('❌ Koneksi WhatsApp belum menyediakan fungsi metadata saluran.');
    }

    let result;
    try {
        result = await client.newsletterMetadata('invite', match[1]);
    } catch (error) {
        console.error('[CEKIDCH ERROR]', error?.stack || error?.message || error);
        return m.reply('❌ Gagal mengambil metadata saluran. Pastikan link undangan masih aktif.');
    }
    if (!result?.id) return m.reply('❌ Metadata saluran tidak ditemukan. Pastikan link undangan masih valid.');

    const info = buildInfoText(result, match[1]);
    try {
        await sendWithCopyButton(client, m, info, result.id, match[1]);
    } catch (error) {
        console.error('[CEKIDCH BUTTON]', error?.message || error);
        // Fallback: teks biasa, ID tetap bisa disalin manual.
        return m.reply(`${info}\n\n_Tombol salin tidak tersedia; tahan teks ID di atas untuk menyalin._`);
    }
};

handler.help = ['cekidch'];
handler.tags = ['tools'];
handler.command = ['cekidch', 'idch'];
export default handler;
