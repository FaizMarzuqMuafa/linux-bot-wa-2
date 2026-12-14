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

import { groupsWith, save, rupiah, shuffle, addMoney, getSock } from '../group-social.js'

export async function finish(jid, g, sock) {
    if (g.done) return
    g.done = true
    const pool = Object.keys(g.users)
    const winners = shuffle(pool).slice(0, g.winners)
    g.result = winners
    save()
    const prizeMoney = /^\d+$/.test(g.prize) ? Number(g.prize) : 0
    if (prizeMoney) for (const w of winners) await addMoney(sock, g.users[w].jid, g.users[w].name, prizeMoney).catch(() => null)
    const mentions = winners.map(w => g.users[w].jid)
    const text = winners.length
        ? `🎉 *GIVEAWAY SELESAI*\n🎁 Hadiah: ${prizeMoney ? '💰 ' + rupiah(prizeMoney) : g.prize}\n👥 Peserta: ${pool.length}\n\n🏆 Pemenang:\n${winners.map((w, i) => `${i + 1}. @${w}`).join('\n')}${prizeMoney ? '\n\n_Uang sudah masuk ke dompet RPG pemenang._' : '\n\n_Hubungi admin untuk klaim hadiah._'}`
        : `😢 *GIVEAWAY SELESAI*\nHadiah: ${g.prize}\nTidak ada peserta, tidak ada pemenang.`
    await sock.sendMessage(jid, { text, mentions }).catch(() => null)
}

if (!global.__gaSweeper) {
    global.__gaSweeper = setInterval(async () => {
        const sock = getSock(); if (!sock || !global.db) return
        for (const [jid, gd] of groupsWith('giveaway')) { const g = gd.giveaway; if (g && !g.done && Date.now() >= g.until) await finish(jid, g, sock) }
    }, 15000)
    global.__gaSweeper.unref?.()
}
