import { takeWebsiteScreenshot, validateScreenshotUrl, SS_VIEWS, findView } from '../../library/sswebClient.js'

const DEVICES = ['desktop_fhd', 'desktop', 'tablet', 'mobile']
const ICON = { desktop: '🖥️', horizontal: '↔️', hp: '📱', vertikal: '↕️' }
const DESC = { desktop: 'Layar lebar komputer', horizontal: 'Tampilan mendatar', hp: 'Layar HP', vertikal: 'Tampilan tegak' }
const HELP = (p, c) => `乂 *SSWEB / RECORD WEB*\n\n📌 Screenshot (pilih tampilan lewat tombol):\n> ${p}${c} https://example.com\n\n⚡ Langsung tanpa tombol:\n> ${p}${c} https://example.com hp\n> tampilan: desktop, horizontal, hp, vertikal, semua\n\n🎥 Rekam video:\n> ${p}${c} video https://example.com`

function parse(raw) {
  const o = { video: false, all: false, view: '', device: '', url: '', duration: 8000 }
  for (const word of raw.split(/\s+/).filter(Boolean)) {
    const w = word.toLowerCase()
    if (w === 'video') o.video = true
    else if (w === 'semua' || w === 'all') o.all = true
    else if (findView(w)) o.view = findView(w)
    else if (DEVICES.includes(w)) o.device = w
    else if (/^\d{4,5}$/.test(w)) o.duration = Number(w)
    else if (!o.url) o.url = word
  }
  return o
}

async function recordWebsiteVideo(url, device, duration, fetchImpl) {
  const res = await fetchImpl('https://shinana-bentosnap.hf.space/api/record', {
    method: 'POST',
    headers: { accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, device, duration_ms: duration, fps: 30, scroll: true, dark_mode: false, wait_ms: 1500 }),
    signal: AbortSignal.timeout(120000)
  })
  const raw = await res.text()
  let data; try { data = JSON.parse(raw) } catch { data = null }
  if (!res.ok) throw new Error(`Provider record HTTP ${res.status}${raw ? `: ${raw.slice(0, 220)}` : ''}`)
  const link = [data?.url, data?.video, data?.result, data?.output, data?.data?.url, data?.result?.url].find(v => typeof v === 'string' && /^https?:\/\//i.test(v.trim()))
  if (!link) throw new Error('Provider record tidak mengembalikan URL video yang valid.')
  return link.trim()
}

async function sendPicker({ conn, m, prefix = '.', replyV1, reply }, deps, url, video) {
  const say = typeof replyV1 === 'function' ? replyV1 : reply
  const base = `${prefix}ssweb${video ? ' video' : ''} ${url}`
  const text = `乂 *${video ? 'RECORD WEB' : 'SSWEB'}*\n\n🌐 ${url}\n\nPilih tampilan lewat tombol di bawah.\n\nTombol tidak muncul? Ketik:\n> ${base} desktop / horizontal / hp / vertikal${video ? '' : ' / semua'}`
  try {
    if (url.length > 150) throw new Error('URL terlalu panjang untuk tombol')
    const ns = deps.baileys || await import('@whiskeysockets/baileys')
    const { generateWAMessageFromContent, proto } = ns.default?.proto ? ns.default : ns
    const rows = Object.keys(SS_VIEWS).map(k => ({ header: 'Tampilan', title: `${ICON[k]} ${SS_VIEWS[k].label}`, description: DESC[k], id: `${base} ${k}` }))
    if (!video) rows.push({ header: 'Tampilan', title: '🗂️ Semua tampilan', description: 'Kirim keempat tampilan sekaligus', id: `${base} semua` })
    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
            body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
            footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-MD V18 • SSWEB' }),
            header: proto.Message.InteractiveMessage.Header.fromObject({ title: video ? '🎥 Pilih Tampilan' : '📸 Pilih Tampilan', hasMediaAttachment: false }),
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
              buttons: [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: 'Pilih Tampilan', sections: [{ title: 'Tampilan Website', rows }] }) }],
              messageParamsJson: '{}'
            })
          })
        }
      }
    }, { quoted: m, userJid: m.sender })
    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
  } catch (e) {
    console.error('[SSWEB PICKER]', e?.message || e)
    await say?.(text.replace('Pilih tampilan lewat tombol di bawah.\n\nTombol tidak muncul? Ketik:', 'Tombol tidak bisa dikirim. Pilih tampilan dengan mengetik:'))
  }
}

