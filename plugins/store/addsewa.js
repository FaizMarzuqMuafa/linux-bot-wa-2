import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addsewa":
{
    if (!isOwner) return replyV1("Hanya owner yang bisa menggunakan command ini!")
    const usage = "Contoh:\\n• Di dalam grup (langsung aktif, tanpa link):\\n.addsewa 30d\\n\\n• Di chat pribadi:\\n.addsewa https://chat.whatsapp.com/xxxxxxxxxxx | 30d"
    const durationHelp = "Format waktu salah!\\n\\nGunakan:\\n30s = detik\\n30m = menit\\n30h = jam\\n30d = hari"
    const MAX_SECONDS = 315360000
    const perUnit = { s: 1, detik: 1, m: 60, menit: 60, h: 3600, jam: 3600, d: 86400, hari: 86400, minggu: 604800, bulan: 2592000 }
    const parseDuration = (raw) => {
        const found = String(raw || '').toLowerCase().replace(/\\s+/g, '').match(/^(\\d+)(s|m|h|d|detik|menit|jam|hari|minggu|bulan)$/)
        if (!found) return null
        const seconds = parseInt(found[1], 10) * perUnit[found[2]]
        if (!Number.isFinite(seconds) || seconds <= 0) return null
        return { seconds }
    }
    const explainError = (error) => {
        const raw = String((error && (error.message || error.data)) || error || '')
        if (/gone|410/i.test(raw)) return "Link group sudah dicabut atau kedaluwarsa."
        if (/not-authorized|401/i.test(raw)) return "Bot tidak diizinkan masuk lewat link ini (mungkin pernah dikeluarkan dari grup itu)."
        if (/forbidden|403/i.test(raw)) return "Grup menolak bot atau sudah penuh."
        if (/item-not-found|404/i.test(raw)) return "Grup tidak ditemukan, cek lagi link-nya."
        return raw || "Penyebab tidak diketahui."
    }
    try {
        const rawText = String(text || '').trim()
        if (!rawText) return replyV1(usage)
        const linkMatch = rawText.match(/(?:https?:\\/\\/)?chat\\.whatsapp\\.com\\/([A-Za-z0-9_-]+)(?:[?#][^\\s|,]*)?/i)
        const durationText = rawText.replace(linkMatch ? linkMatch[0] : '', '').replace(/[|,]/g, ' ').trim()
        if (linkMatch && !durationText) return replyV1("Format salah!\\n\\n" + usage)
        const duration = parseDuration(durationText)
        if (!duration) return replyV1(durationHelp)
        if (duration.seconds > MAX_SECONDS) return replyV1("❌ Durasi terlalu panjang, maksimal 3650 hari.")

        let groupId = ''
        if (linkMatch) {
            const inviteCode = linkMatch[1]
            let groupName = ''
            let requiresApproval = false
            try {
                if (typeof conn.groupGetInviteInfo === 'function') {
                    const info = await conn.groupGetInviteInfo(inviteCode)
                    groupId = String((info && info.id) || '').trim()
                    if (groupId && !groupId.includes('@')) groupId += '@g.us'
                    groupName = String((info && info.subject) || '')
                    requiresApproval = Boolean(info && info.joinApprovalMode)
                }
            } catch (error) {
                return replyV1("❌ Link group tidak bisa dibaca:\\n" + explainError(error))
            }
            let joinedId = ''
            let alreadyIn = false
            let pending = false
            try {
                joinedId = String((await conn.groupAcceptInvite(inviteCode)) || '').trim()
            } catch (error) {
                const raw = String((error && (error.message || error.data)) || error || '')
                if (/conflict|409|already/i.test(raw)) {
                    // 409 bisa berarti sudah jadi anggota, atau permintaan bergabung masih menunggu admin.
                    if (groupId && await sewaService.isBotMember(conn, groupId)) alreadyIn = true
                    else pending = true
                } else {
                    if (groupId) {
                        try { if (await conn.groupMetadata(groupId)) alreadyIn = true } catch {}
                    }
                    if (!alreadyIn) {
                        const approvalHint = /approval|pending|request|membership/i.test(raw)
                        const hardFail = /gone|410|not-authorized|401|forbidden|403|item-not-found|404/i.test(raw)
                        if (approvalHint || (requiresApproval && !hardFail)) pending = true
                        else return replyV1("❌ Gagal join group:\\n" + explainError(error))
                    }
                }
            }
            if (joinedId) groupId = joinedId
            if (!groupId) return replyV1("❌ Gagal mendapatkan ID grup!")
            if (joinedId && requiresApproval && !(await sewaService.isBotMember(conn, joinedId))) pending = true
            if (!joinedId && !alreadyIn) pending = true
            if (pending) {
                // Grup meminta persetujuan admin: sewa ditahan sebagai pending, aktif otomatis saat disetujui,
                // dibatalkan otomatis bila ditolak (atau tidak disetujui dalam 24 jam).
                sewaService.addPending(groupId, duration.seconds, { notifyJid: m.chat, groupName })
                return replyV1("⏳ *MENUNGGU PERSETUJUAN ADMIN*\\n\\n🍁 Grup: " + (groupName || '-') + "\\n🆔 Id grup: " + groupId + "\\n📅 Durasi: " + durationText.replace(/\\s+/g, '') + "\\n\\nGrup ini meminta persetujuan admin untuk anggota baru. Bot menunggu; sewa aktif otomatis begitu disetujui, dan dibatalkan kalau ditolak.")
            }
        } else {
            if (!isGroup) return replyV1("Tanpa link, command ini hanya bisa dipakai di dalam grup.\\n\\n" + usage)
            groupId = m.chat
        }

        const previous = sewaService.load()[groupId]
        const replaced = previous && previous.status === 'active' && Number(previous.endTime) > Date.now() ? previous : null
        const rental = saveSewaData(groupId, duration.seconds)
        const expired = new Date(rental.endTime)
        let message = "✅ *BERHASIL MENAMBAHKAN SEWA*\\n\\n🆔 Group: " + groupId + "\\n📅 Durasi: " + durationText.replace(/\\s+/g, '') + "\\n⏰ Berakhir: " + expired.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + " WIB"
        if (replaced) message += "\\n\\n♻️ Sewa sebelumnya (berakhir " + new Date(Number(replaced.endTime)).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + " WIB) diganti dengan durasi baru."
        return replyV1(message)
    } catch (error) {
        console.error("[ADD SEWA ERROR]", error)
        return replyV1("❌ Terjadi error saat menambah sewa:\\n" + error.message)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:addsewa",
  commands: ["addsewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
