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

import { primaryPrefix } from '../../lib/core/plugin-engine.js'
import { thumbImage } from '../../lib/utils/thumb-source.js'

const DEFAULTS = {
    on: false,
    interval: 20,
    groups: [],
    text: '',
    link: 'https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16',
    button: 'information',
    lastRun: 0
}

const MIN_INTERVAL = 5
const TICK = 30 * 1000
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const getCfg = () => ({ ...DEFAULTS, ...(global.db?.promosi || {}) })

const saveCfg = (patch) => {
    global.db.promosi = { ...getCfg(), ...patch }
}

function buildMessage(cfg) {
    const nama = global.namebot || 'Bot'
    const p = primaryPrefix() || '.'

    const body = `> *halow semuanya, ${nama} izin promosi yaa*`
    const footer = (cfg.text?.trim() || `
${nama} siap bantu kebutuhan kamu.

Cek produk yang tersedia lewat *${p}produk*, atau ketik *${p}menu* untuk lihat semua fitur.

Untuk informasi terbaru, update, dan promo lainnya, silakan kunjungi saluran resmi di link bawah ini
`).trim()

    return { body, footer }
}

async function sendPromo(sock, jid, cfg) {
    const { body, footer } = buildMessage(cfg)
    const text = [body, footer, `${cfg.button}: ${cfg.link}`].join('\n\n')

    const promoImage = thumbImage('utama')
    if (promoImage) {
        try {
            return await sock.sendMessage(jid, { image: promoImage, caption: text })
        } catch (e) {
            console.error('[PROMOSI] gambar gagal:', e.message)
        }
    }

    return sock.sendMessage(jid, { text })
}

async function broadcast(sock, cfg) {
    let ok = 0
    let fail = 0
    for (const jid of cfg.groups) {
        try {
            await sendPromo(sock, jid, cfg)
            ok++
        } catch (e) {
            fail++
            console.error(`[PROMOSI] gagal kirim ke ${jid}:`, e.message)
        }
        await sleep(5000 + Math.floor(Math.random() * 5000))
    }
    return { ok, fail }
}

let running = false

async function tick() {
    if (running) return
    const cfg = getCfg()
    if (!cfg.on || !cfg.groups.length) return
    if (Date.now() - cfg.lastRun < cfg.interval * 60 * 1000) return

    const sock = global.sock
    if (!sock?.user) return

    running = true
    try {
        saveCfg({ lastRun: Date.now() })
        const { ok, fail } = await broadcast(sock, cfg)
        console.log(`[PROMOSI] terkirim ${ok} grup, gagal ${fail}`)
    } catch (e) {
        console.error('[PROMOSI] tick error:', e.message)
    } finally {
        running = false
    }
}

