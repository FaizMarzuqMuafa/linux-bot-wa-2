import axios from 'axios'

// key ini dipakai semua user, limit lebih cepat habis. Buat akun di https://rizkyrohan.ai.id dan tempel key kamu.
global.kyzoapi = global.kyzoapi || {
  url: 'https://rizkyrohan.ai.id',
  key: 'kyzo_8c654bff7c735cff'
}

const BASE_URL = 'https://rizkyrohan.ai.id'
const POLL_MS = 4000
const MAX_WAIT_MS = 20 * 60 * 1000
const MAX_POLL_ERRORS = 5

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function getApi() {
  const api = global.kyzoapi || {}
  return {
    url: String(api.url || BASE_URL).replace(/\/+$/, ''),
    key: api.key || ''
  }
}

function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function parseArgs(text) {
  const parts = text.split('|').map(p => p.trim())
  let url = ''
  let rest = []

  const urlIndex = parts.findIndex(isHttpUrl)
  if (urlIndex !== -1) {
    url = parts[urlIndex]
    rest = parts.filter((_, i) => i !== urlIndex)
  } else {
    const found = text.match(/https?:\/\/[^\s|]+/i)
    if (found) {
      url = found[0]
      rest = text.replace(found[0], '').split('|').map(p => p.trim())
    }
  }

  let instruction = rest[0] || ''
  let sampleInput = rest[1] || ''

  if (instruction && !sampleInput && isHttpUrl(instruction)) {
    sampleInput = instruction
    instruction = ''
  }

  return { url, instruction, sampleInput }
}

