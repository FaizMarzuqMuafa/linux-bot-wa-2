import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "opentime":
{
 if (mess.group) {
    if (!m.isGroup) return replyV1(mess.group)
   }

  if (!isCreator && !isAdmins) return replyV1(mess.admin)

  if (mess.botAdmin) {
    if (!isBotAdmins) return replyV1(mess.botAdmin)
   }
    if (!global.db) global.db = {}
    if (!global.db.groups) global.db.groups = {}
    if (!global.db.groups[m.chat]) {
        global.db.groups[m.chat] = {
            antilink: false,
            antilink2: false,
            welcome: false,
            welcomeText: '👋 Selamat datang {user} di {group}!\\n\\n📖 Deskripsi grup:\\n{desc}',
            mute: false,
            simi: false,
            blacklistjpm: false,
            closetime: null,
            opentime: null
        }
    }
    const time = text.trim()
    if (!time) {
        return replyV1(
            \`❌ Masukkan waktu!\\n\\n\` +
            \`Contoh:\\n\` +
            \`.opentime 04:00\\n\\n\` +
            \`Matikan jadwal:\\n\` +
            \`.opentime off\`
        )
    }
    if (time.toLowerCase() === 'off') {
        global.db.groups[m.chat].opentime = null
        global.db.groups[m.chat]._lastOpenTime = null
        console.log(
            \`[OPENTIME OFF] \${m.chat}\`
        )
        return replyV1(
            \`✅ Jadwal open grup berhasil dimatikan.\`
        )
    }
    if (!/^(?:[01]\\d|2[0-3]):[0-5]\\d$/.test(time)) {
        return replyV1(
            \`❌ Format waktu salah!\\n\\n\` +
            \`Gunakan:\\n\` +
            \`.opentime 04:00\`
        )
    }
    global.db.groups[m.chat].opentime = time
    global.db.groups[m.chat]._lastOpenTime = null
    console.log(
        \`[OPENTIME] \${m.chat} → \${time} WIB\`
    )
    return replyV1(
        \`✅ AUTO OPEN AKTIF\\n\\n\` +
        \`🕐 Waktu: \${time} WIB\\n\\n\` +
        \`Grup akan otomatis dibuka setiap hari pada jam tersebut.\\n\\n\` +
        \`Untuk mematikan:\\n\` +
        \`.opentime off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:opentime",
  commands: ["opentime"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
