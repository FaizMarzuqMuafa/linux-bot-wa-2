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

export const RAR = {
    N:   { urut: 1, emoji: '⚪', bintang: '★',     refund: 500,   poin: 1,  power: [40, 80] },
    R:   { urut: 2, emoji: '🟢', bintang: '★★',    refund: 1500,  poin: 3,  power: [80, 140] },
    SR:  { urut: 3, emoji: '🔵', bintang: '★★★',   refund: 4000,  poin: 8,  power: [140, 220] },
    SSR: { urut: 4, emoji: '🟣', bintang: '★★★★',  refund: 12000, poin: 25, power: [220, 330] },
    UR:  { urut: 5, emoji: '🌈', bintang: '★★★★★', refund: 40000, poin: 80, power: [330, 480] }
}

export const RATE = { UR: 0.7, SSR: 3.3, SR: 12, R: 34, N: 50 }

export const CFG = {
    biaya: 5000,
    biaya10: 45000,
    cooldownDetik: 8,
    maxPullPerHari: 100,
    softPityMulai: 60,
    softNaik: 6,
    hardPity: 80,
    jaminSR: 10,
    jaminSSR: 30,
    maxKizuna: 10,
    peluangFeatured: 0.5
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const c = (r, nama, anime, q = null, img = null) => ({ id: slug(nama), r, nama, anime, q, img })

export const ROSTER = [
    c('UR', 'Makima', 'Chainsaw Man'),
    c('UR', 'Frieren', 'Sousou no Frieren'),
    c('UR', 'Yor Forger', 'Spy x Family'),
    c('UR', 'Rem', 'Re:Zero kara Hajimeru Isekai Seikatsu'),
    c('UR', 'Zero Two', 'Darling in the FranXX'),
    c('UR', 'Kaguya Shinomiya', 'Kaguya-sama wa Kokurasetai'),
    c('SSR', 'Mikasa Ackerman', 'Shingeki no Kyojin'),
    c('SSR', 'Asuna Yuuki', 'Sword Art Online'),
    c('SSR', 'Megumin', 'Kono Subarashii Sekai ni Shukufuku wo!'),
    c('SSR', 'Marin Kitagawa', 'Sono Bisque Doll wa Koi wo Suru'),
    c('SSR', 'Hinata Hyuuga', 'Naruto'),
    c('SSR', 'Violet Evergarden', 'Violet Evergarden'),
    c('SSR', 'Nami', 'One Piece'),
    c('SSR', 'Nico Robin', 'One Piece'),
    c('SR', 'Erza Scarlet', 'Fairy Tail'),
    c('SR', 'Chika Fujiwara', 'Kaguya-sama wa Kokurasetai'),
    c('SR', 'Emilia', 'Re:Zero kara Hajimeru Isekai Seikatsu'),
    c('SR', 'Aqua', 'Kono Subarashii Sekai ni Shukufuku wo!'),
    c('SR', 'Albedo', 'Overlord'),
    c('SR', 'Mai Sakurajima', 'Seishun Buta Yarou'),
    c('SR', 'Hestia', 'DanMachi'),
    c('SR', 'Ai Hayasaka', 'Kaguya-sama wa Kokurasetai'),
    c('SR', 'Nezuko Kamado', 'Kimetsu no Yaiba'),
    c('SR', 'Ochaco Uraraka', 'Boku no Hero Academia'),
    c('R', 'Rei Ayanami', 'Neon Genesis Evangelion'),
    c('R', 'Asuka Langley', 'Neon Genesis Evangelion', 'Asuka Langley'),
    c('R', 'Mikoto Misaka', 'To Aru Kagaku no Railgun'),
    c('R', 'Shinobu Kocho', 'Kimetsu no Yaiba'),
    c('R', 'Holo', 'Spice and Wolf'),
    c('R', 'Kurisu Makise', 'Steins;Gate'),
    c('R', 'Taiga Aisaka', 'Toradora!'),
    c('R', 'Mitsuha Miyamizu', 'Kimi no Na wa.'),
    c('R', 'Nobara Kugisaki', 'Jujutsu Kaisen'),
    c('R', 'Ryuko Matoi', 'Kill la Kill'),
    c('N', 'Yui Hirasawa', 'K-On!'),
    c('N', 'Mio Akiyama', 'K-On!'),
    c('N', 'Konata Izumi', 'Lucky Star'),
    c('N', 'Tohru', 'Kobayashi-san Chi no Maid Dragon'),
    c('N', 'Hitori Gotoh', 'Bocchi the Rock!', 'Hitori Gotou'),
    c('N', 'Nijika Ijichi', 'Bocchi the Rock!'),
    c('N', 'Ryo Yamada', 'Bocchi the Rock!'),
    c('N', 'Ikuyo Kita', 'Bocchi the Rock!'),
    c('N', 'Kobeni Higashiyama', 'Chainsaw Man'),
    c('N', 'Kyouko Hori', 'Horimiya')
]

export const POOL = { N: [], R: [], SR: [], SSR: [], UR: [] }
export const BY_ID = {}
for (const w of ROSTER) { POOL[w.r].push(w); BY_ID[w.id] = w }

const WIB = 7 * 3_600_000
const MINGGU = 7 * 86_400_000
export function bannerMingguIni(now = Date.now()) {
    const minggu = Math.floor((now + WIB) / MINGGU)
    return POOL.UR[minggu % POOL.UR.length]
}
export function sisaBanner(now = Date.now()) {
    const minggu = Math.floor((now + WIB) / MINGGU)
    return (minggu + 1) * MINGGU - WIB - now
}

export function state(user) {
    const d = {
        box: {}, total: 0, pityUR: 0, pitySR: 0, pitySSR: 0, jaminFeatured: false,
        day: '', pullHariIni: 0, free: false, last: 0, fav: null
    }
    if (!user.waifu || typeof user.waifu !== 'object') user.waifu = d
    else for (const k in d) if (!(k in user.waifu)) user.waifu[k] = d[k]
    return user.waifu
}

export function tarikSatu(W, rng = Math.random, now = Date.now()) {
    W.pityUR++; W.pitySR++; W.pitySSR++

    let urRate = RATE.UR
    if (W.pityUR >= CFG.softPityMulai) urRate += (W.pityUR - CFG.softPityMulai + 1) * CFG.softNaik
    if (W.pityUR >= CFG.hardPity) urRate = 100

    let r
    if (rng() * 100 < urRate) r = 'UR'
    else {
        const y = rng() * (100 - RATE.UR)
        if (y < RATE.SSR) r = 'SSR'
        else if (y < RATE.SSR + RATE.SR) r = 'SR'
        else if (y < RATE.SSR + RATE.SR + RATE.R) r = 'R'
        else r = 'N'
        if (W.pitySSR >= CFG.jaminSSR && RAR[r].urut < RAR.SSR.urut) r = 'SSR'
        else if (W.pitySR >= CFG.jaminSR && RAR[r].urut < RAR.SR.urut) r = 'SR'
    }

    if (r === 'UR') { W.pityUR = 0; W.pitySR = 0; W.pitySSR = 0 }
    else if (r === 'SSR') { W.pitySR = 0; W.pitySSR = 0 }
    else if (r === 'SR') { W.pitySR = 0 }

    let w, featuredHit = false, kalah5050 = false
    if (r === 'UR') {
        const fe = bannerMingguIni(now)
        const lain = POOL.UR.filter((x) => x.id !== fe.id)
        if (W.jaminFeatured || rng() < CFG.peluangFeatured) {
            w = fe; featuredHit = true; W.jaminFeatured = false
        } else {
            w = lain[Math.floor(rng() * lain.length)]; kalah5050 = true; W.jaminFeatured = true
        }
    } else {
        const p = POOL[r]
        w = p[Math.floor(rng() * p.length)]
    }
    return { r, w, featuredHit, kalah5050 }
}

export function simpan(W, hasil, now = Date.now()) {
    return hasil.map((h) => {
        const e = W.box[h.w.id]
        if (!e) {
            W.box[h.w.id] = { lv: 1, t: now }
            return { ...h, baru: true, lv: 1, refund: 0 }
        }
        if (e.lv >= CFG.maxKizuna) return { ...h, baru: false, lv: e.lv, refund: RAR[h.r].refund, max: true }
        e.lv++
        return { ...h, baru: false, lv: e.lv, refund: 0 }
    })
}

function hash(s) {
    let h = 2166136261
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
    return h >>> 0
}
export function stat(w, lv = 1) {
    const [a, b] = RAR[w.r].power
    const pick = (k) => a + (hash(w.id + k) % (b - a + 1))
    const bonus = 1 + (lv - 1) * 0.08
    return { atk: Math.round(pick('atk') * bonus), def: Math.round(pick('def') * bonus), pesona: Math.round(pick('pes') * bonus) }
}

export function urutan(W) {
    return Object.keys(W.box)
        .map((id) => (BY_ID[id] ? { w: BY_ID[id], lv: W.box[id].lv } : null))
        .filter(Boolean)
        .sort((x, y) => RAR[y.w.r].urut - RAR[x.w.r].urut || x.w.nama.localeCompare(y.w.nama))
}

export function cari(W, q) {
    const list = urutan(W)
    q = String(q || '').trim().toLowerCase()
    if (!q) return null
    if (/^\d+$/.test(q)) return list[Number(q) - 1] || null
    return list.find((x) => x.w.nama.toLowerCase() === q) || list.find((x) => x.w.nama.toLowerCase().includes(q)) || null
}

export function skor(W) {
    let s = 0
    for (const [id, e] of Object.entries(W.box || {})) {
        const w = BY_ID[id]
        if (w) s += RAR[w.r].poin * (1 + (e.lv - 1) * 0.2)
    }
    return Math.round(s)
}

export const kizunaBar = (lv) => '💗'.repeat(Math.min(lv, 5)) + (lv > 5 ? `+${lv - 5}` : '')
