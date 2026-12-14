import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "repair":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      let rawat = args[0]
      switch (rawat) {
      case 'kapal':
        if (!global.db.erpg[m.sender].kapal) return replyV1(\`*Kamu Gak Punya Kapal*\\n\\nUntuk Menggunakan Fitur Ini\\nKamu Harus Mempunyai Kapal\`)
        if (Number(global.db.erpg[m.sender].darahkapal || 0) > 0) return replyV1(\`*Kapal Kamu Masih Bagus*\`)
        if (global.db.erpg[m.sender].besi < 5) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Perbaikan Kapal*\\n\\nUntuk Perbaikan Kapal Diperlukan *5 Besi*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < 10) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Perbaikan Kapal*\\n\\nUntuk Perbaikan Kapal Diperlukan *10 Kayu*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].besi -= 5
        global.db.erpg[m.sender].kayu -= 10
        global.db.erpg[m.sender].darahkapal = 100
        await replyV1('✅ Perbaikan selesai. Kondisi item kembali 100%.')
        break
      case 'pickaxe':
        if (!global.db.erpg[m.sender].pickaxe) return replyV1(\`*Kamu Gak Punya Pickaxe*\\n\\nUntuk Menggunakan Fitur Ini\\nKamu Harus Mempunyai Pickaxe\`)
        if (Number(global.db.erpg[m.sender].darahpickaxe || 0) > 0) return replyV1(\`*Pickaxe Kamu Masih Bagus*\`)
        if (global.db.erpg[m.sender].besi < 1) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Perbaikan Pickaxe*\\n\\nUntuk Perbaikan Pickaxe Diperlukan *1 Besi*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].besi -= 1
        global.db.erpg[m.sender].darahpickaxe = 100
        await replyV1('✅ Perbaikan selesai. Kondisi item kembali 100%.')
        break
      case 'kapak':
        if (!global.db.erpg[m.sender].kapak) return replyV1(\`*Kamu Gak Punya Kapak*\\n\\nUntuk Menggunakan Fitur Ini\\nKamu Harus Mempunyai Kapak\`)
        if (Number(global.db.erpg[m.sender].darahkapak || 0) > 0) return replyV1(\`*Kapak Kamu Masih Bagus*\`)
        if (global.db.erpg[m.sender].besi < 1) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Perbaikan Kapak*\\n\\nUntuk Perbaikan Kapak Diperlukan *1 Besi*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].besi -= 1
        global.db.erpg[m.sender].darahkapak = 100
        await replyV1('✅ Perbaikan selesai. Kondisi item kembali 100%.')
        break
      case 'armor':
        if (!global.db.erpg[m.sender].bzirah) return replyV1(\`*Kamu Gak Punya Baju Zirah*\\n\\nUntuk Menggunakan Fitur Ini\\nKamu Harus Mempunyai Baju Zirah\`)
        if (Number(global.db.erpg[m.sender].darahbzirah || 0) > 0) return replyV1(\`*Baju Zirah Kamu Masih Bagus*\`)
        if (global.db.erpg[m.sender].besi < 2) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Perbaikan Armor*\\n\\nUntuk Perbaikan Armor Diperlukan *2 Besi*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].besi -= 2
        global.db.erpg[m.sender].darahbzirah = 100
        await replyV1('✅ Perbaikan selesai. Kondisi item kembali 100%.')
        break
      case 'pedang':
        if (!global.db.erpg[m.sender].pedang) return replyV1(\`*Kamu Gak Punya Pedang*\\n\\nUntuk Menggunakan Fitur Ini\\nKamu Harus Mempunyai Pedang\`)
        if (Number(global.db.erpg[m.sender].darahpedang || 0) > 0) return replyV1(\`*Pedang Kamu Masih Bagus*\`)
        if (global.db.erpg[m.sender].besi < 1) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Perbaikan Pedang*\\n\\nUntuk Perbaikan Pedang Diperlukan *1 Besi*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].besi -= 1
        global.db.erpg[m.sender].darahpedang = 100
        await replyV1('✅ Perbaikan selesai. Kondisi item kembali 100%.')
        break
      default:
        let teks = \`---------- » *PERBAIKAN* « ----------

*Pilih Barang Yang*
*Akan Di perbaiki*
  \${vircion} • kapal
  \${vircion} • pickaxe
  \${vircion} • kapak
  \${vircion} • armor
  \${vircion} • pedang

*Contoh:*
\${command} kapak\`
        conn.sendMessage(m.chat, {
          text: teks,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG TOOLS REPAIR",
              body: 'Repairs and upgrades tools',
              thumbnailUrl: "https://telegra.ph/file/08e78c20afd16dcebb33d.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:repair",
  commands: ["repair"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
