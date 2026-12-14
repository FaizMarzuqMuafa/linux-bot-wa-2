const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
const { writeFile, mkdir } = require('node:fs/promises')
const { existsSync, unlinkSync } = require('node:fs')
const { join } = require('node:path')
const axios = require('axios')

module.exports = {
  name: 'fakegc',
  command: ['fakegc', 'fakegrup'],
  category: 'maker',
  desc: 'Membuat fake grup kontak iOS dari foto profil',
  usage: '<Nama Grup | Jumlah Anggota>',
  run: async ({ sock, msg, from, sender, args, text, prefix, reply }) => {
    const m = msg
    const conn = sock

    const contextInfo = m.message?.extendedTextMessage?.contextInfo
    const quotedMessage = contextInfo?.quotedMessage ?? null
    const directMessage = m.message
    const quotedImage = quotedMessage?.imageMessage || quotedMessage?.viewOnceMessage?.message?.imageMessage || quotedMessage?.viewOnceMessageV2?.message?.imageMessage
    const directImage = directMessage?.imageMessage || directMessage?.viewOnceMessage?.message?.imageMessage || directMessage?.viewOnceMessageV2?.message?.imageMessage
    const imageMessage = quotedImage || directImage
    const mime = imageMessage?.mimetype || (imageMessage ? 'image/jpeg' : '')

    if (!/image/.test(mime)) {
      return reply(`*Format Salah!*\n\nReply/kirim foto profil grup lalu beri teks:\n*Contoh:* ${prefix}fakegc RIN MD OFFICIAL | 2 anggota`)
    }

    const rawText = String(text ?? '').trim()
    if (!rawText) {
      return reply(`*Teks grup belum diisi!*\n\n*Penggunaan:* ${prefix}fakegc Nama Grup | Jumlah Anggota\n*Contoh:* ${prefix}fakegc RIN MD OFFICIAL | 2 anggota`)
    }

    const separated = rawText.match(/^(.*?)\s+\|\s+(.*?)$/u)
    const namaInput = String(separated ? separated[1] : rawText).trim()
    const anggotaInput = String(separated ? separated[2] : '2 anggota').trim()
    if (!namaInput || !anggotaInput) {
      return reply(`*Input tidak lengkap!*\n*Contoh:* ${prefix}fakegc Nama Grup | 2 anggota`)
    }
    if (namaInput.length > 180 || anggotaInput.length > 40) {
      return reply('Teks grup maksimal 180 karakter dan jumlah anggota maksimal 40 karakter.')
    }

    try {
      await reply("⏳ Memproses Fake GC iOS...")

      let ppBuffer
      const { downloadMediaMessage } = require('@whiskeysockets/baileys')
      const pino = require('pino')
      const downloadOptions = { logger: pino({ level: 'silent' }), reuploadRequest: conn.updateMediaMessage }

      if (quotedMessage && quotedImage) {
        const quotedKey = {
          ...m.key,
          id: contextInfo?.stanzaId || m.key?.id,
          participant: contextInfo?.participant || m.key?.participant,
          remoteJid: m.key?.remoteJid || from
        }
        ppBuffer = await downloadMediaMessage({ key: quotedKey, message: quotedMessage }, 'buffer', {}, downloadOptions)
      } else if (directImage) {
        ppBuffer = await downloadMediaMessage(m, 'buffer', {}, downloadOptions)
      } else {
        return reply(`*Foto tidak ditemukan!*\n\nReply foto dengan caption *${prefix}fakegc Nama Grup | Jumlah Anggota*, atau kirim foto langsung dengan command tersebut.`)
      }

      if (!Buffer.isBuffer(ppBuffer) || ppBuffer.length === 0) {
        throw new Error('Media gambar kosong atau gagal diunduh. Coba kirim ulang fotonya.')
      }

      const ASSETS_DIR = join(process.cwd(), 'assets', 'fakegc')
      const FONTS_DIR = join(ASSETS_DIR, 'fonts')
      const BG_LOCAL = join(ASSETS_DIR, 'bg_fakegc.jpg')
      const TMP_DIR = join(process.cwd(), 'tmp')

      await mkdir(FONTS_DIR, { recursive: true })
      await mkdir(TMP_DIR, { recursive: true })

      const fonts = [
        { url: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7W0Q5nw.woff2', name: 'Inter-Black-900.woff2', family: 'Inter', weight: '900' },
        { url: 'https://fonts.gstatic.com/s/inter/v13/UcC73FwrK3iLTeHuS_fvQtMwCp50KnMa1ZL7W0Q5nw.woff2', name: 'Inter-Medium-500.woff2', family: 'Inter', weight: '500' }
      ]

      for (const f of fonts) {
        const fPath = join(FONTS_DIR, f.name)
        if (!existsSync(fPath)) {
          const fRes = await axios.get(f.url, { responseType: 'arraybuffer' })
          await writeFile(fPath, Buffer.from(fRes.data))
        }
        GlobalFonts.registerFromPath(fPath, f.family)
      }

      const BG_URL = 'https://raw.githubusercontent.com/ryyntwx/Image-rinn/refs/heads/main/IMG-20260825-WA0312.jpg'
      if (!existsSync(BG_LOCAL)) {
        const bgRes = await axios.get(BG_URL, { responseType: 'arraybuffer' })
        await writeFile(BG_LOCAL, Buffer.from(bgRes.data))
      }

      const bgImg = await loadImage(BG_LOCAL)
      const ppImg = await loadImage(ppBuffer)

      const canvas = createCanvas(bgImg.width, bgImg.height)
      const ctx = canvas.getContext('2d')

      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height)

      ctx.save()
      ctx.beginPath()
      ctx.arc(538, 362, 162, 0, Math.PI * 2, true)
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(ppImg, 538 - 162, 362 - 162, 162 * 2, 162 * 2)
      ctx.restore()

      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `900 64px Inter, "Noto Sans", "Noto Sans Symbols 2", "Noto Color Emoji", sans-serif`
      ctx.fillText(namaInput, 540, 602, Math.max(160, canvas.width - 80))

      const prefixText = 'Grup • '
      ctx.font = `500 37px Inter, "Noto Sans", "Noto Sans Symbols 2", "Noto Color Emoji", sans-serif`
      const prefixWidth = ctx.measureText(prefixText).width
      const maxMemberWidth = Math.max(120, canvas.width - 100 - prefixWidth)
      const memberWidth = Math.min(ctx.measureText(anggotaInput).width, maxMemberWidth)
      const startX = 548 - ((prefixWidth + memberWidth) / 2)

      ctx.fillStyle = '#8E8E93'
      ctx.textAlign = 'left'
      ctx.fillText(prefixText, startX, 684, Math.max(80, prefixWidth))
      ctx.fillStyle = '#34C759'
      ctx.fillText(anggotaInput, startX + prefixWidth, 684, maxMemberWidth)

      ctx.save()
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate(-Math.PI / 7)
      ctx.globalAlpha = 0.78
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = `900 ${Math.max(28, Math.min(48, Math.round(canvas.width * 0.04)))}px Inter, sans-serif`
      ctx.lineWidth = 4
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'
      ctx.fillStyle = 'rgba(190,25,35,0.92)'
      const simLabel = 'SIMULASI • BUKAN TANGKAPAN LAYAR ASLI'
      ctx.strokeText(simLabel, 0, 0, canvas.width * 0.9)
      ctx.fillText(simLabel, 0, 0, canvas.width * 0.9)
      ctx.restore()

      const outPath = join(TMP_DIR, `fakegc-${Date.now()}.png`)
      await writeFile(outPath, await canvas.encode('png'))

      await conn.sendMessage(from, {
        image: { url: outPath },
        caption: `— *FAKE GC IOS* —\n\n✎ *Grup :* ${namaInput}\n✎ *Anggota :* ${anggotaInput}\n\n⚠️ Bukan data grup asli.`
      }, { quoted: m })

      if (existsSync(outPath)) unlinkSync(outPath)

    } catch (e) {
      console.error(e)
      return reply("❌ Error: " + e.message)
    }
  }
}
