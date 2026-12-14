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

import { saveDB } from '../../lib/core/runtime.js'
import { ACCESS, OWNER_ONLY, denied } from '../../lib/features/group/commands/accreq-core.js'

let handler = async (m, ctx) => {
    const { text, prefix, jid, reply } = ctx

    const argNow = String(text || '').trim().toLowerCase()
    const globalSwitch = /^(all|semua|global)\b/.test(argNow)
    if (await denied(m, ctx, globalSwitch ? OWNER_ONLY : ACCESS.reqnotif)) return

    const arg = String(text || '').trim().toLowerCase()
    const off = (global.db.reqnotifOff ||= {})
    const gm = arg.match(/^(?:all|semua|global)\s*(\S*)/)
    if (gm) {
        const v = gm[1]
        if (/^(off|mati|0|false)$/.test(v)) { global.db.reqnotifAllOff = true; try { saveDB(global.db) } catch { } return reply('🔕 Notif permintaan masuk *dimatikan untuk SEMUA grup*.') }
        if (/^(on|nyala|1|true)$/.test(v)) { delete global.db.reqnotifAllOff; try { saveDB(global.db) } catch { } return reply('🔔 Notif permintaan masuk *dinyalakan untuk semua grup* (kecuali yang dimatikan per grup).') }
        return reply(`Notif global: *${global.db.reqnotifAllOff ? 'MATI' : 'NYALA'}*\n\n${prefix}reqnotif all on\n${prefix}reqnotif all off`)
    }
    if (/^(off|mati|0|false)$/.test(arg)) { off[jid] = true; try { saveDB(global.db) } catch { } return reply('🔕 Notif permintaan masuk grup *dimatikan* untuk grup ini.') }
    if (/^(on|nyala|1|true)$/.test(arg)) { delete off[jid]; try { saveDB(global.db) } catch { } return reply('🔔 Notif permintaan masuk grup *dinyalakan* untuk grup ini.') }
    return reply(`Notif permintaan masuk: *${off[jid] ? 'MATI' : 'NYALA'}*\n\n${prefix}reqnotif on\n${prefix}reqnotif off`)
}

handler.command = ['reqnotif']
handler.help = ['reqnotif <on|off>']
handler.tags = ['group']

export default handler