if (global.__promosiTimer) clearInterval(global.__promosiTimer)
global.__promosiTimer = setInterval(tick, TICK)
global.__promosiTimer.unref?.()

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const p = prefix || primaryPrefix() || '.'
    const parsed = String(text || '').trim().match(/^(\S*)\s*([\s\S]*)$/)
    const sub = parsed?.[1] || ''
    const value = (parsed?.[2] || '').trim()
    const cfg = getCfg()

    switch (sub.toLowerCase()) {
        case 'on': {
            if (!cfg.groups.length) return reply(`Belum ada grup. Tambah dulu dengan *${p}promosi addgrup*`)
            saveCfg({ on: true, lastRun: 0 })
            return reply(`Auto promosi *aktif*. Dikirim tiap *${cfg.interval} menit* ke *${cfg.groups.length}* grup (kiriman pertama dalam ±30 detik).`)
        }

        case 'off': {
            saveCfg({ on: false })
            return reply('Auto promosi *dimatikan*.')
        }

        case 'addgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!target.endsWith('@g.us')) return reply(`Kirim perintah ini di dalam grup, atau pakai id grup:\n${p}promosi addgrup 1203xxxxxxxx@g.us\n\n(id grup bisa dilihat dengan *${p}idgrup*)`)
            if (cfg.groups.includes(target)) return reply('Grup itu sudah ada di daftar.')
            saveCfg({ groups: [...cfg.groups, target] })
            return reply(`Grup ditambahkan. Total: *${cfg.groups.length + 1}* grup.`)
        }

        case 'delgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!cfg.groups.includes(target)) return reply('Grup itu tidak ada di daftar.')
            saveCfg({ groups: cfg.groups.filter(g => g !== target) })
            return reply('Grup dihapus dari daftar promosi.')
        }

        case 'interval': {
            const minutes = parseInt(value)
            if (!minutes || minutes < MIN_INTERVAL) return reply(`Isi angka menit, minimal *${MIN_INTERVAL}*.\nContoh: ${p}promosi interval 20`)
            saveCfg({ interval: minutes })
            return reply(`Jeda promosi diubah jadi *${minutes} menit*.`)
        }

        case 'set': {
            if (!value) return reply(`Teksnya belum diisi.\nContoh: ${p}promosi set Halo semua! Ada promo hari ini...\n\nReset ke teks bawaan: ${p}promosi set reset`)
            saveCfg({ text: value.toLowerCase() === 'reset' ? '' : value })
            return reply(value.toLowerCase() === 'reset' ? 'Teks promosi dikembalikan ke bawaan.' : 'Teks promosi diperbarui.')
        }

        case 'link': {
            if (!/^https?:\/\//i.test(value)) return reply(`Isi link yang valid.\nContoh: ${p}promosi link https://yannrzy.my.id`)
            saveCfg({ link: value })
            return reply('Link diperbarui.')
        }

        case 'label':
        case 'tombol': {
            if (!value) return reply(`Isi label link-nya.\nContoh: ${p}promosi label kunjungi saluran`)
            saveCfg({ button: value.slice(0, 25) })
            return reply('Label link diperbarui.')
        }

        case 'test': {
            if (!cfg.groups.length) return reply(`Belum ada grup. Tambah dulu dengan *${p}promosi addgrup*`)
            await reply(`Mengirim promosi ke ${cfg.groups.length} grup...`)
            const { ok, fail } = await broadcast(sock, cfg)
            return reply(`Selesai. Berhasil: *${ok}*, gagal: *${fail}*`)
        }

        case 'list': {
            const lines = []
            for (const [i, g] of cfg.groups.entries()) {
                const meta = await sock.groupMetadata(g).catch(() => null)
                lines.push(`${i + 1}. ${meta?.subject || '(tidak bisa dibaca)'}\n   ${g}`)
            }
            return reply(
                `╭─▣「 *AUTO PROMOSI* 」▣─╮\n` +
                `│ Status : *${cfg.on ? 'aktif' : 'nonaktif'}*\n` +
                `│ Jeda   : *${cfg.interval} menit*\n` +
                `│ Tombol : *${cfg.button}*\n` +
                `│ Link   : ${cfg.link}\n` +
                `│ Teks   : ${cfg.text ? 'kustom' : 'bawaan'}\n` +
                `╰─────────────➤\n\n` +
                (lines.length ? `Daftar grup:\n${lines.join('\n')}` : 'Belum ada grup terdaftar.')
            )
        }

        default:
            return reply(
                `*AUTO PROMOSI*\n\n` +
                `${p}promosi on / off\n` +
                `${p}promosi addgrup [idgrup]\n` +
                `${p}promosi delgrup [idgrup]\n` +
                `${p}promosi list\n` +
                `${p}promosi interval <menit>\n` +
                `${p}promosi set <teks>\n` +
                `${p}promosi link <url>\n` +
                `${p}promosi label <teks>\n` +
                `${p}promosi test`
            )
    }
}

handler.command = ['promosi']
handler.tags = ['owner']
handler.owner = true

export default handler
