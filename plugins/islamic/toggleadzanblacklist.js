import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "toggleadzanblacklist":
{
    if (!isCreator) return replyV1(mess.owner)
    const page = Math.max(1, Number.parseInt(args[0] || '1', 10) || 1)
    const groupJid = String(args[1] || '').trim()
    if (!groupJid.endsWith('@g.us')) {
        return sendXeryuuImageReply(\`Format: \${prefix}adzanblacklisttoggle <halaman> <id-grup>\\nBuka daftar dengan \${prefix}blacklistadzan.\`)
    }
    try {
        const groupResult = await getAdzanFilterGroupObject()
        const groups = groupResult.groupObject
        if (!Object.prototype.hasOwnProperty.call(groups || {}, groupJid)) {
            return sendAdzanBlacklistMenu(page, '⚠️ Grup tidak ditemukan pada daftar yang tersedia. Daftar telah dimuat ulang.')
        }
        if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}
        if (!global.db.groups[groupJid] || typeof global.db.groups[groupJid] !== 'object') global.db.groups[groupJid] = {}

        const groupName = String(groups[groupJid]?.subject || groups[groupJid]?.name || 'Grup tanpa nama')
            .replace(/[\\r\\n]+/g, ' ').trim()
        const wasBlocked = persistentGroupSettings.isGroupBlacklisted(groupJid, 'blacklistadzan', global.db)
        const nowBlocked = !wasBlocked
        global.db.groups[groupJid].blacklistadzan = nowBlocked
        if (global.db.chats?.[groupJid] && typeof global.db.chats[groupJid] === 'object') {
            global.db.chats[groupJid].blacklistadzan = nowBlocked
        }
        persistentGroupSettings.setGroupBlacklist(groupJid, 'blacklistadzan', nowBlocked, { db: global.db, subject: groupName })
        saveDB(global.db)
        const notice =
            \`\${nowBlocked ? '🚫 FILTER ADZAN DIAKTIFKAN' : '✅ FILTER ADZAN DINONAKTIFKAN'}\\n\` +
            \`Grup: \${groupName}\\n\` +
            \`Status: \${nowBlocked
                ? 'Audio/teks adzan tidak dikirim dan grup tidak ditutup otomatis saat jadwal sholat.'
                : 'Notifikasi adzan kembali diizinkan untuk grup ini.'}\`
        return await sendAdzanBlacklistMenu(page, notice)
    } catch (error) {
        console.error('[AUTO ADZAN BLACKLIST TOGGLE]', error?.stack || error)
        return sendXeryuuImageReply(\`❌ Gagal mengubah filter adzan: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:toggleadzanblacklist",
  commands: ["toggleadzanblacklist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
