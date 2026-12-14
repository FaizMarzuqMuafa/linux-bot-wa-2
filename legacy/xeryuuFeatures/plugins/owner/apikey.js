/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const IP = require('../../lib/imgprov'), { B } = require('../../lib/style')

module.exports = {
  name: 'apikey', alias: ['setkey', 'apikeys', 'penyedia'], category: 'owner', owner: true, noLimit: true, noReg: true,
  cmds: ['apikey'], menu: ['apikey'],
  desc: 'Atur API key & alamat penyedia gambar Firefly / Kyyz untuk toanime, tochibi, tofigure',
  run: async ({ sock, m, reply, args, prefix }) => {
    const P = prefix || '.', sub = String(args[0] || '').toLowerCase(), name = String(args[1] || '').toLowerCase()
    const usageNames = IP.CUSTOM.join(' | ')
    if (!sub || sub === 'list' || sub === 'status') {
      const st = IP.status()
      const rows = st.rows.map(r => `• ${B(r.name)} — ${r.ok ? '✅ siap' : '⚠️ ' + r.note}${r.keys.length ? `\n   key: ${r.keys.join(', ')}${r.own ? ' (dari .apikey)' : ''}` : ''}${r.url ? `\n   url: ${r.url}` : ''}`).join('\n')
      return reply(`${B('PENYEDIA GAMBAR')}\n━━━━━━━━━━━━━━━━━━━━\n${rows}\n\n${B('Pilihan aktif')}\n• imgprovider (toanime, tochibi, gimg, editgambar): ${st.imgprovider}\n• figprovider (tofigure): ${st.figprovider}\n\n_Ganti:_ ${P}set imgprovider firefly • ${P}set figprovider kyyz\n_Key:_ ${P}apikey set firefly <key> • ${P}apikey add kyyz <key>\n_Alamat:_ ${P}apikey url firefly https://...\n_Cek:_ ${P}apikey cek firefly`)
    }
    if (!IP.known(name)) return reply(`Nama penyedia: ${usageNames}\nContoh: ${P}apikey set firefly <key>`)
    if (sub === 'set' || sub === 'add' || sub === 'tambah') {
      const key = args.slice(2).join('').trim()
      if (key.length < 8) return reply(`Pakai: ${P}apikey ${sub} ${name} <key>`)
      IP.setKey(name, key, sub !== 'set')
      sock.sendMessage(m.chat, { delete: m.key }).catch(() => {})
      return reply(`✅ Key ${B(name)} ${sub === 'set' ? 'disimpan' : 'ditambahkan'}: ${IP.mask(key)}\n_Hapus pesan yang berisi key tadi dari chat bila belum terhapus._${IP.cfg(name).url ? '' : `\n⚠️ Alamat API belum diisi: ${P}apikey url ${name} <alamat>`}`)
    }
    if (sub === 'url') {
      const url = args[2]
      if (url && !/^https?:\/\/\S+$/i.test(url)) return reply('✕ Alamat harus diawali http:// atau https://')
      IP.setUrl(name, url || '')
      return reply(url ? `✅ Alamat ${B(name)}: ${url}` : `♻️ Alamat ${B(name)} kembali ke config.js`)
    }
    if (sub === 'hapus' || sub === 'del' || sub === 'reset') { IP.delKey(name); IP.setUrl(name, ''); return reply(`♻️ ${B(name)}: key & alamat dari chat dihapus, kembali memakai config.js.`) }
    if (sub === 'cek' || sub === 'check') {
      const miss = IP.missing(name), c = IP.cfg(name)
      return reply(`${B('CEK ' + name.toUpperCase())}\nKey     : ${IP.keys(name).length ? '✅ ' + IP.keys(name).map(IP.mask).join(', ') : '✕ kosong'}\nAlamat  : ${c.url ? '✅ ' + c.url : '✕ kosong'}\nResult  : ${c.result ? '✅ ' + (Array.isArray(c.result) ? c.result.join(', ') : c.result) : '— (hanya cocok bila API membalas gambar langsung)'}\n\n${miss.length ? '⚠️ Belum siap: ' + miss.join(' & ') : `✅ Siap. Pakai: ${P}set imgprovider ${name} atau ${P}set figprovider ${name}`}`)
    }
    return reply(`Pakai: ${P}apikey [set|add|url|hapus|cek] <${usageNames}> ...`)
  },
}
