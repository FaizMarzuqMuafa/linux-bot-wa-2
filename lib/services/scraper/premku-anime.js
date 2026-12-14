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

import path from 'path'
import fs from 'fs'
import axios from 'axios'
import _pkQRCode from 'qrcode'
import * as cheerio from 'cheerio'


const _PK_DB_FILE = path.join(process.cwd(), 'database', 'premku.json')
const _PK_STATUS_ICON = { pending: '⏳', success: '✅', paid: '✅', expired: '⌛', canceled: '❌', cancelled: '❌', failed: '❌' }
const _PK_MAX_INLINE = 15

function _pkLoadDb() {
  try {
    const d = JSON.parse(fs.readFileSync(_PK_DB_FILE, 'utf8'))
    return { history: d.history || [], deposits: d.deposits || [] }
  } catch {
    return { history: [], deposits: [] }
  }
}
function _pkSaveDb(db) {
  fs.mkdirSync(path.dirname(_PK_DB_FILE), { recursive: true })
  fs.writeFileSync(_PK_DB_FILE, JSON.stringify(db, null, 2))
}
let _pkProductCache = { at: 0, list: [] }

export const premku = {
  hasKey: () => !!_pkKey(),
  rp: (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID'),
  cut: (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s },
  when: (t = Date.now()) => new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }),
  quick: (text, id) => ({ type: 'reply', text, id }),
  copy: (text, code) => ({ type: 'copy', text, code: String(code) }),
  icon: (s) => _PK_STATUS_ICON[String(s || '').toLowerCase()] || '🔹',
  isAvailable: (x) => String(x?.status).toLowerCase() === 'available' && Number(x?.stock) > 0,
  loadDb: _pkLoadDb,
  saveDb: _pkSaveDb,

  async api(endpoint, body = {}) {
    const key = _pkKey()
    if (!key) throw new Error('API key Premku belum diisi. Owner: isi global.token.premku di config.js lalu restart bot.')
    const base = 'https://premku.com/api/'
    let res
    try {
      res = await axios.post(base + endpoint, { api_key: key, ...body }, {
        timeout: 20000,
        validateStatus: () => true,
        headers: { 'Content-Type': 'application/json' }
      })
    } catch (e) {
      throw new Error(`Gagal terhubung ke Premku (${e.code || e.message})`)
    }
    const d = res.data
    if (!d || typeof d !== 'object') throw new Error(`Respons Premku tidak valid (HTTP ${res.status})`)
    if (!d.success) throw new Error(d.message || `Permintaan ditolak (HTTP ${res.status})`)
    return d
  },

  async products(force = false) {
    if (!force && Date.now() - _pkProductCache.at < 30_000 && _pkProductCache.list.length) return _pkProductCache.list
    const d = await premku.api('products')
    _pkProductCache = { at: Date.now(), list: Array.isArray(d.products) ? d.products : [] }
    return _pkProductCache.list
  },

  async qr(dataUri, raw) {
    if (typeof dataUri === 'string' && dataUri.startsWith('data:image')) return Buffer.from(dataUri.split(',')[1] || '', 'base64')
    if (raw) return _pkQRCode.toBuffer(String(raw), { width: 512, margin: 2 })
    return null
  },

  ui(m, conn, p) {
    const menuBtn = premku.quick('🏠 Menu Premku', `${p}premku`)
    const sendBtn = async (body, buttons, image) => {
      const base = { text: body, footer: global.saluran?.name || global.namebot || 'Premku', buttons }
      if (image) { try { return await conn.sendButtons(m.chat, { ...base, image }, { quoted: m }) } catch {} }
      try { return await conn.sendButtons(m.chat, base, { quoted: m }) } catch {}
      const extra = buttons.map((b) => (b.type === 'list' ? `▢ ${b.text}` : `▢ ${b.id || b.code || ''} — ${b.text}`)).join('\n')
      return m.reply(`${body}\n\n${extra}`)
    }
    return { sendBtn, menuBtn }
  },

  async guard(m, ui, fn) {
    try { return await fn() } catch (e) {
      await m.react?.('❌')
      return ui.sendBtn(`❌ ${e.message || e}`, [ui.menuBtn])
    }
  },

  async sendProductList(m, ui, p, page = 1, mode = 'detail') {
    const { rp, cut, quick, isAvailable } = premku
    const PER_PAGE = 10
    const list = await premku.products(true)
    if (!list.length) return ui.sendBtn('Belum ada produk yang tersedia.', [ui.menuBtn])

    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
    page = Math.min(Math.max(parseInt(page) || 1, 1), pages)
    const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
    const target = mode === 'stok' ? 'pkstok' : 'pkdetail'

    let body = `*🛍️ DAFTAR PRODUK*${mode === 'stok' ? ' _(cek stok)_' : ''}\nHalaman ${page}/${pages} • ${list.length} produk\n`
    slice.forEach((x) => {
      body += `\n${isAvailable(x) ? '🟢' : '🔴'} *${x.name}*\n    ${rp(x.price)} • stok ${x.stock ?? 0} • ID ${x.id}`
    })

    const rows = slice.map((x) => ({
      id: `${p}${target} ${x.id}`,
      title: cut(x.name, 24),
      description: cut(`${rp(x.price)} • stok ${x.stock ?? 0}`, 72)
    }))
    const buttons = [{ type: 'list', text: '📦 Pilih Produk', sections: [{ title: `Halaman ${page}/${pages}`, rows }] }]
    const suffix = mode === 'stok' ? ' stok' : ''
    if (page > 1) buttons.push(quick('⬅️ Sebelumnya', `${p}pkproduk ${page - 1}${suffix}`))
    if (page < pages) buttons.push(quick('➡️ Berikutnya', `${p}pkproduk ${page + 1}${suffix}`))
    buttons.push(ui.menuBtn)
    return ui.sendBtn(body, buttons)
  },

  async sendOrder(m, conn, ui, p, o, message) {
    const { rp, icon, quick, copy } = premku
    const accounts = Array.isArray(o.accounts) ? o.accounts : []
    const st = String(o.status || '').toLowerCase()
    let body = `*${icon(st)} ORDER*\n\n🧾 Invoice : ${o.invoice || '-'}`
    if (o.ref_id) body += `\n🔖 Ref : ${o.ref_id}`
    if (o.product) body += `\n📦 Produk : ${o.product}`
    if (o.qty != null) body += `\n🔢 Qty : ${o.qty}`
    if (o.price != null) body += `\n💵 Harga : ${rp(o.price)}`
    if (o.total != null) body += `\n🧮 Total : ${rp(o.total)}`
    if (o.status) body += `\n📌 Status : *${o.status}*`
    if (o.balance_after != null) body += `\n💳 Sisa saldo : ${rp(o.balance_after)}`
    if (message) body += `\n💬 ${message}`

    const lines = accounts.map((a) => `${a.username} | ${a.password}`)
    if (lines.length && lines.length <= _PK_MAX_INLINE) {
      body += `\n\n*🔐 AKUN*\n` + accounts.map((a, i) => `${i + 1}. ${a.username}\n    🔑 ${a.password}`).join('\n')
    } else if (lines.length) {
      body += `\n\n*🔐 ${lines.length} akun* dikirim sebagai file .txt`
      try {
        await conn.sendMessage(m.chat, { document: Buffer.from(lines.join('\n')), mimetype: 'text/plain', fileName: `${o.invoice || 'akun'}.txt` }, { quoted: m })
      } catch {}
    }

    const buttons = []
    if (accounts.length === 1) buttons.push(copy('📋 Salin Username', accounts[0].username), copy('📋 Salin Password', accounts[0].password))
    else if (lines.length) buttons.push(copy('📋 Salin Semua Akun', lines.join('\n').slice(0, 4000)))
    if (o.invoice) buttons.push(quick('🔍 Cek Status', `${p}pkstatus ${o.invoice}`))
    buttons.push(quick('🛍️ Produk', `${p}pkproduk`), quick('🧾 Riwayat', `${p}pkriwayat`), ui.menuBtn)
    return ui.sendBtn(body, buttons)
  }
}
function _pkKey() {
  const k = global.token?.premku || ''
  return /^YOUR-/i.test(k) ? '' : String(k).trim()
}

