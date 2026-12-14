/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const path = require('path')
const fs = require('fs')
const ST = require('../../lib/style')
const B = ST.B

let duckLib = null
function loadLib() {
  if (duckLib) return duckLib
  try {
    duckLib = require('../../lib/duckduckgoai')
    return duckLib
  } catch (e) {
    throw new Error('Modul duckduckgoai gagal dimuat: ' + (e.message || e))
  }
}

const queue = []
let busy = false

async function runQueued(fn) {
  return new Promise((resolve, reject) => {
    queue.push({ fn, resolve, reject })
    drain()
  })
}

async function drain() {
  if (busy || !queue.length) return
  busy = true
  const job = queue.shift()
  try {
    const r = await job.fn()
    job.resolve(r)
  } catch (e) {
    job.reject(e)
  } finally {
    busy = false
    if (queue.length) setImmediate(drain)
  }
}

const IMG_DIR = path.join(__dirname, '..', '..', 'lib', 'database', 'duckai-images')

module.exports = {
  name: 'duckai',
  alias: ['duck', 'duckchat', 'ddgai'],
  category: 'ai',
  cmds: ['duckai', 'duck'],
  desc: 'Tanya Duck.ai (teks + gambar AI, sumber web). Butuh puppeteer-real-browser.',
  run: async ({ sock, m, text, prefix, command, reply, isCreator }) => {
    const quoted = (m.quoted && (m.quoted.text || m.quoted.caption)) || ''
    const q = (text || quoted).trim()

    if (!q || /^(help|bantuan|\?)$/i.test(q)) {
      return reply(
        `${B('DUCK.AI')}\n` +
        `Tanya AI di duck.ai (teks, reasoning, sumber, + gambar bila diminta).\n\n` +
        `${B('Cara pakai')}\n` +
        `• ${prefix}${command} <pertanyaan>\n` +
        `• Reply pesan lalu ketik ${prefix}${command}\n\n` +
        `${B('Contoh')}\n` +
        `${prefix}${command} jelaskan quantum computing singkat\n` +
        `${prefix}${command} buat gambar kucing astronaut di bulan\n\n` +
        `_Proses 20–90 detik (buka browser). Satu antrean global._\n` +
        `_Syarat: npm install puppeteer-real-browser_`
      )
    }

    try {
      require.resolve('puppeteer-real-browser')
    } catch {
      return reply(
        `${B('DUCK.AI')}\n` +
        `Dependency belum terpasang.\n\n` +
        `Jalankan di folder bot:\n` +
        `\`\`\`\nnpm install puppeteer-real-browser\n\`\`\`\n` +
        `Lalu restart bot.`
      )
    }

    let lib
    try {
      lib = loadLib()
    } catch (e) {
      return reply(`${B('DUCK.AI')}\nGagal memuat library:\n${e.message}`)
    }

    const waiting = queue.length + (busy ? 1 : 0)
    await reply(
      `${B('DUCK.AI')}\n` +
      `Sedang memproses${waiting > 0 ? ` (antrean: ${waiting})` : ''}...\n` +
      `_Biasanya 20–90 detik. Mohon tunggu._`
    )

    const typing = () => sock.sendPresenceUpdate('composing', m.chat).catch(() => {})
    typing()
    const tick = setInterval(typing, 5000)

    try {
      if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true })

      const result = await runQueued(() =>
        lib.ask(q, {
          headless: true,
          timeout: 180000,
          imageDir: IMG_DIR,
          debug: false
        })
      )

      clearInterval(tick)
      sock.sendPresenceUpdate('paused', m.chat).catch(() => {})

      const parts = []
      if (result.model) parts.push(`Model: *${result.model}*`)
      if (result.text) parts.push(result.text.trim())
      if (result.reasoning && result.reasoning.trim()) {
        const r = result.reasoning.trim()
        parts.push(`\n${B('Reasoning')}\n${r.length > 1200 ? r.slice(0, 1200) + '…' : r}`)
      }
      if (result.sources && result.sources.length) {
        const src = result.sources.slice(0, 6).map((s, i) => `${i + 1}. ${s.url || s}`).join('\n')
        parts.push(`\n${B('Sumber')}\n${src}`)
      }

      let caption = parts.join('\n\n').trim() || '(tidak ada teks balasan)'
      if (caption.length > 4000) caption = caption.slice(0, 3990) + '…'

      const images = result.savedImages || []
      if (images.length) {
        for (let i = 0; i < images.length; i++) {
          const img = images[i]
          try {
            const buf = fs.readFileSync(img.path)
            const cap = i === 0
              ? (caption + (img.prompt ? `\n\n_Prompt gambar: ${img.prompt}_` : ''))
              : (img.prompt ? `_Prompt: ${img.prompt}_` : '')
            await sock.sendMessage(m.chat, {
              image: buf,
              caption: cap.slice(0, 1024)
            }, { quoted: i === 0 ? m : undefined })
          } catch (e) {
            console.log('[duckai] kirim gambar:', e.message)
          }
          try { fs.unlinkSync(img.path) } catch {}
        }
        if (!images.length) await reply(caption)
      } else {
        await reply(caption)
      }
    } catch (e) {
      clearInterval(tick)
      sock.sendPresenceUpdate('paused', m.chat).catch(() => {})
      console.log('[duckai]', e && e.stack ? e.stack : e)
      const detail = isCreator ? `\n\n_Detail (owner):_\n${e.message || e}` : ''
      return reply(
        `${B('DUCK.AI')}\n` +
        `Gagal menjawab. Coba lagi sebentar.${detail}\n\n` +
        `_Pastikan Chromium bisa jalan di server (puppeteer-real-browser)._`
      )
    }
  }
}
