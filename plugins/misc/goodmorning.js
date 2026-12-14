import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "goodmorning":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isCreator && !isAdmins) return replyV1(mess.admin)
    if (!global.db) global.db = {}
    if (!global.db.groups) global.db.groups = {}
    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}

    const group = global.db.groups[m.chat]
    const isMorning = command === 'goodmorning'
    const enabledKey = isMorning ? 'goodmorning' : 'goodnight'
    const timeKey = isMorning ? 'goodmorningTime' : 'goodnightTime'
    const defaultTime = isMorning ? '05:00' : '21:00'
    const currentTime = String(group[timeKey] || defaultTime)
    const input = String(text || '').trim().toLowerCase()

    if (!input) {
        return replyV1(
            '✨ ' + (isMorning ? 'GOOD MORNING' : 'GOOD NIGHT') + '\\n' +
            'Status: ' + (group[enabledKey] === true ? '🟢 ON' : '🔴 OFF') + '\\n' +
            'Jadwal: ' + currentTime + ' WIB\\n\\n' +
            'Aktifkan: ' + prefix + command + ' on [HH:MM]\\n' +
            'Atur waktu: ' + prefix + command + ' 06:00\\n' +
            'Matikan: ' + prefix + command + ' off'
        )
    }

    const parts = input.split(/\\s+/)
    if (parts[0] === 'off') {
        group[enabledKey] = false
        group[isMorning ? '_lastGoodMorningTime' : '_lastGoodNightTime'] = null
        saveDB(global.db)
        return replyV1(\`✅ Auto \${isMorning ? 'Good Morning' : 'Good Night'} berhasil dimatikan.\`)
    }

    let requestedTime = defaultTime
    if (parts[0] === 'on') {
        requestedTime = parts[1] || currentTime || defaultTime
    } else if (/^(?:[01]\\d|2[0-3]):[0-5]\\d$/.test(parts[0])) {
        requestedTime = parts[0]
    } else {
        return replyV1(\`❌ Format salah. Gunakan \${prefix}\${command} on [HH:MM], \${prefix}\${command} HH:MM, atau \${prefix}\${command} off.\`)
    }

    if (!/^(?:[01]\\d|2[0-3]):[0-5]\\d$/.test(requestedTime)) {
        return replyV1('❌ Format waktu harus HH:MM, misalnya 05:30 atau 21:00.')
    }

    group[enabledKey] = true
    group[timeKey] = requestedTime
    group[isMorning ? '_lastGoodMorningTime' : '_lastGoodNightTime'] = null
    saveDB(global.db)
    return replyV1(
        \`✅ AUTO \${isMorning ? 'GOOD MORNING' : 'GOOD NIGHT'} AKTIF\\n\\n\` +
        \`🕒 Jadwal: \${requestedTime} WIB\\n\` +
        \`Pesan akan dikirim otomatis setiap hari di grup ini.\\n\` +
        \`Untuk mematikan: \${prefix}\${command} off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:goodmorning",
  commands: ["goodmorning"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