const __konachan = (() => {
async function searchKonachan(tags) {
  const url = `https://konachan.net/post?tags=${encodeURIComponent(tags)}`;

  try {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const $ = cheerio.load(data);
    const posts = [];

    $('#post-list-posts li').each((index, element) => {
      const id = $(element).attr('id')?.replace('p', '') || null;
      const previewUrl = $(element).find('img').attr('src') || null;
      const sourceUrl = $(element).find('.thumb').attr('href') || null;

      const titleAttr = $(element).find('.thumb img').attr('title') || '';
      
      let cleanTags = [];
      if (titleAttr.includes('Tags:')) {
        const rawTags = titleAttr.split('Tags:')[1]?.split('User:')[0]?.trim();
        if (rawTags) {
          cleanTags = rawTags.split(/\s+/);
        }
      } else {
     
        cleanTags = $(element).find('img').attr('alt')?.trim().split(/\s+/) || [];
      }

      if (id) {
        posts.push({
          id: parseInt(id),
          tags: cleanTags,
          details_page: sourceUrl ? `https://konachan.net${sourceUrl}` : null,
          images: {
            preview: previewUrl ? (previewUrl.startsWith('http') ? previewUrl : `https:${previewUrl}`) : null
          }
        });
      }
    });

    return posts;
  } catch (error) {
    return { error: true, message: error.message };
  }
}
return searchKonachan
})()
export const searchKonachan = __konachan

