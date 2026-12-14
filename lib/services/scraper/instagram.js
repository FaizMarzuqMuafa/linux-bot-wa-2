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

import axios from 'axios'
import { webcrypto as _igjhWebcrypto } from 'node:crypto'
import { createContext as _igjhCreateContext, runInContext as _igjhRunInContext } from 'node:vm'
import { IGJH_UA } from './data-helpers.js'


export function resolveIgTarget(rawInput) {
  const raw = String(rawInput || '').trim()
  let targetUrl = raw.match(/https?:\/\/(www\.)?instagram\.com[^\s]+/i)?.[0]
  if (!targetUrl) {
    const cleanUsername = raw.replace(/^@/, '').split(/[\/?#\s]/)[0]
    if (!cleanUsername) return ''
    targetUrl = `https://www.instagram.com/stories/${cleanUsername}/`
  } else if (targetUrl.includes('/stories/')) {
    const storyMatch = targetUrl.match(/\/stories\/([^\/?#]+)/)
    if (storyMatch) targetUrl = `https://www.instagram.com/stories/${storyMatch[1]}/`
  }
  return targetUrl
}

function makeSignatureDownloader({ host, sitekey, defaultChunk }) {
  const BASE = `https://${host}`
  const API = `https://api-wh.${host}`
  const jantung = {
    'User-Agent': IGJH_UA,
    'Accept': 'application/json, text/plain, */*',
    'Origin': BASE,
    'Referer': BASE + '/'
  }

  const resolveCaptcha = async () => {
    const { data: createTask } = await axios.post('https://cap.jhx.my.id/api/createTask', { url: BASE + '/', type: 'turnstile-min', sitekey })
    if (!createTask.success) throw new Error('Gagal membuat task captcha')
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 2000))
      const { data: checkTask } = await axios.post('https://cap.jhx.my.id/api/getResult', { jobId: createTask.jobId })
      if (checkTask.status === 'ready' && checkTask.solution?.token) return checkTask.solution.token
      if (checkTask.status === 'failed') throw new Error('Solver gagal menyelesaikan captcha')
    }
    throw new Error('Timeout menunggu hasil captcha')
  }

  const getSignatureFunction = async () => {
    let chunkId = defaultChunk
    try {
      const { data: mainHtml } = await axios.get(BASE + '/', { headers: jantung })
      const appId = mainHtml.match(/\/js\/app\.js\?id=([a-zA-Z0-9]+)/)?.[1]
      if (appId) {
        const { data: appJs } = await axios.get(`${BASE}/js/app.js?id=${appId}`, { headers: jantung })
        chunkId = appJs.match(/54:\s*"([a-zA-Z0-9]+)"/)?.[1] || chunkId
      }
    } catch {}

    const { data: chunkCode } = await axios.get(`${BASE}/js/link.chunk.js?ch=${chunkId}`, { headers: jantung })

    const contextObj = { crypto: _igjhWebcrypto, fetch: async () => ({ json: async () => ({ msec: Date.now() / 1000 }) }), atob, btoa, TextDecoder, TextEncoder, Uint8Array, Array, String, Number, RegExp, Set, Error, TypeError, Promise, isNaN, parseInt, Date, Math, JSON, setTimeout: (f, t) => setTimeout(f, t), setInterval: (f, t) => setInterval(f, t), clearTimeout, clearInterval }
    contextObj.window = contextObj.self = contextObj.globalThis = contextObj.top = contextObj.document = contextObj.location = contextObj.navigator = contextObj
    contextObj.href = BASE + '/'; contextObj.hostname = host; contextObj.userAgent = jantung['User-Agent']; contextObj.webpackChunk = []

    _igjhCreateContext(contextObj); _igjhRunInContext(chunkCode, contextObj)

    const webpackEngine = contextObj.webpackChunk?.[0]?.[1]
    if (!webpackEngine) throw new Error('Gagal memuat modul Webpack')

    const moduleCache = {}
    const requireModule = (id) => {
      if (moduleCache[id]) return moduleCache[id].exports
      const mod = { exports: {} }; moduleCache[id] = mod
      webpackEngine[id](mod, mod.exports, requireModule); return mod.exports
    }
    requireModule.d = (exports, def) => Object.keys(def).forEach(k => !Object.prototype.hasOwnProperty.call(exports, k) && Object.defineProperty(exports, k, { enumerable: true, get: def[k] }))
    requireModule.r = (exports) => { Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' }); Object.defineProperty(exports, '__esModule', { value: true }) }

    const targetModule = requireModule(7027)
    return targetModule.default || targetModule
  }

  return async function download(rawInput) {
    const targetUrl = resolveIgTarget(rawInput)
    if (!targetUrl || !targetUrl.includes('instagram.com')) throw new Error('URL Instagram tidak valid')

    const isStory = targetUrl.includes('/stories/')
    const apiEndpoint = isStory ? `${API}/api/v1/instagram/story` : `${API}/api/convert`

    const generateSignature = await getSignatureFunction()
    const requestPayload = await generateSignature(isStory ? { url: targetUrl } : { target_url: targetUrl })

    let captchaToken = await resolveCaptcha()
    const exchangeToken = async (token) => {
      const { data } = await axios.post(`${API}/api/cf`, `cfToken=${encodeURIComponent(token)}`, { headers: { ...jantung, 'Content-Type': 'application/x-www-form-urlencoded' } })
      if (!data.result) throw new Error('Gagal menukar token captcha')
      return data.result
    }

    let webhookToken = await exchangeToken(captchaToken)
    const fetchMedia = async (token) => axios.post(apiEndpoint, requestPayload, { headers: { ...jantung, 'Content-Type': 'application/json', 'wh-cf-token': token }, validateStatus: () => true })

    let apiResponse = await fetchMedia(webhookToken)
    if (apiResponse.status === 422 || apiResponse.data?.code === 'CAPTCHA_REQUIRED') {
      captchaToken = await resolveCaptcha()
      webhookToken = await exchangeToken(captchaToken)
      apiResponse = await fetchMedia(webhookToken)
    }

    const responseData = isStory ? apiResponse.data?.result : apiResponse.data
    if (!Array.isArray(responseData) || responseData.length === 0) throw new Error(apiResponse.data?.message || 'Server menolak permintaan atau data media tidak ditemukan')

    const metadata = {
      author: isStory ? (responseData[0].user?.username || 'unknown') : (responseData[0].meta?.username || 'unknown'),
      caption: isStory ? '' : (responseData[0].meta?.title || '')
    }

    const mediaList = []
    responseData.forEach(item => {
      if (isStory) {
        const videos = item.video_versions || []
        const images = item.image_versions2?.candidates || []
        if (videos.length) mediaList.push({ type: 'Video', url: videos[0].url_wrapped || videos[0].url })
        else if (images.length) mediaList.push({ type: 'Image', url: images[0].url_wrapped || images[0].url })
      } else {
        const assets = Array.isArray(item.url) ? item.url : []
        assets.forEach(asset => {
          const typeLabel = (asset.type === 'mp4' || asset.ext === 'mp4') ? 'Video' : 'Image'
          mediaList.push({ type: typeLabel, url: asset.url })
        })
      }
    })

    if (!mediaList.length) throw new Error('Media tidak ditemukan')
    return { author: metadata.author, caption: metadata.caption, media: mediaList }
  }
}

export const JHFastDL = makeSignatureDownloader({ host: 'fastdl.app', sitekey: '0x4AAAAAABhLwGG2XCb7fE2M', defaultChunk: 'd29415e56f2dc09c' })
export const JHSssIG = makeSignatureDownloader({ host: 'sssinstagram.com', sitekey: '0x4AAAAAABidZPD0BFP2LVxa', defaultChunk: 'a8161cb908c227fb' })

export async function JHIgExport(rawInput) {
  const BASE = 'https://igexport.com'
  const found = resolveIgTarget(rawInput).match(/https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|reels|tv)\/[a-zA-Z0-9_\-.]+/i)
  if (!found) throw new Error('igexport hanya mendukung link post / reel')
  const url = found[0]
  const isReel = /\/(?:reel|reels|tv)\//i.test(url)

  const { data } = await axios.get(`${BASE}/api/${isReel ? 'ig-reels' : 'ig-photo'}/?url=${encodeURIComponent(url)}`, {
    headers: { 'User-Agent': IGJH_UA, 'Accept': 'application/json', 'Referer': `${BASE}/id/video-download/` },
    timeout: 30000
  })
  if (!data?.ok) throw new Error('Media Instagram tidak ditemukan atau akun bersifat privat')

  const media = isReel
    ? (data.media?.videoUrl ? [{ type: 'Video', url: data.media.videoUrl }] : [])
    : (data.media?.items || []).filter(i => i?.url).map(i => ({ type: i.type === 'video' ? 'Video' : 'Image', url: i.url }))
  if (!media.length) throw new Error('Media tidak ditemukan')
  return { author: 'unknown', caption: '', media }
}

export async function igDownloadAuto(rawInput, first = 'fastdl') {
  const order = first === 'sss' ? [JHSssIG, JHFastDL, JHIgExport] : [JHIgExport, JHFastDL, JHSssIG]
  let lastErr, igxErr
  for (const fn of order) {
    try { return await fn(rawInput) } catch (e) { if (fn === JHIgExport) igxErr = e; else lastErr = e }
  }
  throw lastErr || igxErr || new Error('Semua server gagal')
}

export async function JHICog(mode, username, extraId) {
  const pupMod = await import('puppeteer')
  const puppeteer = pupMod.default ? pupMod.default : pupMod

  const baseRes = { status: true, author_skrep: 'JH a.k.a Dhika', kesayangan: 'Fiony Alveria♡', data: {} }

  const pick = (...vals) => {
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] !== undefined && vals[i] !== null && vals[i] !== '') return vals[i]
    }
    return ''
  }

  const BASE = 'https://instacognito.com'
  const PAGE_URL = `${BASE}/en/story-viewer`

  const mediaUrl = (id) => {
    const cId = pick(id, '')
    return cId !== '' ? `${BASE}/media?id=${encodeURIComponent(String(cId).split('').reverse().join(''))}` : ''
  }

  const fmtMedia = (m) => ({
    posted: pick(m.pd, 0),
    caption: pick(m.c, ''),
    likes: pick(m.lc, 0),
    comments: pick(m.cc, 0),
    image_url: mediaUrl(m.iu),
    video_url: mediaUrl(m.vu),
    image_hd_url: mediaUrl(m.hu),
    video_hd_url: mediaUrl(m.vhu)
  })

  const fmtPost = (p) => {
    const baseM = fmtMedia(p)
    baseM.carousel = (p.om ? p.om : []).map(fmtMedia)
    return baseM
  }

  const fmtStory = (s) => ({
    posted: pick(s.pd, 0),
    image_url: mediaUrl(s.iu),
    video_url: mediaUrl(s.vu),
    mentions: pick(s.m, s.mentions, s.mu, [])
  })

  let browser = null
  let page = null

  try {
    const cleanMode = String(pick(mode, '')).toLowerCase()
    const cleanUser = String(pick(username, '')).replace(/^@/, '')

    if (cleanMode === '') throw new Error('Mode tidak boleh kosong (profile, posts, reels, stories, highlights, highlightstories)')
    if (cleanUser === '') throw new Error('Username tidak boleh kosong')

    browser = await puppeteer.launch({
      headless: 'new',
      ignoreDefaultArgs: ['--enable-automation'],
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-blink-features=AutomationControlled', '--window-size=1280,800']
    })

    page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 800 })

    const rawUa = await browser.userAgent()
    await page.setUserAgent(rawUa.replace('HeadlessChrome', 'Chrome'))
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' })

    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 })

    let cfAttempts = 0
    let cfPassed = false
    while (!cfPassed && cfAttempts < 40) {
      const lowTitle = (await page.title()).toLowerCase()
      if (!lowTitle.includes('just a moment') && !lowTitle.includes('attention required')) {
        cfPassed = true
        break
      }

      const targetFrame = page.frames().find(f => f.url().includes('challenges.cloudflare.com')) || null
      if (targetFrame) {
        try {
          const checkbox = await targetFrame.$('input[type="checkbox"]')
          if (checkbox) {
            await checkbox.click()
          } else {
            const bodyEl = await targetFrame.$('body')
            if (bodyEl) {
              const box = await bodyEl.boundingBox()
              if (box) await page.mouse.click(box.x + (box.width / 2), box.y + (box.height / 2))
            }
          }
        } catch (e) {}
      }

      await new Promise(r => setTimeout(r, 1500))
      cfAttempts++
    }

    if (!cfPassed) throw new Error('Gagal ngelewatin Cloudflare lek')

    try {
      await page.waitForFunction(() => typeof fetchAsync === 'function', { timeout: 30000 })
    } catch (e) {
      throw new Error('Fungsi internal web (fetchAsync) ga ketemu lek')
    }

    const apiCall = async (apiPath, reqBody) => {
      return await page.evaluate(async (pPath, pBody) => {
        let lastR = null
        for (let i = 0; i < 3; i++) {
          try {
            const r = await fetchAsync(pPath, 'POST', pBody)
            lastR = r
            if (typeof r === 'object' && r !== null && Object.keys(r).length > 0) {
              const errStr = r.e !== undefined && r.e !== null ? r.e : ''
              if (errStr === '' || String(errStr).includes('NO_')) return r
            }
          } catch (e) {
            lastR = { e: 'FETCH_ERROR: ' + (e && e.message ? e.message : '') }
          }
          await new Promise(r => setTimeout(r, 1500))
        }
        return lastR
      }, apiPath, reqBody)
    }

    const errOf = (r, emptyLabel = 'EMPTY_RESPONSE') => {
      if (typeof r !== 'object' || r === null) return emptyLabel
      return r.e !== undefined && r.e !== null ? r.e : ''
    }

    const checked = (r, label) => {
      const e = errOf(r)
      if (typeof r !== 'object' || r === null) throw new Error(`API ${label} error: ${e}`)
      if (e !== '' && !String(e).includes('NO_')) throw new Error(`API ${label} error: ${e}`)
      return r
    }

    const paged = async (apiPath, listKey, pBody) => {
      const r = checked(await apiCall(apiPath, pBody), apiPath)
      return r[listKey] ? r[listKey] : []
    }

    const profileRes = await apiCall('/api/profile', { _u: cleanUser })
    const pErrStr = errOf(profileRes, 'NOT_FOUND')
    if (typeof profileRes !== 'object' || profileRes === null) throw new Error(`Profile error: ${pErrStr}`)
    if (pErrStr !== '') throw new Error(`Profile error: ${pErrStr}`)

    const uData = profileRes.u ? profileRes.u : null
    if (uData === null) throw new Error('Profile error: User data kosong')
    if (uData.ip) throw new Error('Profile error: Akun Private lek')

    const uId = pick(uData.id, '')
    const reqBodyMain = { _ei: uId, _u: cleanUser }
    const finalItems = []

    if (cleanMode === 'profile') {
      finalItems.push({
        id: uId,
        username: cleanUser,
        full_name: pick(uData.fn, ''),
        bio: pick(uData.b, ''),
        posts: pick(uData.mc, 0),
        followers: pick(uData.frc, 0),
        following: pick(uData.fgc, 0),
        is_private: !!uData.ip,
        profile_pic: mediaUrl(uData.pp),
        profile_pic_hd: mediaUrl(uData.hpp)
      })
    } else if (cleanMode === 'posts') {
      for (const p of await paged('/api/posts', 'p', reqBodyMain)) finalItems.push(fmtPost(p))
    } else if (cleanMode === 'reels') {
      for (const r of await paged('/api/reels', 'r', reqBodyMain)) finalItems.push(fmtPost(r))
    } else if (cleanMode === 'stories') {
      const sRes = checked(await apiCall('/api/stories', reqBodyMain), 'stories')
      for (const s of (sRes.s ? sRes.s : [])) finalItems.push(fmtStory(s))
    } else if (cleanMode === 'highlights') {
      const hRes = checked(await apiCall('/api/highlights', reqBodyMain), 'highlights')
      for (const h of (hRes.h ? hRes.h : [])) {
        finalItems.push({ id: pick(h.id, ''), title: pick(h.t, ''), cover_url: mediaUrl(h.iu) })
      }
    } else if (cleanMode === 'highlightstories') {
      const cleanExId = pick(extraId, '')
      if (cleanExId === '') throw new Error('Highlight ID ga boleh kosong buat mode ini lek')
      const hsRes = checked(await apiCall('/api/highlightStories', { _ei: cleanExId, _u: cleanUser }), 'highlightStories')
      for (const s of (hsRes.hs ? hsRes.hs : [])) finalItems.push(fmtStory(s))
    } else {
      throw new Error('Mode tidak dikenali lek (profile, posts, reels, stories, highlights, highlightstories)')
    }

    baseRes.data.mode = cleanMode
    baseRes.data.username = cleanUser
    baseRes.data.user_id = uId
    baseRes.data.total_items = finalItems.length
    baseRes.data.items = finalItems

    await browser.close()
    browser = null
    return baseRes
  } catch (error) {
    if (browser !== null) await browser.close().catch(() => {})
    baseRes.status = false
    baseRes.error = pick(error.message, 'Unknown Error')
    baseRes.data = null
    return baseRes
  }
}
