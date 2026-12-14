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
import axios from 'axios'

const feature = async ({ rbG, rbLib }) => {
  const API = 'https://himalayas.app/jobs/api/search'

  const handler = async (m, { sock, jid, text }) => {
      if (!text?.trim()) {
          return sock.sendMessage(jid, {
              text:
  `╭─「 CARI LOKER 」
│
│ Cari lowongan kerja remote
│
│ Contoh:
│ .cariloker programmer
│ .cariloker javascript
│ .cariloker web developer
│ .cariloker graphic designer
│ .cariloker customer service
│
╰──────────────`
          }, { quoted: m })
      }

      const keyword = text.trim()

      await sock.sendMessage(jid, {
          text: `🔎 Mencari loker remote untuk *${keyword}*...`
      }, { quoted: m })

      try {
          const { data } = await axios.get(API, {
              params: {
                  q: keyword,
                  sort: 'recent',
                  page: 1
              },
              timeout: 20000,
              headers: {
                  'User-Agent': 'YannRzy/1.0'
              }
          })

          const jobs = Array.isArray(data?.jobs)
              ? data.jobs
              : []

          if (!jobs.length) {
              return sock.sendMessage(jid, {
                  text:
  `❌ Tidak ditemukan lowongan untuk:

🔎 ${keyword}

Coba keyword lain:
• programmer
• javascript
• frontend
• backend
• designer
• customer service`
              }, { quoted: m })
          }

          const hasil = jobs.slice(0, 10)

          let textOut =
  `╭─「 CARI LOKER 」
│ 🔎 ${keyword}
│ 🌐 Remote / Work From Home
│ 📋 ${hasil.length} hasil
╰──────────────

`

          for (let i = 0; i < hasil.length; i++) {
              const job = hasil[i]

              const title =
                  job.title ||
                  job.name ||
                  'Tanpa judul'

              const company =
                  job.companyName ||
                  job.company?.name ||
                  'Tidak diketahui'

              const location =
                  job.location ||
                  job.locationRestrictions?.join(', ') ||
                  'Remote'

              let salary = ''

              if (job.salary) {
                  salary = `\n│ 💰 ${job.salary}`
              } else if (
                  job.minSalary != null ||
                  job.maxSalary != null
              ) {
                  const min = job.minSalary
                      ? Number(job.minSalary).toLocaleString('id-ID')
                      : '?'

                  const max = job.maxSalary
                      ? Number(job.maxSalary).toLocaleString('id-ID')
                      : '?'

                  salary = `\n│ 💰 ${min} - ${max}`
              }

              const link =
                  job.applicationLink ||
                  job.url ||
                  job.guid ||
                  job.slug

              const url = link
                  ? String(link).startsWith('http')
                      ? link
                      : `https://himalayas.app/jobs/${link}`
                  : '-'

              textOut +=
  `╭─「 ${i + 1} 」
│ 💼 *${title}*
│ 🏢 ${company}
│ 📍 ${location}${salary}
│
│ 🔗 ${url}
╰──────────────

`
          }

          textOut +=
  `> Sumber: Himalayas
> Lowongan remote / work-from-home`

          await sock.sendMessage(jid, {
              text: textOut
          }, { quoted: m })
      } catch (err) {
          console.error('[CARILOKER]', err?.response?.status || err)

          await sock.sendMessage(jid, {
              text:
  `❌ Gagal mengambil data loker.

Server sumber sedang tidak dapat diakses.
Coba lagi beberapa saat kemudian.`
          }, { quoted: m })
      }
  }

  handler.command = ['cariloker']
  handler.tags = ['tools']
  handler.help = ['cariloker <keyword>']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("tools/cariloker", feature)

let handler = (m, ctx) => rbRun("tools/cariloker", m, ctx)

handler.command = ['cariloker']
handler.help = ['cariloker <keyword>']
handler.tags = ['tools']
handler.limit = true

export default handler