const __autoAnime = (() => {
const BASE_URL = 'https://winbu.net'
const DATA_DIR = path.join(process.cwd(), 'database')
const SENT_FILE = path.join(DATA_DIR, 'autoanime_winbu_sent.json')
const STATE_FILE = path.join(DATA_DIR, 'autoanime_winbu_state.json')

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': BASE_URL
}

function loadSent() {
    try {
        if (!fs.existsSync(SENT_FILE)) return new Set()
        return new Set(JSON.parse(fs.readFileSync(SENT_FILE, 'utf8')))
    } catch {
        return new Set()
    }
}

function saveSent(set) {
    try {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
        fs.writeFileSync(SENT_FILE, JSON.stringify([...set]))
    } catch {}
}

function loadState() {
    try {
        if (!fs.existsSync(STATE_FILE)) return { enabled: false, groups: [], interval: 5 }
        return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
    } catch {
        return { enabled: false, groups: [], interval: 5 }
    }
}

function saveState(state) {
    try {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2))
    } catch {}
}

async function fetchPage(url) {
    const res = await axios.get(url, { headers: HEADERS, timeout: 30000 })
    return String(res.data)
}

async function getOngoingAnimeList() {
    const html = await fetchPage(`${BASE_URL}/`)
    const $ = cheerio.load(html)
    const list = []

    $('.movies-list-wrap').each((_, section) => {
        const sectionTitle = $(section).find('.list-title h2').attr('title') || ''
        if (sectionTitle.includes('Anime Terbaru') || sectionTitle.includes('Populer')) {
            $(section).find('.ml-item').each((__, item) => {
                const a = $(item).find('a.ml-mask')
                const href = a.attr('href') || ''
                const title = a.attr('title')?.trim() || ''
                if (!href || !title) return

                const imgEl = $(item).find('img')
                const cover = imgEl.attr('data-original') || imgEl.attr('data-src') || imgEl.attr('src') || ''

                const normalUrl = new URL(href, BASE_URL).href
                list.push({
                    title,
                    url: normalUrl,
                    slug: href.split('/anime/')[1]?.replace(/\//g, '') || '',
                    cover: cover ? new URL(cover, BASE_URL).href : ''
                })
            })
        }
    })

    return list
}

async function getLatestEpisodeLink(animeUrl) {
    const html = await fetchPage(animeUrl)
    const $ = cheerio.load(html)
    const episodeLink = $('a[href*="episode"]').first()
    if (!episodeLink.length) return null

    let href = episodeLink.attr('href') || ''
    const text = episodeLink.text().trim() || ''
    if (!href) return null

    let fullUrl = href
    if (!href.startsWith('http')) fullUrl = new URL(href, BASE_URL).href

    const epMatch = fullUrl.match(/episode[_-]?(\d+)/i) || fullUrl.match(/ep[_-]?(\d+)/i)
    const epNum = epMatch ? epMatch[1] : 'Latest'

    return {
        number: epNum,
        text: text || `Episode ${epNum}`,
        url: fullUrl
    }
}

async function getEpisodeTime(episodeUrl) {
    try {
        const html = await fetchPage(episodeUrl)
        const $ = cheerio.load(html)

        const metaTime = $('meta[property="article:published_time"]').attr('content')
        if (metaTime) return metaTime

        const timeEl = $('time')
        if (timeEl.length) {
            const dt = timeEl.attr('datetime')
            if (dt) return dt
            const txt = timeEl.text().trim()
            if (txt) return txt
        }

        const dateText = ($('.post-date').text() || $('.entry-date').text() || $('.published').text()).trim()
        if (dateText) return dateText

        const bodyText = $('body').text()
        const match = bodyText.match(/(\d+)\s+(hours?|days?|minutes?|seconds?)\s+ago/i)
        if (match) return match[0]

        return null
    } catch {
        return null
    }
}

function parseRelativeTimeToHours(timeStr) {
    if (!timeStr) return null

    if (timeStr.match(/^\d{4}-\d{2}-\d{2}T/)) {
        const pubDate = new Date(timeStr)
        if (!isNaN(pubDate)) return (Date.now() - pubDate) / (1000 * 60 * 60)
    }

    const regex = /(\d+)\s+(hour|day|minute|second)s?\s+ago/i
    const match = timeStr.match(regex)
    if (match) {
        const value = parseInt(match[1])
        const unit = match[2].toLowerCase()
        switch (unit) {
            case 'hour': return value
            case 'day': return value * 24
            case 'minute': return value / 60
            case 'second': return value / 3600
        }
    }

    const timestamp = Date.parse(timeStr)
    if (!isNaN(timestamp)) return (Date.now() - timestamp) / (1000 * 60 * 60)

    return null
}

async function getDownloadLink(episodeUrl) {
    const { data } = await axios.get(episodeUrl, { headers: HEADERS, timeout: 30000 })
    const $ = cheerio.load(data)
    const downloadLinks = []

    $('.download-eps ul li').each((_, el) => {
        const quality = $(el).find('strong').text().trim()
        if (!quality) return
        const links = []
        $(el).find('span a').each((__, linkEl) => {
            const provider = $(linkEl).text().trim()
            const href = $(linkEl).attr('href')
            if (provider && href) links.push({ provider, url: href })
        })
        if (links.length > 0) downloadLinks.push({ quality, links })
    })

    if (downloadLinks.length === 0) return null

    const qualityPriority = ['720p', '1080p', '480p', '360p']
    downloadLinks.sort((a, b) => {
        const getPriority = (q) => {
            const match = q.match(/(\d{3,4}p)/i)
            if (!match) return 999
            const idx = qualityPriority.indexOf(match[1].toLowerCase())
            return idx === -1 ? 999 : idx
        }
        return getPriority(a.quality) - getPriority(b.quality)
    })

    let selectedLink = null
    let selectedQuality = null

    for (const item of downloadLinks) {
        const pixeldrain = item.links.find(l =>
            l.provider.toLowerCase().includes('pixeldrain') || l.url.includes('pixeldrain')
        )
        if (pixeldrain) {
            selectedLink = pixeldrain.url
            selectedQuality = item.quality
            break
        }
    }

    if (!selectedLink) return null

    const qualityMatch = selectedQuality.match(/(\d{3,4}p)/i)
    return {
        host: 'Pixeldrain',
        url: selectedLink,
        quality: qualityMatch ? qualityMatch[1] : 'Unknown'
    }
}

function resolvePixeldrainPageUrl(rawUrl) {
    const id = (rawUrl.match(/pixeldrain\.(?:com|net)\/(?:u|d|api\/file)\/([a-zA-Z0-9]+)/i) || [])[1]
    if (id) return `https://pixeldrain.com/u/${id}`
    return rawUrl
}

async function formatSize(b) {
    if (!b) return '0 B'
    const i = Math.floor(Math.log(b) / Math.log(1024))
    return (b / Math.pow(1024, i)).toFixed(2) + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][i]
}