const fmtTime = sec => {
  const s = Math.max(0, Math.round(sec))
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`
}

// Kaguya V10 memberi `sock` (bukan `conn`) dan `reply` lewat context
const handler = async (m, ctx) => {
  const { text, prefix, command } = ctx
  const sock = ctx.sock || ctx.conn
  const reply = ctx.reply || (t => sock.sendMessage(m.chat, { text: t }, { quoted: m }))
  const p = prefix || '.'
  const cmd = command || 'scraperv2'

  const usage =
    'Masukkan URL website.\n\n' +
    'Contoh:\n' +
    `${p}${cmd} https://example.com\n` +
    `${p}${cmd} https://chatai.com | ambil chat ai nya | hai\n` +
    `${p}${cmd} https://anime.com | ambil search, detail, dan link stream | one piece\n` +
    `${p}${cmd} https://igdl.com | ambil downloader nya | https://www.instagram.com/p/xxxxx\n` +
    `${p}${cmd} https://igdl.com ambil downloader nya\n` +
    `${p}${cmd} https://chatai.com | | hai`

  if (!text?.trim()) return reply(usage)

  const { url: link, instruction, sampleInput } = parseArgs(text)
  if (!link) return reply('URL website tidak ditemukan.\n\n' + usage)

  let target
  try {
    target = new URL(link)
  } catch {
    return reply('URL tidak valid.')
  }

  const api = getApi()
  if (!api.key) return reply('global.kyzoapi.key belum diatur.')

  let sent = null
  let lastText = ''

  const show = async body => {
    if (body === lastText) return
    lastText = body
    try {
      if (!sent) {
        sent = await sock.sendMessage(m.chat, { text: body }, { quoted: m })
      } else {
        await sock.sendMessage(m.chat, { text: body, edit: sent.key })
      }
    } catch (e) {
      console.error('[scraperv2] gagal kirim/edit pesan:', e?.message || e)
      // kalau edit gagal, kirim sebagai pesan baru supaya tidak diam
      if (sent) {
        try { sent = await sock.sendMessage(m.chat, { text: body }, { quoted: m }) } catch {}
      }
    }
  }

  const header =
    `*AUTO SCRAPER AI*\n` +
    `Website: ${target.hostname}\n` +
    (instruction ? `Instruksi: ${instruction}\n` : '') +
    (sampleInput ? `Input: ${sampleInput.slice(0, 100)}\n` : '')

  let reacted = false
  try {
    await sock.sendMessage(m.chat, { react: { text: '⏱️', key: m.key } })
    reacted = true
  } catch {}

  try {
    await show(`${header}\nMembuat job...`)

    let jobId = ''
    try {
      const { data } = await axios.post(
        `${api.url}/api/autoscraper-create`,
        { link, instruksi: instruction, input: sampleInput },
        {
          params: { key: api.key },
          headers: { 'Content-Type': 'application/json' },
          timeout: 30000,
          validateStatus: () => true
        }
      )
      if (!data?.status || !data?.job) {
        await show(`${header}\nGagal membuat job:\n${data?.message || 'respons tidak valid'}`)
        return
      }
      jobId = data.job
    } catch (error) {
      await show(`${header}\nGagal menghubungi API: ${error.message}`)
      return
    }

    await show(`${header}Job: ${jobId}\n\nMenunggu proses...`)

    const startedAt = Date.now()
    let errors = 0
    let final = null

    while (Date.now() - startedAt < MAX_WAIT_MS) {
      await sleep(POLL_MS)

      let data
      try {
        const res = await axios.get(`${api.url}/api/autoscraper-status`, {
          params: { key: api.key, job: jobId },
          timeout: 20000,
          validateStatus: () => true
        })
        data = res.data
        errors = 0
      } catch {
        if (++errors >= MAX_POLL_ERRORS) {
          await show(`${header}Job: ${jobId}\n\nGagal mengecek status berulang kali. Cek manual lewat endpoint autoscraper-status (job: ${jobId}).`)
          return
        }
        continue
      }

      if (data?.status === 'proses') {
        const riwayat = (data.riwayat || []).map(r => `• ${r.step}`).join('\n')
        await show(
          `${header}Job: ${jobId}\n\n` +
          `*${data.step}*\n` +
          `Langkah ke-${data.total_step} • ${fmtTime(data.berjalan_detik)}\n` +
          (riwayat ? `\nRiwayat:\n${riwayat}` : '')
        )
        continue
      }

      final = data
      break
    }

    if (!final) {
      await show(`${header}Job: ${jobId}\n\nMelebihi batas waktu tunggu ${MAX_WAIT_MS / 60000} menit. Job mungkin masih berjalan di server.`)
      return
    }

    if (final.status !== true) {
      await show(`${header}Job: ${jobId}\n\n✗ Gagal${final.step ? ` (${final.step})` : ''}:\n${final.message || 'tidak diketahui'}`)
      return
    }

    const results = Array.isArray(final.result) ? final.result : []
    await show(`${header}Job: ${jobId}\n\n✓ Selesai, mengirim ${results.length} file...`)

    const failedSend = []
    for (const [i, item] of results.entries()) {
      let buffer = null

      if (item.url) {
        try {
          const res = await axios.get(item.url, {
            responseType: 'arraybuffer',
            timeout: 60000,
            maxContentLength: 20 * 1024 * 1024
          })
          buffer = Buffer.from(res.data)
        } catch {}
      }
      if (!buffer && item.code) buffer = Buffer.from(item.code, 'utf8')

      if (!buffer) {
        failedSend.push(item)
        continue
      }

      const baseName = String(item.name === 'cloudflare' ? 'cloudflare' : (item.file || `scraper-${item.name}`)).replace(/\.(cjs|js|txt)$/i, '')
      const fileName = `${baseName}.cjs`

      const status = item.name === 'cloudflare'
        ? 'helper'
        : item.tes_berhasil ? 'berhasil' : 'bermasalah, lihat komentar di bawah kode'

      try {
        await sock.sendMessage(m.chat, {
          document: buffer,
          mimetype: 'text/javascript',
          fileName,
          caption:
            `AUTO SCRAPER AI (${i + 1}/${results.length})\n\n` +
            `Website: ${target.hostname}\n` +
            `Scraper: ${item.name}\n` +
            `Tujuan: ${item.tujuan || '-'}\n` +
            `Status tes: ${status}` +
            (item.url ? `\nLink: ${item.url}` : '')
        }, { quoted: m })
      } catch (e) {
        console.error('[scraperv2] gagal kirim file:', e?.message || e)
        failedSend.push(item)
      }
    }

    const list = results
      .map((r, i) => `${i + 1}. ${r.name} ${r.name === 'cloudflare' ? '•' : (r.tes_berhasil ? '✓' : '!')} — ${r.tujuan || '-'}`)
      .join('\n')

    await show(
      `${header}Job: ${jobId}\n\n` +
      `✓ *Proses selesai*\n` +
      `Cloudflare: ${final.cloudflare || '-'}\n` +
      `Turnstile: ${final.turnstile ? 'terdeteksi' : 'tidak terdeteksi'}\n\n` +
      `Scraper:\n${list}\n\n` +
      (final.penjelasan ? `Penjelasan:\n${final.penjelasan}\n\n` : '') +
      (failedSend.length ? `Gagal mengirim ${failedSend.length} file (cek link di API).\n` : '') +
      (final.catatan ? `Catatan: ${final.catatan}` : '')
    )
  } catch (error) {
    await show(`${header}\nScraper error:\n${error?.message || String(error)}`)
  } finally {
    if (reacted) {
      try { await sock.sendMessage(m.chat, { react: { text: '', key: m.key } }) } catch {}
    }
  }
}

handler.help = [
  'scraperv2 <url>',
  'scraperv2 <url> | <instruksi>',
  'scraperv2 <url> | <instruksi> | <contoh input>',
  'scraperv2 <url> <instruksi>'
]
handler.tags = ['tools']
handler.command = ['scraperv2']
handler.limit = true

export default handler
