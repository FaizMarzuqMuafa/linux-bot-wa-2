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
import { aiodl } from '../../lib/services/scraper.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const HOSTS = /(^|\.)(tiktok\.com|instagram\.com|youtu\.be|youtube\.com|facebook\.com|fb\.watch|twitter\.com|x\.com)$/i
  const MAX_IMAGES = 5
  const recent = new Map()
  const busy = new Set()

  function findUrl(text) {
      for (const raw of String(text).match(/https?:\/\/[^\s]+/gi) || []) {
          try {
              const u = new URL(raw.replace(/[),.!?]+$/, ''))
              if (HOSTS.test(u.hostname)) return u.href
          } catch {}
      }
      return null
  }

  const handler = async (m, { sock, jid }) => {
      if (!global.db?.groups?.[jid]?.autodl) return false
      const url = findUrl(m.text || m.body)
      if (!url) return false

      const key = `${jid}|${url}`
      if (busy.has(jid) || Date.now() - (recent.get(key) || 0) < 60_000) return true
      recent.set(key, Date.now())
      if (recent.size > 200) recent.delete(recent.keys().next().value)

      busy.add(jid)
      try {
          await reactTo(sock, m, '⏳')
          const result = await Promise.race([
              aiodl(url),
              new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 90_000))
          ])
          const media = result?.media || []
          if (!media.length) throw new Error('media kosong')

          const caption = result.title ? String(result.title).slice(0, 900) : undefined
          const video = media.find(x => x.type === 'video')
          if (video) {
              await sock.sendMessage(jid, { video: { url: video.url }, caption }, { quoted: m })
          } else {
              const images = media.filter(x => x.type !== 'audio').slice(0, MAX_IMAGES)
              for (const [i, item] of images.entries()) {
                  await sock.sendMessage(jid, { image: { url: item.url }, caption: i === 0 ? caption : undefined }, { quoted: m })
              }
              const audio = media.find(x => x.type === 'audio')
              if (!images.length && audio) await sock.sendMessage(jid, { audio: { url: audio.url }, mimetype: 'audio/mpeg' }, { quoted: m })
          }
          await reactTo(sock, m, '✅')
          return true
      } catch (e) {
          console.error('[AUTODL]', e?.message || e)
          await reactTo(sock, m, '❌').catch(() => {})
          return true
      } finally {
          busy.delete(jid)
      }
  }

  handler.tags = ['download']
  handler.customPrefix = /https?:\/\/\S*(tiktok\.com|instagram\.com|youtu\.be|youtube\.com|facebook\.com|fb\.watch|twitter\.com|x\.com)\S*/i

  handler.native = true
  return handler
}

rbRegister("download/autodl-run", feature)

let handler = (m, ctx) => rbRun("download/autodl-run", m, ctx)

handler.tags = ['download']
handler.customPrefix = /https?:\/\/\S*(tiktok\.com|instagram\.com|youtu\.be|youtube\.com|facebook\.com|fb\.watch|twitter\.com|x\.com)\S*/i

export default handler
