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

import { pickTargetJid } from '../../security/access-control.js'
import { toPN } from '../../core/plugin-engine/media-tools-user.js'
import { saveDB } from '../../data/database.js'
import { updateConfigValue, updateConfigFeature } from '../../utils/file.js'

export const ownerSet = () => (global.db.ownerset ||= {})
export const commit = () => { try { saveDB(global.db) } catch {} }

export const onOff = (value) => {
    const v = String(value ?? '').trim().toLowerCase()
    if (['on', 'aktif', 'nyala', 'enable', 'true', '1', 'hidup'].includes(v)) return true
    if (['off', 'nonaktif', 'mati', 'disable', 'false', '0'].includes(v)) return false
    return null
}

export const stateLabel = (on) => (on ? '✅ Aktif' : '❌ Nonaktif')

export const numOf = (jid) => String(jid || '').split('@')[0].split(':')[0]

export const targetJid = async (sock, m, text = '') => {
    const raw = pickTargetJid(m, text)
    return raw ? toPN(sock, raw) : null
}

const SPAN = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }

export const parseSpan = (input) => {
    const hit = String(input || '').trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(s|m|h|d)$/)
    if (!hit) return null
    return Math.round(parseFloat(hit[1].replace(',', '.')) * SPAN[hit[2]])
}

export const fmtSpan = (ms) => {
    const sec = Math.floor(Math.max(0, Number(ms) || 0) / 1000)
    const d = Math.floor(sec / 86400), h = Math.floor(sec / 3600) % 24, mi = Math.floor(sec / 60) % 60, s = sec % 60
    return [d && `${d} hari`, h && `${h} jam`, mi && `${mi} menit`, (s || !(d || h || mi)) && `${s} detik`].filter(Boolean).join(' ')
}

export const parseCount = (token) => {
    const s = String(token || '').trim().toLowerCase().replace(/^\+/, '')
    const hit = s.match(/^(\d+(?:[.,]\d+)?)([kmbt])?$/)
    if (!hit) return null
    const mult = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[hit[2]] || 1
    const value = Math.floor(parseFloat(hit[1].replace(',', '.')) * mult)
    return Number.isFinite(value) && value >= 0 && value <= 1e15 ? value : null
}

export const fmtNum = (n) => Math.floor(Number(n) || 0).toLocaleString('id-ID')

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export const setConfig = (key, value) => {
    global[key] = value
    return updateConfigValue(key, value)
}

export const setFeature = (key, value) => {
    global.features ||= {}
    global.features[key] = value
    return updateConfigFeature(key, value)
}

export const savedNote = (ok) => (ok ? '' : '\n\n_Gagal menyimpan ke config.js, pengaturan kembali seperti semula setelah restart._')

export const chatTarget = async (sock, m, text = '') => (await targetJid(sock, m, text)) || (!m.isGroup ? toPN(sock, m.chat) : null)