async function notifyAndSend(sock, groupIds, linkObj, meta) {
    const pageUrl = resolvePixeldrainPageUrl(linkObj.url)

    let coverBuffer = null
    if (meta.cover) {
        try {
            const res = await axios.get(meta.cover, {
                responseType: 'arraybuffer',
                timeout: 15000,
                headers: HEADERS
            })
            coverBuffer = Buffer.from(res.data)
        } catch (e) {
            console.log(`[AutoAnime-Winbu] ⚠️ Cover gagal: ${e.message}`)
        }
    }

    const caption =
        `*ANIME UPDATE! ✨*\n\n` +
        `📺 Judul: *${meta.title}*\n` +
        `🎞️ Episode: ${meta.episode}\n` +
        `📊 Kualitas: *${linkObj.quality}*`

    for (const gid of groupIds) {
        try {
            const msgPayload = coverBuffer
                ? { image: coverBuffer, caption, footer: 'Klik tombol di bawah untuk download video 👇' }
                : { text: caption, footer: 'Klik tombol di bawah untuk download video 👇' }

            await sock.sendMessage(gid, {
                ...msgPayload,
                interactiveButtons: [
                    {
                        name: 'cta_url',
                        buttonParamsJson: JSON.stringify({
                            display_text: `Download ${linkObj.quality}`,
                            url: pageUrl
                        })
                    }
                ]
            })
            console.log(`[AutoAnime-Winbu] ✅ Notified ${gid}: ${meta.title} ${meta.episode}`)
            await new Promise(r => setTimeout(r, 3000))
        } catch (e) {
            console.error(`[AutoAnime-Winbu] ❌ Send error ${gid}:`, e.message)
        }
    }
}

