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
import crypto from 'crypto'
import { join } from 'path'
import { tmpdir } from 'os'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { generateWAMessage, jidNormalizedUser } from '@whiskeysockets/baileys'
import { pickMedia } from '../../lib/utils/file.js'

const exec = promisify(execFile)

const feature = async ({ rbG, rbLib }) => {
  const TARGET = 'status@broadcast'
  const DEFAULT = {
    songId: '712910459726731',
    title: 'Date a Live',
    artist: 'sweet ARMS',
    audioUrl: 'https://video.xx.fbcdn.net/o1/v/t2/f2/m69/AQOKY_XyUcoGk3a32ciK6pZJQw-3FZ877gvmr6qd6xdFeQQCoVQGIoFdWxgavMs97EhGmzw4c48sEb_3crzA2OGu.mp4?strext=1&_nc_cat=111&_nc_sid=ef5aa3&_nc_ht=video.xx.fbcdn.net&_nc_ohc=u9YaNcPYR1cQ7kNvwG9BLwl&efg=eyJ2ZW5jb2RlX3RhZyI6Inhwdl9wcm9ncmVzc2l2ZS5WSV9VU0VDQVNFX1BST0RVQ1RfVFlQRS4uQzMuMC5wcm9ncmVzc2l2ZV9hdWRpb19hYWNwXzQ4X2ZyYWdfMl9hdWRpbyIsInhwdl9hc3NldF9pZCI6MTEwODk4MTE0MDQxMTEyNCwiYXNzZXRfYWdlX2RheXMiOjE2MjAsInZpX3VzZWNhc2VfaWQiOjEwNTY4LCJkdXJhdGlvbl9zIjoyNzcsInVybGdlbl9zb3VyY2UiOiJ3d3cifQ%3D%3D&ccb=17-1&_nc_ss=7d289&_nc_zt=28&oh=00_AQQYmfI3rQwQdPUoGYWnxntwFXGQ-KL8NzkqT6OVOHi5xQ&oe=6B04985B',
    cover: '/home/container/media/menu.jpg'
  }
  const MAX_SECONDS = 25

  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const react = (sock, m, text) => sock.sendMessage(m.chat, { react: { text, key: m.key } }).catch(() => null)
  const isJid = j => typeof j === 'string' && /@(s\.whatsapp\.net|lid)$/.test(j)

  const findTag = (node, tag) => {
    if (!node || typeof node !== 'object') return null
    if (Array.isArray(node)) {
      for (const child of node) {
        const hit = findTag(child, tag)
        if (hit) return hit
      }
      return null
    }
    if (node.tag === tag) return node
    return findTag(node.content, tag)
  }

  const encryptArtwork = (plain) => {
    const mediaKey = crypto.randomBytes(32)
    const expanded = Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from('WhatsApp Music Artwork Keys'), 112))
    const iv = expanded.subarray(0, 16)
    const cipherKey = expanded.subarray(16, 48)
    const macKey = expanded.subarray(48, 80)
    const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv)
    const enc = Buffer.concat([cipher.update(plain), cipher.final()])
    const mac = crypto.createHmac('sha256', macKey).update(iv).update(enc).digest().subarray(0, 10)
    const ciphertext = Buffer.concat([enc, mac])
    const sha = b => crypto.createHash('sha256').update(b).digest()
    return {
      mediaKey,
      ciphertext,
      token: sha(ciphertext).toString('base64'),
      shaPlain: sha(plain),
      shaEnc: sha(ciphertext)
    }
  }

  const uploadArtwork = async (sock, art) => {
    for (let i = 0; i < 8; i++) {
      try {
        const res = await sock.query({ tag: 'iq', attrs: { type: 'set', xmlns: 'w:m', to: 's.whatsapp.net' }, content: [{ tag: 'media_conn', attrs: {} }] })
        const mc = findTag(res, 'media_conn')
        const hosts = (mc?.content || []).filter(n => n?.tag === 'host').map(n => n.attrs.hostname)
        const host = hosts[i % hosts.length] || hosts[0]
        if (!host) throw new Error('host upload tidak tersedia')
        const url = `https://${host}/newsletter/newsletter-music-artwork/${art.token}?auth=${encodeURIComponent(mc.attrs.auth)}&token=${art.token}`
        const up = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: art.ciphertext })
        if (up.status === 200) {
          const d = JSON.parse(await up.text())
          if (d?.direct_path) return d
        }
      } catch {}
      await sleep(1500)
    }
    return null
  }

  let handler = async (m, { sock, text, reply, prefix, command }) => {
    if (sock.platform === 'telegram' || sock.platform === 'discord') return reply('❌ Fitur ini hanya untuk WhatsApp.')
    const P = prefix || '.'

    let raw = String(text || '')
    const toAll = /(^|\s)--all(\s|$)/i.test(raw)
    raw = raw.replace(/(^|\s)--all(?=\s|$)/gi, ' ').trim()
    const [title, artist, songId, audioUrl] = raw.split('|').map(s => s.trim())

    if (/^(help|bantuan)$/i.test(raw)) {
      return reply(`*STATUS MUSIK*\n\n• ${P}${command} — pakai lagu & cover bawaan (status hanya terlihat olehmu)\n• ${P}${command} <judul>|<artis>|<songId>|<link audio>\n• Reply gambar → jadi cover & artwork\n• Reply audio/VN → jadi sumber lagu\n• Tambah *--all* → kirim ke semua kontak dari grup yang diikuti bot\n\nDurasi klip maksimal ${MAX_SECONDS} detik.`)
    }

    await react(sock, m, '⏳')
    const dir = fs.mkdtempSync(join(tmpdir(), 'swmusik-'))
    try {
      const media = pickMedia(m)
      const mime = media?.mime || ''
      let cover = /image/.test(mime) ? await media.download() : null
      let audio = /audio/.test(mime) ? await media.download() : null

      if (!Buffer.isBuffer(cover) || !cover.length) {
        if (!fs.existsSync(DEFAULT.cover)) throw new Error(`Cover bawaan tidak ada (${DEFAULT.cover}). Reply sebuah gambar.`)
        cover = fs.readFileSync(DEFAULT.cover)
      }
      if (!Buffer.isBuffer(audio) || !audio.length) {
        const res = await fetch(audioUrl || DEFAULT.audioUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
        if (!res.ok) throw new Error(`Gagal mengunduh audio (HTTP ${res.status}). Link mungkin kedaluwarsa — reply audio atau beri link baru.`)
        audio = Buffer.from(await res.arrayBuffer())
      }

      const meta = { title: title || DEFAULT.title, artist: artist || DEFAULT.artist, songId: songId || DEFAULT.songId }

      const coverSrc = join(dir, 'cover.img'), artFile = join(dir, 'art.jpg')
      fs.writeFileSync(coverSrc, cover)
      await exec('ffmpeg', ['-y', '-i', coverSrc, '-vf', 'scale=480:480:force_original_aspect_ratio=increase,crop=480:480', '-frames:v', '1', '-q:v', '3', artFile])
      const art = encryptArtwork(fs.readFileSync(artFile))

      const audioFile = join(dir, 'audio.bin'), clip = join(dir, 'clip.mp4')
      fs.writeFileSync(audioFile, audio)
      const probe = await exec('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audioFile])
      const seconds = Math.min(MAX_SECONDS, Math.max(1, Math.floor(parseFloat(probe.stdout.trim()) || MAX_SECONDS)))
      await exec('ffmpeg', ['-y', '-loop', '1', '-i', coverSrc, '-i', audioFile, '-filter_complex', '[0:v]scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=25,format=yuv420p[v]', '-map', '[v]', '-map', '1:a', '-t', String(seconds), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-movflags', '+faststart', clip])
      const video = fs.readFileSync(clip)

      const uploaded = await uploadArtwork(sock, art)
      if (!uploaded) throw new Error('Upload artwork gagal setelah beberapa percobaan')

      const audience = new Set()
      if (sock.user?.id) audience.add(jidNormalizedUser(sock.user.id))
      if (toAll) {
        const all = await sock.groupFetchAllParticipating()
        for (const g of Object.values(all)) for (const p of g.participants || []) {
          const jid = [p.phoneNumber, p.jid, p.id, p.lid].find(isJid)
          if (jid) audience.add(jidNormalizedUser(jid))
        }
      }
      const statusJidList = [...audience]

      const messageId = '3EB0' + crypto.randomBytes(9).toString('hex').toUpperCase()
      const msg = await generateWAMessage(TARGET, { video, caption: '' }, { upload: sock.waUploadToServer, userJid: sock.user?.id, messageId })
      const node = msg.message.videoMessage
      node.contextInfo = {
        statusSourceType: 1,
        statusAttributions: [{
          type: 3,
          music: { authorName: meta.artist, songId: meta.songId, title: meta.title, author: meta.artist, artistAttribution: '', isExplicit: false }
        }]
      }
      node.annotations = [{
        embeddedContent: {
          embeddedMusic: {
            songId: meta.songId,
            author: meta.artist,
            title: meta.title,
            artistAttribution: '',
            isExplicit: false,
            musicSongStartTimeInMs: 0,
            derivedContentStartTimeInMs: 0,
            overlapDurationInMs: seconds * 1000,
            artworkDirectPath: uploaded.direct_path,
            artworkUrl: uploaded.url,
            artworkSha256: art.shaPlain,
            artworkEncSha256: art.shaEnc,
            artworkMediaKey: art.mediaKey
          }
        },
        embeddedAction: true
      }]

      await sock.relayMessage(TARGET, msg.message, { messageId, statusJidList })
      await react(sock, m, '✅')
      reply(`✅ Status musik terkirim.\n🎵 ${meta.title} — ${meta.artist}\n⏱️ ${seconds} detik • 👥 ${statusJidList.length} penerima`)
    } catch (e) {
      console.error('[SWMUSIK ERROR]', e)
      await react(sock, m, '❌')
      reply(`❌ Gagal membuat status musik: ${e?.message || e}`)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }

  handler.command = ['swmusik']
  handler.help = ['swmusik <judul>|<artis>|<songId>|<link audio> (reply gambar/audio)']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/swmusik", feature)

let handler = (m, ctx) => rbRun("owner/swmusik", m, ctx)

handler.command = ['swmusik']
handler.help = ['swmusik <judul>|<artis>|<songId>|<link audio> (reply gambar/audio)']
handler.tags = ['owner']
handler.owner = true

export default handler
