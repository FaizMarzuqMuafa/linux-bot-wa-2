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
import { wrapClassic, oneCommand, sendAlbum } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _igexport = (() => {
  const BASE_URL = 'https://igexport.com'

  const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

  const handler = async (m, { sock, text, args, reply, usedPrefix, command }) => {
  	const botName = global.namebot || 'Bot'
  	const rawUrl = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '') || args[0]

  	const igMatch = rawUrl?.match(/https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|reels|tv)\/[a-zA-Z0-9_\-\.]+/i)
  	const targetUrl = igMatch ? igMatch[0] : null

  	if (!targetUrl) {
  		return reply(
  			`📸 *INSTAGRAM*\n\nDownload postingan atau reel Instagram.\n\n*COMMAND:*\n- \`${usedPrefix}ig\` — Download post/reel (alias: instagram, igexport).\n\n*PENGGUNAAN:*\n\`${usedPrefix}ig <url post / reel>\`\nAtau reply pesan yang berisi link dengan \`${usedPrefix}ig\``
  		)
  	}

  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null)

  	try {
  		const isReel = /instagram\.com\/(?:reel|reels|tv)\//i.test(targetUrl)
  		const endpoint = isReel
  			? `${BASE_URL}/api/ig-reels/?url=${encodeURIComponent(targetUrl)}`
  			: `${BASE_URL}/api/ig-photo/?url=${encodeURIComponent(targetUrl)}`

  		const { data } = await axios.get(endpoint, {
  			headers: {
  				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  				'Accept': 'application/json',
  				'Referer': `${BASE_URL}/id/video-download/`
  			},
  			timeout: 30000
  		})

  		if (!data?.ok) {
  			throw new Error('Media Instagram tidak ditemukan atau akun bersifat privat.')
  		}

  		if (isReel) {
  			const videoUrl = data.media?.videoUrl
  			if (!videoUrl) {
  				throw new Error('Video Reel tidak ditemukan pada respon server.')
  			}

  			const caption = [
  				'🎬 *INSTAGRAM REELS DOWNLOADER*',
  				'─────────────────────────',
  				`• 🌐 *Source:* Igexport`,
  				'',
  				`© ${botName}`
  			].join('\n')

  			await sock.sendMessage(m.chat, {
  				video: { url: videoUrl },
  				mimetype: 'video/mp4',
  				fileName: data.media?.filename || 'instagram_reel.mp4',
  				caption
  			}, { quoted: m })

  			await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  			return
  		}

  		const items = (data.media?.items || []).filter(item => item?.url)
  		if (!items.length) {
  			throw new Error('Tidak ada media yang dapat diunduh.')
  		}

  		if (items.length > 1) {
  			await sendAlbum(sock, m.chat, items.map((it, i) => ({
  				type: it.type === 'video' ? 'video' : 'image',
  				url: it.url,
  				caption: i === 0 ? `📸 *Instagram Media* (${items.length} item)\n\n© ${botName}` : ''
  			})), { quoted: m })
  			await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  			return
  		}

  		for (let i = 0; i < items.length; i++) {
  			const item = items[i]
  			const isVideo = item.type === 'video'
  			const caption = items.length > 1
  				? `📸 *Instagram Media* [${i + 1}/${items.length}]\n\n© ${botName}`
  				: `✨ *Instagram Downloaded*\n\n© ${botName}`

  			if (isVideo) {
  				await sock.sendMessage(m.chat, {
  					video: { url: item.url },
  					mimetype: 'video/mp4',
  					fileName: item.filename || 'instagram.mp4',
  					caption
  				}, { quoted: m })
  			} else {
  				await sock.sendMessage(m.chat, {
  					image: { url: item.url },
  					caption
  				}, { quoted: m })
  			}

  			if (items.length > 1 && i < items.length - 1) {
  				await delay(1200)
  			}
  		}

  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)

  	} catch (e) {
  		console.error('[IGEXPORT ERROR]:', e.response?.data || e.message || e)
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
  		return reply(`❌ Gagal mengunduh media Instagram: ${e.message || e}`)
  	}
  }

  handler.help = ['ig <url>']
  handler.tags = ['download']
  handler.command = ['ig', 'instagram']
  handler.limit = true

  const __plugin = wrapClassic(handler)
  __plugin.limit = 1

    return __plugin
  })()

  _igexport.tags = ['download']


  const rbPlugin = oneCommand(_igexport, 'igexport')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ig", feature)

let handler = (m, ctx) => rbRun("download/ig", m, ctx)

handler.command = ['igexport', 'ig', 'instagram']
handler.help = ['igexport']
handler.tags = ['download']
handler.limit = 1

export default handler
