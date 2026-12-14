import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "blacklist":
{
    if (!m.isGroup)
        return replyV1(mess.group)

    if (!isAdmins && !isCreator)
        return replyV1(mess.admin)

    if (!global.db.blacklist)
        global.db.blacklist = {}

    const number = String(text || '').replace(/\\D/g, '')

    if (!number) {
        return replyV1(
            \`❌ Nomor tidak valid!\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}blacklist 628312345678\`
        )
    }

    const target = \`\${number}@s.whatsapp.net\`

    const botJid = String(conn.user?.id || '')
        .replace(/:\\d+(?=@)/, '')

    if (target === botJid) {
        return replyV1('❌ Tidak bisa memasukkan bot sendiri ke blacklist.')
    }

    if (global.db.blacklist[target]) {
        return replyV1(
            \`⚠️ @\${number} sudah ada di blacklist.\`,
            { mentions: [target] }
        )
    }

    global.db.blacklist[target] = {
        addedBy: m.sender,
        addedAt: Date.now(),
        reason: 'Ditambahkan menggunakan command blacklist'
    }

    return replyV1(
        \`🚫 BLACKLIST BERHASIL\\n\\n\` +
        \`👤 Nomor: @\${number}\\n\` +
        \`📌 Status: Masuk blacklist\\n\\n\` +
        \`Jika user tersebut berada atau masuk ke grup yang dimasuki bot, \` +
        \`bot akan mencoba mengeluarkannya secara otomatis.\`,
        { mentions: [target] }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:blacklist",
  commands: ["blacklist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