let autoInterval = null
let _running = false
let globalSock = null

async function runCheck() {
    const state = loadState()
    const groups = state.groups || []
    if (groups.length === 0) {
        console.log('[AutoAnime-Winbu] ⚠️ No target groups configured')
        return
    }

    const sent = loadSent()
    console.log(`[AutoAnime-Winbu] 🔍 Check: ${new Date().toLocaleString('id-ID')}`)

    let animeList
    try {
        animeList = await getOngoingAnimeList()
    } catch (e) {
        console.error('[AutoAnime-Winbu] ❌ Error:', e.message)
        return
    }

    if (animeList.length === 0) {
        console.log('[AutoAnime-Winbu] Tidak ada anime')
        return
    }

    for (const anime of animeList) {
        try {
            const episodeData = await getLatestEpisodeLink(anime.url)
            if (!episodeData) continue

            const episodeKey = `${anime.slug}-${episodeData.number}`
            if (sent.has(episodeKey)) continue

            const timeStr = await getEpisodeTime(episodeData.url)
            if (timeStr) {
                const hours = parseRelativeTimeToHours(timeStr)
                if (hours !== null && hours >= 24) {
                    sent.add(episodeKey)
                    saveSent(sent)
                    continue
                }
            }

            const linkObj = await getDownloadLink(episodeData.url)
            if (!linkObj) continue

            await notifyAndSend(globalSock, groups, linkObj, {
                title: anime.title,
                episode: episodeData.text,
                cover: anime.cover || ''
            })

            sent.add(episodeKey)
            saveSent(sent)
            await new Promise(r => setTimeout(r, 5000))
        } catch (e) {
            console.error(`[AutoAnime-Winbu] ❌ Error ${anime.title}:`, e.message)
        }
    }

    console.log('[AutoAnime-Winbu] ✅ Check complete')
}

function startAutoCheck(sock, intervalMinutes = 5) {
    if (autoInterval) clearInterval(autoInterval)
    globalSock = sock
    _running = true

    const ms = intervalMinutes * 60 * 1000
    runCheck().catch(e => console.error('[AutoAnime-Winbu]', e.message))
    autoInterval = setInterval(() => {
        runCheck().catch(e => console.error('[AutoAnime-Winbu]', e.message))
    }, ms)

    if (autoInterval.unref) autoInterval.unref()
}

function stopAutoCheck() {
    if (autoInterval) clearInterval(autoInterval)
    autoInterval = null
    _running = false
}

function initAutoStart(sock) {
    const state = loadState()
    if (!state.enabled) return
    console.log('[AutoAnime-Winbu] 🔄 Auto-restore enabled')
    startAutoCheck(sock, state.interval || 5)
}

const isRunning = () => _running
return { loadSent, saveSent, loadState, saveState, getOngoingAnimeList, startAutoCheck, stopAutoCheck, initAutoStart, runCheck, isRunning }
})()
export const { loadSent, saveSent, loadState, saveState, getOngoingAnimeList, startAutoCheck, stopAutoCheck, initAutoStart, runCheck, isRunning } = __autoAnime
