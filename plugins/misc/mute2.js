import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mute2":
{
    if (!isCreator) return replyV1(mess.owner)
    const args = text.trim().split(/\\s+/)
    const action = args[0]?.toLowerCase()
    const groupId = args[1]
    const usage = [
        '🔇 *MUTE BOT GRUP (JARAK JAUH)*',
        '',
        'Nyalakan/matikan mute bot di grup lain tanpa harus mengetik di grup itu.',
        '',
        'Cara pakai:',
        '• *' + prefix + 'mute2 on <id_grup>* → bot diam total di grup tersebut',
        '• *' + prefix + 'mute2 off <id_grup>* → bot aktif kembali di grup tersebut',
        '',
        'Contoh:',
        prefix + 'mute2 on 120363xxxx@g.us'
    ].join('\\n')
    if (!['on', 'off'].includes(action)) return replyV1(usage)
    if (!groupId || !groupId.endsWith("@g.us")) {
        return replyV1('❌ *ID grup tidak valid.*\\nID grup harus berakhiran *@g.us*.\\n\\n' + usage)
    }
    if (!global.db.groups) global.db.groups = {}
    if (!global.db.groups[groupId]) {
        global.db.groups[groupId] = {
            mute: false
        }
    }
    const group = global.db.groups[groupId]
    if (action === "on") {
        if (group.mute) {
            return replyV1('🔇 *MUTE BOT SUDAH AKTIF*\\n\\nBot memang sedang diam di grup:\\n' + groupId)
        }
        group.mute = true
        saveDB(global.db)
        return replyV1([
            '🔇 *MUTE BOT DIAKTIFKAN*',
            '',
            'Grup: ' + groupId,
            'Bot sekarang diam total di grup tersebut: command dari member, admin, maupun owner tidak direspons, dan fitur otomatis bot di grup itu ikut berhenti.',
            '',
            'Untuk menyalakan lagi: *' + prefix + 'mute2 off ' + groupId + '*',
            'atau ketik *' + prefix + 'mute off* langsung di grup tersebut (khusus owner).'
        ].join('\\n'))
    }
    if (!group.mute) {
        return replyV1('🔊 *MUTE BOT SUDAH NONAKTIF*\\n\\nBot sedang aktif dan merespons seperti biasa di grup:\\n' + groupId)
    }
    group.mute = false
    saveDB(global.db)
    return replyV1([
        '🔊 *MUTE BOT DINONAKTIFKAN*',
        '',
        'Grup: ' + groupId,
        'Bot sudah aktif kembali di grup tersebut. Member, admin, dan owner bisa memakai command bot seperti biasa.'
    ].join('\\n'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mute2",
  commands: ["mute2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
