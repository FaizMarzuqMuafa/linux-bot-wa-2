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
import * as V from '../../lib/services/vps/digitalocean.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const busy = new Set()

  let handler = async (m, ctx) => {
      const { sock, reply, prefix, command, text } = ctx
      if (!(await V.guard(m, ctx))) return

      const plans = V.plans()
      const spec = plans[command]
      if (!spec) return reply('Paket VPS tidak ditemukan.')

      const hostname = String(text || '').trim().split(/\s+/)[0]
      if (!hostname) {
          return reply([
              `☾ ${V.B('FORMAT')}`, `${prefix}${command} <hostname>`, `Contoh : ${prefix}${command} myserver`, '',
              V.B('Paket tersedia'),
              ...Object.entries(plans).map(([k, s]) => `• ${prefix}${k} — ${s.ram} RAM, ${s.cpu}`)
          ].join('\n'))
      }
      if (!/^[a-zA-Z0-9-]{1,63}$/.test(hostname)) return reply('Hostname hanya boleh huruf, angka, dan minus (maks 63 karakter).')
      if (busy.has(hostname.toLowerCase())) return reply('VPS dengan hostname itu sedang dibuat.')
      busy.add(hostname.toLowerCase())

      try {
          const password = V.genPassword()
          const region = V.DO().region || 'sgp1'
          await reply(`☾ ${V.B('MEMBUAT VPS')}\n${V.LINE}\nHostname : ${hostname}\nSpek     : ${spec.ram} RAM, ${spec.cpu}\nRegion   : ${region}`)

          const created = await V.call('POST', '/droplets', {
              name: hostname, region, size: spec.size, image: V.DO().image || 'ubuntu-22-04-x64',
              backups: false, ipv6: true, tags: V.DO().tags || ['kaguya-bot'],
              user_data: `#cloud-config\npassword: ${password}\nchpasswd: { expire: False }\nssh_pwauth: True`
          })
          if (!created.ok) return reply(V.errText(prefix, command, created))

          const id = created.data.droplet.id
          await reply(`☾ ${V.B('MENUNGGU VPS SIAP')}\n${V.LINE}\nID : ${id}\nEstimasi sekitar 1 menit.`)

          let info = null
          for (let i = 0; i < 18; i++) {
              await V.sleep(10000)
              const r = await V.call('GET', `/droplets/${id}`)
              if (r.ok && r.data.droplet.status === 'active' && V.publicIp(r.data.droplet) !== '-') { info = r.data.droplet; break }
          }
          const ip = info ? V.publicIp(info) : 'belum tersedia (cek .cekvps ' + id + ')'

          const detail = [
              `☾ ${V.B('VPS BERHASIL DIBUAT')}`, V.LINE,
              `ID       : ${id}`, `Hostname : ${hostname}`, `IP       : ${ip}`, `User     : root`, `Password : ${password}`, V.LINE,
              `RAM      : ${spec.ram}`, `CPU      : ${spec.cpu}`, `Region   : ${region}`, `OS       : Ubuntu 22.04`, V.LINE,
              'Simpan data ini baik-baik. Password tidak bisa dikirim ulang.'
          ].join('\n')

          const sent = await sock.sendMessage(m.sender, { text: detail }).then(() => true).catch(() => false)
          await reply(sent
              ? `☾ ${V.B('VPS SIAP')}\n${V.LINE}\nData login dikirim ke chat pribadi kamu.`
              : `☾ ${V.B('VPS SIAP')}\n${V.LINE}\nDM gagal, jadi data login ditampilkan di sini:\n\n${detail}`)
      } finally { busy.delete(hostname.toLowerCase()) }
  }

  handler.command = Object.keys(V.plans())
  handler.help = Object.keys(V.plans()).slice(0, 1)
  handler.tags = ['cloud']
  const __plugin = handler


  const rbPlugin = oneCommand(__plugin, 'createvps', { menu: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cloud/createvps", feature)

let handler = (m, ctx) => rbRun("cloud/createvps", m, ctx)

handler.command = ['createvps', 'vps1g1c', 'vps2g1c', 'vps2g2c', 'vps4g2c', 'vps8g4c']
handler.help = ['createvps']
handler.tags = ['cloud']

export default handler
