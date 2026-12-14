import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antipromosi":
{
    if (!m.isGroup) {
        return replyV1(mess.group)
    }

    if (!isAdmins && !isCreator) {
        return replyV1(mess.admin)
    }

    const option = String(
        text || ''
    )
        .trim()
        .toLowerCase()

    if (
        !['on', 'off'].includes(option)
    ) {
        return replyV1(
\`🛡️ ANTI PROMOSI

Fitur ini mendeteksi:
• Link grup WhatsApp
• Link WhatsApp
• Link Shopee
• Link Tokopedia
• Link Lazada
• Link Blibli
• Link Bukalapak
• Link TikTok Shop
• Shortlink promosi
• Link yang mengandung indikasi promosi

Gunakan:

\${prefix}antipromosi on
\${prefix}antipromosi off\`
        )
    }

    if (!global.db.chats) {
        global.db.chats = {}
    }

    if (!global.db.chats[m.chat]) {
        global.db.chats[m.chat] = {}
    }

    global.db.chats[m.chat].antipromosi =
        option === 'on'

    if (option === 'off') {
        clearGroupChallenges(m.chat)
    }

    return replyV1(
        option === 'on'
            ? \`🛡️ ANTI PROMOSI AKTIF

✅ Anti-Promosi berhasil diaktifkan.

Jika ada anggota mengirim link promosi:
1. Pesan akan dideteksi.
2. Bot memberikan soal matematika.
3. Pengirim harus menjawab dalam 45 detik.
4. Gagal verifikasi akan menandai akun sebagai mencurigakan dan mentag seluruh admin.

⚠️ Bot harus menjadi admin agar dapat menghapus pesan.\`
            : \`🛡️ ANTI PROMOSI NONAKTIF

❌ Anti-Promosi berhasil dinonaktifkan.\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antipromosi",
  commands: ["antipromosi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
