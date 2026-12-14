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

const TOP = t => [`┇╭─•⪨  *\`${String(t).toUpperCase()}\`*`, '┇├───────────']
const ROW = r => (r ? `┇│✎ ${r}` : '┇│')
const BOTTOM = '┇╰──────────⌯⌲'
const block = (title, rows) => [...TOP(title), ...rows.map(ROW), BOTTOM]
const FORMATTED = /[⬣┇]|`⌜ .+ ⌟`/

const MAX_CHARS = 900
const MAX_LINES = 16
const MAX_SECTION_LINES = 10

const MARK = /(^|[^\p{L}\d])[*_`~]*\s*(contoh(?:\s+(?:penggunaan|pakai|command|perintah))?|example|usage|cara\s+(?:pakai|penggunaan|menggunakan)|penggunaan)\s*[*_`~]*\s*[:：]\s*[*_`~]*/iu

const SKIP = /[╭╰┌╔┏「┃│⬣⌜┇]|```/
const DECOR = /^[*_`~\s]+|[*_`~\s]+$/g
const LOOKS_CMD = /^[./!#][\p{L}\p{N}]|<[^>]+>|\[[^\]]+\]/u
const LEAD_DECOR = /^[^\p{L}\p{N}*_`./!#<[]+/u
const hasText = s => /[\p{L}\p{N}]/u.test(s)

const kindOf = word => /^(contoh|example)/i.test(word) ? 'contoh' : 'pakai'

const cleanExample = s =>
    s.replace(/^[\s•\-▪▫◦⌬>▢┣┗┃]+/u, '')
        .replace(DECOR, '')
        .replace(/ {2,}/g, ' ')
        .trim()

const cleanNote = s =>
    s.replace(/^[\s•\-▪▫◦⌬>▢┣┗┃]+/u, '').trim()

export function tidyUsage(text) {
    if (typeof text !== 'string') return text
    if (text.length > MAX_CHARS || SKIP.test(text)) return text
    if (!MARK.test(text)) return text

    const lines = text.replace(/\r/g, '').split('\n')
    if (lines.filter(l => l.trim()).length > MAX_LINES) return text

    const intro = []
    const notes = []
    const sections = []
    let cur = null
    let blank = false

    for (const raw of lines) {
        const line = raw.trimEnd()

        if (!line.trim()) {
            blank = true
            cur = null
            continue
        }

        let hit = line.match(MARK)

        if (hit) {
            const lead = line.slice(0, hit.index + hit[1].length).replace(LEAD_DECOR, '').trim()
            if (lead.length > 2 && hasText(lead) && !/[.!?~)…:*_`]$/.test(lead)) hit = null
        }

        if (hit) {
            const before = line.slice(0, hit.index + hit[1].length)
            const after = line.slice(hit.index + hit[0].length)

            const lead = before.replace(LEAD_DECOR, '').trim()
            if (lead.length > 2 && hasText(lead)) (sections.length ? notes : intro).push(lead)

            cur = { kind: kindOf(hit[2]), rows: [] }
            sections.push(cur)

            if (after.trim()) {
                for (const part of after.split(/\s+\|\s+|\s+atau\s+(?=[./!#][\p{L}\p{N}])/u)) {
                    const ex = cleanExample(part)
                    if (ex) cur.rows.push(ex)
                }
            }

            blank = false
            continue
        }

        const ex = cleanExample(line)
        if (cur && (!cur.rows.length || LOOKS_CMD.test(ex) || ex.split(' ')[0] === cur.rows[0].split(' ')[0])) {
            cur.rows.push(ex)
        } else {
            cur = null
            if (sections.length) notes.push(cleanNote(line))
            else intro.push(line.trim().replace(LEAD_DECOR, ''))
        }

        blank = false
    }

    const useful = sections.filter(s => s.rows.length)
    if (!useful.length) return text
    if (useful.some(s => s.rows.length > MAX_SECTION_LINES)) return text

    const syntax = intro.filter(l => /^[./!#][\p{L}\p{N}]/u.test(l))
    const introRows = intro.filter(l => hasText(l) && !syntax.includes(l))

    if (syntax.length) {
        const pakai = useful.find(x => x.kind === 'pakai')
        if (pakai) pakai.rows.unshift(...syntax)
        else useful.unshift({ kind: 'pakai', rows: syntax.map(l => l.replace(DECOR, '')) })
    }

    const blocks = []

    if (introRows.length) blocks.push(block('cara pakai', introRows))

    for (const kind of ['pakai', 'contoh']) {
        for (const sec of useful.filter(x => x.kind === kind)) {
            blocks.push(block(kind === 'contoh' ? 'contoh' : 'penggunaan', sec.rows.map(r => `\`${r}\``)))
        }
    }

    const noteRows = notes.filter(hasText)
    let noteCur = null
    for (const n of noteRows) {
        const head = n.match(/^[*_]*([^:*_]{2,30}?)[*_]*:[*_]*$/)
        if (head) {
            noteCur = { title: head[1].trim(), rows: [] }
            blocks.push(noteCur)
        } else {
            if (!noteCur) { noteCur = { title: 'catatan', rows: [] }; blocks.push(noteCur) }
            noteCur.rows.push(n)
        }
    }

    const out = []
    for (const b of blocks) {
        if (out.length) out.push('')
        if (Array.isArray(b)) out.push(...b)
        else if (b.rows.length) out.push(...block(b.title, b.rows))
    }

    return out.join('\n').trim()
}

import { AsyncLocalStorage } from 'async_hooks'

export const cmdStore = new AsyncLocalStorage()

const RES_MAX_CHARS = 1800
const RES_MAX_LINE = 110

const BULLET = /^\s*(?:[•▪▫◦●○➤➜▸►‣\-–]|┣|┗|┃|┠|┖)\s*(.*)$/u
const NUMBERED = /^\s*(\d{1,3}[.)])\s+(.*)$/u
const KV = /^[^\p{L}\p{N}*_\n]*[*_]*([^:\n*_]{1,28}?)[*_]*\s*:\s*[*_]*\s*(.+?)[*_]*\s*$/u
const KV_HEAD = /^[^\p{L}\p{N}*_\n]*[*_]*([^:\n*_]{2,28}?)[*_]*\s*:\s*[*_]*\s*$/u
const HEADING = /^[^\p{L}\p{N}*_\n]*[*_]{1,2}([^*\n]{2,50}?)[*_]{1,2}[^\p{L}\p{N}\n]*$/u

const titleOf = s => s
    .replace(/[*_`~]/g, '')
    .replace(/[^\p{L}\p{N}\s&/()+.,'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[:.]+$/, '')
    .trim()
    .slice(0, 40)

function structuredLine(line) {
    const b = line.match(BULLET)
    if (b) {
        const inner = b[1].match(KV)
        if (inner && !/^\d+$/.test(inner[1].trim()) && !/^(?:https?|ftp)$/i.test(inner[1].trim()) && inner[1].trim().split(/\s+/).length <= 4) {
            return `${inner[1].trim()} : ${inner[2].trim()}`
        }
        return b[1]
    }
    const n = line.match(NUMBERED)
    if (n) return `${n[1]} ${n[2]}`
    const h = line.match(KV_HEAD)
    if (h && !/^\d+$/.test(h[1].trim())) return `${h[1].trim()} :`
    const kv = line.match(KV)
    if (kv) {
        const key = kv[1].trim()
        const val = kv[2].trim()
        if (/^\d+$/.test(key) || /^(?:https?|ftp)$/i.test(key)) return null
        if (/\s/.test(key) && key.split(/\s+/).length > 4) return null
        return `${key} : ${val}`
    }
    return null
}

function boxResult(text, command, loose = false) {
    const raw = text.replace(/\r/g, '').split('\n').map(l => l.trimEnd())
    while (raw.length && !raw[0].trim()) raw.shift()
    while (raw.length && !raw[raw.length - 1].trim()) raw.pop()

    const filled = raw.filter(l => l.trim())
    if (filled.length < (loose ? 2 : 3) || filled.length > (loose ? 30 : 45)) return null
    if (filled.some(l => l.length > RES_MAX_LINE)) return null

    let title = ''
    let body = raw
    let headed = false
    const first = raw[0]
    const hm = first.match(HEADING)
    const caps = /^[^\p{L}]*[\p{Lu}\d\s&/()+.,'-]{4,40}[^\p{L}]*$/u.test(first) && /\p{Lu}{3}/u.test(first)
    if ((hm && !/:\s*[*_]*$/.test(first) || caps) && !structuredLine(first)) {
        title = titleOf(first)
        body = raw.slice(1)
        headed = true
    } else if (command) {
        title = String(command).toLowerCase()
    }
    if (!title) title = 'hasil'

    const rows = []
    let structured = 0
    let plain = 0

    for (const line of body) {
        if (!line.trim()) {
            if (rows.length && rows[rows.length - 1] !== '') rows.push('')
            continue
        }
        const s = structuredLine(line)
        if (s) { rows.push(s); structured++ } else { rows.push(line.trim()); plain++ }
    }
    while (rows.length && rows[rows.length - 1] === '') rows.pop()

    if (loose) {
        if (!headed || !title || !rows.some(r => r)) return null
    } else if (structured < 2 || structured < (structured + plain) * 0.5) return null

    return block(title, rows).join('\n')
}

function reframe(text) {
    if (!/(^|\n)\s*[╭┌╔┏]/.test(text) || !/(^|\n)\s*[╰└╚┗]/.test(text) || FORMATTED.test(text)) return text
    const out = text.split('\n').map(line => {
        const t = line.trim()
        if (/^[╭┌╔┏]/.test(t)) {
            const m = t.match(/「\s*(.+?)\s*」/) || t.match(/[\p{L}\p{N}][^╮╗┐┓╯\n]*[\p{L}\p{N})]/u)
            const label = m ? titleOf(m[1] ?? m[0]) : ''
            return label ? TOP(label).join('\n') : '┇╭──────────'
        }
        if (/^[╰└╚┗]/.test(t)) return BOTTOM
        if (/^[│┃║]/.test(t)) {
            const inner = t.replace(/^[│┃║]\s?/, '').replace(/\s*[│┃║]$/, '').trim()
            return inner ? ROW(inner) : '┇│'
        }
        return line
    })
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

const MENU_ITEM = /^\s*-?▢\s+(\S.*?)\s*$/u
const MENU_CONT = /^\s{2,}\S/
const MENU_EXTRA = /^\s*([📋🔗📞])\s+\S/u

function menuRows(items) {
    const rows = []
    items.forEach((it, i) => {
        if (i) rows.push('┇│')
        if (it.plain) { rows.push(ROW(it.plain)); return }
        rows.push(ROW(`\`${it.cmd}\``))
        if (it.label) rows.push(`┇│    ${it.label}`)
        for (const c of it.more) rows.push(`┇│    ${c}`)
    })
    return rows
}

