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

import { runGuardFeature, DEFAULT_TOXIC } from '../../lib/features/group/commands/guard-engine.js'

let handler = (m, ctx) => runGuardFeature('antitoxic', m, ctx, async ({ sub, value, cfg, set, reply }) => {
        const words = new Set(cfg.words || DEFAULT_TOXIC)
        const word = value.toLowerCase()
        if (sub === 'add' && word) {
            words.add(word)
            set({ words: [...words] })
            await reply(`Kata *${word}* ditambahkan (${words.size} kata).`)
            return true
        }
        if (sub === 'del' && word) {
            if (!words.delete(word)) { await reply(`Kata *${word}* tidak ada di daftar.`); return true }
            set({ words: [...words] })
            await reply(`Kata *${word}* dihapus (${words.size} kata).`)
            return true
        }
        if (sub === 'list') { await reply(`*▢ KATA TERLARANG* (${words.size})\n${[...words].join(', ')}`); return true }
        if (sub === 'reset') {
            set({ words: undefined })
            await reply('Daftar kata dikembalikan ke bawaan.')
            return true
        }
    })

handler.command = ['antitoxic']
handler.hide = ['antitoxic']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
