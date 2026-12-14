import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jadibotrepair":
{
    if (m.isGroup) return replyV1('🔐 Gunakan perintah ini melalui chat pribadi bot penjual agar kode pairing tidak terlihat anggota grup.')
    const info = jadibotService.getInfo(ownerSenderCandidates)
    if (!info?.ownerJid || String(info.status || '').toUpperCase() !== 'LOGGED_OUT') {
        return replyV1('ℹ️ Tidak ada sesi Jadibot milik akun ini yang perlu dipairing ulang. Perintah ini hanya untuk sesi yang benar-benar dilaporkan logout oleh WhatsApp.')
    }
    const canRepair = ownerSenderCandidates.some(sender => ownerIdentityMatches(info.ownerJid, sender))
    if (!canRepair) return replyV1('❌ Perintah ini hxeryuu-ai bisa digunakan oleh akun pembeli/pemilik sesi Jadibot tersebut.')
    try {
        const result = await jadibotService.repair({ ownerJid: ownerSenderCandidates, orderRef: info.orderRef })
        const code = String(result?.code || '')
        if (!code) return replyV1('⚠️ Sesi mulai dipairing tetapi kode belum tersedia. Tunggu beberapa detik lalu cek status sesi.')
        const announced = await jadibotService.announcePairing(result?.sessionId)
        if (announced) return true
        return replyV1(jadibotService.buildPairingText({ phone: info.phoneNumber, code, status: 'waiting' }))
    } catch (e) {
        return replyV1(\`❌ Gagal memulai pairing ulang: \${e?.message || e}\\nTidak ada pembelian baru yang dibuat.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jadibotrepair",
  commands: ["jadibotrepair"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