function parseMenuItem(raw) {
    const sep = raw.indexOf(' — ')
    const cmd = (sep > 0 ? raw.slice(0, sep) : raw).trim()
    let label = sep > 0 ? raw.slice(sep + 3).trim() : ''
    const colon = label.indexOf(': ')
    if (colon > 0 && colon <= 30) label = `${label.slice(0, colon)} — ${label.slice(colon + 2)}`
    return { cmd, label, more: [] }
}

export function tidyMenu(text) {
    if (typeof text !== 'string' || !text.includes('▢')) return text

    const lines = text.replace(/\r/g, '').split('\n')
    const out = []
    let changed = false

    for (let i = 0; i < lines.length;) {
        const m = lines[i].match(MENU_ITEM)
        if (!m || m[1].startsWith('@')) { out.push(lines[i]); i++; continue }

        const items = []
        while (i < lines.length) {
            const mm = lines[i].match(MENU_ITEM)
            if (mm && !mm[1].startsWith('@')) {
                items.push(parseMenuItem(mm[1]))
                i++
                while (i < lines.length && MENU_CONT.test(lines[i]) && !MENU_ITEM.test(lines[i])) {
                    items[items.length - 1].more.push(lines[i].trim())
                    i++
                }
            } else if (items.length && MENU_EXTRA.test(lines[i])) {
                items.push({ plain: lines[i].trim() })
                i++
            } else break
        }

        if (out.length && out[out.length - 1].trim()) out.push('')
        out.push(...TOP(items.length >= 3 ? 'pilih menu' : 'aksi cepat'), ...menuRows(items), BOTTOM)
        if (i < lines.length && lines[i].trim()) out.push('')
        changed = true
    }

    return changed ? out.join('\n').replace(/\n{3,}/g, '\n\n').trim() : text
}

export function tidyText(text) {
    if (typeof text !== 'string' || !text.trim()) return text
    text = tidyMenu(text)
    if (FORMATTED.test(text)) return text

    if (!text.trim()) return text

    const usage = tidyUsage(text)
    if (usage !== text) return usage

    if (/[╭┌╔┏]/.test(text)) return reframe(text)

    if (text.length > RES_MAX_CHARS || /```/.test(text)) return text
    const cmd = cmdStore.getStore()?.command
    return boxResult(text, cmd) ?? boxResult(text, cmd, true) ?? text
}
