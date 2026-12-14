import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mute":
{
if (!m.isGroup) return replyV1(mess.group)
if (!isCreator) return replyV1(mess.owner)
if (!global.db) global.db = {}
if (!global.db.groups || typeof global.db.groups !== 'object' || Array.isArray(global.db.groups)) global.db.groups = {}
const groupSettings = global.db.groups[m.chat] ||= { mute: false, inactive: {} }
if (typeof groupSettings.mute !== 'boolean') groupSettings.mute = false
const teks = String(text || '').trim().toLowerCase()
if (teks === "on") {
    if (groupSettings.mute === true) {
        return replyV1([
            '🔇 *MUTE BOT SUDAH AKTIF*',
            '',
            'Bot memang sedang diam di grup ini.',
            'Untuk menyalakan bot kembali, owner ketik: *' + prefix + 'mute off*'
        ].join('\\n'))
    }
    groupSettings.mute = true
    saveDB(global.db)
    return replyV1([
        '🔇 *MUTE BOT DIAKTIFKAN*',
        '',
        'Mulai sekarang bot *diam total* di grup ini:',
        '• Command dari *member, admin, maupun owner* tidak akan direspons.',
        '• Fitur otomatis bot di grup ini (auto-reply, AI, game, antilink, dll) ikut berhenti.',
        '• Bot tidak akan membalas apa pun sampai mute dimatikan.',
        '',
        'Untuk menyalakan bot kembali, owner ketik: *' + prefix + 'mute off*'
    ].join('\\n'))
} else if (teks === "off") {
    if (groupSettings.mute !== true) {
        return replyV1([
            '🔊 *MUTE BOT SUDAH NONAKTIF*',
            '',
            'Bot sedang aktif dan merespons seperti biasa di grup ini.',
            'Untuk membuat bot diam di grup ini, owner ketik: *' + prefix + 'mute on*'
        ].join('\\n'))
    }
    groupSettings.mute = false
    saveDB(global.db)
    return replyV1([
        '🔊 *MUTE BOT DINONAKTIFKAN*',
        '',
        'Bot sudah *aktif kembali* di grup ini.',
        'Member, admin, dan owner bisa memakai command bot seperti biasa.'
    ].join('\\n'))
} else {
    return replyV1([
        '🔇 *MUTE BOT GRUP*',
        '',
        'Status sekarang: ' + (groupSettings.mute === true ? '*AKTIF* (bot diam di grup ini)' : '*NONAKTIF* (bot merespons seperti biasa)'),
        '',
        'Cara pakai:',
        '• *' + prefix + 'mute on* → bot diam total di grup ini (tidak merespons member, admin, maupun owner)',
        '• *' + prefix + 'mute off* → bot aktif kembali di grup ini',
        '',
        'Catatan: selama mute aktif, hanya owner yang bisa mengetik *' + prefix + 'mute off*.'
    ].join('\\n'))
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mute",
  commands: ["mute"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
