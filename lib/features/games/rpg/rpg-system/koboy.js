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

import { saveSoon } from './rpg-core.js'
import { game, live } from './rpg-state.js'


export const koboyDb = live(() => game().koboy)

const KOBOY_SHOP = { 'pistol kayu': 0, 'pistol besi': 500, shotgun: 1500, armor: 1000, peluru: 100, 'tas besar': 800, medkit: 300, kuda: 1000 }
const KOBOY_CORE = ['pistol kayu', 'pistol besi', 'shotgun', 'peluru', 'armor']
const KOBOY_EXTRA = ['tas besar', 'medkit', 'kuda']
const KOBOY_MISI = [
    { jenis: 'kerja', teks: 'Kerja 1 kali', target: 1 },
    { jenis: 'tembak', teks: 'Menang duel 1 kali', target: 1 },
    { jenis: 'beli', teks: 'Beli item di toko', target: 1 },
    { jenis: 'kirim', teks: 'Kirim item ke pemain lain', target: 1 }
]
const koboyDay = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10)
const koboyRoll = (n) => Math.floor(Math.random() * n)

function koboyStok() {
    const d = Number(koboyDay().replace(/-/g, ''))
    return [...KOBOY_CORE, KOBOY_EXTRA[d % KOBOY_EXTRA.length]]
}

function koboyUser(id, name) {
    const db = game().koboy
    const isNew = !db[id]
    if (isNew) db[id] = { nama: name, role: 'Koboy', uang: 500, bank: 0, exp: 0, level: 1, senjata: 'Pistol Kayu', wanted: false }
    const u = db[id]
    if (name && name !== 'No Name') u.nama = name
    u.nama ||= 'Koboy'
    u.role ||= 'Koboy'
    for (const k of ['uang', 'bank', 'exp', 'kills']) if (!Number.isFinite(Number(u[k]))) u[k] = 0
    if (!Number.isFinite(Number(u.level)) || u.level < 1) u.level = 1
    if (!Array.isArray(u.inventori)) u.inventori = []
    if (!Number.isFinite(Number(u.kapasitas))) u.kapasitas = 10
    u.senjata ||= 'Pistol Kayu'
    u.wanted = !!u.wanted
    u.daily ??= null
    if (!u.investasi || typeof u.investasi !== 'object') u.investasi = { jumlah: 0, waktu: null }
    if (!u.statistik || typeof u.statistik !== 'object') u.statistik = { kerja: 0, duelMenang: 0, misiSelesai: 0 }
    if (!u.misi || typeof u.misi !== 'object') u.misi = { terakhir: null, status: 'belum', jenis: null, progress: 0, target: 1 }
    return { u, isNew }
}

function koboyLevelUp(u) {
    const notes = []
    let need = u.level * 100
    while (u.exp >= need) {
        u.exp -= need
        u.level += 1
        let t = `🎉 *Level Up!* Sekarang level ${u.level}`
        if (u.level === 15) { u.uang += 1000; t += '\n🎁 Bonus: 💰 1000!' }
        if (u.level === 10 && u.role === 'Koboy') { u.role = 'Bandit'; t += '\n🎯 Role berubah jadi *Bandit*!' }
        if (u.level === 20 && u.role === 'Bandit') { u.role = 'Sheriff'; t += '\n👑 Kamu sekarang jadi *Sheriff*!' }
        notes.push(t)
        need = u.level * 100
    }
    return notes
}

const koboyMisiTick = (u, jenis) => { if (u.misi?.jenis === jenis && u.misi.status === 'proses') u.misi.progress += 1 }

