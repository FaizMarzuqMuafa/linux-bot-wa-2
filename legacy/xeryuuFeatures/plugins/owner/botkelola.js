/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { targets } = require('../../lib/grouputil'), MP = require('../../lib/mediapick'), ST = require('../../lib/style')
const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const GC_RE = /chat\.whatsapp\.com\/([A-Za-z0-9]{10,})/i
let bcRunning = false

module.exports = {
  name: 'listgc', alias: ['gclist', 'bc', 'broadcast', 'siaran', 'joingc', 'join', 'block', 'blokir', 'unblock', 'bukablokir', 'setbio', 'setppbot', 'setfotobot'],
  category: 'owner', cmds: ['listgc', 'bc', 'joingc', 'block', 'unblock', 'setbio', 'setppbot'], owner: true, noLimit: true,
  desc: 'Daftar grup, siaran ke semua grup, join grup, blokir, ubah bio dan foto bot',
  run: async ({ sock, m, reply, text, command, prefix, botNumber }) => {
    try {
      if (['listgc', 'gclist'].includes(command)) {
        const all = Object.values(await sock.groupFetchAllParticipating()).sort((a, b) => (a.subject || '').localeCompare(b.subject || ''))
        if (!all.length) return reply('Bot belum ada di grup mana pun.')
        const rows = all.map((g, i) => `${i + 1}. *${g.subject}*\n   ${g.participants.length} anggota\n   \`\`\`${g.id}\`\`\``)
        let cur = `${ST.B('DAFTAR GRUP')} (${all.length})\n━━━━━━━━━━━━━━━━━━━━\n`
        for (const r of rows) { if ((cur + r).length > 3500) { await reply(cur.trimEnd()); cur = '' } cur += r + '\n' }
        return cur.trim() ? reply(cur.trimEnd()) : undefined
      }
      if (['bc', 'broadcast', 'siaran'].includes(command)) {
        const media = MP.pick(m), caption = String(text || '').trim()
        if (!media && !caption) return reply(`Tulis pesannya.\nContoh: ${prefix}bc Halo semua, ada update baru.\nBisa juga kirim / reply foto atau video + ${prefix}bc [caption].\n\n_Pesan dikirim ke semua grup dengan jeda 3 detik per grup supaya aman._`)
        if (bcRunning) return reply('Siaran sebelumnya masih berjalan.')
        const ids = Object.keys(await sock.groupFetchAllParticipating())
        if (!ids.length) return reply('Bot belum ada di grup mana pun.')
        bcRunning = true
        await reply(`Menyiarkan ke ${ids.length} grup, perkiraan ${Math.ceil(ids.length * 3 / 60)} menit...`)
        let content
        if (media) { const buf = await MP.download(media); content = media.kind === 'audio' ? { audio: buf, mimetype: media.mimetype || 'audio/mpeg' } : { [media.kind]: buf, ...(caption ? { caption } : {}) } } else content = { text: caption }
        let ok = 0, fail = 0
        try { for (const id of ids) { try { await sock.sendMessage(id, content); ok++ } catch { fail++ } await sleep(3000) } } finally { bcRunning = false }
        return reply(`Siaran selesai.\nTerkirim: ${ok}\nGagal: ${fail}`)
      }
      if (['joingc', 'join'].includes(command)) {
        const mm = String(text || '').match(GC_RE) || String((m.quoted && m.quoted.text) || '').match(GC_RE)
        if (!mm) return reply(`Tempel link grupnya.\nContoh: ${prefix}joingc https://chat.whatsapp.com/XXXXXXXXXXXXXXXX`)
        const id = await sock.groupAcceptInvite(mm[1])
        return reply(`Bot bergabung ke grup.\nID: \`\`\`${id}\`\`\``)
      }
      if (['block', 'blokir', 'unblock', 'bukablokir'].includes(command)) {
        const jid = targets(m, text)[0]; if (!jid) return reply(`Tandai orangnya, reply pesannya, atau tulis nomornya.\nContoh: ${prefix}${command} 628xxxx`)
        const un = ['unblock', 'bukablokir'].includes(command)
        await sock.updateBlockStatus(jid, un ? 'unblock' : 'block')
        return sock.sendMessage(m.chat, { text: `@${jid.split('@')[0]} ${un ? 'dibuka blokirnya' : 'diblokir'}.`, mentions: [jid] }, { quoted: m })
      }
      if (command === 'setbio') {
        if (!String(text || '').trim()) return reply(`Tulis bio barunya.\nContoh: ${prefix}setbio Xeryuu siap melayani`)
        await sock.updateProfileStatus(String(text).trim().slice(0, 139)); return reply('Bio bot diubah.')
      }
      const media = MP.pick(m)
      if (!media || media.kind !== 'image') return reply(`Kirim atau reply sebuah foto dengan ${prefix}setppbot.`)
      await sock.updateProfilePicture(botNumber, await MP.download(media))
      return reply('Foto profil bot diganti.')
    } catch (e) { console.log('[botkelola]', e.message); reply('Gagal: ' + e.message) }
  },
}
