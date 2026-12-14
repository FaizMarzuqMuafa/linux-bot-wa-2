import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antikudeta":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isCreator && !isAdmins) return replyV1(mess.owner)
    if (!isBotAdmins) return replyV1(mess.botAdmin)

    const status = (q || '').toLowerCase().trim()
    const cfg = antiKudetaService.ensure(m.chat)

    if (status === 'on') {
        try {
            const enabled = await antiKudetaService.enable(conn, m.chat)
            const count = enabled.protected.length
            return replyV1(
                \`🛡️ *ANTI KUDETA AKTIF*\\n\\n\` +
                \`✅ Protected admin: \${count}\\n\` +
                \`⛔ Pelaku yang pernah diblokir: \${enabled.kudetaActors.length}\\n\\n\` +
                \`Gunakan:\\n\` +
                \`• \${prefix}antikudeta list\\n\` +
                \`• \${prefix}antikudeta reset\\n\` +
                \`• \${prefix}antikudeta off\`
            )
        } catch (err) {
            console.error('[ANTI KUDETA ENABLE]', err)
            return replyV1('❌ Gagal mengaktifkan anti kudeta: ' + (err?.message || 'unknown error'))
        }
    }

    if (status === 'off') {
        antiKudetaService.disable(m.chat)
        return replyV1('🔓 *ANTI KUDETA DIMATIKAN*')
    }

    if (status === 'reset') {
        antiKudetaService.resetActors(m.chat)
        return replyV1('♻️ Daftar pelaku anti-kudeta berhasil di-reset. Admin yang diblokir boleh diproses lagi saat terjadi pelanggaran baru.')
    }

    if (status === 'list') {
        await antiKudetaService.refresh(conn, m.chat)
        const protectedList = cfg.protected || []
        const blockedList = cfg.kudetaActors || []
        if (!protectedList.length && !blockedList.length) return replyV1('📋 Belum ada protected admin maupun pelaku yang diblokir.')

        const protectedText = protectedList.length
            ? protectedList.map((id, i) => \`\${i + 1}. @\${id.split('@')[0]}\`).join('\\n')
            : '-'
        const blockedText = blockedList.length
            ? blockedList.map((id, i) => \`\${i + 1}. @\${id.split('@')[0]}\`).join('\\n')
            : '-'

        return conn.sendMessage(m.chat, {
            text:
                \`🛡️ *ANTI KUDETA*\\n\\n\` +
                \`Status: \${cfg.active ? '🟢 ON' : '🔴 OFF'}\\n\\n\` +
                \`👑 *Protected Admin*\\n\${protectedText}\\n\\n\` +
                \`⛔ *Blocked Kudeta Actor*\\n\${blockedText}\`,
            mentions: [...protectedList, ...blockedList]
        }, { quoted: m })
    }

    return replyV1(
        \`🛡️ *ANTI KUDETA*\\n\\n\` +
        \`Status: \${cfg.active ? 'ON' : 'OFF'}\\n\` +
        \`Protected: \${cfg.protected.length}\\n\` +
        \`Blocked Actor: \${cfg.kudetaActors.length}\\n\\n\` +
        \`• \${prefix}antikudeta on\\n\` +
        \`• \${prefix}antikudeta off\\n\` +
        \`• \${prefix}antikudeta list\\n\` +
        \`• \${prefix}antikudeta reset\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antikudeta",
  commands: ["antikudeta"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
