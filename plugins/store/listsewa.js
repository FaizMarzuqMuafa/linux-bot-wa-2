import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listsewa":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        const activeSewa = sewaService.list(true)
        if (!activeSewa.length) return replyV1("📭 𝚃𝚒𝚍𝚊𝚔 𝚊𝚍𝚊 𝚜𝚎𝚠𝚊 𝚊𝚔𝚝𝚒𝚏 𝚞𝚗𝚝𝚞𝚔 𝚜𝚊𝚊𝚝 𝚒𝚗𝚒")
        const now = Date.now()
        let message = \`📋 DAFTAR SEWA AKTIF\\n\\n\`
        activeSewa.forEach((sewa, index) => {
            const sisaWaktu = Math.max(0, Number(sewa.endTime) - now)
            const hari = Math.floor(sisaWaktu / 86400000)
            const jam = Math.floor((sisaWaktu % 86400000) / 3600000)
            message += \`\${index + 1}. Group: \${sewa.groupId}\\n\`
            message += \`   ⏰ Sisa: \${hari} hari \${jam} jam\\n\`
            message += \`   📅 Berakhir: \${new Date(Number(sewa.endTime)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB\\n\\n\`
        })
        return replyV1(message)
    } catch (error) {
        console.error('[LIST SEWA]', error)
        return replyV1("❌ Gagal membaca data sewa: " + error.message)
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:listsewa",
  commands: ["listsewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
