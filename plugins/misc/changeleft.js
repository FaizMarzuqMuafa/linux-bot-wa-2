import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "changeleft":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isCreator && !isAdmins) return replyV1(mess.admin)
    if (!global.db.groups) global.db.groups = {}
    const group = global.db.groups[m.chat] ||= {}
    const template = String(text || '').trim()
    if (!template) {
        return replyV1(\`👋 *PESAN MEMBER KELUAR*\\n\\nContoh:\\n\${prefix}\${command} 👋 Selamat tinggal {user} dari {group}.\\n\\nPlaceholder: {user}, {group}, {desc}. Bisa juga pakai @user, @group, @desc.\`)
    }
    group.leftText = template.slice(0, 1500)
    group.leftEnabled = true
    saveDB(global.db)
    const hasil = await replyV1(\`✅ Pesan khusus member keluar berhasil \${command === 'setleft' ? 'diatur' : 'diperbarui'}.\\n\\nStatus: ON\\nTemplate:\\n\${group.leftText}\\n\\nPlaceholder: {user}, {group}, {desc}, @user, @group, @desc\`)
    await globalThis.sendMemberCardPreview?.({ conn, m, kind: 'left', caption: \`🖼️ Contoh kartu member keluar (foto profil diambil dari kamu).\\n\\n\${group.leftText.replace(/\\{user\\}|@user\\b/gi, '@' + String(m.sender || '').split('@')[0]).replace(/\\{group\\}|@group\\b/gi, 'grup ini').replace(/\\{desc\\}|@desc\\b/gi, '-')}\` })
    return hasil
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:changeleft",
  commands: ["changeleft"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
