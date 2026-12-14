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
import { gpt, deepseek, bard } from '../../lib/services/ai/termai.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const MODELS = {
    gpt3: { title: 'GPT-3', run: gpt },
    deepseek: { title: 'DEEPSEEK-R1', run: deepseek },
    bard: { title: 'BARD GOOGLE', run: bard }
  }

  let handler = async (m, { sock, text, prefix, command, reply }) => {
    const model = MODELS[String(command).toLowerCase()]
    const query = String(text || m.quoted?.text || '').trim()
    if (!query) return reply(`Mau tanya apa?\n\n*Contoh:*\n${prefix || '.'}${command} buatkan puisi tentang hujan`)
    try {
      await reactTo(sock, m, '⏳')
      const answer = String(await model.run(query) || '').trim()
      if (!answer) throw new Error('API tidak mengembalikan jawaban.')
      await reactTo(sock, m, '✅')
      return reply(`[ ${model.title} ]\n${answer}`)
    } catch (e) {
      console.error('[TERMAI-CHAT]', e)
      await reactTo(sock, m, '❌')
      return reply(`❌ Gagal: ${e?.message || e}`)
    }
  }

  handler.command = Object.keys(MODELS)
  handler.help = ['gpt3 <pertanyaan>', 'deepseek <pertanyaan>', 'bard <pertanyaan>']
  handler.tags = ['ai']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("ai/termai-chat", feature)

let handler = (m, ctx) => rbRun("ai/termai-chat", m, ctx)

handler.command = ['gpt3', 'deepseek', 'bard']
handler.help = ['gpt3 <pertanyaan>', 'deepseek <pertanyaan>', 'bard <pertanyaan>']
handler.tags = ['ai']
handler.limit = true

export default handler