function koboyHelp(P, sub, role) {
        if (sub === 'help-role') {
        const umum = [
            `📜 ${P}koboy-status`, `💼 ${P}koboy-kerja`, `💼 ${P}koboy-kerja_berani`, `🎯 ${P}koboy-misi`, `🎁 ${P}koboy-daily`,
            `🛒 ${P}koboy-beli [item]`, `💸 ${P}koboy-jual [item]`, `📦 ${P}koboy-kirim [item] @user`, `🏦 ${P}koboy-setor [jumlah]`,
            `🏦 ${P}koboy-tarik [jumlah]`, `🏙️ ${P}koboy-kota`, `🛠️ ${P}koboy-equip [item]`, `📘 ${P}koboy-level`, `📈 ${P}koboy-rank`,
            `🏆 ${P}koboy-top`, `🎲 ${P}koboy-tebak [1-5]`, `🍺 ${P}koboy-minum`, `📈 ${P}koboy-invest [jumlah]`, `📈 ${P}koboy-cair`,
            `🛒 ${P}koboy-cekstok`, `🔎 ${P}koboy-skill`, `🔫 ${P}koboy-tembak @user`
        ]
        let khusus = []
        if (role === 'bandit') khusus = [`💣 ${P}koboy-rampok @user — Rampok pemain`, `🚨 ${P}koboy-wanted — Jadi buronan`]
        else if (role === 'sheriff') khusus = [`🪤 ${P}koboy-tangkap @user — Tangkap bandit`, `⚖️ ${P}koboy-hukum @user — Hukum bandit`, `🔓 ${P}koboy-lepas @user — Bebaskan pemain dari wanted`]
        return `🎭 *Menu Per Role: ${role.toUpperCase()}*\n\n📌 *Umum:*\n${umum.map(i => '• ' + i).join('\n')}` +
            (khusus.length ? `\n\n🧬 *Khusus ${role}:*\n${khusus.map(i => '• ' + i).join('\n')}` : '')
    }
    if (sub === 'help-ekonomi') return `💰 *Bantuan Ekonomi & Inventori:*\n\n🛒 *Toko & Inventori:*\n• ${P}koboy-beli [item] — Beli item\n• ${P}koboy-jual [item] — Jual item\n• ${P}koboy-equip [item] — Pasang senjata\n• ${P}koboy-kirim [item] @user — Kirim item ke pemain lain\n• ${P}koboy-cekstok — Cek stok toko\n\n🏦 *Bank & Uang:*\n• ${P}koboy-setor [jumlah] — Simpan uang ke bank\n• ${P}koboy-tarik [jumlah] — Ambil uang dari bank\n• ${P}koboy-invest [jumlah] — Investasi harian\n• ${P}koboy-cair — Ambil hasil investasi\n\n💼 *Pekerjaan & Misi:*\n• ${P}koboy-kerja — Kerja harian\n• ${P}koboy-kerja_berani — Hadiah besar, risiko tinggi\n• ${P}koboy-misi — Misi harian (hadiah)\n• ${P}koboy-daily — Bonus harian`
    if (sub === 'help-perang') return `🔫 *Bantuan Perang, Duel & Kejahatan:*\n\n🎯 *Duel & PVP:*\n• ${P}koboy-tembak @user — Duel pistol\n\n☠️ *Bandit (khusus role Bandit):*\n• ${P}koboy-wanted — Jadi buronan\n• ${P}koboy-rampok @user — Rampok pemain\n\n👮 *Sheriff (khusus role Sheriff):*\n• ${P}koboy-tangkap @user — Tangkap bandit\n• ${P}koboy-hukum @user — Hukum bandit\n• ${P}koboy-lepas @user — Bebaskan dari wanted`
    if (sub === 'help-tempat') return `🏙️ *Bantuan Lokasi & Kota:*\n\n• ${P}koboy-kota — Lihat lokasi tersedia\n• ${P}koboy-kota bank — Info setor & tarik uang\n• ${P}koboy-kota toko — Belanja item senjata\n• ${P}koboy-kota saloon — Minum & dapat EXP\n• ${P}koboy-kota penjara — Lihat daftar bandit wanted\n• ${P}koboy-kota sheriff — Info fitur Sheriff\n\n🎲 *Mini Game:*\n• ${P}koboy-tebak [1-5] — Tebak angka, dapat hadiah\n• ${P}koboy-minum — Minum di saloon (EXP +)`
    if (sub === 'help-ranking') return `🏆 *Bantuan Ranking & Statistik:*\n\n• ${P}koboy-top — Top 5 pemain terkaya\n• ${P}koboy-rank — Ranking EXP & Kill\n• ${P}koboy-leveltop — Ranking Level Tertinggi`
    return `🤠 *Koboy Game Help Menu*

📦 Bantuan
• ${P}koboy-helprole — Menu sesuai role kamu\n\n📜 *Dasar Pemula:*\n• ${P}koboy-daftar — Daftar sebagai koboy\n• ${P}koboy-status — Lihat status pemain\n• ${P}koboy-level — Cek EXP & Level\n• ${P}koboy-skill — Lihat skill berdasarkan role\n• ${P}koboy-peran — Lihat role kamu\n• ${P}koboy-kota — Masuk ke lokasi kota\n• ${P}koboy-cekstok — Cek stok toko hari ini\n\n📈 *Ranking & Statistik:*\n• ${P}koboy-top — Top 5 pemain terkaya\n• ${P}koboy-rank — Top EXP & Kill\n• ${P}koboy-leveltop — Top Level pemain\n\n💼 *Pekerjaan & Misi:*\n• ${P}koboy-kerja — Kerja biasa (💰 +EXP)\n• ${P}koboy-kerja_berani — Risiko tinggi, hadiah besar\n• ${P}koboy-misi — Ambil/cek misi harian\n• ${P}koboy-daily — Klaim bonus harian\n\n🛍️ *Toko & Barang:*\n• ${P}koboy-beli [item] — Beli item di toko\n• ${P}koboy-jual [item] — Jual item dari inventori\n• ${P}koboy-equip [item] — Pasang senjata\n• ${P}koboy-kirim [item] @user — Kirim item ke pemain lain\n\n🔫 *Pertarungan & Kejahatan:*\n• ${P}koboy-tembak @user — Duel dengan pemain lain\n• ${P}koboy-wanted — Jadi buronan (khusus Bandit)\n• ${P}koboy-rampok @user — Rampok pemain (khusus Bandit)\n\n👮 *Perintah Khusus Sheriff:*\n• ${P}koboy-tangkap @user — Tangkap bandit wanted\n• ${P}koboy-hukum @user — Hukum bandit (uang & EXP berkurang)\n• ${P}koboy-lepas @user — Bebaskan pemain dari wanted\n\n🏦 *Bank & Investasi:*\n• ${P}koboy-setor [jumlah] — Setor uang ke bank\n• ${P}koboy-tarik [jumlah] — Tarik uang dari bank\n• ${P}koboy-invest [jumlah] — Investasi 24 jam\n• ${P}koboy-cair — Ambil hasil investasi\n\n🍻 *Tempat & Mini Game:*\n• ${P}koboy-minum — Minum di saloon (EXP +)\n• ${P}koboy-tebak [1-5] — Tebak angka & menang hadiah\n• ${P}koboy-kota [lokasi] — bank, toko, sheriff, saloon, penjara\n\n📝 *Tips:*\n• EXP didapat dari kerja, tembak, minum, dan misi\n• Naik level = bonus uang dan perubahan role\n• Gunakan ${P}koboy-helprole untuk lihat skill khusus peran\n\nContoh:\n${P}koboy-kerja\n${P}koboy-beli peluru\n${P}koboy-tembak @user\n${P}koboy-kota toko`
}

