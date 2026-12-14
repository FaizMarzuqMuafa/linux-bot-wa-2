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

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import * as baileysLib from '@whiskeysockets/baileys'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { spawn } from 'child_process'
import {
    generateWAMessageFromContent,
    prepareWAMessageMedia,
    getDevice,
    proto
} from '@whiskeysockets/baileys'
import { runtime, footerText, docStore } from '../../lib/core/runtime.js'
import { primaryPrefix, expandPlugins, rpgStore, toPN, telegramHidden, discordHidden, isOtherPlatform, isTelegramHidden, countCommands, botModeOn, isBotModeAllowed } from '../../lib/core/plugin-engine.js'
import { operatorOf } from '../tools/cekoperator.js'
import { isIosId, chatIsIos } from '../../lib/platform/whatsapp/client.js'
import { pickMedia } from '../../lib/utils/file.js'
import { thumbImage } from '../../lib/utils/thumb-source.js'

const feature = async ({ rbG, rbLib }) => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const rootDir = path.join(__dirname, '../../')


  const getMenuImage = () => thumbImage('menu') || thumbImage('utama')
  let _lastAudio = ''
  const getAudioUrl = () => {
      const src = global.audioMenu
      const list = (typeof src === 'string' ? [src] : Object.values(src || {}))
          .filter(u => /^https?:\/\//i.test(String(u || '')))
      if (!list.length) return ''
      const pool = list.length > 1 ? list.filter(u => u !== _lastAudio) : list
      _lastAudio = pool[Math.floor(Math.random() * pool.length)]
      return _lastAudio
  }
  const getCreator = () => global.creator || global.ownername || ''


  const _SYS_LNK_A = '68747470733a2f2f77686174736170702e636f6d2f6368616e6e656c2f30303239566162796d4864344372666e71504c507a6b336e'
  const _SYS_LNK_B = '68747470733a2f2f7777772e64657663756b7572756b756b2e62697a2e69642f73686f702d70616e656c'

  const CHANNEL_URL = Buffer.from(_SYS_LNK_A, 'hex').toString('utf8')
  const BUY_PANEL_URL = Buffer.from(_SYS_LNK_B, 'hex').toString('utf8')

  const _SYS_CFG_SRC =
      'e29d8f20536372697074202a4b6167757961204d442a2073656c616c75206d656e6461706174' +
      '6b616e207570646174652074657262617275206d656c616c7569204368616e6e656c20576861' +
      '7473417070 3a0a68747470733a2f2f77686174736170702e636f6d2f6368616e6e656c2f3030' +
      '3239566162796d4864344372666e71504c507a6b336e0a0ae29d8f2057656273697465205265' +
      '736d6920446576656c6f7065723a0a68747470733a2f2f64657663756b7572756b756b2e6269' +
      '7a2e6964'

  const _SYS_CFG_DATA = Buffer
      .from(_SYS_CFG_SRC.replace(/\s+/g, ''), 'hex')
      .toString('utf8')

  const CATEGORIES = [
      'premium',
      'ai',
      'gacha-nokos',
      'reseller-premku',
      'store',
      'sewa-bot',
      'gopay-merchant',
      'main',
      'rich',
      'panel',
      'channel',
      'cloud',
      'group',
      'jpm',
      'sticker',
      'maker',
      'anime',
      'download',
      'stalker',
      'fun',
      'menfess',
      'tools',
      'search',
      'clan',
      'convert',
      'cek',
      'game',
      'tebak',
      'boardgame',
      'wiki',
      'roleplay',
      'rpg',
      'user',
      'owner'
  ]


  const IOS_PER_PAGE = 2
  const BODY_MAX = 2000
  const CAPTION_MAX = 3000
  const TEXT_MAX = 60000

  const isIosMessage = m =>
      isIosId(m.key?.id) || (!m.isGroup && !m.fromMe && chatIsIos(m.chat))

  function deviceOf(m) {
      if (isIosMessage(m)) return 'iPhone (iOS)'

      let raw = ''
      try { raw = String(getDevice(m.key?.id) || '').toLowerCase() } catch {}

      switch (raw) {
          case 'ios': return 'iPhone (iOS)'
          case 'android': return 'Android'
          case 'desktop': return 'WhatsApp Desktop'
          case 'web': return 'WhatsApp Web'
          default: return 'Android'
      }
  }


  const readPkg = file => {
      try {
          return JSON.parse(fs.readFileSync(file, 'utf8'))
      } catch {
          return null
      }
  }

  const chunk = (arr, n) => {
      const out = []
      for (let i = 0; i < arr.length; i += n) {
          out.push(arr.slice(i, i + n))
      }
      return out
  }

  const menuCmds = h => [...new Set(
      [
          ...(Array.isArray(h.command) ? h.command : [h.command]),
          ...(Array.isArray(h.subs) ? h.subs : [])
      ]
          .map(String)
          .filter(c => c && !c.includes('_'))
  )]


  function countFeatures() {
      let n = 0

      for (const h of expandPlugins()) {
          if (!h || !h.command || h.command instanceof RegExp || h.disabled || h.platform) continue

          if (menuCmds(h).length) n++
      }

      return n
  }

  const RANKS = [
      [100, 'Master'],
      [75, 'Diamond'],
      [50, 'Platinum'],
      [25, 'Gold'],
      [10, 'Silver'],
      [0, 'Bronze']
  ]

  const rankOf = level => {
      const lv = Math.max(0, Number(level) || 0)
      return RANKS.find(([min]) => lv >= min)[1]
  }


  function getScriptInfo() {
      const botPkg = readPkg(path.join(rootDir, 'package.json'))
      const libPkg = readPkg(
          path.join(rootDir, 'node_modules/@whiskeysockets/baileys/package.json')
      )

      let dbFiles = 0

      try {
          dbFiles = fs.readdirSync(path.join(rootDir, 'database'))
              .filter(f => f.endsWith('.json')).length
      } catch {}

      return {
          botVersion: botPkg?.version || '1.0.0',
          isEsm: botPkg?.type === 'module',
          type: `plugins manager (${botPkg?.type === 'module' ? 'ESM' : 'CJS'})`,
          total: countCommands(),
          features: countFeatures(),
          library: libPkg?.name || 'Baileys',
          version: libPkg?.version || '-',
          runtime: `NodeJS ${process.version}`,
          database: `LocalJSON (${dbFiles} file)`
      }
  }


  const CATEGORY_ALIAS = {
      ephoto: 'maker',
      quotes: 'fun',
      economy: 'user',
      gacha: 'gacha-nokos',
      otp: 'gacha-nokos'
  }
  const aliasCat = c => CATEGORY_ALIAS[c] || c

  const getCategories = h => {
      const tags = Array.isArray(h.tags)
          ? h.tags
          : h.tags
              ? [h.tags]
              : []

      return [...new Set(
          tags
              .map(tag => aliasCat(String(tag).trim().toLowerCase()))
              .filter(Boolean)
      )]
  }


  const fmtNum = n => Math.floor(Number(n) || 0).toLocaleString('id-ID')


  function longRuntime(sec) {
      sec = Math.max(0, Math.floor(Number(sec) || 0))

      const d = Math.floor(sec / 86400)
      const h = Math.floor((sec % 86400) / 3600)
      const m = Math.floor((sec % 3600) / 60)
      const s = sec % 60

      const parts = [[d, 'd'], [h, 'h'], [m, 'm'], [s, 's']]
          .filter(([n]) => n > 0)
          .slice(0, 3)
          .map(([n, u]) => `${n}${u}`)

      return parts.length ? parts.join(' ') : '0s'
  }

  const greet = () => {
      const h = new Date(
          new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
      ).getHours()

      if (h < 4) return 'Selamat malam'
      if (h < 11) return 'Selamat pagi'
      if (h < 15) return 'Selamat siang'
      if (h < 18) return 'Selamat sore'
      return 'Selamat malam'
  }

  const SC = {
      a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
      j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
      s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
  }

  const font = t => String(t).toLowerCase().replace(/[a-z]/g, c => SC[c])

  const PANEL_INFO = [
      '*INFO WEBSITE PANEL LEGAL*',
      'https://zanspiwptero.shoppanel.my.id',
      '*KODE PROMO: YANNHEMAT*',
      '> LEGAL, AMAN, FAST, ANTI COLONG'
  ].join('\n')

  const withInfo = t => `${t}\n\n${PANEL_INFO}`

  const _SYS_CFG_TAIL = _SYS_CFG_DATA
      .split('\n')
      .map(l => (/^https?:\/\//i.test(l.trim()) ? l : font(l)))
      .join('\n') + '\n\n' + PANEL_INFO


  function hxHeaderBlock(info) {
      return [
          '╭ ┈──ׅ─┈─ׅ─┈─ׅ─┈─ׅ─',
          '│   ---- *⫹ INFO BOT ⫺* ----',
          '│╭ ┈──ׅ───ׅ──ׅ─┈─ׅ─',
          `││ *𖢷 ׁ 𖹭₊  Name   :* ${info.botName}`,
          `││ *𖢷 ׁ 𖹭₊  Owner  :* ${info.ownerName}`,
          `││ *𖢷 ׁ 𖹭₊  Prefix :* ${info.prefix}`,
          `││ *𖢷 ׁ 𖹭₊  Versi  :* ${info.botVersion}`,
          `││ *𖢷 ׁ 𖹭₊  Mode   :* ${info.botMode}`,
          `││ *𖢷 ׁ 𖹭₊  Uptime :* ${info.uptime}`,
          `││ *𖢷 ׁ 𖹭₊  Command:* ${info.commands}`,
          '│╰┈─ׅ──ֺ─ֺ──ׅ──ׅ─ֺ─ֺ',
          '╰┈─ׅ──ֺ─ֺ───ׅ─  ׅ ⏝ׅ︶ ׅ 𝅄',
          '',
          '╭ ┈──ׅ─┈─ׅ─┈─ׅ─┈─ׅ─',
          '│  ---- *⫹ INFO USER ⫺* ----',
          '│╭ ┈──ׅ─┈─ׅ─┈─ׅ──ׅ─',
          `││ *𖢷 ׁ 𖹭₊  Name    :* ${info.pushName}`,
          `││ *𖢷 ׁ 𖹭₊  Status   :* ${info.statusLabel}`,
          `││ *𖢷 ׁ 𖹭₊  Level    :* ${info.level}`,
          `││ *𖢷 ׁ 𖹭₊  Limit    :* ${info.limit}`,
          `││ *𖢷 ׁ 𖹭₊  Exp      :* ${info.exp}`,
          '│╰┈─ׅ──ֺ─ֺ──ׅ─ֺ─ֺ─ׅ─',
          '╰┈─ׅ──ֺ─ֺ───ׅ─  ׅ ⏝ׅ︶ ׅ 𝅄'
      ].join('\n');
  }

  function hxStatusHeader(botName) {
      return [
          `┇👋 Hai welcome saya *${botName}*`,
          '┇ WhatsApp Bot pintar & multifungsi',
          '┇ Dirancang untuk memudahkan harimu',
          '┇ Semua fitur sudah aktif dan lengkap',
          '',
          '╭ ┈──ׅ─┈─ׅ─┈─ׅ─┈─ׅ',
          '│  --- *⫹ KETERANGAN ⫺* ---',
          '│╭ ┈──ׅ─┈─ׅ─┈─ׅ──ׅ',
          '││ *Ⓛ = Menggunakan Limit*',
          '││ *Ⓟ = Khusus Premium*',
          '││ *Ⓞ = Khusus Owner*',
          '││ *Ⓖ = Khusus Di Grup*',
          '││ *Ⓐ = Khusus Admin Grup*',
          '│╰┈─ׅ──ֺ─ֺ──ׅ─ֺ─ֺ─ׅ─ ╰┈─ׅ──ֺ─ֺ───ׅ─  ׅ ⏝ׅ︶ ׅ 𝅄',
          '',
          '▭▬▭▬▭▬▭▬▭▬▭▬▭'
      ].join('\n');
  }

  function hxKategoriBlock(categoryTitle, commandList, suffix = '') {
      const lines = [`┇╭─•⪨  *` + '`' + `${categoryTitle.toUpperCase()}${suffix}` + '`' + `*`, '┇├───────────'];
      commandList.forEach((cmd) => lines.push(`┇│✎ ${cmd}`));
      lines.push('┇╰──────────⌯⌲');
      return lines.join('\n');
  }

  const SHOW_PREFIX = true

  const box = (title, rows) =>
      hxKategoriBlock(title, rows.map(r => String(r).replace(/^[✦◈]\s*/, '')))

  const item = (p, c, marks) =>
      `${SHOW_PREFIX ? p : ''}${c}${marks?.get(c) ? ` ${marks.get(c)}` : ''}`

  const pluginCount = () =>
      Object.values(global.plugins || {}).filter(Boolean).length

  async function getRpgInfo(sock, m, { isOwner, isPremium }) {
      try {
          const pn = await toPN(sock, m.sender)
          const u = rpgStore().users[pn]

          if (!u) return null

          return {
              level: u.level ?? 1,
              role: u.role || 'Newbie',
              exp: fmtNum(u.exp),
              money: fmtNum(u.money),
              bank: fmtNum(u.bank),
              limit: isOwner || isPremium || global.features?.useLimit === false ? '∞' : fmtNum(u.limit),
              health: `${Math.floor(u.health ?? 100)}/${u.maxhealth ?? 100}`,
              registered: !!u.registered
          }
      } catch {
          return null
      }
  }


  function collectCommands({ isOwner, isPremium, tgHidden = null, platform = 'whatsapp', botMode = isOwner ? null : botModeOn() }) {
      const groups = new Map()
      const markMap = new Map()

      for (const h of expandPlugins()) {
          if (!h || !h.command || h.command instanceof RegExp || h.disabled) continue
          if (isOtherPlatform(h, platform)) continue
          if (tgHidden && isTelegramHidden(h, tgHidden)) continue
          if (botMode && !isBotModeAllowed(h, botMode)) continue

          const cmds = menuCmds(h)

          if (!cmds.length) continue

          const tags = getCategories(h)

          const categories = tags.length
              ? tags
              : [h.owner ? 'owner' : 'main']

          if ((h.owner || categories.includes('owner')) && !isOwner) continue
          if (h.premium && !isPremium) continue

          const mk = [
              (h.owner || categories.includes('owner')) && 'Ⓞ',
              h.admin && 'Ⓐ',
              h.premium && 'Ⓟ',
              h.group && 'Ⓖ',
              h.limit && 'Ⓛ'
          ].filter(Boolean).join('')

          if (mk) for (const c of cmds) markMap.set(c, mk)

          for (const cat of categories) {
              if (!groups.has(cat)) groups.set(cat, [])
              groups.get(cat).push([...new Set(cmds)])
          }
      }

      const order = [
          ...CATEGORIES.filter(k => k !== 'owner' && groups.has(k)),
          ...[...groups.keys()]
              .filter(k => !CATEGORIES.includes(k) && k !== 'owner')
              .sort(),
          ...(groups.has('owner') ? ['owner'] : [])
      ]

      const result = order.map(cat => ({
          cat,
          items: groups.get(cat).sort((a, b) =>
              a[0].localeCompare(b[0])
          ),
          total: groups.get(cat).reduce((n, cmds) => n + cmds.length, 0)
      }))

      result.marks = markMap
      return result
  }


  function toOpus(input) {
      return new Promise((resolve, reject) => {
          const ff = spawn('ffmpeg', [
              '-v', 'error',
              '-i', 'pipe:0',
              '-vn',
              '-c:a', 'libopus',
              '-b:a', '64k',
              '-ac', '1',
              '-ar', '48000',
              '-f', 'ogg',
              'pipe:1'
          ])

          const out = []
          let err = ''

          ff.stdout.on('data', d => out.push(d))
          ff.stderr.on('data', d => { err += d })
          ff.on('error', reject)

          ff.on('close', code => {
              const buf = Buffer.concat(out)

              if (code === 0 && buf.length) resolve(buf)
              else reject(new Error(err.trim() || `ffmpeg exit ${code}`))
          })

          ff.stdin.on('error', () => {})
          ff.stdin.end(input)
      })
  }


  async function sendVN(sock, jid, url, quoted) {
      const res = await fetch(url)

      if (!res.ok) {
          throw new Error(`download audio gagal (${res.status})`)
      }

      const source = Buffer.from(await res.arrayBuffer())

      try {
          const opus = await toOpus(source)

          await sock.sendMessage(jid, {
              audio: opus,
              mimetype: 'audio/ogg; codecs=opus',
              ptt: true
          }, { quoted })
      } catch (e) {
          console.error('[MENU] Konversi VN gagal, kirim sebagai audio biasa:', e.message)

          await sock.sendMessage(jid, {
              audio: source,
              mimetype: 'audio/mpeg',
              ptt: false
          }, { quoted })
      }
  }


  const RICH_MENU_URL = 'https://raw.githubusercontent.com/YanLynnn/data/refs/heads/main/menu.html'
  const RICH_TTL_MS = 900000
  const RICH_BOT_JID = '867051314767696@bot'
  const RICH_CAPS = [34, 58, 29, 1, 67, 60, 55, 8]
  const RICH_PHOTO_FALLBACK = path.join(process.cwd(), 'media', 'thumbnail.jpg')
  const richImgCache = new Map()

  async function richToDataUri(src, w, h, quality = 0.8) {
      if (!src) return ''
      if (/^data:image\//i.test(src)) return src
      const key = `${src}|${w}x${h}`
      const hit = richImgCache.get(key)
      if (hit && Date.now() - hit.at < RICH_TTL_MS) return hit.uri
      try {
          let buf
          if (/^https?:\/\//i.test(src)) {
              const res = await fetch(src, { signal: AbortSignal.timeout(12000) })
              if (!res.ok) throw new Error(`status ${res.status}`)
              buf = Buffer.from(await res.arrayBuffer())
          } else {
              buf = fs.readFileSync(src)
          }
          const { createCanvas, loadImage } = await import('@napi-rs/canvas')
          const img = await loadImage(buf)
          const scale = Math.max(w / img.width, h / img.height)
          const dw = img.width * scale, dh = img.height * scale
          const cv = createCanvas(w, h)
          cv.getContext('2d').drawImage(img, (w - dw) / 2, (h - dh) * 0.25, dw, dh)
          const uri = 'data:image/jpeg;base64,' + cv.toBuffer('image/jpeg', Math.round(quality * 100)).toString('base64')
          richImgCache.set(key, { uri, at: Date.now() })
          return uri
      } catch (e) {
          console.error('[MENU] rich: gagal proses gambar:', e.message)
          return ''
      }
  }
  let richCache = null
  let richCacheAt = 0

  const richHex = n => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('')
  const richResponseId = () => `${richHex(8)}-${richHex(4)}-4${richHex(3)}-a${richHex(3)}-${richHex(12)}`

  const richSafeJson = obj => JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028|\u2029/g, '')

  const RICH_LOCAL_FILE = path.join(rootDir, 'lib', 'assets', 'menu.html')

  async function loadRichHtml() {
      if (richCache && Date.now() - richCacheAt < RICH_TTL_MS) return richCache

      // template lokal (lib/assets/menu.html) dipakai dulu; kalau tidak ada baru ambil dari URL
      try {
          if (fs.existsSync(RICH_LOCAL_FILE)) {
              const local = fs.readFileSync(RICH_LOCAL_FILE, 'utf8')
              if (RICH_DATA_RE.test(local)) {
                  richCache = local
                  richCacheAt = Date.now()
                  return richCache
              }
          }
      } catch (e) {
          console.error('[MENU] rich: gagal baca menu.html lokal:', e.message)
      }

      try {
          const res = await fetch(RICH_MENU_URL, { signal: AbortSignal.timeout(20000) })
          if (!res.ok) throw new Error(`status ${res.status}`)

          richCache = await res.text()
          richCacheAt = Date.now()
          return richCache
      } catch (e) {
          if (richCache) return richCache
          throw new Error(`gagal ambil menu.html (${e.message})`)
      }
  }

  const RICH_DATA_RE = /\/\*DATA_START\*\/[\s\S]*?\/\*DATA_END\*\//

  function injectRichData(html, data) {
      if (!RICH_DATA_RE.test(html)) throw new Error('penanda DATA_START/DATA_END tidak ada di menu.html')
      return html.replace(RICH_DATA_RE, () => `/*DATA_START*/${richSafeJson(data)}/*DATA_END*/`)
  }

  function buildRichPayload(html, title) {
      return {
          messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2,
              botMetadata: { capabilityMetadata: { capabilities: RICH_CAPS } }
          },
          botForwardedMessage: {
              message: {
                  richResponseMessage: {
                      messageType: 1,
                      submessages: [{ messageType: 2, messageText: title }],
                      unifiedResponse: {
                          data: Buffer.from(JSON.stringify({
                              response_id: richResponseId(),
                              sections: [{
                                  view_model: {
                                      primitive: {
                                          __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                          payload: html,
                                          trusted_sources: []
                                      },
                                      __typename: 'GenAISingleLayoutViewModel'
                                  }
                              }]
                          })).toString('base64')
                      },
                      contextInfo: {
                          forwardingScore: 1,
                          isForwarded: true,
                          forwardedAiBotMessageInfo: { botJid: RICH_BOT_JID },
                          forwardOrigin: 4
                      }
                  }
              }
          }
      }
  }

  async function sendRichMenu(sock, jid, data, title) {
      const html = injectRichData(await loadRichHtml(), data)
      if (html.length > 150 * 1024) console.error(`[MENU] rich: kartu ${Math.round(html.length / 1024)} KB (di atas 150 KB), WhatsApp bisa gagal menampilkannya`)
      return sock.relayMessage(jid, buildRichPayload(html, title), {})
  }


  const catTitle = cat =>
      String(cat)
          .split('-')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ')

  const catLabel = cat => catTitle(cat)

  const CATEGORY_EMOJIS = {
      owner: '👑', premium: '💎', ai: '🤖', 'gacha-nokos': '🎰',
      'reseller-premku': '🛒', store: '🏪',
      'sewa-bot': '🤝', 'gopay-merchant': '💳', main: '🏠', rich: '🕹️',
      panel: '🖥️', channel: '📢', cloud: '☁️',
      group: '👥', jpm: '📨', sticker: '🖼️', maker: '🎨',
      anime: '🍥', download: '📥', stalker: '🕵️', fun: '🎮', menfess: '💌',
      tools: '🛠️', search: '🔍', clan: '🏰',
      convert: '🔄', cek: '🔮', game: '🎯', tebak: '🧩', boardgame: '♟️',
      wiki: '📚', roleplay: '🎭', rpg: '⚔️', user: '📊'
  }


  const MENU_TYPES = {
      rich: 'Rich (kartu interaktif, Android/Desktop saja, iPhone tidak support)',
      button: 'Pakai button (Android & iPhone, di iPhone tombol otomatis jadi daftar teks)',
      native: 'Native Flow (gambar + profil + tombol list kategori, gaya Elysia)',
      interactive: 'Interactive (relay interactiveMessage: gambar + profil + system + tombol list, gaya Elysia Assistant)',
      nobutton: 'Tanpa button (teks biasa)'
  }

  const TYPE_ICON = {
      rich: '✨',
      button: '🔘',
      native: '🧭',
      interactive: '💠',
      nobutton: '📝'
  }

  const TYPE_ALIAS = {
      rich: 'rich', card: 'rich', kartu: 'rich', html: 'rich', richmenu: 'rich',
      button: 'button', buttons: 'button', btn: 'button', tombol: 'button', pakai: 'button', on: 'button',
      native: 'native', nativeflow: 'native', 'native-flow': 'native', flow: 'native', elysia: 'native', menu2: 'native',
      interactive: 'interactive', interaktif: 'interactive', inter: 'interactive', int: 'interactive', relay: 'interactive', interactivemsg: 'interactive',
      nobutton: 'nobutton', 'no-button': 'nobutton', nobtn: 'nobutton', tanpa: 'nobutton', tanpabutton: 'nobutton',
      text: 'nobutton', teks: 'nobutton', off: 'nobutton'
  }

  // tipe awal dari config.js: global.SetMenu = ["interactive"]
  // command setmenu menimpa config (disimpan di database); setmenu reset = balik ke config
  const typeStore = docStore('menuType2', { type: '' })

  const configMenuType = () => {
      const raw = Array.isArray(global.SetMenu) ? global.SetMenu[0] : global.SetMenu
      const t = TYPE_ALIAS[String(raw || '').toLowerCase().replace(/\s+/g, '')]
      return MENU_TYPES[t] ? t : 'nobutton'
  }

  const getMenuType = () => {
      const t = String(typeStore.get()?.type || '').toLowerCase()
      return MENU_TYPES[t] ? t : configMenuType()
  }

  const setMenuType = t => {
      typeStore.get().type = t
      typeStore.save()
  }

  // ── Video thumbnail menu (setmenu video) ──
  const MENU_VIDEO_FILE = path.join(rootDir, 'database', 'media', 'menu-video.mp4')
  const MENU_VIDEO_MAX = 16 * 1024 * 1024
  const videoStore = docStore('menuVideo', { enabled: false, source: '', url: '', gif: true })
  let videoCache = { mtime: 0, buf: null }

  const videoCfg = () => videoStore.get() || {}
  const videoGif = () => videoCfg().gif !== false

  const getMenuVideo = () => {
      const c = videoCfg()
      if (!c.enabled) return null
      try {
          if (c.source === 'url' && /^https?:\/\//i.test(c.url || '')) return { url: c.url }
          if (c.source === 'file' && fs.existsSync(MENU_VIDEO_FILE)) {
              const mtime = fs.statSync(MENU_VIDEO_FILE).mtimeMs
              if (!videoCache.buf || videoCache.mtime !== mtime) {
                  videoCache = { mtime, buf: fs.readFileSync(MENU_VIDEO_FILE) }
              }
              return videoCache.buf
          }
      } catch (e) {
          console.error('[MENU] Gagal baca video menu:', e.message)
      }
      return null
  }

  const patchVideoCfg = patch => {
      Object.assign(videoStore.get(), patch)
      videoStore.save()
  }

  const clearVideoFile = () => {
      videoCache = { mtime: 0, buf: null }
      try { fs.unlinkSync(MENU_VIDEO_FILE) } catch {}
  }

  // payload media menu: video kalau diset, kalau tidak foto
  const menuMedia = (video, photo) =>
      video ? { video, gifPlayback: videoGif() } : photo ? { image: photo } : {}



  const TG_PER_PAGE = 40
  const TG_MSG_MAX = 3500
  const TG_CAPTION_MAX = 1000

  const tgSafe = t => String(t || '').replace(/[*_~`]/g, '').trim() || 'Kak'

  const tgFlat = items =>
      [...new Set(items.flat())].sort((a, b) => a.localeCompare(b))

  function tgGrid(cmds, p) {
      const items = cmds.map(c => `${p}${c}`)
      const w = Math.max(...items.map(s => s.length))
      const cols = w <= 16 ? 2 : 1
      const rows = []

      for (let i = 0; i < items.length; i += cols) {
          rows.push(
              items.slice(i, i + cols)
                  .map((s, j, a) => (j < a.length - 1 ? s.padEnd(w) : s))
                  .join('  ')
          )
      }

      return '```\n' + rows.join('\n') + '\n```'
  }

  function tgSection(group, p, page = 1) {
      const cmds = tgFlat(group.items)
      const pages = Math.max(1, Math.ceil(cmds.length / TG_PER_PAGE))
      const now = Math.min(Math.max(page, 1), pages)
      const slice = cmds.slice((now - 1) * TG_PER_PAGE, now * TG_PER_PAGE)

      const title = `*${catTitle(group.cat)}*  -  ${cmds.length} command` +
          (pages > 1 ? `  -  hal ${now}/${pages}` : '')

      return { text: `${title}\n${tgGrid(slice, p)}`, page: now, pages }
  }

  const tgBtn = (text, data) => ({ text, callback_data: data })

  function tgRows(buttons, perRow) {
      const rows = []
      for (let i = 0; i < buttons.length; i += perRow) rows.push(buttons.slice(i, i + perRow))
      return rows
  }

  function tgMainKeyboard(groups, p, isOwner) {
      const cats = groups
          .filter(g => g.cat !== 'owner')
          .map(g => tgBtn(catLabel(g.cat), `${p}menu ${g.cat}`))

      const rows = tgRows(cats, 3)
      rows.push([tgBtn('All Command', `${p}menu all`)])

      const owner = groups.find(g => g.cat === 'owner')
      const last = [tgBtn('Kontak Owner', `${p}owner`)]
      if (owner && isOwner) last.unshift(tgBtn('Menu Owner', `${p}menu owner`))
      rows.push(last)
      rows.push([{ text: 'Buy Panel', url: BUY_PANEL_URL }])

      return { inline_keyboard: rows }
  }

  function tgCategoryKeyboard(groups, cat, p, page, pages) {
      const rows = []

      if (pages > 1) {
          rows.push([
              tgBtn('◀ Sebelumnya', `${p}menu ${cat} ${page > 1 ? page - 1 : pages}`),
              tgBtn(`${page}/${pages}`, `${p}menu ${cat} ${page}`),
              tgBtn('Berikutnya ▶', `${p}menu ${cat} ${page < pages ? page + 1 : 1}`)
          ])
      }

      const i = groups.findIndex(g => g.cat === cat)
      const nav = []

      if (groups.length > 2) {
          const prev = groups[(i - 1 + groups.length) % groups.length]
          nav.push(tgBtn(`◀ ${catLabel(prev.cat)}`, `${p}menu ${prev.cat}`))
      }

      nav.push(tgBtn('Menu Utama', `${p}menu`))

      if (groups.length > 2) {
          const next = groups[(i + 1) % groups.length]
          nav.push(tgBtn(`${catLabel(next.cat)} ▶`, `${p}menu ${next.cat}`))
      }

      rows.push(nav)
      return { inline_keyboard: rows }
  }

  async function telegramMenu(m, { sock, jid, prefix, isOwner, isPremium, text: argText, args }) {
      const p = prefix || primaryPrefix() || '.'
      const groups = collectCommands({ isOwner, isPremium, tgHidden: sock.platform === 'discord' ? discordHidden() : telegramHidden(), platform: sock.platform === 'discord' ? 'discord' : 'telegram' })
      const send = (text, markup) =>
          sock.sendMessage(jid, { text, ...(markup ? { _markup: markup } : {}) }, { quoted: m })

      const query = String(
          argText ?? (Array.isArray(args) ? args.join(' ') : '') ?? ''
      ).trim().toLowerCase()

      const [qCat, qPage] = query.split(/\s+/)

      if (qCat === 'all') {
          const blocks = []

          for (const g of groups) {
              const pages = Math.max(1, Math.ceil(tgFlat(g.items).length / TG_PER_PAGE))
              for (let pg = 1; pg <= pages; pg++) blocks.push(tgSection(g, p, pg).text)
          }

          const messages = []
          let cur = ''

          for (const b of blocks) {
              if (cur && (cur.length + b.length + 2) > TG_MSG_MAX) {
                  messages.push(cur)
                  cur = ''
              }
              cur = cur ? `${cur}\n\n${b}` : b
          }
          if (cur) messages.push(cur)

          for (const [i, msg] of messages.entries()) {
              const last = i === messages.length - 1
              await send(last ? withInfo(msg) : msg, last ? { inline_keyboard: [[tgBtn('Menu Utama', `${p}menu`)]] } : undefined)
          }
          return
      }

      if (qCat && !/^(hal|halaman|page)\d*$/.test(qCat)) {
          const group = groups.find(g => g.cat === aliasCat(qCat))

          if (!group) {
              return send(
                  `Kategori *${tgSafe(qCat)}* tidak ditemukan.\n\nPilih dari daftar di bawah atau ketik ${p}menu.`,
                  tgMainKeyboard(groups, p, isOwner)
              )
          }

          const sec = tgSection(group, p, Number(qPage) || 1)

          return send(
              withInfo(`${sec.text}\n\nKetik ${p}menu untuk kembali.`),
              tgCategoryKeyboard(groups, group.cat, p, sec.page, sec.pages)
          )
      }

      const total = new Set(groups.flatMap(g => g.items.flat())).size
      const access = isOwner ? 'Owner' : isPremium ? 'Premium' : 'Free'
      const name = tgSafe(m.pushName)
      const botName = tgSafe(global.namebot || 'Bot')
      const platKey = sock.platform === 'discord' ? 'discord' : 'telegram'
      const platName = platKey === 'discord' ? 'Discord' : 'Telegram'
      const mode = global.isPublic?.(platKey) ? 'Public' : 'Self'

      let caption = [
          `${greet()}, *${name}* 🪸`,
          `Aku *${botName}*, asisten bot di ${platName}.`,
          '',
          '🤖 *Info Bot*',
          `- Prefix  : ${p}  (atau /)`,
          `- Mode    : ${mode}`,
          `- Command : ${total}`,
          `- Aktif   : ${longRuntime(process.uptime())}`,
          '',
          '👤 *Kamu*',
          `- Status  : ${access}`,
          `- ID      : \`${String(m.sender).split('@')[0]}\``,
          '',
          'Pilih kategori di bawah.',
          '',
          _SYS_CFG_TAIL
      ].join('\n')

      const markup = tgMainKeyboard(groups, p, isOwner)
      const img = getMenuImage()
      const photo = img ? (typeof img === 'string' ? { url: img } : img) : null

      const tgVideo = getMenuVideo()
      if (tgVideo && caption.length <= TG_CAPTION_MAX) {
          try {
              return await sock.sendMessage(jid, { video: tgVideo, gifPlayback: videoGif(), caption, _markup: markup }, { quoted: m })
          } catch (e) {
              console.error('[MENU] Telegram: gagal kirim video menu, coba foto:', e.message)
          }
      }

      if (photo && caption.length <= TG_CAPTION_MAX) {
          try {
              return await sock.sendMessage(jid, { image: photo, caption, _markup: markup }, { quoted: m })
          } catch (e) {
              console.error('[MENU] Telegram: gagal kirim foto menu, pakai teks:', e.message)
          }
      }

      return send(caption, markup)
  }


  // ---- Menu Discord: simpel, 1 pilihan kategori + daftar command ringkas ----
  const dcQuick = (label, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: label, id }) })

  const DC_MENU_DEFAULT = ['main', 'discord', 'ai', 'download', 'search', 'tools', 'convert', 'sticker', 'maker', 'group', 'game', 'anime', 'cek']

  // Dropdown Discord hanya menampilkan kategori inti (diatur di global.discord.menuCategories).
  function dcCurated(groups, isOwner) {
      const want = Array.isArray(global.discord?.menuCategories) && global.discord.menuCategories.length ? global.discord.menuCategories : DC_MENU_DEFAULT
      const out = want.map(c => groups.find(g => g.cat === c)).filter(Boolean)
      const owner = groups.find(g => g.cat === 'owner')
      if (owner && isOwner) out.push(owner)
      return (out.length ? out : groups).slice(0, 25)
  }

  function dcSelect(groups, p) {
      const rows = groups.map(g => ({
          id: `${p}menu ${g.cat}`,
          title: catLabel(g.cat),
          description: `${tgFlat(g.items).length} command`
      }))
      return { name: 'single_select', buttonParamsJson: JSON.stringify({ title: 'Pilih kategori', sections: [{ title: 'Kategori', rows }] }) }
  }

  function dcPages(cmds, p) {
      const pages = []
      let cur = [], len = 0
      for (const c of cmds) {
          const tok = '`' + p + c + '`'
          if (cur.length && len + tok.length + 2 > 1500) { pages.push(cur); cur = []; len = 0 }
          cur.push(tok); len += tok.length + 2
      }
      if (cur.length) pages.push(cur)
      return pages.length ? pages : [[]]
  }

  async function discordMenu(m, { sock, jid, prefix, isOwner, isPremium, text: argText, args }) {
      const p = prefix || primaryPrefix() || '.'
      const groups = collectCommands({ isOwner, isPremium, tgHidden: discordHidden(), platform: 'discord' })
      const send = (text, buttons) => sock.sendMessage(jid, { text, buttons }, { quoted: m })
      const total = new Set(groups.flatMap(g => g.items.flat())).size

      const query = String(argText ?? (Array.isArray(args) ? args.join(' ') : '') ?? '').trim().toLowerCase()
      const [qCat, qPage] = query.split(/\s+/)

      const curated = dcCurated(groups, isOwner)
      const mainButtons = () => [dcSelect(curated, p), dcQuick('🎵 Musik voice', `${p}dplay`)]
      const mainText = () =>
          `${greet()}, *${tgSafe(m.pushName)}* 👋\nPilih kategori di bawah untuk melihat command.\n\n` +
          `Prefix: \`${p}\`  •  ${total} command\nKategori lain: ketik \`${p}menu <nama>\``

      if (qCat === 'all') {
          const names = groups.map(g => `\`${g.cat}\``).join('  ')
          return send(withInfo(`*Semua kategori* (${groups.length})\n\n${names}\n\nKetik \`${p}menu <nama>\`, contoh \`${p}menu ${groups[0]?.cat || 'main'}\``), [dcSelect(curated, p), dcQuick('⬅ Menu utama', `${p}menu`)])
      }

      if (qCat) {
          const group = groups.find(g => g.cat === aliasCat(qCat))
          if (!group) return send(`Kategori *${tgSafe(qCat)}* tidak ada. Pilih dari daftar:`, mainButtons())

          const cmds = tgFlat(group.items)
          const pages = dcPages(cmds, p)
          const now = Math.min(Math.max(parseInt(qPage, 10) || 1, 1), pages.length)
          const head = `*${catTitle(group.cat)}*  •  ${cmds.length} command` + (pages.length > 1 ? `  •  hal ${now}/${pages.length}` : '')
          const buttons = [dcSelect(curated, p)]
          if (pages.length > 1) {
              buttons.push(dcQuick('◀ Sebelumnya', `${p}menu ${group.cat} ${now > 1 ? now - 1 : pages.length}`))
              buttons.push(dcQuick('Berikutnya ▶', `${p}menu ${group.cat} ${now < pages.length ? now + 1 : 1}`))
          }
          buttons.push(dcQuick('⬅ Menu utama', `${p}menu`))
          return send(withInfo(`${head}\n\n${pages[now - 1].join('  ')}`), buttons)
      }

      return send(withInfo(mainText()), mainButtons())
  }

  let handler = async (
      m,
      {
          sock,
          jid,
          prefix,
          isOwner,
          isPremium,
          isAdmin,
          text: argText,
          args,
          command,
          reply
      }
  ) => {
      if (String(command || '').toLowerCase() === 'setmenu') {
          const q = String(argText ?? (Array.isArray(args) ? args.join(' ') : '') ?? '').trim().toLowerCase()
          const p0 = prefix || primaryPrefix() || '.'
          const now = getMenuType()
          const listTypes = Object.entries(MENU_TYPES)
              .map(([k, v]) => `${k === now ? '✅' : '▫️'} ${TYPE_ICON[k]} *${k}* — ${v}`).join('\n')

          const pilihTipe = Object.keys(MENU_TYPES).map(k => `▢ ${p0}setmenu ${k} — ${TYPE_ICON[k]} ${k}`).join('\n') + `\n▢ ${p0}setmenu reset — ♻️ default config (${configMenuType()})`

          const vc = videoCfg()
          const videoNow = vc.enabled && getMenuVideo()
              ? `✅ aktif (${vc.source === 'url' ? 'dari link' : 'file upload'}, ${videoGif() ? 'mode gif' : 'mode video'})`
              : '▫️ nonaktif (pakai foto)'
          const videoHelp =
              `🎬 *Video menu* — ${videoNow}\n` +
              `▢ Reply/kirim video + ${p0}setmenu video — jadikan thumbnail menu\n` +
              `▢ ${p0}setmenu video <link mp4> — pakai link\n` +
              `▢ ${p0}setmenu video on / off — aktif/nonaktifkan\n` +
              `▢ ${p0}setmenu video gif — ganti mode gif/video\n` +
              `▢ ${p0}setmenu video reset — hapus video`

          if (!q) {
              return reply(`*Tipe pesan menu* (ketik setmenu rich / button / native / interactive / nobutton)\n\n${listTypes}\n\nKetik perintah di bawah untuk memilih tipe:\n${pilihTipe}\n\n${videoHelp}`)
          }

          if (!isOwner) return reply(global.mess.owner)

          if (q === 'video' || q.startsWith('video ')) {
              const rawArg = String(argText ?? (Array.isArray(args) ? args.join(' ') : '') ?? '').trim().replace(/^video\s*/i, '')
              const sub = rawArg.toLowerCase()

              if (['off', 'nonaktif', 'matikan'].includes(sub)) {
                  patchVideoCfg({ enabled: false })
                  return reply('✅ Video menu dinonaktifkan. Menu kembali pakai foto.')
              }
              if (['on', 'aktif', 'nyalakan'].includes(sub)) {
                  patchVideoCfg({ enabled: true })
                  if (!getMenuVideo()) {
                      patchVideoCfg({ enabled: false })
                      return reply(`Belum ada video tersimpan.\n\n${videoHelp}`)
                  }
                  return reply(`✅ Video menu diaktifkan.\n\n▢ ${p0}menu — 📋 Coba Menu`)
              }
              if (['gif', 'mode'].includes(sub)) {
                  patchVideoCfg({ gif: !videoGif() })
                  return reply(`✅ Mode video menu: *${videoGif() ? 'gif (looping tanpa suara)' : 'video biasa'}*.`)
              }
              if (['reset', 'hapus', 'delete', 'del'].includes(sub)) {
                  clearVideoFile()
                  patchVideoCfg({ enabled: false, source: '', url: '' })
                  return reply('✅ Video menu dihapus. Menu kembali pakai foto.')
              }

              // dari link
              if (/^https?:\/\/\S+$/i.test(rawArg)) {
                  patchVideoCfg({ enabled: true, source: 'url', url: rawArg })
                  clearVideoFile()
                  return reply(`✅ Video menu diset dari link.\n\n▢ ${p0}menu — 📋 Coba Menu`)
              }

              // dari video yang dikirim / di-reply
              const pm = pickMedia(m)
              const isVideo = pm && (pm.mtype === 'videoMessage' || (pm.mtype === 'documentMessage' && /^video\//i.test(pm.mime || '')))
              if (!isVideo) return reply(`Kirim atau reply sebuah video dengan caption ${p0}setmenu video.\n\n${videoHelp}`)

              try {
                  const buf = await pm.download()
                  if (!Buffer.isBuffer(buf) || !buf.length) return reply('❌ Gagal mengunduh video. Kirim ulang.')
                  if (buf.length > MENU_VIDEO_MAX) return reply(`❌ Video terlalu besar (maks ${MENU_VIDEO_MAX / 1024 / 1024}MB). Potong atau kompres dulu.`)
                  fs.mkdirSync(path.dirname(MENU_VIDEO_FILE), { recursive: true })
                  fs.writeFileSync(MENU_VIDEO_FILE, buf)
                  videoCache = { mtime: 0, buf: null }
                  patchVideoCfg({ enabled: true, source: 'file', url: '' })
              } catch (e) {
                  return reply(`❌ Gagal menyimpan video: ${e?.message || e}`)
              }

              return reply(`✅ Video berhasil dijadikan thumbnail menu (${videoGif() ? 'mode gif' : 'mode video'}).\n\n▢ ${p0}menu — 📋 Coba Menu\n▢ ${p0}setmenu video gif — ganti mode gif/video`)
          }

          if (['reset', 'default', 'config'].includes(q)) {
              setMenuType('')
              const def = configMenuType()
              return reply(`✅ Tipe menu dikembalikan ke default config.js: ${TYPE_ICON[def]} *${def}*.\n\n▢ ${p0}menu — 📋 Coba Menu`)
          }

          const picked = TYPE_ALIAS[q.replace(/\s+/g, '')]
          if (!picked) {
              return reply(`Tipe *${q}* tidak ada.\n\n${listTypes}\n\nKetik perintah di bawah untuk memilih tipe:\n${pilihTipe}`)
          }

          setMenuType(picked)

          const okText = `✅ Tipe menu diganti ke ${TYPE_ICON[picked]} *${picked}* (${MENU_TYPES[picked]}).`

          if (sock.platform === 'telegram' || sock.platform === 'discord') {
              return sock.sendMessage(jid, {
                  text: okText,
                  _markup: {
                      inline_keyboard: [[
                          tgBtn('📋 Coba Menu', `${p0}menu`),
                          tgBtn('🎛️ Ganti Tipe', `${p0}setmenu`)
                      ]]
                  }
              }, { quoted: m })
          }

          return reply(`${okText}\n\n▢ ${p0}menu — 📋 Coba Menu\n▢ ${p0}setmenu — 🎛️ Ganti Tipe`)
      }

      if (sock.platform === 'discord') {
          return discordMenu(m, { sock, jid, prefix, isOwner, isPremium, text: argText, args })
      }

      if (sock.platform === 'telegram') {
          return telegramMenu(m, { sock, jid, prefix, isOwner, isPremium, text: argText, args })
      }

      const p = prefix || primaryPrefix() || '.'
      const pushname = m.pushName || 'No Name'
      const ios = isIosMessage(m)
      const info = getScriptInfo()
      const rpg = await getRpgInfo(sock, m, { isOwner, isPremium })
      const allGroups = collectCommands({ isOwner, isPremium })


      const query = String(
          argText ?? (Array.isArray(args) ? args.join(' ') : '') ?? ''
      ).trim().toLowerCase()

      const pageMatch = query.match(/^(?:hal|halaman|page)\s*(\d+)$/)
      const showAll = query === 'all'
      const showMain = !query || !!pageMatch

      let category = null

      if (!showMain && !showAll) {
          category = allGroups.find(g => g.cat === aliasCat(query))

          if (!category) {
              return sock.sendMessage(jid, {
                  text: [
                      box('kategori tidak ada', [
                          `✦ *${query}* tidak ditemukan`
                      ]),
                      '',
                      box('tersedia', allGroups.map(g => `✦ ${g.cat}`)),
                      '',
                      font(`ketik ${p}menu untuk melihat daftar menu`)
                  ].join('\n')
              }, { quoted: m })
          }
      }

      const access = isOwner ? 'Owner' : isPremium ? 'Premium' : 'Free'
      const senderPn = await toPN(sock, m.sender).catch(() => m.sender)
      const number = String(senderPn || '')
          .split('@')[0]
          .split(':')[0]
          .replace(/\D/g, '') || '-'


      const botName = global.namebot || 'Bot'
      const level = rpg?.level ?? 0
      const pluginTotal = pluginCount()
      const mode = (global.isPublic ? global.isPublic('whatsapp') : !global.selfmode) ? 'Public' : 'Self'

      const statusLabel = isOwner
          ? 'Owner'
          : (m.isGroup && isAdmin)
              ? 'Admin Group'
              : isPremium
                  ? 'Premium'
                  : 'Free User'

      const header = hxHeaderBlock({
          botName,
          ownerName: global.ownername || getCreator() || '-',
          prefix: p,
          botVersion: global.versi || info.botVersion,
          botMode: mode.toUpperCase(),
          pushName: pushname,
          statusLabel,
          uptime: longRuntime(process.uptime()),
          commands: info.total,
          level: `${level} (${rankOf(level)})`,
          limit: rpg?.limit ?? (isOwner || isPremium ? '∞' : 0),
          exp: rpg?.exp ?? 0
      })

      const statusHeader = hxStatusHeader(botName)
      const headerAll = statusHeader
      const headerShort = header

      const footer = [
          font(`› use  : ${p}menu [category]`),
          font(`› ex   : ${p}menu all`),
          '',
          _SYS_CFG_TAIL
      ].join('\n')

      const marks = allGroups.marks
      const cmdLines = list => list.map(c => item(p, c, marks))
      const cmdCols = list =>
          chunk(list, 2).map(r => r.map(c => item(p, c, marks)).join('   '))

      const boxOf = (cat, total, lines) => hxKategoriBlock(cat, lines, total ? ` [${total}]` : '')

      const listOf = groups =>
          groups
              .map(({ cat, items, total }) =>
                  boxOf(cat, total, cmdLines(items.flat()))
              )
              .join('\n\n')


      const categoryText = hxKategoriBlock(
          'cmd category',
          ['all', ...allGroups.map(g => `${g.cat} (${g.total})`)]
      )

      // satu-satunya teks menu: dipakai semua tipe (nobutton, button, native)
      const menuText = [header, categoryText, footer].filter(Boolean).join('\n\n')

      // tipe tombol (button/native/interactive) di WhatsApp: teks menu ditaruh di footer kartu, body dikosongkan
      const footerMode = sock.platform !== 'telegram' && sock.platform !== 'discord'
      const btnBody = footerMode ? '' : menuText
      const btnFoot = footerMode ? menuText : `© ${botName}`

      const buildRichData = async () => {
          const img = getMenuImage()
          const photoSrc = typeof img === 'string' && /^https?:\/\//i.test(img) ? img : RICH_PHOTO_FALLBACK

          let avatarUrl = ''
          for (const who of [m.sender, senderPn ? `${String(senderPn).replace(/\D/g, '')}@s.whatsapp.net` : '']) {
              if (!who || avatarUrl) continue
              try {
                  avatarUrl = await Promise.race([
                      sock.profilePictureUrl(who, 'image'),
                      new Promise(r => setTimeout(() => r(''), 4000))
                  ]) || ''
              } catch {}
          }

          const [photoUrl, avatar] = await Promise.all([
              richToDataUri(photoSrc, 760, 428, 0.78),
              richToDataUri(avatarUrl, 128, 128, 0.8)
          ])

          const prefixes = [].concat(global.prefix || p).filter(Boolean)
          const mem = process.memoryUsage().rss
          const gb = n => `${(n / 1073741824).toFixed(1)} GB`
          const mb = n => `${Math.round(n / 1048576)} MB`

          return {
              bot: botName,
              footer,
              creator: String(global.creator || 'YannRzy Tech'),
              name: pushname,
              prefix: p,
              mode,
              photo: photoUrl,
              features: info.features,
              commands: info.total,
              info: [
                  ['Versi', String(global.versi || info.botVersion)],
                  ['Runtime', longRuntime(process.uptime())],
                  ['Tipe', info.isEsm ? 'ESM' : 'CJS'],
                  ['Library', `${String(info.library).split('/').pop().replace(/^./, c => c.toUpperCase())} ${info.version}`],
                  ['Node', process.version],
                  ['Platform', ['WhatsApp', global.platforms?.telegram && 'Telegram', global.platforms?.discord && 'Discord'].filter(Boolean).join(' + ')],
                  ['Database', String(global.dbEngine || 'JSON').replace(/^./, c => c.toUpperCase()).replace(/^Sqlite$/, 'SQLite')],
                  ['Memori', `${mb(mem)} / ${gb(os.totalmem())}`],
                  ['Plugin', String(pluginTotal)],
                  ['Prefix', prefixes.join(' ')],
                  ['Owner', String(global.ownername || getCreator() || '-')],
                  ['Mode', mode]
              ],
              profile: {
                  name: pushname,
                  number,
                  photo: avatar,
                  status: statusLabel,
                  device: deviceOf(m),
                  stats: [
                      ['Level', `${level} (${rankOf(level)})`],
                      ['EXP', String(rpg?.exp ?? 0)],
                      ['Limit', String(rpg?.limit ?? (isOwner || isPremium ? '∞' : 0))],
                      ['Uang', `Rp ${rpg?.money ?? 0}`],
                      ['Bank', `Rp ${rpg?.bank ?? 0}`],
                      ['Health', String(rpg?.health ?? '100/100')]
                  ]
              },
              categories: allGroups.map(g => ({
                  name: g.cat,
                  emoji: CATEGORY_EMOJIS[g.cat] || '📁',
                  total: g.total,
                  cmds: [...new Set(g.items.flat())]
                      .map(c => (marks.get(c) ? [c, marks.get(c)] : c))
              }))
          }
      }

      const sendMainVN = async () => {
          const url = getAudioUrl()
          if (!/^https?:\/\//i.test(url)) return

          try {
              await sendVN(sock, jid, url, m)
          } catch (e) {
              console.error('[MENU] Gagal kirim VN:', e.message)
          }
      }

      const sendPhotoMenu = async (listText, head = header) => {
          const img = getMenuImage()
          const photo = img
              ? (typeof img === 'string' ? { url: img } : img)
              : null

          const full = [head, listText, footer].filter(Boolean).join('\n\n')
          let vid = getMenuVideo()

          if ((photo || vid) && full.length <= CAPTION_MAX) {
              try {
                  return await sock.sendMessage(jid, {
                      ...menuMedia(vid, photo),
                      caption: full,
                      mentions: [m.sender]
                  }, { quoted: m })
              } catch (e) {
                  console.error(
                      '[MENU] Gagal kirim foto/video+daftar dalam satu pesan:',
                      e.message
                  )
                  vid = null
              }
          }

          let photoSent = false

          if (photo || vid) {
              try {
                  await sock.sendMessage(jid, {
                      ...menuMedia(vid, photo),
                      caption: head.length > BODY_MAX ? headerShort : head,
                      mentions: [m.sender]
                  }, { quoted: m })

                  photoSent = true
              } catch (e) {
                  console.error('[MENU] Gagal kirim foto menu:', e.message)
              }
          }

          const parts = photoSent
              ? [listText, footer]
              : [head, listText, footer]

          await sock.sendMessage(jid, {
              text: parts.filter(Boolean).join('\n\n')
          }, photoSent ? undefined : { quoted: m })
      }

      // ── Tipe interactive: menu all & menu kategori ikut tipe menu utama ──
      const useInteractive = () =>
          getMenuType() === 'interactive' &&
          typeof sock.relayMessage === 'function' &&
          sock.platform !== 'telegram' &&
          sock.platform !== 'discord'

      // pecah teks panjang per blok (pisah baris kosong) biar tiap pesan muat
      const splitText = (text, max = CAPTION_MAX) => {
          const out = []
          let cur = ''
          const push = part => {
              if (!part) return
              if ((cur ? cur.length + 2 : 0) + part.length <= max) cur = cur ? `${cur}\n\n${part}` : part
              else { if (cur) out.push(cur); cur = part }
          }
          for (const block of String(text || '').split('\n\n')) {
              if (block.length <= max) { push(block); continue }
              let line = ''
              for (const l of block.split('\n')) {
                  if ((line ? line.length + 1 : 0) + l.length > max) { push(line); line = l }
                  else line = line ? `${line}\n${l}` : l
              }
              push(line)
          }
          if (cur) out.push(cur)
          return out
      }

      // kirim satu pesan interactiveMessage (gambar/video + body + footer + tombol)
      const relayInteractive = async ({ body, footerText, buttons }) => {
          const { generateWAMessageFromContent, prepareWAMessageMedia, proto } = baileysLib
          const img = getMenuImage()
          const photo = img ? (typeof img === 'string' ? { url: img } : img) : null
          const iaVideo = getMenuVideo()

          const mediaHeader = { hasMediaAttachment: false }
          if (iaVideo || photo) {
              const media = iaVideo
                  ? await prepareWAMessageMedia({ video: iaVideo, gifPlayback: videoGif() }, { upload: sock.waUploadToServer })
                  : await prepareWAMessageMedia({ image: photo }, { upload: sock.waUploadToServer })
              Object.assign(mediaHeader, media, { hasMediaAttachment: true })
          }

          const contextInfo = { mentionedJid: [m.sender] }
          if (global.saluran?.id) {
              contextInfo.isForwarded = true
              contextInfo.forwardingScore = 1
              contextInfo.forwardedNewsletterMessageInfo = {
                  newsletterName: global.saluran?.name || botName,
                  newsletterJid: global.saluran?.id,
                  serverMessageId: 143
              }
          }

          const IM = proto.Message.InteractiveMessage
          const interactiveMessage = IM.create({
              header: IM.Header.create(mediaHeader),
              body: IM.Body.create({ text: body }),
              footer: IM.Footer.create({ text: footerText }),
              nativeFlowMessage: IM.NativeFlowMessage.create({ buttons }),
              contextInfo
          })

          const msg = generateWAMessageFromContent(jid, {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                      interactiveMessage
                  }
              }
          }, { quoted: m, userJid: sock.user?.id })

          await sock.relayMessage(jid, msg.message, {
              messageId: msg.key.id,
              additionalNodes: [{
                  tag: 'biz',
                  attrs: {},
                  content: [{
                      tag: 'interactive',
                      attrs: { type: 'native_flow', v: '1' },
                      content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
                  }]
              }]
          })
      }

      // tombol navigasi untuk menu all / kategori (daftar kategori + balik ke menu utama)
      const interactiveNavButtons = () => {
          const catRows = allGroups.map(g => ({
              title: `${CATEGORY_EMOJIS[g.cat] || '📁'} ${catTitle(g.cat).toUpperCase()}`,
              description: `${g.total} fitur tersedia`,
              id: `${p}menu ${g.cat}`
          }))
          const catSections = chunk(catRows, 10).map((part, i, all) => ({
              title: all.length > 1 ? `KATEGORI FITUR ${i + 1}/${all.length}` : 'KATEGORI FITUR',
              rows: part
          }))

          return [
              {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                      title: 'Menu',
                      sections: [
                          {
                              title: 'MAIN MENU',
                              rows: [
                                  { title: 'Menu Utama', description: 'Kembali ke menu utama', id: `${p}menu` },
                                  { title: 'All Menu', description: `Lihat semua ${info.total} fitur bot`, id: `${p}menu all` },
                                  { title: 'Profile', description: 'Lihat informasi akun kamu', id: `${p}profile` },
                                  { title: 'Owner Bot', description: 'Hubungi pengembang bot', id: `${p}owner` }
                              ]
                          },
                          ...catSections
                      ],
                      icon: 'DEFAULT'
                  })
              },
              {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({ display_text: '⬅ Menu Utama', id: `${p}menu` })
              },
              {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({ display_text: 'Buy Panel', url: BUY_PANEL_URL, merchant_url: BUY_PANEL_URL })
              }
          ]
      }

      // ── menu all / kategori versi interactive: SELALU satu pesan (daftar + tombol jadi satu) ──
      const IA_MAX = () => Number(global.menuInteractiveMax) || 60000

      const compactBlock = ({ cat, items, total }, n) => [
          `┇╭─•⪨  *` + '`' + `${String(cat).toUpperCase()}${total ? ` [ ${total} fitur ]` : ''}` + '`' + `*`,
          ...chunk(cmdLines(items.flat()), n).map(r => `┇ ${r.join('  ')}`),
          '┇╰──────────⌯⌲'
      ].join('\n')

      // format asli (1 command per baris) kalau muat; kalau kepanjangan dipadatkan; tidak pernah dipecah jadi banyak chat
      const fitListToOne = (groups, head) => {
          const room = IA_MAX() - head.length - 2
          const candidates = [
              () => listOf(groups),
              () => groups.map(g => compactBlock(g, 3)).join('\n\n'),
              () => groups.map(g => compactBlock(g, 5)).join('\n\n')
          ]
          for (const make of candidates) {
              const text = make()
              if (text.length <= room) return text
          }

          // masih kepanjangan: muat sebanyak mungkin kategori, sisanya cukup disebut namanya
          const blocks = groups.map(g => ({ cat: g.cat, text: compactBlock(g, 5) }))
          const kept = []
          let used = 0
          for (const b of blocks) {
              if (used + b.text.length + 2 > room - 400) break
              kept.push(b)
              used += b.text.length + 2
          }
          const omitted = blocks.slice(kept.length).map(b => b.cat)
          const note = omitted.length
              ? `\n\n┇ Kategori lain: ${omitted.join(', ')}\n┇ Ketik ${p}menu <kategori>`
              : ''
          return kept.map(b => b.text).join('\n\n') + note
      }

      const sendInteractiveList = async (listText, head) => {
          await relayInteractive({
              body: [head, listText].filter(Boolean).join('\n\n'),
              footerText: footer,
              buttons: interactiveNavButtons()
          })
      }

      if (showAll || category) {
          const groups = showAll ? allGroups : [category]
          const head = showAll ? headerAll : headerShort

          if (useInteractive()) {
              const listText = fitListToOne(groups, head)
              try {
                  await sendInteractiveList(listText, head)
              } catch (e) {
                  console.error('[MENU] Menu interactive (kategori/all) gagal, kirim satu teks:', e.message)
                  // tetap satu chat saja
                  await sock.sendMessage(jid, {
                      text: [head, listText, footer].filter(Boolean).join('\n\n').slice(0, TEXT_MAX),
                      mentions: [m.sender]
                  }, { quoted: m })
              }
          } else {
              await sendPhotoMenu(listOf(groups), head)
          }
      } else {
          let richSent = false
          if (getMenuType() === 'rich' && typeof sock.relayMessage === 'function') {
              try {
                  await sendRichMenu(sock, jid, await buildRichData(), `Menu ${botName}`)
                  richSent = true
              } catch (e) {
                  console.error('[MENU] Tipe rich gagal, pakai menu teks:', e.message)
              }
          }

          let nativeSent = false
          if (!richSent && getMenuType() === 'native' && sock.sendButtons) {
              try {
                  const img = getMenuImage()
                  const photo = img ? (typeof img === 'string' ? { url: img } : img) : null
                  const btnVideo = getMenuVideo()
                  if (menuText.length > BODY_MAX) throw new Error('teks menu terlalu panjang untuk body tombol')

                  const catRows = allGroups.map(g => ({
                      title: `${CATEGORY_EMOJIS[g.cat] || '📁'} ${catTitle(g.cat).toUpperCase()}`,
                      description: `${g.total} fitur tersedia`,
                      id: `${p}menu ${g.cat}`
                  }))

                  const catSections = chunk(catRows, 10).map((part, i, all) => ({
                      title: all.length > 1 ? `KATEGORI FITUR ${i + 1}/${all.length}` : 'KATEGORI FITUR',
                      rows: part
                  }))

                  const nativeButtons = [
                      {
                          type: 'list',
                          text: 'Menu',
                          sections: [
                              {
                                  title: 'MAIN MENU',
                                  rows: [
                                      { title: 'All Menu', description: `Lihat semua ${info.total} fitur bot`, id: `${p}menu all` },
                                      { title: 'Profile', description: 'Lihat informasi akun kamu', id: `${p}profile` },
                                      { title: 'Rules', description: 'Baca panduan dan aturan', id: `${p}rules` },
                                      { title: 'Owner Bot', description: 'Hubungi pengembang bot', id: `${p}owner` }
                                  ]
                              },
                              ...catSections
                          ]
                      },
                      {
                          type: 'list',
                          text: 'Support',
                          sections: [{
                              title: `SUPPORT ${botName}`,
                              rows: [
                                  { title: 'Contact Owner', description: 'Chat langsung dengan pengembang', id: `${p}owner` },
                                  { title: 'Donasi', description: 'Dukung pengembangan bot', id: `${p}donasi` },
                                  { title: 'Sewa Bot', description: 'Pasang bot di grup kamu', id: `${p}sewa` }
                              ]
                          }]
                      }
                  ]
                  if (global.saluran?.id && CHANNEL_URL) nativeButtons.push({ type: 'url', text: '📢 Saluran', url: CHANNEL_URL })

                  await sock.sendButtons(jid, {
                      ...(btnVideo ? { video: btnVideo } : photo ? { image: photo } : {}),
                      text: btnBody,
                      footer: btnFoot,
                      mentions: [m.sender],
                      ...(global.saluran?.id
                          ? { newsletter: { jid: global.saluran?.id, name: global.saluran?.name || botName } }
                          : {}),
                      buttons: nativeButtons
                  }, { quoted: m })
                  nativeSent = true
              } catch (e) {
                  console.error('[MENU] Tipe native gagal, pakai menu teks:', e.message)
              }
          }

          let interactiveSent = false
          if (!richSent && !nativeSent && getMenuType() === 'interactive' && typeof sock.relayMessage === 'function' && sock.platform !== 'telegram' && sock.platform !== 'discord') {
              try {
                  const { generateWAMessageFromContent, prepareWAMessageMedia, proto } = baileysLib
                  const img = getMenuImage()
                  const photo = img ? (typeof img === 'string' ? { url: img } : img) : null
                  const iaVideo = getMenuVideo()

                  if (menuText.length > BODY_MAX) throw new Error('teks menu terlalu panjang untuk body tombol')

                  const iaCatRows = allGroups.map(g => ({
                      title: `${CATEGORY_EMOJIS[g.cat] || '📁'} ${catTitle(g.cat).toUpperCase()}`,
                      description: `${g.total} fitur tersedia`,
                      id: `${p}menu ${g.cat}`
                  }))

                  const iaCatSections = chunk(iaCatRows, 10).map((part, i, all) => ({
                      title: all.length > 1 ? `KATEGORI FITUR ${i + 1}/${all.length}` : 'KATEGORI FITUR',
                      rows: part
                  }))

                  const iaButtons = [
                      {
                          name: 'single_select',
                          buttonParamsJson: JSON.stringify({
                              title: 'Menu',
                              sections: [
                                  {
                                      title: 'MAIN MENU',
                                      rows: [
                                          { title: 'All Menu', description: `Lihat semua ${info.total} fitur bot`, id: `${p}menu all` },
                                          { title: 'Profile', description: 'Lihat informasi akun kamu', id: `${p}profile` },
                                          { title: 'Rules', description: 'Baca panduan dan aturan bot', id: `${p}rules` },
                                          { title: 'Owner Bot', description: 'Hubungi pengembang bot', id: `${p}owner` }
                                      ]
                                  },
                                  ...iaCatSections
                              ],
                              icon: 'DEFAULT'
                          })
                      },
                      {
                          name: 'single_select',
                          buttonParamsJson: JSON.stringify({
                              title: 'Support',
                              sections: [{
                                  title: `SUPPORT ${botName}`,
                                  rows: [
                                      { title: 'Contact Owner', description: 'Chat langsung dengan pengembang', id: `${p}owner` },
                                      { title: 'Donasi', description: 'Dukung pengembangan bot', id: `${p}donasi` }
                                  ]
                              }],
                              icon: 'REVIEW'
                          })
                      },
                      {
                          name: 'cta_url',
                          buttonParamsJson: JSON.stringify({ display_text: 'Buy Panel', url: BUY_PANEL_URL, merchant_url: BUY_PANEL_URL })
                      }
                  ]

                  // kartu "limited time offer" (tampilan harga + kode di atas teks)
                  // atur lewat config.js: global.menuOfferText = '$9.99 USD', global.menuOfferCode = 'Nama Bot'
                  const iaOwnerNum = String([].concat(global.owners || global.owner || [])[0] || global.nomorbot || '').replace(/\D/g, '')
                  const iaOffer = JSON.stringify({
                      limited_time_offer: {
                          text: String(global.menuOfferText || '$9.99 USD'),
                          url: iaOwnerNum ? `https://wa.me/${iaOwnerNum}` : (CHANNEL_URL || BUY_PANEL_URL),
                          copy_code: String(global.menuOfferCode || botName)
                      }
                  })

                  const iaHeader = { hasMediaAttachment: false }
                  if (iaVideo || photo) {
                      const media = iaVideo
                          ? await prepareWAMessageMedia({ video: iaVideo, gifPlayback: videoGif() }, { upload: sock.waUploadToServer })
                          : await prepareWAMessageMedia({ image: photo }, { upload: sock.waUploadToServer })
                      Object.assign(iaHeader, media, { hasMediaAttachment: true })
                  }

                  const contextInfo = { mentionedJid: [m.sender] }
                  if (global.saluran?.id) {
                      contextInfo.isForwarded = true
                      contextInfo.forwardingScore = 1
                      contextInfo.forwardedNewsletterMessageInfo = {
                          newsletterName: global.saluran?.name || botName,
                          newsletterJid: global.saluran?.id,
                          serverMessageId: 143
                      }
                  }

                  const IM = proto.Message.InteractiveMessage
                  const interactiveMessage = IM.create({
                      header: IM.Header.create(iaHeader),
                      body: IM.Body.create({ text: btnBody || ' ' }),
                      footer: IM.Footer.create({ text: btnFoot }),
                      nativeFlowMessage: IM.NativeFlowMessage.create({ buttons: iaButtons, messageParamsJson: iaOffer }),
                      contextInfo
                  })

                  const msg = generateWAMessageFromContent(jid, {
                      viewOnceMessage: {
                          message: {
                              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                              interactiveMessage
                          }
                      }
                  }, { quoted: m, userJid: sock.user?.id })

                  await sock.relayMessage(jid, msg.message, {
                      messageId: msg.key.id,
                      additionalNodes: [{
                          tag: 'biz',
                          attrs: {},
                          content: [{
                              tag: 'interactive',
                              attrs: { type: 'native_flow', v: '1' },
                              content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
                          }]
                      }]
                  })
                  interactiveSent = true
              } catch (e) {
                  console.error('[MENU] Tipe interactive gagal, pakai menu teks:', e.message)
              }
          }

          let buttonSent = false
          if (!richSent && !nativeSent && !interactiveSent && getMenuType() === 'button' && sock.sendButtons) {
              try {
                  const img = getMenuImage()
                  const photo = img ? (typeof img === 'string' ? { url: img } : img) : null
                  const btnVideo = getMenuVideo()
                  if (menuText.length > BODY_MAX) throw new Error('teks menu terlalu panjang untuk body tombol')

                  const sections = chunk(allGroups, 10).map((part, i, all) => ({
                      title: all.length > 1 ? `Kategori ${i * 10 + 1}-${i * 10 + part.length}` : 'Kategori Menu',
                      rows: part.map(g => ({
                          title: catTitle(g.cat),
                          description: `${g.total} command`,
                          id: `${p}menu ${g.cat}`
                      }))
                  }))

                  const buttons = [
                      { type: 'list', text: '📂 Pilih Kategori', sections },
                      { type: 'quick_reply', text: '📜 Semua Fitur', id: `${p}menu all` }
                  ]
                  if (global.saluran?.id && CHANNEL_URL) buttons.push({ type: 'url', text: '📢 Saluran', url: CHANNEL_URL })

                  await sock.sendButtons(jid, {
                      ...(btnVideo ? { video: btnVideo } : photo ? { image: photo } : {}),
                      text: btnBody,
                      footer: btnFoot,
                      mentions: [m.sender],
                      buttons
                  }, { quoted: m })
                  buttonSent = true
              } catch (e) {
                  console.error('[MENU] Tipe button gagal, pakai menu teks:', e.message)
              }
          }
          if (!richSent && !nativeSent && !interactiveSent && !buttonSent) await sendPhotoMenu(categoryText)
      }

      if (!pageMatch || Number(pageMatch[1]) === 1) await sendMainVN()
  }

  handler.command = ['menu', 'setmenu', 'help']
  handler.tags = ['main']

  handler.native = true
  return handler
}

rbRegister("main/menu", feature)

let handler = (m, ctx) => rbRun("main/menu", m, ctx)

handler.command = ['menu', 'setmenu', 'help']
handler.tags = ['main']

export default handler
