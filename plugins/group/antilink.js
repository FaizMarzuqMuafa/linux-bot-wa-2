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

import { runGuardFeature } from '../../lib/features/group/commands/guard-engine.js'

let handler = (m, ctx) => runGuardFeature('antilink', m, ctx, async ({ sub, cfg, set, reply }) => {
        if (sub === 'kick') {
            set({ on: true, kick: !cfg.kick })
            await reply(`Antilink ${!cfg.kick ? 'akan menghapus pesan dan mengeluarkan pengirim' : 'hanya menghapus pesan'}.`)
            return true
        }
        if (sub === 'all') {
            set({ on: true, all: !cfg.all })
            await reply(`Antilink sekarang memblokir ${!cfg.all ? 'semua link' : 'link WhatsApp saja'}.`)
            return true
        }
    })

handler.command = ['antilink', 'guard']
handler.hide = ['antilink']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
