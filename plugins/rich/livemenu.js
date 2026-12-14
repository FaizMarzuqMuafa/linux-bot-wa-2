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

import { dioRun, dioRegister } from '../../lib/core/plugin-engine.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = (module, exports, require) => {
const { B } = require('../../lib/style')
const ITEMS = [
      ["birdrich", "Flappy bird: tap layar buat terbang, hindari pipa"],
      ["bjrich", "Blackjack lawan bandar bot, taruhan koin, double down"],
      ["breakoutrich", "Breakout: pecahkan bata, 3 nyawa, level makin sulit"],
      ["caturrich", "Catur lawan bot: rokade, en passant, promosi, 3 level"],
      ["cemerich", "Ceme lawan bandar bot, kartu mati bayar 2x"],
      ["chessrich", "Main catur mini langsung di chat"],
      ["damrich", "Dam lawan bot: makan wajib, lompat beruntun, 3 level"],
      ["destroyrich", "Destroy Any Website: demo hancurkan situs pixel di chat (pistol, shotgun, granat) + tombol buka game aslinya"],
      ["dinorunrich", "Dino Run: lompati kaktus dan burung, makin lama makin cepat"],
      ["dinoxrich", "Dino Run versi HutaoMD: lompati kaktus dan burung"],
      ["flappyrich", "Flappy Bird: tap untuk lompat, skor terbaik tersimpan"],
      ["gamerich", "2048, Snake, XO lawan bot, Tebak Angka"],
      ["gamesrich", "Arcade mini: Dino Runner, Tic Tac Toe, Doom, Flappy, Slot dalam satu kartu"],
      ["gaplerich", "Gaple lawan bot: domino 28 kartu, tarik kartu, kartu mati, skor per ronde"],
      ["ludorich", "Ludo lawan bot: dadu, makan bidak, petak aman, jalur rumah"],
      ["mafiarich", "Mafia lawan bot: 7 pemain, malam & siang, detektif, dokter, voting"],
      ["monopolirich", "Monopoli lawan bot: 40 petak kota Indonesia, beli, sewa, naikkan level, penjara"],
      ["othellorich", "Othello lawan bot: papan 8x8, petunjuk langkah, 3 level, bot minimax"],
      ["pokerrich", "Poker Texas Hold'em lawan 1-3 bot: blind, raise, all-in, side pot, showdown"],
      ["ulartanggarich", "Ular Tangga lawan 1-3 bot: dadu animasi, ular & tangga, dadu 6 jalan lagi"],
      ["undercoverrich", "Undercover lawan bot: beri petunjuk, voting, cari pemain yang katanya beda"],
      ["unorich", "UNO lawan 1-3 bot: 108 kartu, skip, reverse, +2, wild, tombol UNO"],
      ["geodashrich", "Geo Dash v2: portal pesawat/bola/UFO/wave, 3 level + musik"],
      ["isekairich", "RPG isekai ala anime: tombol arah, kota, guild, toko, penginapan, hutan, gua, dan bos Naga Api (progres tersimpan)"],
      ["mbimrich", "Kebut-kebutan hindari mobil di jalan tol"],
      ["memoryrich", "Game cocokkan kartu 3 level + rekor"],
      ["minesrich", "Minesweeper 3 level, mode bendera, timer & rekor"],
      ["planerich", "Terbangkan pesawat hindari rintangan luar angkasa"],
      ["tetrisrich", "Tetris: tombol kontrol layar, ghost piece, level naik, skor terbaik tersimpan"],
      ["ttcrich", "Tic-tac-toe interaktif langsung di kartu chat"],
      ["typingrich", "Tes kecepatan mengetik (WPM & akurasi), mode 30/60 detik"],
      ["wordlerich", "Tebak kata 5 huruf bahasa Indonesia, kata harian & acak"]
]

module.exports = {
  name: 'richmenu',
  alias: [],
  category: 'rich',
  desc: 'Daftar semua kartu HTML live',
  run: async ({ reply, prefix }) => {
    const list = ITEMS.map(([n, d]) => `𓏏 *${prefix}${n}*\n    ${d}`).join('\n')
    reply(`${global.namebot || 'Kaguya'}\n${B('LIVE CARD')}\n━━━━━━━━━━━━━━━━━━━━\n\n${list}\n\n_Total ${ITEMS.length} kartu, jalan langsung di dalam chat._`)
  },
}
    }

const libs = {
    style: (module) => {
        const B = (t) => String(t ?? '').replace(/[A-Za-z0-9]/g, (c) => {
            const k = c.charCodeAt(0)
            return String.fromCodePoint(k >= 97 ? 0x1D41A + k - 97 : k >= 65 ? 0x1D400 + k - 65 : 0x1D7CE + k - 48)
        })
        const plain = (t) => String(t ?? '').normalize('NFKC').replace(/[\u{13000}-\u{1342F}]/gu, '').replace(/\s+/g, ' ').trim()
        const cut = (t, n) => { const a = Array.from(String(t ?? '')); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('') }
        module.exports = { B, plain, cut, fx: (t) => t, ancientize: (t) => t, content: (c) => c, on: () => false }
    },
}

dioRegister("rich/livemenu", feature, libs)

let handler = (m, ctx) => dioRun("rich/livemenu", m, ctx)

handler.command = ['richmenu']
handler.help = ['richmenu']
handler.tags = ['rich']

const __plugin = handler

export default oneCommand(__plugin, 'richmenu', { subs: false })
