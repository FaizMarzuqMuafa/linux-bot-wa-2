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
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const API_URL = 'https://api.omegatech.app/api/tools/Nftoken'
  const TIMEOUT = 30000
  const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

  async function generateNftoken() {
    try {
      const { data } = await axios.get(API_URL, {
        params: { action: 'generate' },
        timeout: TIMEOUT,
        headers: {
          'User-Agent': USER_AGENT,
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'en-US,en;q=0.9,id;q=0.8'
        }
      })

      if (!data?.success || !data?.data?.token) {
        return { success: false, error: data?.message || 'Gagal generate token' }
      }

      return {
        success: true,
        token: data.data.token,
        links: data.data.links,
        generatedAt: data.data.generatedAt,
        source: data.source,
        attribution: data.attribution
      }
    } catch (e) {
      if (e.response?.status === 429) {
        return { success: false, error: 'Rate limit! Tunggu beberapa saat lagi, desu.' }
      }
      return { success: false, error: e.response?.data?.message || e.message }
    }
  }

  let handler = async (m, { sock, reply }) => {
    try {
      await reactTo(sock, m, '🕕')
      await reply('⏳ *[ 読み込み中 ]* Generating NF Token Netflix, otoshimono o matte kudasai...')

      const result = await generateNftoken()

      if (!result.success) {
        await reactTo(sock, m, '❌')
        return reply(`❌ *[ エラー ]* Gagal Generate Token:\n_${result.error}_`)
      }

      const { token, links, generatedAt, source, attribution } = result
      const tokenShort = token.length > 50 ? `${token.slice(0, 50)}...` : token

      const checkedAt = generatedAt
        ? new Date(generatedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'medium' })
        : 'Tidak tersedia'

      let caption = `🌸 *[ NETFLIX NF TOKEN ]* 🌸\n`
      caption += `═══════════════════\n\n`
      caption += `📅 *Generated:* ${checkedAt}\n`
      caption += `🌐 *Source:* ${source || 'Omegatech'}\n`
      caption += `👤 *Attribution:* ${attribution || '@Omegatech-01'}\n\n`
      caption += `🔑 *Token:*\n\`\`\`${tokenShort}\`\`\`\n\n`
      caption += `🔗 *Login Links:*\n\n`
      caption += `💻 *PC / Browser:*\n${links?.pc || '-'}\n\n`
      caption += `📱 *Android:*\n${links?.android || '-'}\n\n`
      caption += `📺 *TV (6 digit PIN):*\n${links?.tv6 || '-'}\n\n`
      caption += `📺 *TV (8 digit PIN):*\n${links?.tv8 || '-'}\n\n`
      caption += `📌 *Cara Pakai:*\n`
      caption += `1. Pilih link sesuai device kamu\n`
      caption += `2. Buka di browser / app Netflix\n`
      caption += `3. Otomatis login tanpa password\n\n`
      caption += `⚠️ *Token ini bersifat sementara.* Gunakan secepatnya!\n\n`
      caption += `> *✦ SkyZynssX dev & SkyZynssX*`

      await sock.sendMessage(m.chat, { text: caption }, { quoted: m })
      await reactTo(sock, m, '✅')
    } catch (e) {
      console.error('[NFTOKEN]', e)
      await reactTo(sock, m, '❌')
      return reply('❌ Gagal generate token Netflix.\nAPI mungkin sedang error atau timeout. Coba lagi nanti.')
    }
  }

  handler.command = ['nftoken', 'nft', 'netflixtoken']
  handler.help = ['nftoken']
  handler.tags = ['tools']
  handler.premium = true

  handler.native = true
  return handler
}

rbRegister("tools/nftoken", feature)

let handler = (m, ctx) => rbRun("tools/nftoken", m, ctx)

handler.command = ['nftoken', 'nft', 'netflixtoken']
handler.help = ['nftoken']
handler.tags = ['tools']
handler.premium = true

export default handler
