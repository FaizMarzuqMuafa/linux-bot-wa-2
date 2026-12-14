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
import { pickImage } from '../../lib/utils/file.js'
import {
    NAME_RE, MAX_ENTRIES, MAX_TEXT, MAX_IMAGE,
    normName, isBuiltinCommand, getList, setEntry, writeImage
} from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { jid, text = '', prefix, reply, example, isAdmin, isOwner }) => {
      const p = prefix || '.'
      const list = getList(jid)
      const names = Object.keys(list).sort()

      if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Fitur ini khusus admin grup.')

      const match = /^(\S+)\s*([\s\S]*)$/.exec(text.trim())
      if (!match) return example('rules Dilarang spam & promosi!   (boleh kirim / reply foto)')

      const name = normName(match[1])
      let body = (match[2] || '').trim()

      if (!NAME_RE.test(name)) {
          return reply('Nama command hanya boleh huruf, angka, _ dan - (maksimal 30 karakter). Contoh: *rules*, *info-grup*')
      }
      if (isBuiltinCommand(name)) {
          return reply(`Nama *${name}* sudah dipakai fitur bot. Pakai nama lain, mis. *${name}grup*.`)
      }

      if (!body && m.quoted) body = String(m.quoted.text || m.quoted.body || '').trim()

      const img = pickImage(m)
      if (!body && !img) {
          return example('rules Dilarang spam & promosi!   (boleh kirim / reply foto)')
      }
      if (body.length > MAX_TEXT) return reply(`Teks terlalu panjang (${body.length} karakter, maksimal ${MAX_TEXT}).`)
      if (!list[name] && names.length >= MAX_ENTRIES) {
          return reply(`Batas command custom per grup ${MAX_ENTRIES}. Hapus yang tidak terpakai dengan *${p}dellistgc <nama>*.`)
      }

      let imagePath = null
      if (img) {
          let buffer
          try { buffer = await img.download() } catch (e) { console.error('[addlistgc] unduh foto gagal:', e?.message || e) }
          if (!buffer?.length) return reply('Foto gagal diunduh, coba kirim ulang.')
          if (buffer.length > MAX_IMAGE) return reply(`Foto terlalu besar (maksimal ${Math.round(MAX_IMAGE / 1024 / 1024)} MB).`)
          try { imagePath = writeImage(jid, name, buffer, img.mime) } catch (e) {
              console.error('[addlistgc] simpan foto gagal:', e?.message || e)
              return reply('Foto gagal disimpan di server.')
          }
      }

      const { created } = setEntry(jid, name, { text: body, image: imagePath, by: m.sender })
      return reply(
          `✅ Command *${p}${name}* ${created ? 'dibuat' : 'diperbarui (isi lama diganti)'}.\n` +
          `Isi: ${imagePath ? 'foto + teks' : 'teks'}\n\n` +
          `Coba ketik *${p}${name}*`
      )
  }

  handler.help = ['addlistgc <nama> <teks>']
  handler.tags = ['group']
  handler.command = ['addlistgc']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/addlistgc", feature)

let handler = (m, ctx) => rbRun("group/addlistgc", m, ctx)

handler.command = ['addlistgc']
handler.help = ['addlistgc <nama> <teks>']
handler.tags = ['group']
handler.group = true

export default handler
