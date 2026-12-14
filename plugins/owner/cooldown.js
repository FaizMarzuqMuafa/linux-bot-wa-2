/**
 * Kaguya MD V10 — COOLDOWN (owner)
 * Atur jeda command lewat chat (menimpa/menambah global.cmdguard tanpa edit kode).
 * Tersimpan di database dan diterapkan ulang setiap bot start.
 *
 * .cooldown                      → lihat pengaturan
 * .cooldown cmd <command> <detik>      (0 = tanpa jeda)
 * .cooldown kategori <folder> <detik>  (mis. download, ai, game)
 * .cooldown hapus <command|kategori>
 * .cooldown on / off             → nyalakan/matikan seluruh cmdguard
 * .cooldown reset                → kembali ke bawaan
 */

import { onTick } from '../../lib/features/group/admin-tools.js'
import { ownerSet, commit, onOff, stateLabel } from '../../lib/features/owner/owner-tools.js'

const saved = () => (ownerSet().cooldown ||= { categories: {}, commands: {} })

function apply() {
    const base = (global.__cmdguardBase ||= JSON.parse(JSON.stringify(global.cmdguard || {})))
    const s = ownerSet().cooldown || {}
    global.cmdguard = {
        ...base,
        ...(s.enabled === undefined ? {} : { enabled: s.enabled }),
        categories: { ...(base.categories || {}), ...(s.categories || {}) },
        commands: { ...(base.commands || {}), ...(s.commands || {}) }
    }
}

// Terapkan sekali setelah database siap.
onTick('cooldown-apply', async () => {
    if (global.__cooldownApplied || !global.db) return
    global.__cooldownApplied = true
    apply()
})

const show = (o) => Object.entries(o || {}).map(([k, v]) => `${k}=${v}s`).join(', ') || '-'

let handler = async (m, { text, prefix, reply }) => {
    const p = prefix || '.'
    const s = saved()
    s.categories ||= {}; s.commands ||= {}
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()
    const sec = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= 3600 ? n : null }

    if (sub === 'cmd' || sub === 'command') {
        const name = (args[1] || '').toLowerCase().replace(/^[^a-z0-9]+/, '')
        const n = sec(args[2])
        if (!name || n === null) return reply(`Contoh: ${p}cooldown cmd gpt4 15  (0-3600 detik)`)
        s.commands[name] = n; commit(); apply()
        return reply(`✅ Jeda command *${name}* = ${n} detik.`)
    }
    if (sub === 'kategori' || sub === 'category') {
        const name = (args[1] || '').toLowerCase()
        const n = sec(args[2])
        if (!name || n === null) return reply(`Contoh: ${p}cooldown kategori download 10  (nama folder plugin)`)
        s.categories[name] = n; commit(); apply()
        return reply(`✅ Jeda kategori *${name}* = ${n} detik.`)
    }
    if (sub === 'hapus' || sub === 'del') {
        const name = (args[1] || '').toLowerCase()
        if (!name) return reply(`Contoh: ${p}cooldown hapus gpt4`)
        const had = name in s.commands || name in s.categories
        delete s.commands[name]; delete s.categories[name]; commit(); apply()
        return reply(had ? `✅ Pengaturan *${name}* dihapus (kembali ke bawaan).` : `*${name}* tidak ada di pengaturan.`)
    }
    const flag = onOff(sub)
    if (flag !== null) {
        s.enabled = flag; commit(); apply()
        return reply(`Cmdguard (jeda + anti spam command) ${stateLabel(flag)}.`)
    }
    if (sub === 'reset') {
        ownerSet().cooldown = { categories: {}, commands: {} }; commit(); apply()
        return reply('✅ Semua pengaturan cooldown dikembalikan ke bawaan.')
    }

    apply()
    const g = global.cmdguard || {}
    return reply(
        `*⏳ COOLDOWN COMMAND*\nCmdguard: ${stateLabel(g.enabled !== false)}\nPremium : jeda x${g.premiumFactor ?? 0.5}\n\n` +
        `*Kategori*\n${show(g.categories)}\n\n*Command*\n${show(g.commands)}\n\n` +
        `${p}cooldown cmd <command> <detik>\n${p}cooldown kategori <folder> <detik>\n${p}cooldown hapus <nama>\n${p}cooldown on / off / reset\n_Owner tidak terkena jeda._`
    )
}

handler.command = ['cooldown', 'cdcmd']
handler.help = ['cooldown']
handler.tags = ['owner']
handler.owner = true

export default handler
