// Isi ulang limit harian semua user tiap pergantian hari (00:00 WIB).
// Limit yang melebihi batas harian (hasil beli/hadiah) dibiarkan.
import { saveDB } from '../core/runtime.js'
import { defaultLimit } from '../core/plugin-engine/media-tools-user.js'

const WIB_OFFSET = 7 * 3600_000
const DAY = 24 * 3600_000

export const dailyLimitResetOn = () => global.features?.dailyLimitReset !== false

const wibDay = (t = Date.now()) => Math.floor((t + WIB_OFFSET) / DAY)
const msToMidnightWib = (t = Date.now()) => (wibDay(t) + 1) * DAY - WIB_OFFSET - t

export function resetAllLimits() {
    const base = defaultLimit()
    let touched = 0
    for (const u of Object.values(global.db?.rpgData?.users || {})) {
        if (!u || typeof u !== 'object') continue
        const cur = Number(u.limit)
        if (!Number.isFinite(cur) || cur < base) { u.limit = base; touched++ }
    }
    return touched
}

function runIfNewDay() {
    if (!dailyLimitResetOn() || !global.db) return
    const log = (global.db.limitReset ||= {})
    const today = wibDay()
    if (log.day === undefined) { log.day = today; saveDB(global.db); return } // jalan pertama: hanya catat
    if (log.day === today) return
    log.count = resetAllLimits()
    log.day = today
    log.at = Date.now()
    saveDB(global.db)
    console.log(`[ LIMIT ] reset harian: ${log.count} user diisi ulang`)
}

let timer = null
let started = false

function arm() {
    timer = setTimeout(() => {
        try { runIfNewDay() } catch (e) { console.error('[ LIMIT ]', e?.message || e) }
        arm()
    }, msToMidnightWib() + 1000)
    timer.unref?.()
}

export function startDailyLimitReset() {
    if (started) return
    started = true
    runIfNewDay() // susul reset yang terlewat kalau bot sempat mati lewat tengah malam
    arm()
}
