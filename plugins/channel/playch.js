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
import axios from 'axios'
import yts from 'yt-search'
import { reactTo } from '../../lib/utils/file.js'
import { ytdl, fallbackToMp3Buffer, toPTT } from '../../lib/services/scraper.js'
import { parseRef, metadata, getCurrent, assertCanPost, explain } from './setch.js'

// Fallback pencarian YouTube langsung (dipakai kalau yt-search gagal/kosong,
// biasanya karena YouTube membalas halaman consent/berbeda struktur tanpa header yang pas).
async function ytSearchDirect(query) {
  const { data: html } = await axios.get('https://www.youtube.com/results', {
    params: { search_query: query, hl: 'en', gl: 'US' },
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cookie': 'CONSENT=YES+1'
    },
    timeout: 20000
  })

  const match = html.match(/var ytInitialData\s*=\s*(\{.+?\});/s) || html.match(/ytInitialData"?\]?\s*=\s*(\{.+?\});/s)
  if (!match) return []

  let data
  try { data = JSON.parse(match[1]) } catch { return [] }

  const contents =
    data?.contents?.twoColumnSearchResultsRenderer?.primaryContents
      ?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents || []

  const videos = []
  for (const item of contents) {
    const v = item?.videoRenderer
    if (!v?.videoId) continue
    videos.push({
      videoId: v.videoId,
      title: v.title?.runs?.map((r) => r.text).join('') || v.title?.simpleText || '',
      url: `https://www.youtube.com/watch?v=${v.videoId}`,
      author: { name: v.ownerText?.runs?.[0]?.text || v.longBylineText?.runs?.[0]?.text || '-' },
      thumbnail: v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url || ''
    })
  }
  return videos
}

// Sumber audio sama seperti .play / .play2: coba API izuka-api dulu,
// ytdl() (ymcdn.org) cuma dipakai kalau API utama gagal.
async function getAudio(url) {
  try {
    const { data } = await axios.get(
      `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`,
      { timeout: 60000 }
    )
    const download = data?.result?.download_url || data?.result?.download
    if (download) return { download, title: data?.result?.title }
  } catch (e) {
    console.error('[PLAYCH API]', e.message)
  }

  const fallback = await ytdl(url, 'mp3')
  if (fallback?.status && fallback?.dl) {
    return { download: fallback.dl, title: fallback.title, fallback: true }
  }

  throw new Error(fallback?.mess || 'Gagal mendapatkan audio')
}

async function downloadAudio(url, fallback = false) {
  if (fallback) return fallbackToMp3Buffer(url)

  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 120000,
    maxContentLength: 100 * 1024 * 1024,
    maxBodyLength: 100 * 1024 * 1024
  })

  const type = String(res.headers['content-type'] || '').toLowerCase()
  if (type.includes('text/html') || type.includes('application/json')) {
    throw new Error('URL download tidak mengembalikan audio')
  }

  return Buffer.from(res.data)
}

async function searchYoutube(query) {
  try {
    const videos = (await yts(query)).videos || []
    if (videos.length) return videos
  } catch (e) {
    console.error('[PLAYCH] yts gagal:', e?.message || e)
  }
  try {
    return await ytSearchDirect(query)
  } catch (e) {
    console.error('[PLAYCH] fallback search gagal:', e?.message || e)
    return []
  }
}

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      const p = prefix || '.'
      const input = String(text || '').trim()

      if (!input) {
          return reply(
              '*YOUTUBE PLAY KE SALURAN*\n\n' +
              `Format:\n- \`${p}${command} <judul lagu> | <id@newsletter / link saluran>\`\n- \`${p}${command} <judul lagu>\` (ke saluran bawaan .setch)\n\n` +
              `*Contoh:*\n- \`${p}${command} honeystars | 12036323xxxxxxxxx@newsletter\``
          )
      }

      let query, channelName = 'YouTube', targetRaw = ''
      if (/^action\|send\|/i.test(input)) {
          const [q, , cname, cid] = input.replace(/^action\|send\|/i, '').split('|').map((v) => v.trim())
          query = q
          channelName = cname || channelName
          targetRaw = cid
      } else {
          const [q, ...rest] = input.split('|')
          query = (q || '').trim()
          targetRaw = rest.join('|').trim()
      }
      if (!query) return reply('Judul lagu kosong.')

      let channelId, channelLabel
      try {
          if (targetRaw) {
              const ref = parseRef(targetRaw)
              if (!ref) return reply('ID/link saluran tidak valid!\nContoh: 12036323xxxxxxxxx@newsletter')
              if (ref.type === 'jid') { channelId = ref.jid; channelLabel = ref.jid }
              else { const md = await metadata(sock, ref); channelId = md.id; channelLabel = md.name; assertCanPost(md) }
          } else {
              const cur = getCurrent()
              if (!cur) return reply(`Belum ada saluran tujuan. Tulis "| <id@newsletter>" atau atur dulu: ${p}setch <link saluran>`)
              channelId = cur.id; channelLabel = cur.name
              assertCanPost(cur)
          }
      } catch (err) {
          return reply(`❌ ${explain(err)}`)
      }

      await reactTo(sock, m, '⏳')

      try {
          const first = (await searchYoutube(query))?.[0]
          if (!first?.url) {
              await reactTo(sock, m, '❌')
              return reply(`Lagu tidak ditemukan untuk pencarian: "${query}"`)
          }

          const audio = await getAudio(first.url)
          const audioBuf = await downloadAudio(audio.download, audio.fallback)

          const ptt = await toPTT(audioBuf, 'mp3')
          let pttBuffer
          try { pttBuffer = ptt.data } finally { try { await ptt.delete() } catch {} }

          const { prepareWAMessageMedia, generateMessageIDV2, proto } = await import('@whiskeysockets/baileys')
          const prepared = await prepareWAMessageMedia(
              { audio: pttBuffer, mimetype: 'audio/ogg; codecs=opus', ptt: true },
              { upload: sock.waUploadToServer, jid: channelId }
          )
          const payload = {
              audioMessage: {
                  ...prepared.audioMessage,
                  ptt: true,
                  mimetype: 'audio/ogg; codecs=opus',
                  waveform: new Uint8Array([100, 80, 60, 100, 40, 80, 100, 50])
              }
          }
          await sock.query({
              tag: 'message',
              attrs: { to: channelId, id: generateMessageIDV2(sock.user?.id), type: 'media' },
              content: [{ tag: 'plaintext', attrs: { mediatype: 'audio' }, content: proto.Message.encode(payload).finish() }]
          })

          await reply(
              '*AUDIO BERHASIL DIKIRIM KE SALURAN!*\n' +
              '----------------------------------------\n' +
              `*Judul:* ${audio.title || first.title}\n` +
              `*Channel:* ${first.author?.name || channelName}\n` +
              `*Target:* ${channelLabel}\n` +
              `*Sumber:* ${first.url}\n\n` +
              `© ${global.namebot || 'Kaguya MD'}`
          )
          await reactTo(sock, m, '✨')
      } catch (err) {
          console.error('[PLAYCH ERROR]:', err)
          await reactTo(sock, m, '❌')
          return reply('Gagal memproses audio ke saluran: ' + (err.message || err))
      }
  }

  handler.command = ['playch']
  handler.help = ['playch <lagu> | <id@newsletter>']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/playch", feature)

let handler = (m, ctx) => rbRun("channel/playch", m, ctx)

handler.command = ['playch']
handler.help = ['playch <lagu> | <id@newsletter>']
handler.tags = ['channel']
handler.owner = true

export default handler
