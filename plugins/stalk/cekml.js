import { lookupGameNickname } from '../../library/gameIdValidator.js'

export default {
  name: 'cekml',
  commands: ["cekml"],
  async execute({ replyV1, reply, text = '', args = [], prefix = '.' }) {
    const say = replyV1 || reply
    const send = async t => { await say(t); return true }
    const [id, zone] = String(text || args.join(' ')).match(/\d+/g) || []
    if (!id) return send(`🎮 *CEK ID MOBILE LEGENDS*\n\n> Ketik ID dan Zone ID kamu.\n\n*Contoh:*\n> ${prefix}cekml 1264042367 15139\n> ${prefix}cekml 1264042367(15139)`)
    if (!zone) return send(`⚠️ *ZONE ID BELUM DIISI*\n\n> ID ML: ${id}\n> Data server Mobile Legends hanya bisa dicari kalau ID + Zone ID lengkap, jadi saya tidak menebak zone-nya.\n\n*Contoh:*\n> ${prefix}cekml ${id} 15139\n\n_Zone ID ada di dalam kurung setelah ID, di halaman profil game._`)
    try {
      const r = await lookupGameNickname('ml', id, zone)
      return send(`✅ *AKUN MOBILE LEGENDS DITEMUKAN*\n\n👤 Nickname: *${r.nickname}*\n🆔 ID ML: ${r.id}\n🌐 Zone ID: ${r.server || zone}\n\n_Sumber: Codashop (Isan Nickname API)_`)
    } catch (e) {
      if (e.code === 'NOT_FOUND') return send(`❌ *USER TIDAK DITEMUKAN*\n\n> ID ML: ${id}\n> Zone ID: ${zone}\n\nPeriksa lagi ID dan Zone ID kamu.`)
      if (e.code === 'INVALID') return send(`⚠️ *FORMAT TIDAK VALID*\n\n> ${e.message}`)
      return send(`⚠️ *BELUM BISA DIVERIFIKASI*\n\n> ${String(e.message || e).slice(0, 200)}`)
    }
  },
}
