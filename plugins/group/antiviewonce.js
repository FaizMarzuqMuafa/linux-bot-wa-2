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

let handler = (m, ctx) => runGuardFeature('antiviewonce', m, ctx, async ({ sub, cfg, set, reply }) => {
        if (['hapus', 'del', 'delete'].includes(sub)) {
            set({ on: true, del: !cfg.del })
            await reply(`Antiviewonce ${!cfg.del ? 'juga menghapus pesan aslinya (bot harus admin)' : 'hanya mengirim ulang medianya'}.`)
            return true
        }
    })

handler.command = ['antiviewonce']
handler.hide = ['antiviewonce']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
