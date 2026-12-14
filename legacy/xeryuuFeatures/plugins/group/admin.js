/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { targets, tag, clean } = require('../../lib/grouputil')

module.exports = {
  name: 'kick', alias: ['remove', 'tendang', 'add', 'tambah', 'promote', 'jadiadmin', 'demote', 'turunadmin'],
  category: 'group', cmds: ['kick', 'add', 'promote', 'demote'],
  desc: 'Kick / tambah / promote / demote anggota (mention, reply, atau nomor)',
  group: true, admin: true, botAdmin: true,
  run: async ({ sock, m, reply, text, command, prefix, isCreator, groupMetadata, botNumber }) => {
    const act = ['kick', 'remove', 'tendang'].includes(command) ? 'kick' : ['add', 'tambah'].includes(command) ? 'add' : ['promote', 'jadiadmin'].includes(command) ? 'promote' : 'demote'
    let list = targets(m, text)
    if (!list.length) return reply(`Tandai orangnya, reply pesannya, atau tulis nomornya.\nContoh: ${prefix}${command} @user  |  ${prefix}${command} 628xxxx`)
    const parts = groupMetadata.participants
    const admins = parts.filter(p => p.admin).map(p => p.id)
    const owners = (global.owner || []).map(o => clean(o) + '@s.whatsapp.net')

    if (act === 'add') {
      const out = []
      for (const jid of list) {
        if (parts.some(p => p.id === jid)) { out.push(`⚠️ ${tag(jid)} sudah ada di grup`); continue }
        try {
          const res = await sock.groupParticipantsUpdate(m.chat, [jid], 'add')
          const st = String((res && res[0] && res[0].status) || '200')
          if (st === '200') out.push(`✅ ${tag(jid)} ditambahkan`)
          else if (st === '403' || st === '408') {
            try {
              const code = await sock.groupInviteCode(m.chat)
              await sock.sendMessage(jid, { text: `Kamu diundang ke grup *${groupMetadata.subject}*\nhttps://chat.whatsapp.com/${code}` })
              out.push(`📨 ${tag(jid)} privasi diaktifkan, undangan dikirim ke chat pribadinya`)
            } catch { out.push(`❌ ${tag(jid)} tidak bisa ditambahkan (privasi)`) }
          } else if (st === '409') out.push(`⚠️ ${tag(jid)} sudah ada di grup`)
          else if (st === '401') out.push(`❌ ${tag(jid)} memblokir bot`)
          else out.push(`❌ ${tag(jid)} gagal (kode ${st})`)
        } catch (e) { out.push(`❌ ${tag(jid)} gagal: ${e.message}`) }
      }
      return sock.sendMessage(m.chat, { text: out.join('\n'), mentions: list }, { quoted: m })
    }

    const skipped = []
    list = list.filter(jid => {
      if (jid === botNumber) { skipped.push('bot sendiri'); return false }
      if (!parts.some(p => p.id === jid)) { skipped.push(`${tag(jid)} bukan anggota`); return false }
      if (act === 'kick' && (admins.includes(jid) || owners.includes(jid)) && !isCreator) { skipped.push(`${tag(jid)} admin/owner`); return false }
      if (act === 'promote' && admins.includes(jid)) { skipped.push(`${tag(jid)} sudah admin`); return false }
      if (act === 'demote' && !admins.includes(jid)) { skipped.push(`${tag(jid)} bukan admin`); return false }
      return true
    })
    const mention = list.slice()
    if (list.length) {
      const res = await sock.groupParticipantsUpdate(m.chat, list, act === 'kick' ? 'remove' : act)
      if (act === 'kick') {
        // Balasan kick hanya untuk yang benar-benar berhasil dikeluarkan.
        const failed = Array.isArray(res) ? res.filter(r => r && r.status != null && String(r.status) !== '200').map(r => r.jid) : []
        const done = list.filter(jid => !failed.includes(jid))
        failed.forEach(jid => { if (list.includes(jid)) skipped.push(`${tag(jid)} gagal dikeluarkan`) })
        if (!done.length) return reply(`Tidak ada yang berhasil dikeluarkan.\nDilewati: ${skipped.join(', ')}`)
        const admin = m.sender
        const taunt = `yahahaha mampus lu ${done.map(tag).join(', ')} mangkanya jangan membantah perintah admin, untung gak di ragnamok lu 😹😹😹 mantap ${tag(admin)}`
        return sock.sendMessage(m.chat, { text: taunt + (skipped.length ? `\n\nDilewati: ${skipped.join(', ')}` : ''), mentions: [...done, admin] }, { quoted: m })
      }
      const failed = Array.isArray(res) ? res.filter(r => r && r.status != null && String(r.status) !== '200').map(r => r.jid) : []
      const done = list.filter(jid => !failed.includes(jid))
      failed.forEach(jid => { if (list.includes(jid)) skipped.push(`${tag(jid)} gagal diproses`) })
      if (!done.length) return reply(`Tidak ada yang berhasil diproses.\nDilewati: ${skipped.join(', ')}`)
      const names = done.map(tag).join(', ')
      const notif = act === 'promote'
        ? { react: '🎊', status: 'admin', text: `si hama ${names} jadi admin nih sekarang wkwkwk, selamat ya bro, semoga ga di amuk owner grup sini dah ya 😹😹😹` }
        : { react: '😹', status: 'anggota grup', text: `si hama ${names} kenapa di und jir pasti abis ketauan nyoli kan ama owner aowkwkwkwk, mangkanya jan nyoli mulu tolol, mampus kena demote lu asu asu 😹😹😹😹` }
      sock.sendMessage(m.chat, { react: { text: notif.react, key: m.key } }).catch(() => {})
      await sock.sendMessage(m.chat, { text: `${notif.text}\n> status : ${notif.status}` + (skipped.length ? `\n\nDilewati: ${skipped.join(', ')}` : ''), mentions: [...done] }, { quoted: m })
    } else reply(`Tidak ada yang diproses.\nDilewati: ${skipped.join(', ')}`)
  },
}
