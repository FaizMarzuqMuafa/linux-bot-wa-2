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

import { updateGroupSetting, DEFAULT_TOXIC, getMeta, botIsAdmin } from '../../../platform/whatsapp/client.js'
import { canManage } from '../group-shield.js'
import { PLUS_FEATURES, PLUS_OPT_IN, PLUS_WARNABLE, PLUS_TITLE, PLUS_ALIAS, PLUS_HELP, plusStatusExtra, plusHandle } from '../group-guard.js'

const get = (jid, type) => global.db.groups?.[jid]?.[type] || {}
const flag = (v) => (v ? 'ON' : 'OFF')
const ON = ['on', 'aktif', 'enable']
const OFF = ['off', 'nonaktif', 'disable', 'mati']
const TEST_MS = 10 * 60_000

const TITLE = {
    antilink: 'ANTILINK',
    antitoxic: 'ANTITOXIC',
    antispam: 'ANTISPAM',
    antidelete: 'ANTIDELETE',
    autoreply: 'AUTOREPLY',
    antisticker: 'ANTISTICKER',
    antiswgc: 'ANTISWGC',
    antitagsw: 'ANTITAGSW',
    antiviewonce: 'ANTIVIEWONCE',
    antiedit: 'ANTIEDIT',
    notiflevel: 'NOTIFLEVEL',
    notifmakan: 'NOTIFMAKAN'
}

const HELP = {
    antilink: (p) => `${p}antilink on\n${p}antilink off\n${p}antilink kick  (hapus pesan + keluarkan pengirim, bisa di-toggle)\n${p}antilink all   (blokir semua jenis link, termasuk www. dan domain tanpa http, bisa di-toggle)\n_Bawaan memblokir semua link berawalan https:// (dan http://) serta link grup / channel WhatsApp. Untuk menangkap juga www. dan domain tanpa http (domain.com) aktifkan ${p}antilink all._`,
    antitoxic: (p) => `${p}antitoxic on\n${p}antitoxic off\n${p}antitoxic add <kata>\n${p}antitoxic del <kata>\n${p}antitoxic list\n${p}antitoxic reset`,
    antispam: (p) => `${p}antispam on\n${p}antispam off\n${p}antispam set <jumlah> <detik>  (bawaan 5 pesan / 6 detik)\n_Melebihi batas dianggap spam._`,
    antidelete: (p) => `${p}antidelete on\n${p}antidelete off\n_Pesan yang dihapus member dikirim ulang oleh bot: teks, foto, video, audio, VN, sticker, dan dokumen. Media lebih dari 12MB hanya diteruskan jika masih tersedia._`,
    antisticker: (p) => `${p}antisticker on\n${p}antisticker off\n${p}antisticker kick  (hapus sticker + keluarkan pengirim, bisa di-toggle)\n_Sticker dari member dihapus. Admin dikecualikan._`,
    antiswgc: (p) => `${p}antiswgc on\n${p}antiswgc off\n${p}antiswgc kick  (hapus + keluarkan pengirim, bisa di-toggle)\n_Status grup dari member dihapus. Admin dikecualikan._`,
    antitagsw: (p) => `${p}antitagsw on\n${p}antitagsw off\n${p}antitagsw kick  (hapus + keluarkan pengirim, bisa di-toggle)\n_Pesan "grup ini disebut di status" dihapus. Admin dikecualikan._`,
    antiedit: (p) => `${p}antiedit on\n${p}antiedit off\n_Pesan teks yang diedit member dikirim ulang oleh bot lengkap dengan teks sebelum dan sesudahnya._`,
    antiviewonce: (p) => `${p}antiviewonce on\n${p}antiviewonce off\n${p}antiviewonce hapus  (hapus juga pesan aslinya, bisa di-toggle)\n_Foto, video, dan audio sekali lihat dikirim ulang sebagai media biasa._`,
    notifmakan: (p) => `${p}enable notifmakan / ${p}disable notifmakan\n${p}makan  (lihat jadwal, ubah jam, tes notif)\n_Bot mengingatkan jam sarapan, makan siang, dan makan malam di grup (WIB). Default: mati._`,
    notiflevel: (p) => `${p}notiflevel on\n${p}notiflevel off\n_Bot mengirim notifikasi di grup saat member naik level (EXP cukup). Default: mati._`,
    autoreply: (p) => `${p}autoreply on\n${p}autoreply off\n${p}autoreply add <pemicu> | <balasan>\n${p}autoreply del <pemicu>\n${p}autoreply list`
}

const WARNABLE = ['antilink', 'antitoxic', 'antispam', 'antisticker', 'antiswgc', 'antitagsw']

