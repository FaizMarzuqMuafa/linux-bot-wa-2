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

import { waError } from '../../lib/platform/whatsapp/client.js'
import { ACCESS, denied, getPending, rowText, phoneOf, SHOW } from '../../lib/features/group/commands/accreq-core.js'

let handler = async (m, ctx) => {
    const { sock, prefix, jid, reply, command } = ctx
    const cmd = String(command || '').toLowerCase()
    if (await denied(m, ctx, ACCESS[cmd] || { group: true, admin: true })) return

    let pending
    try {
        pending = await getPending(sock, jid)
    } catch (e) {
        return reply(`Gagal mengambil daftar permintaan.\n${waError(e)}`)
    }

    if (!pending.length) {
        return reply('📭 Tidak ada permintaan bergabung.\n\n_Pastikan "Setujui anggota baru" aktif di info grup._')
    }
    const rows = pending.slice(0, SHOW).map(rowText).join('\n')
    const more = pending.length > SHOW ? `\n…dan ${pending.length - SHOW} lainnya` : ''
    return reply(
        `📥 *PERMINTAAN BERGABUNG* (${pending.length})\n\n${rows}${more}\n\n` +
        `acc all → terima semua\nacc 10 → terima 10 pertama\n${prefix}tolakreq all → tolak semua`,
        { mentions: pending.slice(0, SHOW).map(r => `${phoneOf(r)}@s.whatsapp.net`) }
    )
}

handler.command = ['listreq', 'reqjoin']
handler.help = ['listreq']
handler.tags = ['group']

export default handler
