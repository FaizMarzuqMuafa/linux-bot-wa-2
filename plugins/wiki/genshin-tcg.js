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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdGensTcg = rpgCmd(["genshin-tcg"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
              if (!text) return reply(`*Genshin TCG (Genius Invokation)*\n\nContoh: *${kaguya} keqing*\nBisa untuk kartu karakter, kartu aksi, summon, efek status, atau istilah TCG.`)
              const bersih = (s) => String(s ?? '')
                  .replace(/<[^>]*>/g, '')
                  .replace(/\$\[[^\]]*\]/g, '')
                  .replace(/\{[^{}]*\}/g, '')
                  .replace(/\n{3,}/g, '\n\n')
                  .trim()
              const teks = (x) => bersih(x?.descriptionreplaced ?? x?.description ?? '')
              const biaya = (list) => Array.isArray(list) && list.length
                  ? list.map(c => `${c.count ?? ''} ${String(c.costtype || '').replace(/^GCG_COST_(DICE_)?/, '').toLowerCase()}`.trim()).join(', ')
                  : ''
              const FINDERS = [
                  ['Kartu Karakter', 'tcgcharactercards'],
                  ['Kartu Aksi', 'tcgactioncards'],
                  ['Summon', 'tcgsummons'],
                  ['Efek Status', 'tcgstatuseffects'],
                  ['Istilah', 'tcgkeywords']
              ]
              const cari = (fn) => {
                  try { return typeof genshindb[fn] === 'function' ? genshindb[fn](text) : null } catch { return null }
              }
              let found = null
              let label = ''
              for (const [lb, fn] of FINDERS) {
                  const r = cari(fn)
                  if (r) { found = r; label = lb; break }
              }
              if (!found) {
                  let names = []
                  try { names = genshindb.tcgcharactercards('names', { matchCategories: true }) || [] } catch {}
                  return reply(`Kartu TCG "${text}" tidak ditemukan.` + (names.length ? `\n\n*Contoh kartu karakter:* ${names.slice(0, 25).join(', ')}` : ''))
              }
              const out = [`*${found.name}* (${label})`]
              if (found.hp != null) out.push(`• HP: ${found.hp}`)
              const energi = found.maxenergy ?? found.energy
              if (energi != null) out.push(`• Energi maks: ${energi}`)
              if (found.typetext) out.push(`• Tipe: ${found.typetext}`)
              const tags = found.tagstext || found.tags
              if (Array.isArray(tags) && tags.length) out.push(`• Tag: ${tags.join(', ')}`)
              const bc = biaya(found.playcost)
              if (bc) out.push(`• Biaya: ${bc}`)
              const desc = teks(found)
              if (desc) out.push('', desc)
              if (Array.isArray(found.skills) && found.skills.length) {
                  out.push('', '*Skill:*')
                  for (const s of found.skills) {
                      const c = biaya(s.playcost)
                      out.push(`• *${s.name}*${s.typetext ? ` (${s.typetext})` : ''}${c ? ` — ${c}` : ''}`)
                      const d = teks(s)
                      if (d) out.push(d)
                  }
              }
              return reply(out.join('\n').slice(0, 3500))
              }
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensTcg, 'genshin-tcg')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-tcg", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-tcg", m, ctx)

handler.command = ['genshin-tcg']
handler.help = ['genshin-tcg']
handler.tags = ['wiki']

export default handler
