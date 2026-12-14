import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antibot":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)

    if (!global.db.groups) global.db.groups = {}
    const group = global.db.groups[m.chat] ||= {}
    if (!Number.isFinite(Number(group.antibotTimeout)) || Number(group.antibotTimeout) < 15) {
        group.antibotTimeout = 60
    }

    const [option = 'status', value] = String(text || '').trim().toLowerCase().split(/\\s+/)
    if (!['on', 'off', 'status', 'timeout', 'verify', 'challenge'].includes(option)) {
        return replyV1(
            \`╭━━〔 🛡️ ANTI-BOT VERIFIKASI 〕━━╮\\n\` +
            \`│ Status  : \${group.antibot === true ? 'AKTIF' : 'NONAKTIF'}\\n\` +
            \`│ Timeout : \${Number(group.antibotTimeout)} detik\\n\` +
            \`╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
            \`• \${prefix}antibot on — aktifkan captcha anggota baru\\n\` +
            \`• \${prefix}antibot off — matikan verifikasi\\n\` +
            \`• \${prefix}antibot status — cek pengaturan\\n\` +
            \`• \${prefix}antibot timeout 60 — atur waktu (15–300 detik)\\n\` +
            \`• \${prefix}antibot verify @anggota — mulai verifikasi manual\`
        )
    }

    if (option === 'verify' || option === 'challenge') {
        const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || ''
        if (!targetJid) return replyV1(\`Tag atau reply anggota yang ingin diverifikasi. Contoh: \${prefix}antibot verify @628xxxx\`)
        try {
            const started = await antiBotService.startChallenge(conn, m.chat, targetJid, {
                timeoutMs: Number(group.antibotTimeout || 60) * 1000,
                metadata: m.metadata
            })
            let targetName = 'anggota yang dipilih';
            try { targetName = await conn.getName(targetJid) || targetName; } catch {}
            return replyV1(started
                ? \`🛡️ Tantangan verifikasi dikirim kepada \${String(targetName).replace(/[\\r\\n\`]/g, ' ').slice(0, 80)}.\`
                : '⚠️ Tantangan tidak dapat dimulai. Pastikan anggota masih berada di grup dan bukan admin grup.'
            )
        } catch (error) {
            console.error('[ANTIBOT MANUAL VERIFY]', error?.stack || error)
            return replyV1('❌ Gagal memulai verifikasi. Coba lagi setelah memastikan koneksi bot stabil.')
        }
    }

    if (option === 'timeout') {
        const seconds = Number(value)
        if (!Number.isInteger(seconds) || seconds < 15 || seconds > 300) {
            return replyV1(\`Masukkan batas waktu 15–300 detik. Contoh: \${prefix}antibot timeout 60\`)
        }
        group.antibotTimeout = seconds
        return replyV1(\`⏱️ Batas waktu verifikasi anggota baru diatur menjadi \${seconds} detik.\`)
    }

    if (option === 'status') {
        return replyV1(
            \`╭━━〔 🛡️ STATUS ANTI-BOT 〕━━╮\\n\` +
            \`│ Status  : \${group.antibot === true ? '🟢 AKTIF' : '🔴 NONAKTIF'}\\n\` +
            \`│ Timeout : \${Number(group.antibotTimeout)} detik\\n\` +
            \`╰━━━━━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
            \`Anggota baru akan menerima soal hitungan melalui gambar.\\n\` +
            \`Bot harus menjadi admin agar dapat mengeluarkan anggota yang tidak menjawab.\`
        )
    }

    group.antibot = option === 'on'
    if (!group.antibot) antiBotService.clearGroupChallenges(m.chat)

    return replyV1(option === 'on'
        ? \`🛡️ ANTI-BOT DIAKTIFKAN\\n\\nAnggota baru akan diminta menjawab soal pada gambar dalam \${Number(group.antibotTimeout)} detik. Jika waktunya habis, bot akan mengeluarkannya bila bot memiliki hak admin.\`
        : '🛡️ ANTI-BOT DINONAKTIFKAN\\n\\nTantangan verifikasi yang masih berjalan telah dibatalkan.'
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antibot",
  commands: ["antibot"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
