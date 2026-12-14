/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { pickMedia, reactTo } from '../../lib/utils/file.js'
import QRCode from 'qrcode'

const feature = async ({ rbG, rbLib }) => {
  const MAX_IMG = 10 * 1024 * 1024

  const SHORTENERS = new Set([
      'bit.ly', 'bitly.com', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'v.gd', 'cutt.ly', 'rebrand.ly', 's.id',
      'shorturl.at', 'shorturl.asia', 'ow.ly', 'buff.ly', 'rb.gy', 't.ly', 'tiny.cc', 'lnkd.in', 'adf.ly', 'bl.ink'
  ])

  const NAMED = {
      hitam: '#000000', black: '#000000', putih: '#ffffff', white: '#ffffff', merah: '#dc2626', red: '#dc2626',
      oranye: '#ea580c', orange: '#ea580c', kuning: '#facc15', yellow: '#facc15', hijau: '#16a34a', green: '#16a34a',
      biru: '#2563eb', blue: '#2563eb', ungu: '#7c3aed', purple: '#7c3aed', pink: '#db2777', cyan: '#0891b2',
      abu: '#6b7280', gray: '#6b7280', navy: '#0f172a', krem: '#fef9c3', coklat: '#7c4a21'
  }

  function parseColor(input) {
      const s = String(input ?? '').trim().toLowerCase().replace(/\s+/g, '')
      if (NAMED[s]) return NAMED[s]
      const m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/)
      if (!m) return null
      const h = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1]
      return '#' + h
  }

  function luminance(hex) {
      const v = [1, 3, 5].map(i => {
          const c = parseInt(hex.slice(i, i + 2), 16) / 255
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
      })
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
  }

  const contrast = (a, b) =>
      (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)

  function styleOpts(o = {}) {
      const fg = o.fg ? parseColor(o.fg) : '#000000'
      const bg = o.bg ? parseColor(o.bg) : '#ffffff'

      if (!fg || !bg) {
          return { err: 'Warna tidak dikenal. Pakai nama (merah, biru, krem, ...) atau hex (#ff0000).' }
      }

      const c = contrast(fg, bg)
      if (c < 1.3) return { err: 'Warna QR dan background hampir sama, ganti salah satunya.' }

      const warnings = []
      if (c < 3) warnings.push(`Kontras rendah (${c.toFixed(1)}:1), QR bisa susah dipindai.`)
      else if (luminance(fg) > luminance(bg)) warnings.push('QR lebih terang dari background (terbalik), sebagian pemindai gagal membacanya.')

      const size = Math.min(1200, Math.max(200, Number(o.size) || 600))
      const margin = o.margin === undefined ? 2 : Math.min(10, Math.max(0, parseInt(o.margin, 10) || 0))
      if (margin < 2) warnings.push('Margin kecil (kurang dari 2), pemindai butuh bingkai kosong di sekeliling QR.')

      const ec = String(o.ec || 'M').toUpperCase()

      return {
          opts: {
              color: { dark: fg, light: bg },
              width: size,
              margin,
              errorCorrectionLevel: 'LMQH'.includes(ec) && ec.length === 1 ? ec : 'M'
          },
          warnings
      }
  }

  function parseFlags(s) {
      const o = {}
      const text = String(s || '')
          .replace(/(?:^|\s)--(fg|bg|size|margin|ec)[ =](\S+)/gi, (_, k, v) => { o[k.toLowerCase()] = v; return ' ' })
          .trim()
      return { text, o }
  }

  function analyze(raw) {
      const t = String(raw).trim()
      const out = { type: 'Teks', host: null, warnings: [] }

      if (/^https?:\/\//i.test(t)) {
          out.type = 'Link'
          let u
          try { u = new URL(t) } catch { out.warnings.push('Format link tidak valid.'); return out }

          const host = u.hostname.toLowerCase()
          out.host = host

          if (u.protocol === 'http:') out.warnings.push('Memakai http (tidak terenkripsi).')
          if (u.username || u.password) out.warnings.push('Ada "@" atau login di dalam link, trik umum untuk menyamarkan domain asli.')
          if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) out.warnings.push('Alamatnya IP langsung, bukan nama domain.')
          if (host.split('.').some(p => p.startsWith('xn--'))) out.warnings.push('Domain memakai karakter mirip (punycode), bisa menyamar sebagai situs lain.')

          const base = host.replace(/^www\./, '')
          if (SHORTENERS.has(base)) out.warnings.push('Ini link pemendek, tujuan aslinya tidak kelihatan.')

          return out
      }

      if (/^WIFI:/i.test(t)) out.type = 'WiFi'
      else if (/^mailto:/i.test(t)) out.type = 'Email'
      else if (/^tel:/i.test(t)) out.type = 'Telepon'
      else if (/^smsto?:/i.test(t)) out.type = 'SMS'
      else if (/^geo:/i.test(t)) out.type = 'Lokasi'
      else if (/^BEGIN:VCARD/i.test(t)) out.type = 'Kontak (vCard)'
      else if (/^000201/.test(t)) {
          out.type = 'QRIS / pembayaran'
          out.warnings.push('Cek nama merchant dan nominal di aplikasi pembayaran sebelum bayar.')
      }

      return out
  }

  async function readQR(buf) {
      let jsQR, sharp

      try { jsQR = (await import('jsqr')).default } catch { throw new Error('paket jsqr belum terpasang (npm i jsqr)') }
      try { sharp = (await import('sharp')).default } catch { throw new Error('paket sharp belum terpasang (npm i sharp)') }

      for (const side of [0, 1000, 1600, 600, 400]) {
          let img = sharp(buf, { failOn: 'none' }).rotate().flatten({ background: '#ffffff' })
          if (side) img = img.resize(side, side, { fit: 'inside' })

          const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
          const r = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: 'attemptBoth' })

          if (r && r.data) return r.data
      }

      return null
  }

  async function makeQR(text, qopts = {}) {
      if (!String(text).trim()) throw new Error('teks kosong')

      const st = styleOpts(qopts)
      if (st.err) throw new Error(st.err)

      return { buffer: await QRCode.toBuffer(String(text), st.opts), warnings: st.warnings }
  }

  async function loadImage(src) {
      if (/^https?:\/\//i.test(src)) {
          const res = await fetch(src, { signal: AbortSignal.timeout(15000) })
          if (!res.ok) throw new Error('gagal unduh gambar, HTTP ' + res.status)

          const len = Number(res.headers.get('content-length') || 0)
          if (len > MAX_IMG) throw new Error('gambar kegedean (maks 10 MB)')

          const buf = Buffer.from(await res.arrayBuffer())
          if (buf.length > MAX_IMG) throw new Error('gambar kegedean (maks 10 MB)')

          return buf
      }

      throw new Error('sumber gambar tidak valid')
  }

  let handler = async (m, { sock, text, reply, prefix, usedPrefix, command }) => {
      const p = usedPrefix ?? prefix ?? '.'
      const cmd = String(command || '').toLowerCase()
      const raw = String(text || '').trim()

      if (cmd === 'qrscan') {
          await reactTo(sock, m, '🕒')

          try {
              const media = pickMedia(m)
              let buf

              if (media && /image/.test(media.mime)) {
                  buf = await media.download()
              } else if (/^https?:\/\//i.test(raw)) {
                  buf = await loadImage(raw)
              } else {
                  await reactTo(sock, m, '❌')
                  return reply(`Reply/kirim gambar QR, atau kirim link gambarnya.\n\nContoh:\n${p}qrscan (reply gambar)`)
              }

              const text = await readQR(buf)

              if (!text) {
                  await reactTo(sock, m, '❌')
                  return reply('QR tidak terdeteksi. Coba gambar yang lebih jelas, seluruh QR dan bingkai putihnya harus kelihatan.')
              }

              const info = analyze(text)

              const lines = [
                  '*▢ HASIL SCAN QR*',
                  '',
                  `❀ Jenis : ${info.type}`,
                  info.host ? `❀ Domain : ${info.host}` : null,
                  `❀ Isi :\n${text}`
              ].filter(Boolean)

              if (info.warnings.length) {
                  lines.push('', '⚠️ *Peringatan:*', ...info.warnings.map(w => `- ${w}`))
              }

              await reactTo(sock, m, '✅')
              return reply(lines.join('\n'))
          } catch (e) {
              console.error('[qrscan]', e?.message || e)
              await reactTo(sock, m, '❌')
              return reply(`❌ Gagal baca QR: ${e?.message || 'terjadi kesalahan'}`)
          }
      }

      if (cmd === 'qrmake') {
          const { text: content, o: flags } = parseFlags(raw)

          if (!content) {
              return reply(
                  `*▢ BUAT QR (custom style)*\n\n` +
                  `${p}qrmake <teks/link> --fg warna --bg warna --size 600 --margin 2 --ec M\n\n` +
                  `❀ Warna: nama (merah, biru, krem, hitam, ...) atau hex (#ff0000)\n` +
                  `❀ Size: 200-1200 (bawaan 600)\n` +
                  `❀ Margin: 0-10 (bawaan 2)\n` +
                  `❀ EC: L/M/Q/H (bawaan M)\n\n` +
                  `Contoh: ${p}qrmake https://google.com --fg biru --bg krem --size 800`
              )
          }

          await reactTo(sock, m, '🕒')

          try {
              const { buffer, warnings } = await makeQR(content, flags)

              const caption = [
                  '*▢ QR CODE*',
                  '',
                  `❀ Isi : ${content.length > 120 ? content.slice(0, 117) + '...' : content}`,
                  warnings.length ? `\n⚠️ ${warnings.join(' ')}` : null
              ].filter(Boolean).join('\n')

              await sock.sendMessage(m.chat, { image: buffer, caption }, { quoted: m })
              return reactTo(sock, m, '✅')
          } catch (e) {
              console.error('[qrmake]', e?.message || e)
              await reactTo(sock, m, '❌')
              return reply(`❌ Gagal membuat QR: ${e?.message || 'terjadi kesalahan'}`)
          }
      }
  }

  handler.command = ['qrscan', 'qrmake']
  handler.help = ['qrscan (reply gambar)', 'qrmake <teks/link> --fg --bg --size --margin --ec']
  handler.tags = ['convert']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/qrscan", feature)

let handler = (m, ctx) => rbRun("convert/qrscan", m, ctx)

handler.command = ['qrscan', 'qrmake']
handler.help = ['qrscan (reply gambar)', 'qrmake <teks/link> --fg --bg --size --margin --ec']
handler.tags = ['convert']
handler.limit = true

export default handler