export async function koboyRun(A, forcedSub) {
    const { m, reply, sender, prefix } = A
    const args = forcedSub ? [forcedSub, ...A.args] : A.args
    const P = prefix || '.'
        const db = game().koboy
    const { u, isNew } = koboyUser(sender, A.pushname)
    const say = (t) => reply(t)
    const num = (v) => { const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) && n > 0 ? n : 0 }

    let sub = String(args[0] || 'status').toLowerCase()
    const alias = { helprole: 'help-role', 'help-role': 'help-role', helpekonomi: 'help-ekonomi', helpperang: 'help-perang', helptempat: 'help-tempat', helpranking: 'help-ranking', toplevel: 'leveltop', kerjaberani: 'kerja_berani', 'kerja-berani': 'kerja_berani' }
    sub = alias[sub] || sub
    const rest = args.slice(1)
    const itemText = rest.filter(w => !w.startsWith('@')).join(' ').toLowerCase().trim()
    const target = m.mentionedJid?.[0] || m.quoted?.sender || null
    const role = () => String(u.role).toLowerCase()
    const needTarget = (aksi) => {
        if (!target) { say(`🚨 Tag pemain yang ingin ${aksi}!`); return null }
        if (target === sender) { say('❌ Tidak bisa menarget diri sendiri.'); return null }
        const t = db[target]
        if (!t) { say('❌ Target belum terdaftar sebagai koboy.'); return null }
        koboyUser(target)
        return t
    }

    const exec = async () => {
        switch (sub) {
            case 'daftar':
                return say(isNew ? `🤠 Selamat datang, *${u.nama}*! Kamu terdaftar sebagai koboy dengan 💰 ${u.uang}.\nKetik *${P}koboy-help* untuk melihat semua perintah.` : '🤠 Kamu sudah terdaftar sebagai koboy!')

            case 'status': {
                const need = u.level * 100
                return say(`🤠 *STATUS KOBOY*\nNama: ${u.nama}\nPeran: ${u.role}\nLevel: ${u.level} (EXP: ${u.exp}/${need})\nUang: 💰 ${u.uang}\nBank: 🏦 ${u.bank}\nSenjata: ${u.senjata}\nWanted: ${u.wanted ? '🚨 IYA' : '❌ TIDAK'}\nKills: ${u.kills}\nInventori (${u.inventori.length}/${u.kapasitas}): ${u.inventori.join(', ') || 'Kosong'}`)
            }

            case 'kerja': {
                const hasil = koboyRoll(100) + 50
                u.uang += hasil; u.exp += 5; u.statistik.kerja += 1
                koboyMisiTick(u, 'kerja')
                return say(`💼 Kamu bekerja dan mendapatkan 💰 ${hasil}`)
            }

            case 'tembak': {
                const t = needTarget('ditembak'); if (!t) return
                if (!u.inventori.includes('peluru')) return say('🔫 Kamu kehabisan peluru!')
                const senjata = String(u.senjata).toLowerCase()
                let damage = 10
                if (senjata.includes('besi')) damage = 25
                else if (senjata.includes('shotgun')) damage = 40
                u.inventori.splice(u.inventori.indexOf('peluru'), 1)
                const finalDamage = t.inventori.includes('armor') ? Math.floor(damage / 2) : damage
                let chance = 0.5
                if (role() === 'koboy') chance += 0.1
                if (role() === 'bandit' && String(t.role).toLowerCase() === 'sheriff') chance -= 0.2
                if (senjata.includes('besi')) chance += 0.1
                if (senjata.includes('shotgun')) chance += 0.15
                if (Math.random() < chance) {
                    let curian = Math.min(100, t.uang)
                    if (role() === 'bandit') curian = Math.min(t.uang, Math.floor(curian * 1.15))
                    u.exp += finalDamage; u.uang += curian; t.uang -= curian
                    u.kills += 1; u.statistik.duelMenang += 1
                    koboyMisiTick(u, 'tembak')
                    return say(`🔫 Kamu menang duel melawan ${t.nama}!\n- Damage: ${finalDamage}\n- Ambil 💰 ${curian}\n- EXP +${finalDamage}`)
                }
                u.uang = Math.max(0, u.uang - 100)
                return say(`💥 Kamu kalah duel dari ${t.nama}! Kehilangan 💰 100 dan 1 peluru.`)
            }

            case 'beli': {
                const stok = koboyStok()
                if (!itemText || KOBOY_SHOP[itemText] === undefined || !stok.includes(itemText)) return say(`❌ Item tidak tersedia di toko.\nTersedia: ${stok.join(', ')}`)
                const harga = KOBOY_SHOP[itemText]
                if (u.uang < harga) return say('💸 Uang kamu tidak cukup!')
                if (itemText !== 'tas besar' && u.inventori.length >= u.kapasitas) return say('🎒 Tas kamu penuh! Tingkatkan kapasitas atau jual item.')
                u.uang -= harga
                koboyMisiTick(u, 'beli')
                if (itemText === 'tas besar') {
                    u.kapasitas += 5
                    return say(`🎒 Kamu membeli *tas besar*! Kapasitas inventori bertambah jadi ${u.kapasitas} slot.`)
                }
                u.inventori.push(itemText)
                return say(`🛒 Kamu membeli *${itemText}* seharga 💰 ${harga}`)
            }

            case 'jual': {
                if (!itemText) return say(`💵 Format: ${P}koboy-jual [item]`)
                const idx = u.inventori.indexOf(itemText)
                if (idx < 0) return say('❌ Kamu tidak punya item itu.')
                const harga = Math.floor((KOBOY_SHOP[itemText] || 0) / 2)
                u.inventori.splice(idx, 1)
                u.uang += harga
                if (String(u.senjata).toLowerCase() === itemText && !u.inventori.includes(itemText)) u.senjata = 'Pistol Kayu'
                return say(`💵 Kamu menjual *${itemText}* seharga 💰 ${harga}`)
            }

            case 'skill': {
                let s = '⚡ *Skill Role:*\n'
                if (role() === 'koboy') s += '- +10% peluang menang duel\n- Bisa kerja cari uang\n'
                else if (role() === 'bandit') s += '- Bisa merampok\n- +15% keuntungan tembak\n'
                else if (role() === 'sheriff') s += '- Bisa tangkap bandit\n- Dapat bonus uang dari tangkapan\n'
                else s += 'Belum ada skill.'
                return say(s)
            }

            case 'wanted':
                if (role() !== 'bandit') return say('❌ Hanya Bandit bisa jadi Wanted.')
                u.wanted = true
                return say('🚨 Kamu sekarang WANTED! Hati-hati jika bertemu Sheriff!')

            case 'top':
            case 'topkoboy': {
                const list = Object.values(db).sort((a, b) => b.uang - a.uang).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - 💰${d.uang}`).join('\n') || 'Belum ada data'
                return say(`🏆 Top 5 Koboy Kaya:\n\n${list}`)
            }

            case 'level': {
                const need = u.level * 100
                return say(`📘 *Level Kamu: ${u.level}*\nEXP: ${u.exp}/${need} (${Math.floor((u.exp / need) * 100)}%)\nKetik ${P}koboy-kerja, ${P}koboy-tembak, atau ${P}koboy-misi untuk menambah EXP!`)
            }

            case 'leveltop': {
                const list = Object.values(db).sort((a, b) => b.level - a.level || b.exp - a.exp).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - Level ${d.level} (EXP: ${d.exp})`).join('\n') || 'Belum ada data.'
                return say(`🏆 *Top Level Koboy*\n\n${list}`)
            }

            case 'peran':
                return say('👤 Peran kamu saat ini: ' + u.role)

            case 'tangkap': {
                if (role() !== 'sheriff') return say('❌ Hanya Sheriff yang bisa menangkap!')
                const t = needTarget('ditangkap'); if (!t) return
                if (!t.wanted) return say('✅ Target bukan bandit yang dicari.')
                u.uang += 300; t.wanted = false
                return say(`🪤 Kamu menangkap ${t.nama}! Dapat 💰 300`)
            }

            case 'lepas': {
                if (role() !== 'sheriff') return say('❌ Hanya Sheriff yang bisa melepas tahanan!')
                const t = needTarget('dilepas'); if (!t) return
                t.wanted = false
                return say(`🔓 Kamu melepaskan ${t.nama} dari status wanted.`)
            }

            case 'hukum': {
                if (role() !== 'sheriff') return say('❌ Hanya Sheriff yang bisa menghukum!')
                const t = needTarget('dihukum'); if (!t) return
                if (!t.wanted) return say('✅ Target bukan bandit yang dicari.')
                t.uang = Math.max(0, t.uang - 200)
                t.exp = Math.max(0, t.exp - 20)
                t.wanted = false
                return say(`⚖️ ${t.nama} dihukum! Kehilangan 💰200 dan EXP 20`)
            }

            case 'misi': {
                const today = koboyDay()
                if (!u.misi || u.misi.terakhir !== today) {
                    const ms = KOBOY_MISI[koboyRoll(KOBOY_MISI.length)]
                    u.misi = { terakhir: today, status: 'proses', jenis: ms.jenis, teks: ms.teks, progress: 0, target: ms.target }
                    return say(`🎯 Misi harian kamu:\n${ms.teks}\n\nGunakan kembali *${P}koboy-misi* untuk cek progres.`)
                }
                if (u.misi.status === 'selesai') return say('✅ Kamu sudah menyelesaikan misi hari ini.')
                if (u.misi.progress >= u.misi.target) {
                    u.uang += 200; u.exp += 25; u.misi.status = 'selesai'; u.statistik.misiSelesai += 1
                    return say('📜 Misi selesai!\n+💰 200\n+📘 EXP 25')
                }
                return say(`📊 Progres Misi:\n${u.misi.teks}\n${u.misi.progress}/${u.misi.target}`)
            }

            case 'kirim': {
                const item = rest.filter(w => !w.startsWith('@')).join(' ').toLowerCase().trim()
                if (!item || !target) return say(`🔁 Format: ${P}koboy-kirim [item] @user`)
                const t = needTarget('dikirimi item'); if (!t) return
                const idx = u.inventori.indexOf(item)
                if (idx < 0) return say('❌ Kamu tidak punya item itu!')
                if (t.inventori.length >= t.kapasitas) return say(`🎒 Tas ${t.nama} penuh, item tidak bisa dikirim.`)
                u.inventori.splice(idx, 1)
                t.inventori.push(item)
                if (String(u.senjata).toLowerCase() === item && !u.inventori.includes(item)) u.senjata = 'Pistol Kayu'
                koboyMisiTick(u, 'kirim')
                return say(`📦 Item *${item}* berhasil dikirim ke ${t.nama}`)
            }

            case 'rank': {
                const list = Object.values(db).sort((a, b) => b.exp - a.exp).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - EXP: ${d.exp}, Kill: ${d.kills || 0}`).join('\n') || 'Data kosong.'
                return say(`🎖️ *Top EXP & Kill*\n\n${list}`)
            }

            case 'kota': {
                const tempat = String(args[1] || '').toLowerCase()
                if (!tempat) return say(`🏙️ Selamat datang di Kota Koboy!\nKetik: ${P}koboy-kota [tempat]\n\nTempat yang tersedia:\n🏦 bank - Simpan/ambil uang\n🍺 saloon - Minum & dapat EXP\n🛒 toko - Belanja senjata & item\n🧾 penjara - Lihat daftar bandit\n👮 sheriff - Info kantor sheriff`)
                if (tempat === 'bank') return say(`🏦 *BANK KOBOY*\nGunakan: ${P}koboy-setor [jumlah] atau ${P}koboy-tarik [jumlah]\nSaldo bank kamu: 💰 ${u.bank}`)
                if (tempat === 'saloon') return say(`🍺 *SALOON KOBOY*\nMinuman 💰 50 dan dapat EXP.\nGunakan: ${P}koboy-minum`)
                if (tempat === 'toko') return say(`🛒 *TOKO DINAMIS*\nGunakan: ${P}koboy-beli [item]\n\nStok hari ini:\n` + koboyStok().map(i => `- ${i} (💰 ${KOBOY_SHOP[i]})`).join('\n'))
                if (tempat === 'penjara') {
                    const list = Object.values(db).filter(d => d.wanted).map(d => `👤 ${d.nama} - 💰 ${d.uang}`).join('\n') || 'Tidak ada bandit wanted.'
                    return say(`🧾 *DAFTAR BURONAN*\n\n${list}`)
                }
                if (tempat === 'sheriff') return say(`👮 *KANTOR SHERIFF*\nSheriff bisa memakai ${P}koboy-tangkap, ${P}koboy-hukum, atau ${P}koboy-lepas untuk menangani bandit!`)
                return say(`❌ Tempat tidak ditemukan. Gunakan: ${P}koboy-kota`)
            }

            case 'setor': {
                const jml = num(args[1])
                if (!jml) return say(`💰 Masukkan jumlah uang yang ingin disetor!\nContoh: ${P}koboy-setor 100`)
                if (jml > u.uang) return say('💸 Uang kamu tidak cukup!')
                u.uang -= jml; u.bank += jml
                return say(`🏦 Kamu menyetor 💰 ${jml} ke bank.`)
            }

            case 'tarik': {
                const jml = num(args[1])
                if (!jml) return say(`💰 Masukkan jumlah uang yang ingin ditarik!\nContoh: ${P}koboy-tarik 100`)
                if (jml > u.bank) return say('🏦 Uang di bank tidak cukup!')
                u.bank -= jml; u.uang += jml
                return say(`💸 Kamu menarik 💰 ${jml} dari bank.`)
            }

            case 'cekstok':
                return say('🛒 Stok toko hari ini:\n' + koboyStok().join(', '))

            case 'rampok': {
                if (role() !== 'bandit') return say('❌ Hanya Bandit yang bisa merampok!')
                const t = needTarget('dirampok'); if (!t) return
                if (t.uang < 100) return say('💸 Target terlalu miskin, tidak bisa dirampok.')
                if (Math.random() < 0.5) {
                    const hasil = Math.min(200, t.uang)
                    t.uang -= hasil; u.uang += hasil; u.exp += 10
                    return say(`🏴‍☠️ Kamu berhasil merampok ${t.nama} dan mendapatkan 💰 ${hasil}!`)
                }
                u.uang = Math.max(0, u.uang - 150)
                u.wanted = true
                return say('💥 Rampokan gagal! Kamu ketahuan dan kehilangan 💰150.\n🚨 Sekarang kamu jadi *WANTED*!')
            }

            case 'equip': {
                if (!itemText) return say(`⚙️ Format: ${P}koboy-equip [item]`)
                if (!u.inventori.includes(itemText)) return say('❌ Kamu tidak memiliki item tersebut!')
                if (itemText.includes('pistol') || itemText.includes('shotgun')) {
                    u.senjata = itemText
                    return say(`🔫 Senjata kamu sekarang: *${itemText}*`)
                }
                if (itemText === 'armor') return say('🛡️ Armor tidak perlu di-equip, otomatis aktif jika kamu memilikinya.')
                return say('❌ Item tidak bisa dipasang/equip.')
            }

            case 'daily': {
                const today = koboyDay()
                if (u.daily === today) return say('📆 Kamu sudah klaim bonus hari ini!')
                u.daily = today; u.uang += 150; u.exp += 15
                return say('🎁 Bonus harian diklaim!\n+💰 150 uang\n+📘 15 EXP')
            }

            case 'minum': {
                if (u.uang < 50) return say('🍺 Uang kamu kurang! Minuman harganya 💰 50')
                u.uang -= 50
                const bonus = koboyRoll(10) + 5
                u.exp += bonus
                return say(`🍻 Kamu menikmati minuman di saloon.\n+📘 ${bonus} EXP, -💰 50`)
            }

            case 'kerja_berani': {
                if (Math.random() < 0.6) {
                    const hasil = koboyRoll(200) + 100
                    u.uang += hasil; u.exp += 10
                    return say(`💼 Kerja berani sukses! Kamu dapat 💰 ${hasil} dan 📘 10 EXP`)
                }
                const rugi = koboyRoll(100) + 50
                u.uang = Math.max(0, u.uang - rugi)
                return say(`💥 Kerja gagal total! Kamu rugi 💰 ${rugi}`)
            }

            case 'invest': {
                if (u.investasi.jumlah > 0) return say(`💼 Kamu masih punya investasi aktif 💰 ${u.investasi.jumlah}. Ketik *${P}koboy-cair* dulu.`)
                const jml = num(args[1])
                if (!jml) return say(`💼 Masukkan jumlah uang untuk investasi!\nContoh: ${P}koboy-invest 100`)
                if (jml > u.uang) return say('💸 Uang kamu tidak cukup!')
                u.uang -= jml
                u.investasi = { jumlah: jml, waktu: Date.now() }
                return say(`🏦 Kamu menginvestasikan 💰 ${jml}.\nGunakan *${P}koboy-cair* setelah 24 jam untuk ambil hasil.`)
            }

            case 'cair': {
                if (!u.investasi || u.investasi.jumlah <= 0) return say('❌ Kamu tidak punya investasi aktif.')
                const durasi = Date.now() - u.investasi.waktu
                const hari = 24 * 60 * 60 * 1000
                if (durasi < hari) return say(`⏳ Investasi belum matang. Tunggu sekitar ${Math.ceil((hari - durasi) / 36e5)} jam lagi.`)
                const hasil = Math.floor(u.investasi.jumlah * 1.5)
                u.uang += hasil
                u.investasi = { jumlah: 0, waktu: null }
                return say(`💰 Investasi cair! Kamu dapat ${hasil}`)
            }

            case 'tebak': {
                const tebakan = parseInt(args[1], 10)
                if (!tebakan || tebakan < 1 || tebakan > 5) return say(`🎲 Masukkan angka antara 1 sampai 5\nContoh: ${P}koboy-tebak 3`)
                const benar = koboyRoll(5) + 1
                if (tebakan === benar) {
                    u.uang += 200; u.exp += 10
                    return say(`🎯 Benar! Angka: ${benar}\n+💰 200 uang\n+📘 10 EXP`)
                }
                u.uang = Math.max(0, u.uang - 50)
                return say(`❌ Salah! Angka yang benar: ${benar}\n-💰 50`)
            }

            case 'roll': {
                const t = needTarget('diajak adu dadu'); if (!t) return
                const a = koboyRoll(6) + 1, b = koboyRoll(6) + 1
                let pesan = `🎲 PVP Roll!\n${u.nama}: ${a}\n${t.nama}: ${b}\n`
                if (a > b) { u.kills += 1; u.exp += 10; pesan += `🎉 ${u.nama} menang! +10 EXP` }
                else if (b > a) { t.kills += 1; t.exp += 10; pesan += `🎉 ${t.nama} menang! +10 EXP` }
                else pesan += '🤝 Seri! Tidak ada yang menang.'
                return say(pesan)
            }

            case 'help':
            case 'menu':
            case 'help-role':
            case 'help-ekonomi':
            case 'help-perang':
            case 'help-tempat':
            case 'help-ranking':
                return say(koboyHelp(P, sub === 'menu' ? 'help' : sub, role()))

            default:
                return say(`⚠️ Sub-command tidak ditemukan.\nContoh: ${P}koboy-kerja, ${P}koboy-beli pistol besi, ${P}koboy-wanted\nKetik *${P}koboy-help* untuk daftar lengkap.`)
        }
    }

    await exec()
    const notes = koboyLevelUp(u)
    if (notes.length) await say(notes.join('\n\n'))
    saveSoon()
}
