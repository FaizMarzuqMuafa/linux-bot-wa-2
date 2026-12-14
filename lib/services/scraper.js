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

import 'axios'
import 'crypto'
import 'fs'
import 'path'
import 'child_process'
import 'util'
import 'qs'
import 'cheerio'
import 'node-fetch'
import 'form-data'
import 'jsdom'
import 'mime-types'
import '../core/runtime.js'
import '../utils/file.js'
import 'dns'
import 'http'
import 'https'
import 'net'
import 'module'
import 'node:vm'
import 'node:crypto'
import 'qrcode'

export { ytdl, Youtube, fallbackToMp3Buffer, instagramDownloader, scrapePinterest, aiodl, detectPlatform, DailymotionDL, fbdown, likee } from './scraper/social-downloaders.js'
export { mediafire, RedNoteDL, TeraBoxDL, ttdown, toAudio, toPTT, toVideo, ffmpeg, webp2mp4, webp2png, sfileSearch, sfileDownload } from './scraper/media-downloaders.js'
export { uploadUguu, uploadPone, upscaleImage, tempMailCreate, tempMailInbox, tempMailRead, identifyAudio, webScreenshot, webRecord, fetchAny, popcatBlur, runApiTool, sendApiItems, handleApiTool } from './scraper/api-tools.js'
export { FriendlyError, fetchJSON, cached, peekCache, guard, HARI, BULAN, nowWib, pad, titleCase, norm, getProvinces, getRegencies, getDistricts, getVillages, getAllRegencies, matchByName, bestMatches, netguard, isPrivateIp } from './scraper/data-helpers.js'
export { resolveIgTarget, JHFastDL, JHSssIG, JHIgExport, igDownloadAuto, JHICog } from './scraper/instagram.js'
export { premku, searchKonachan, loadSent, saveSent, loadState, saveState, getOngoingAnimeList, startAutoCheck, stopAutoCheck, initAutoStart, runCheck, isRunning } from './scraper/premku-anime.js'
