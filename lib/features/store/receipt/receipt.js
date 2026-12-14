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

export function qrisCity() {
    try {
        const q = String(global.toko?.qris || '').replace(/[\r\n]+/g, '').trim()
        let i = 0
        while (i + 4 <= q.length) {
            const tag = q.slice(i, i + 2)
            const len = parseInt(q.slice(i + 2, i + 4), 10)
            if (Number.isNaN(len) || i + 4 + len > q.length) break
            if (tag === '60') return q.slice(i + 4, i + 4 + len)
            i += 4 + len
        }
    } catch {  }
    return ''
}

export async function renderStruk(payload, gateway) {
    let localErr = null
    try {
        const { generateStrukImage } = await import('./receipt-image.js')
        const png = await generateStrukImage(payload)
        if (png?.length) return png
        localErr = new Error('hasil kosong')
    } catch (e) {
        localErr = e
    }

    if (typeof gateway === 'function') {
        try {
            const r = await gateway('/api/maker/struk', { method: 'POST', body: payload, timeout: 20_000 })
            if (r.ok && r.data?.base64) return Buffer.from(r.data.base64, 'base64')
            throw new Error(r.data?.error || `HTTP ${r.httpStatus}`)
        } catch (e) {
            throw new Error(`struk lokal gagal (${localErr?.message || localErr}); struk gateway gagal (${e?.message || e})`)
        }
    }
    throw localErr
}
