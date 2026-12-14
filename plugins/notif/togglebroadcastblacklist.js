import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "togglebroadcastblacklist":
{
    if (!isCreator) return replyV1(mess.owner)
    const page = Math.max(1, Number.parseInt(args[0] || '1', 10) || 1)
    const groupJid = String(args[1] || '').trim()
    if (!groupJid.endsWith('@g.us')) {
        return sendXeryuuImageReply(\`Format: \${prefix}broadcastblacklisttoggle <halaman> <id-grup>\\nBuka daftar dengan \${prefix}blacklistbroadcast.\`)
    }
    try {
        if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}
        if (!global.db.groups[groupJid] || typeof global.db.groups[groupJid] !== 'object') global.db.groups[groupJid] = {}

        const cachedMeta = broadcastGroupCache?.[groupJid]
        const groupName = String(cachedMeta?.subject || cachedMeta?.name || global.db.groups[groupJid]?.subject || global.db.chats?.[groupJid]?.subject || groupJid)
            .replace(/[\\r\\n]+/g, ' ').trim()
        const wasBlocked = persistentGroupSettings.isGroupBlacklisted(groupJid, 'blacklistjpm', global.db)
        const nowBlocked = !wasBlocked
        global.db.groups[groupJid].blacklistjpm = nowBlocked
        if (global.db.chats?.[groupJid] && typeof global.db.chats[groupJid] === 'object') {
            global.db.chats[groupJid].blacklistjpm = nowBlocked
        }
        persistentGroupSettings.setGroupBlacklist(groupJid, 'blacklistjpm', nowBlocked, { db: global.db, subject: groupName })
        saveDB(global.db)
        const notice =
            \`\${nowBlocked ? '🚫 BLACKLIST DIAKTIFKAN' : '✅ BLACKLIST DINONAKTIFKAN'}\\n\` +
            \`Grup: \${groupName}\\n\` +
            \`Status: \${nowBlocked ? 'Broadcast akan dilewati' : 'Grup boleh menerima broadcast'}\`
        try {
            return await sendBlacklistBroadcastMenu(page, notice)
        } catch (menuError) {
            console.warn('[BROADCAST BLACKLIST] Status tersimpan, tetapi refresh daftar gagal:', menuError?.message || menuError)
            return sendXeryuuImageReply(\`\${notice}\\n\\n✅ Status blacklist berhasil disimpan. Daftar grup sedang dibatasi WhatsApp; coba buka \${prefix}blacklistbroadcast lagi sekitar 1 menit.\`)
        }
    } catch (error) {
        console.error('[BROADCAST BLACKLIST TOGGLE]', error?.stack || error)
        return sendXeryuuImageReply(\`❌ Gagal mengubah blacklist: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:togglebroadcastblacklist",
  commands: ["togglebroadcastblacklist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
