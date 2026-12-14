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
import fs from 'fs'
import os from 'os'
import path from 'path'
import crypto from 'crypto'
import * as baileys from '@whiskeysockets/baileys'
import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { getMeta, isAdminJid } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const COLOR_PRESETS = {
    pink: 'ff69b4',
    biru: '1e90ff',
    ungu: '9b59b6',
    hitam: '121212',
    hijau: '2ecc71',
    merah: 'e74c3c',
    kuning: 'f1c40f',
    oren: 'e67e22',
    putih: 'f5f6fa'
  }

  // ---------- encoder protobuf minimal ----------
  const varint = (v) => {
    let n = BigInt(v)
    if (n < 0n) n += 1n << 64n
    const out = []
    while (n > 0x7fn) {
      out.push(Number(n & 0x7fn) | 0x80)
      n >>= 7n
    }
    out.push(Number(n))
    return Buffer.from(out)
  }
  const tag = (field, wire) => varint((field << 3) | wire)
  const fVarint = (field, v) => Buffer.concat([tag(field, 0), varint(v)])
  const fBytes = (field, b) => {
    const buf = Buffer.isBuffer(b) ? b : Buffer.from(b)
    return Buffer.concat([tag(field, 2), varint(buf.length), buf])
  }
  const fFixed32 = (field, v) => {
    const b = Buffer.alloc(4)
    b.writeUInt32LE(v >>> 0)
    return Buffer.concat([tag(field, 5), b])
  }
  const fFloat = (field, v) => {
    const b = Buffer.alloc(4)
    b.writeFloatLE(v)
    return Buffer.concat([tag(field, 5), b])
  }

  const encodeChatTheme = (t) => {
    const parts = [fVarint(1, t.settingTimestampMs || Date.now())]
    if (t.clearTheme) {
      parts.push(fVarint(2, 1))
    } else if (t.solidColor) {
      const { backgroundLightArgb, backgroundDarkArgb, isDoodleEnabled = true } = t.solidColor
      parts.push(fBytes(11, Buffer.concat([
        fFixed32(1, backgroundLightArgb),
        fFixed32(2, backgroundDarkArgb),
        fVarint(3, isDoodleEnabled ? 1 : 0)
      ])))
    } else if (t.customImage) {
      const { directPath, mediaKey, fileEncSha256, fileSha256, dimLevel = 0 } = t.customImage
      parts.push(fBytes(13, Buffer.concat([
        fBytes(1, Buffer.from(directPath)),
        fBytes(2, mediaKey),
        fBytes(3, fileEncSha256),
        fBytes(4, fileSha256),
        fFloat(5, dimLevel)
      ])))
    }
    return Buffer.concat(parts)
  }

  const padMax16 = (msg) => {
    if (typeof baileys.writeRandomPadMax16 === 'function') return baileys.writeRandomPadMax16(msg)
    const len = (crypto.randomBytes(1)[0] & 0x0f) + 1
    return Buffer.concat([Buffer.from(msg), Buffer.alloc(len, len)])
  }

  // ---------- media ----------
  const pickImageSource = (m) => {
    for (const s of [m.quoted, m]) {
      if (!s || typeof s.download !== 'function') continue
      const mime = String(s.mimetype || s.msg?.mimetype || '')
      if (/^image\//i.test(mime)) return s
    }
    return null
  }

  const fetchUrlBuffer = async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const ctype = res.headers.get('content-type') || ''
    if (!/^image\//i.test(ctype)) throw new Error('URL bukan file gambar')
    return Buffer.from(await res.arrayBuffer())
  }

  const encryptChatWallpaper = (imgBuf) => {
    const mediaKey = crypto.randomBytes(32)
    const expanded = Buffer.from(
      crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from('WhatsApp Chat Wallpaper Keys'), 112)
    )
    const iv = expanded.subarray(0, 16)
    const cipherKey = expanded.subarray(16, 48)
    const macKey = expanded.subarray(48, 80)

    const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv)
    const enc = Buffer.concat([cipher.update(imgBuf), cipher.final()])
    const mac = crypto.createHmac('sha256', macKey).update(Buffer.concat([iv, enc])).digest().subarray(0, 10)
    const encFile = Buffer.concat([enc, mac])

    return {
      encFile,
      mediaKey,
      fileSha256: crypto.createHash('sha256').update(imgBuf).digest(),
      fileEncSha256: crypto.createHash('sha256').update(encFile).digest()
    }
  }

  const uploadDirectWallpaperMms = async (sock, encFile, fileEncSha256) => {
    const mediaConn =
      (await sock.refreshMediaConn?.(false).catch(() => null)) ||
      (await sock.refreshMediaConn?.(true).catch(() => null))
    const auth = mediaConn?.auth
    const hosts = mediaConn?.hosts?.length ? mediaConn.hosts : [{ hostname: 'mmg.whatsapp.net' }]
    if (!auth) return null

    const token = fileEncSha256.toString('base64url')
    for (const h of hosts) {
      const host = h.hostname || h
      const url = `https://${host}/mms/chat-wallpaper-image/${encodeURIComponent(token)}?auth=${encodeURIComponent(auth)}&token=${encodeURIComponent(token)}`
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream', Origin: 'https://web.whatsapp.com' },
          body: encFile
        })
        if (!res.ok) continue
        const json = await res.json().catch(() => null)
        const directPath = json?.direct_path || json?.directPath
        if (directPath) return directPath
      } catch {}
    }
    return null
  }

  const uploadWallpaper = async (sock, imgBuf) => {
    const { encFile, mediaKey, fileSha256, fileEncSha256 } = encryptChatWallpaper(imgBuf)

    const directMmsPath = await uploadDirectWallpaperMms(sock, encFile, fileEncSha256)
    if (directMmsPath) return { directPath: directMmsPath, mediaKey, fileEncSha256, fileSha256 }

    const tmpFile = path.join(os.tmpdir(), `wp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.enc`)
    try {
      fs.writeFileSync(tmpFile, encFile)
      const up = await sock.waUploadToServer(tmpFile, {
        fileEncSha256B64: fileEncSha256.toString('base64'),
        mediaType: 'image'
      })
      if (!up?.directPath) throw new Error('Server CDN tidak mengembalikan directPath')
      return { directPath: up.directPath, mediaKey, fileEncSha256, fileSha256 }
    } finally {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile)
    }
  }

  // ---------- handler ----------
  let handler = async (m, { sock, jid, text, prefix, command, reply }) => {
    const pfx = prefix || '.'
    const chat = m.chat || jid
    const react = (e) => sock.sendMessage(chat, { react: { text: e, key: m.key } }).catch(() => {})

    const meta = await getMeta(sock, chat).catch(() => null)
    if (!meta) return reply('❌ Gagal mengambil metadata grup~')

    const isBotAdmin = isAdminJid(meta, sock.user?.id, sock.user?.lid)
    if (meta.restrict && !isBotAdmin) {
      return reply('❌ Jadikan bot sebagai Admin Grup dulu supaya bisa mengubah tema grup~')
    }

    const q = String(text || '').trim()
    const imgSource = pickImageSource(m)
    const urlMatch = q.match(/^(https?:\/\/\S+)$/i)

    if (!q && !imgSource) {
      return reply(
        `🎨 *GANTI TEMA & WALLPAPER GRUP*\n\n` +
        `• *Warna Hex:* ${pfx}${command} #ff69b4\n` +
        `• *Warna Cepat:* ${pfx}${command} pink\n` +
        `  _(pink, biru, ungu, hitam, hijau, merah, kuning, oren, putih)_\n` +
        `• *Wallpaper Foto:* Reply/kirim foto, dokumen gambar, atau link foto + ${pfx}${command}\n` +
        `• *Reset Bawaan:* ${pfx}${command} reset\n\n` +
        `✨ ${global.namebot || 'By YannRzy'}`
      )
    }

    await react('⏳')

    try {
      const themePayload = { settingTimestampMs: Date.now() }
      const presetHex = COLOR_PRESETS[q.toLowerCase()]
      const hexInput = presetHex || (/^#?[0-9a-f]{6}$/i.test(q) ? q.replace('#', '') : null)
      let modeLabel = ''

      if (/^(reset|hapus|clear|limpar)$/i.test(q)) {
        themePayload.clearTheme = true
        modeLabel = 'Reset ke tema bawaan'
      } else if (hexInput) {
        const cor = (0xff000000 | parseInt(hexInput, 16)) >>> 0
        themePayload.solidColor = { backgroundLightArgb: cor, backgroundDarkArgb: cor, isDoodleEnabled: true }
        modeLabel = `Warna #${hexInput.toUpperCase()}`
      } else if (imgSource || urlMatch) {
        const imgBuf = imgSource ? await imgSource.download() : await fetchUrlBuffer(urlMatch[1])
        if (!Buffer.isBuffer(imgBuf) || !imgBuf.length) {
          throw new Error('Buffer gambar kosong atau gagal diunduh')
        }
        const up = await uploadWallpaper(sock, imgBuf)
        themePayload.customImage = {
          directPath: up.directPath,
          mediaKey: up.mediaKey,
          fileEncSha256: up.fileEncSha256,
          fileSha256: up.fileSha256,
          dimLevel: 0
        }
        modeLabel = imgSource ? 'Wallpaper (foto)' : 'Wallpaper dari URL'
      } else {
        return reply(
          `Format tidak dikenali~ Gunakan kode hex (\`#ff69b4\`), nama warna (\`pink\`), reply foto/dokumen gambar, atau ketik \`${pfx}${command} reset\``
        )
      }

      // Message { protocolMessage(12) { type(2)=34, chatThemeSetting(30)=<theme> } }
      const msg = fBytes(12, Buffer.concat([fVarint(2, 34), fBytes(30, encodeChatTheme(themePayload))]))

      const me = sock.authState?.creds?.me || sock.user || {}
      const modo = meta.addressingMode || 'lid'
      const meId = modo === 'lid' && me.lid ? me.lid : me.id
      const { ciphertext } = await sock.signalRepository.encryptGroupMessage({
        group: chat,
        data: padMax16(msg),
        meId
      })

      await sock.sendNode({
        tag: 'message',
        attrs: {
          id: baileys.generateMessageIDV2(me.id),
          to: chat,
          type: 'media',
          addressing_mode: modo
        },
        content: [
          {
            tag: 'enc',
            attrs: { v: '2', type: 'skmsg', mediatype: 'chat_theme' },
            content: ciphertext
          }
        ]
      })

      await react('✅')
      return reply(`✅ Berhasil mengubah tema grup!\n🎨 *Tema:* ${modeLabel}\n\n✨ ${global.namebot || 'By Nimzz'}`)
    } catch (err) {
      await react('❌')
      return reply(`❌ Gagal mengubah tema grup:\n${err.message}`)
    }
  }

  handler.command = ['tema', 'settema', 'theme', 'temagc']
  handler.help = ['tema <#hex|warna|reset>', 'tema (reply foto)']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister('group/tema', feature)

let handler = (m, ctx) => rbRun('group/tema', m, ctx)

handler.command = ['tema', 'settema', 'theme', 'temagc']
handler.help = ['tema <#hex|warna|reset>', 'tema (reply foto)']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