function status(type, p, jid) {
    const cfg = get(jid, type)
    const extra = {
        antilink: `\n┃ ✦ Keluarkan : ${flag(cfg.kick)}\n┃ ✦ Semua link : ${flag(cfg.all)}`,
        antitoxic: `\n┃ ✦ Daftar kata : ${(cfg.words || DEFAULT_TOXIC).length}${cfg.words ? ' (custom)' : ' (bawaan)'}`,
        autoreply: `\n┃ ✦ Aturan : ${Object.keys(cfg.rules || {}).length}`,
        antisticker: `\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antiswgc: `\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antitagsw: `\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antiviewonce: `\n┃ ✦ Hapus asli : ${flag(cfg.del)}`,
        antiflood: `\n┃ ✦ Batas : ${cfg.max || 4}x / ${cfg.sec || 30} detik\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antilongtext: `\n┃ ✦ Maks teks : ${cfg.max || 1500}\n┃ ✦ Maks emoji : ${cfg.emoji || 15}\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antiadd: `\n┃ ✦ Kuota member : ${cfg.max || 0} / hari`,
        antistickeraudio: `\n┃ ✦ Mode : ${cfg.mode === 'blacklist' ? 'BLACKLIST' : 'ALL'}\n┃ ✦ Keluarkan : ${flag(cfg.kick)}`,
        antikudeta: `\n┃ ✦ Strict : ${flag(cfg.strict)}`
    }[type] ?? plusStatusExtra(type, cfg)

    const warnLine = WARNABLE.includes(type) ? `\n┃ ✦ Sistem warn : ${flag(cfg.warn)}` : ''
    const warnHelp = WARNABLE.includes(type) ? `\n${p}${type} warn  (pelanggar dapat peringatan, dikeluarkan saat mencapai batas ${p}setwarn; menggantikan kick)` : ''
    return `╭─▣「 *${TITLE[type]}* 」▣─╮\n┃ ✦ Status : *${flag(cfg.on)}*${extra}${warnLine}\n╰─────────────➤\n\n${HELP[type](p)}${warnHelp}`
}

const FEATURES = ['antilink', 'antitoxic', 'antispam', 'antidelete', 'autoreply', 'antisticker', 'antiswgc', 'antitagsw', 'antiviewonce', 'antiedit', 'notiflevel', 'notifmakan']
const ALIAS = {
    link: 'antilink', toxic: 'antitoxic', spam: 'antispam', delete: 'antidelete', del: 'antidelete', reply: 'autoreply',
    sticker: 'antisticker', stiker: 'antisticker', antistiker: 'antisticker',
    swgc: 'antiswgc', statusgrup: 'antiswgc', tagsw: 'antitagsw', tagstatus: 'antitagsw',
    edit: 'antiedit',
    makan: 'notifmakan', jadwalmakan: 'notifmakan', notifmkn: 'notifmakan',
    levelup: 'notiflevel', naiklevel: 'notiflevel', lvlup: 'notiflevel', notiflvl: 'notiflevel',
    viewonce: 'antiviewonce', vo: 'antiviewonce', antivo: 'antiviewonce', antiv1: 'antiviewonce', antisekalilihat: 'antiviewonce'
}
Object.assign(TITLE, PLUS_TITLE)
Object.assign(HELP, PLUS_HELP)
WARNABLE.push(...PLUS_WARNABLE)
FEATURES.push(...PLUS_FEATURES)
Object.assign(ALIAS, PLUS_ALIAS)
PLUS_OPT_IN.push('notifmakan')

// Fitur anti lain di plugins/group yang punya pengaturan sendiri (db: global.db.groups[jid][fitur]).
const EXTRA_FEATURES = ['antiflood', 'antilongtext', 'antiadd', 'antistickeraudio', 'antikudeta']
const EXTRA_OPT_IN = ['antiadd', 'antistickeraudio', 'antikudeta']
const OWNER_ONLY = ['antikudeta']
Object.assign(TITLE, {
    antiflood: 'ANTIFLOOD', antilongtext: 'ANTILONGTEXT', antiadd: 'ANTIADD',
    antistickeraudio: 'ANTISTICKERAUDIO', antikudeta: 'ANTIKUDETA'
})
Object.assign(HELP, {
    antiflood: (p) => `${p}antiflood on\n${p}antiflood off\n${p}antiflood set <jumlah> <detik>  (bawaan 4 pesan sama / 30 detik)\n${p}antiflood warn|kick on/off\n_Pesan yang sama berulang kali dihapus. Admin dikecualikan._`,
    antilongtext: (p) => `${p}antilongtext on\n${p}antilongtext off\n${p}antilongtext max <karakter>  (bawaan 1500)\n${p}antilongtext emoji <jumlah>  (bawaan 15)\n${p}antilongtext warn|kick on/off\n_Teks terlalu panjang atau emoji beruntun dihapus. Admin dikecualikan._`,
    antiadd: (p) => `${p}antiadd on\n${p}antiadd off\n${p}antiadd max <angka>  (kuota member biasa per hari, 0 = tidak boleh)\n_Member yang ditambahkan oleh non-admin dikeluarkan lagi. Admin dan owner bebas. Tidak ikut ${p}enable all._`,
    antistickeraudio: (p) => `${p}antistickeraudio on\n${p}antistickeraudio off\n${p}antistickeraudio mode all|blacklist\n${p}antistickeraudio add|del|list|reset\n${p}antistickeraudio warn|kick on/off\n_Audio sticker dari member dihapus. Tidak ikut ${p}enable all._`,
    antikudeta: (p) => `${p}antikudeta on\n${p}antikudeta off\n${p}antikudeta strict on/off\n${p}antikudeta allow|unallow @user\n_Admin yang menurunkan / mengeluarkan admin lain dibatalkan dan pelakunya diturunkan. Hanya owner bot atau pembuat grup yang boleh mengubah. Tidak ikut ${p}enable all._`
})
FEATURES.push(...EXTRA_FEATURES)
PLUS_OPT_IN.push(...EXTRA_OPT_IN)
Object.assign(ALIAS, {
    flood: 'antiflood', spamteks: 'antiflood',
    longtext: 'antilongtext', tekspanjang: 'antilongtext', antiteks: 'antilongtext',
    add: 'antiadd', antitambah: 'antiadd',
    antiaudiosticker: 'antistickeraudio', audiosticker: 'antistickeraudio', antistcaudio: 'antistickeraudio', antiaudiostiker: 'antistickeraudio',
    kudeta: 'antikudeta'
})

const pickFeature = (v) => {
    const k = String(v || '').toLowerCase()
    return FEATURES.includes(k) ? k : ALIAS[k]
}

function featureList(p, jid) {
    const rows = FEATURES.map((f) => `┃ ${get(jid, f).on ? '🟢' : '🔴'} ${f.padEnd(16)} : *${flag(get(jid, f).on)}*`).join('\n')
    return `╭─▣「 *FITUR GRUP* 」▣─╮\n${rows}\n╰─────────────➤\n\n` +
        `${p}enable <fitur>  → aktifkan\n${p}disable <fitur> → matikan\n` +
        `${p}enable all / ${p}disable all → semuanya\n\n` +
        `Fitur: ${FEATURES.join(', ')}\n_Pengaturan detail: ${p}antilink, ${p}antitoxic, ${p}autoreply, dst._`
}

async function guardNotes(sock, p, jid) {
    const lines = []
    try {
        const meta = await getMeta(sock, jid, true)
        if (!botIsAdmin(sock, meta)) lines.push('⚠️ *Bot belum jadi admin grup*, jadi pesan tidak bisa dihapus dan member tidak bisa dikeluarkan. Jadikan bot admin dulu.')
    } catch {}
    lines.push(`ℹ️ Owner dan admin grup *dikecualikan* dari semua penjaga. Untuk mencoba dengan akunmu sendiri ketik ${p}guardtest on (10 menit).`)
    return `\n\n${lines.join('\n')}`
}

async function toggle(sock, command, text, p, jid, reply, m, ctx) {
    const turnOn = command === 'enable'
    const arg = (text || '').trim().split(/\s+/)[0].toLowerCase()
    if (!arg) return reply(featureList(p, jid))

    // antikudeta hanya boleh diubah owner bot / pembuat grup, dan daftar admin harus dicatat saat dinyalakan.
    const guardOwnerOnly = async (f) => {
        if (!OWNER_ONLY.includes(f)) return true
        const meta = await getMeta(sock, jid, true).catch(() => null)
        return !!meta && await canManage(sock, meta, m, ctx)
    }
    const applyOne = async (f) => {
        updateGroupSetting(jid, f, { on: turnOn })
        if (f === 'antikudeta' && turnOn) {
            const meta = await getMeta(sock, jid, true).catch(() => null)
            const admins = (meta?.participants || []).filter(x => x.admin).map(x => [x.id, x.lid, x.phoneNumber, x.jid].filter(Boolean).map(i => String(i).split('@')[0].split(':')[0]))
            updateGroupSetting(jid, f, { admins })
        }
    }

    if (['all', 'semua'].includes(arg)) {
        const skipped = []
        for (const f of FEATURES) {
            if (turnOn && PLUS_OPT_IN.includes(f)) continue
            if (!(await guardOwnerOnly(f))) { skipped.push(f); continue }
            await applyOne(f)
        }
        const note = skipped.length ? `\n\n⚠️ ${skipped.join(', ')} tidak diubah (hanya owner bot / pembuat grup).` : ''
        return reply(`Semua fitur grup ${turnOn ? 'diaktifkan' : 'dimatikan'}.${turnOn ? `\n_Fitur opsional (${PLUS_OPT_IN.join(', ')}) tidak ikut, nyalakan satu per satu._` : ''}${note}\n\n${featureList(p, jid)}${turnOn ? await guardNotes(sock, p, jid) : ''}`)
    }

    const feature = pickFeature(arg)
    if (!feature) return reply(`Fitur *${arg}* tidak ada.\n\n${featureList(p, jid)}`)
    if (!(await guardOwnerOnly(feature))) return reply(`Hanya owner bot atau pembuat grup yang boleh mengubah *${TITLE[feature]}*, supaya admin lain tidak bisa mematikannya.`)
    await applyOne(feature)
    return reply(`*${TITLE[feature]}* ${turnOn ? 'diaktifkan' : 'dimatikan'} di grup ini.\n\n${featureList(p, jid)}${turnOn ? await guardNotes(sock, p, jid) : ''}`)
}

// Perintah enable / disable <fitur|all>.
export const guardToggle = (command, m, ctx) =>
    toggle(ctx.sock, command, ctx.text, ctx.prefix || '.', ctx.jid, ctx.reply, m, ctx)

// Perintah guardtest on/off.
export async function guardTest(m, { sock, text, prefix, jid, reply }) {
    const p = prefix || '.'
    const arg = (text || '').trim().split(/\s+/)[0].toLowerCase()
    const until = Number(global.db.groups?.[jid]?.guardtest?.until) || 0
    if (ON.includes(arg)) {
        updateGroupSetting(jid, 'guardtest', { until: Date.now() + TEST_MS })
        const active = FEATURES.filter(f => get(jid, f).on)
        return reply(
            `🧪 *MODE TES AKTIF* (${TEST_MS / 60_000} menit)\n\n` +
            `Owner dan admin sekarang ikut diperiksa. Pelanggar hanya dihapus pesannya dan ditegur (tanpa kick / warn).\n\n` +
            `Fitur aktif: ${active.length ? active.join(', ') : '-'}\n` +
            `Coba kirim: kata kasar, stiker, atau link (sesuai fitur yang aktif).\n\nMatikan: ${p}guardtest off` +
            (await guardNotes(sock, p, jid))
        )
    }
    if (OFF.includes(arg)) {
        updateGroupSetting(jid, 'guardtest', { until: undefined })
        return reply('🧪 Mode tes dimatikan. Owner dan admin kembali dikecualikan.')
    }
    return reply(
        `🧪 *MODE TES*: ${until > Date.now() ? `aktif, sisa ${Math.ceil((until - Date.now()) / 60_000)} menit` : 'mati'}\n\n` +
        `${p}guardtest on  → owner & admin ikut diperiksa selama ${TEST_MS / 60_000} menit\n${p}guardtest off` +
        (await guardNotes(sock, p, jid))
    )
}

// Alur umum 1 fitur penjaga: on/off, hook khusus fitur (opsional), warn/kick, lalu status.
// custom({ sub, value, cfg, set, reply, p, jid }) harus mengembalikan true kalau sudah menangani perintah.
export async function runGuardFeature(command, m, { sock, text, prefix, jid, reply }, custom) {
    const p = prefix || '.'
    const raw = (text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()
    const cfg = get(jid, command)
    const set = (patch) => updateGroupSetting(jid, command, patch)

    if (ON.includes(sub)) {
        set({ on: true })
        return reply(`*${TITLE[command]}* diaktifkan di grup ini.`)
    }
    if (OFF.includes(sub)) {
        set({ on: false })
        return reply(`*${TITLE[command]}* dimatikan di grup ini.`)
    }

    if (custom && await custom({ sub, value, cfg, set, reply, p, jid }) === true) return

    if (WARNABLE.includes(command) && sub === 'warn') {
        set({ on: true, warn: !cfg.warn })
        return reply(`${TITLE[command]} ${!cfg.warn ? `memakai sistem warn: pelanggar dapat peringatan dan dikeluarkan setelah ${(global.db.groups?.[jid]?.warn?.limit) || 3}x` : 'tidak lagi memakai sistem warn'}.`)
    }
    if (['antisticker', 'antiswgc', 'antitagsw'].includes(command) && sub === 'kick') {
        set({ on: true, kick: !cfg.kick })
        return reply(`${TITLE[command]} ${!cfg.kick ? 'akan menghapus pesan dan mengeluarkan pengirim' : 'hanya menghapus pesan'}.`)
    }

    const extra = await plusHandle(command, sub, value, { cfg, set, reply, p, jid, sock, m, text })
    if (extra !== undefined) return extra

    return reply(status(command, p, jid))
}

export { DEFAULT_TOXIC }