export async function executeSsweb(context = {}, deps = {}) {
  const { command = 'ssweb', prefix = '.', text = '', m = {}, conn, replyV1, reply } = context
  const say = typeof replyV1 === 'function' ? replyV1 : reply
  const send = typeof deps.sendMessage === 'function' ? deps.sendMessage : conn?.sendMessage?.bind(conn)
  const fetchImpl = deps.fetchImpl || globalThis.fetch
  const take = deps.takeWebsiteScreenshot || takeWebsiteScreenshot
  const raw = String(text || '').trim()
  if (!raw) { await say?.(HELP(prefix, command)); return true }

  const o = parse(raw)
  if (command === 'recordweb') o.video = true
  if (!o.url) { await say?.(`Masukkan URL. Contoh: ${prefix}${command} https://example.com hp`); return true }
  if (o.video && o.all) { await say?.('Opsi *semua* hanya untuk screenshot. Untuk video pilih satu tampilan.'); return true }
  if (o.duration < 1000 || o.duration > 30000) { await say?.('Durasi video harus di antara 1000–30000 ms.'); return true }
  if (typeof send !== 'function') throw new Error('Koneksi WhatsApp tidak menyediakan conn.sendMessage.')

  let target
  try { target = validateScreenshotUrl(o.url).toString() } catch (e) { await say?.(`❌ ${e.message}`); return true }

  if (!o.view && !o.device && !o.all) { await sendPicker(context, deps, target, o.video); return true }

  await send(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
  try {
    if (o.video) {
      const v = SS_VIEWS[o.view]
      const device = v?.device || o.device || 'desktop_fhd'
      const res = await fetchImpl(await recordWebsiteVideo(target, device, o.duration, fetchImpl), { signal: AbortSignal.timeout(45000) })
      if (!res.ok) throw new Error(`Gagal mengunduh hasil video dari provider (HTTP ${res.status}).`)
      const video = Buffer.from(await res.arrayBuffer())
      if (!video.length || video.length > 40 * 1024 * 1024) throw new Error('Ukuran video kosong atau melebihi 40 MiB.')
      await send(m.chat, { video, mimetype: 'video/mp4', caption: `乂 *WEB RECORD*\n\n🌐 URL: ${target}\n📱 Tampilan: ${v?.label || device}\n⏱️ Durasi: ${o.duration} ms` }, { quoted: m })
    } else {
      const views = o.all ? Object.keys(SS_VIEWS) : [o.view || '']
      const gagal = []
      for (const view of views) {
        try {
          const r = await take(target, { view, device: o.device, fetchImpl })
          await send(m.chat, { image: r.buffer, caption: `乂 *SS WEB*\n\n🌐 URL: ${target}\n📱 Tampilan: ${SS_VIEWS[view]?.label || o.device}\n🛠️ Provider: ${r.provider}` }, { quoted: m })
        } catch (e) {
          if (views.length === 1) throw e
          gagal.push(`${SS_VIEWS[view].label}: ${String(e.message || e).slice(0, 120)}`)
        }
      }
      if (gagal.length === views.length) throw new Error(gagal.join(' | '))
      if (gagal.length) await say?.(`⚠️ Sebagian tampilan gagal:\n> ${gagal.join('\n> ')}`)
    }
    await send(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
  } catch (e) {
    console.error('[SSWEB ERROR]', e?.stack || e)
    await send(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
    await say?.(`❌ ${o.video ? 'Gagal merekam website' : 'Gagal mengambil screenshot'}: ${String(e?.message || e).slice(0, 700)}`)
  }
  return true
}

export default {
  name: 'tools-ssweb',
  commands: ["ssweb", "recordweb"],
  async execute(context) { return executeSsweb(context) }
}
