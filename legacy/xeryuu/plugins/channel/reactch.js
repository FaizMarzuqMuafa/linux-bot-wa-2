// cr: haimiya md saca
// Adaptasi CommonJS untuk SC Xeryuu (channel/reactch)
'use strict'

const axios = require('axios')

module.exports = {
  name: 'reactch',
  command: ['reactch', 'rchv2', 'rch'],
  category: 'channel',
  desc: 'Mengirim reaction ke pesan WhatsApp Channel',
  usage: '<url pesan channel> <emoji>',
  run: async ({ text, prefix, command, reply, react }) => {
    const p = prefix || '.'
    const cmd = command || 'reactch'

    if (!text || !text.trim()) {
      return reply(
        `❌ *Format Salah!*\n\n` +
        `Contoh:\n` +
        `> ${p}${cmd} https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D/489 👍`
      )
    }

    const args = text.trim().split(/\s+/)
    const url = args[0]
    const reaction = args.slice(1).join(' ').trim() || '👍'

    if (!/^https?:\/\/(?:www\.)?whatsapp\.com\/channel\/[A-Za-z0-9_-]+(?:\/\d+)?/i.test(url)) {
      return reply('❌ URL harus berupa link pesan WhatsApp Channel yang valid.\nContoh: `https://whatsapp.com/channel/<kode>/<id_pesan>`')
    }

    try {
      if (typeof react === 'function') await react('⏳')
    } catch {}

    try {
      const api = `https://api-cloud.my.id/tools/rchv2?link=${encodeURIComponent(url)}&emoji=${encodeURIComponent(reaction)}`

      const res = await axios.get(api, {
        timeout: 20000,
        validateStatus: () => true
      })

      let json = res.data
      if (typeof json === 'string') {
        try {
          json = JSON.parse(json)
        } catch {
          throw new Error(`Respons API tidak valid (HTTP ${res.status}).`)
        }
      }

      if (!json || typeof json !== 'object') {
        throw new Error(`Respons API kosong (HTTP ${res.status}).`)
      }

      const isOk = Boolean(
        (json.status === true || json.status === 200 || json.success === true) &&
        res.status >= 200 && res.status < 400
      )

      if (!isOk) {
        throw new Error(json.message || json.msg || json.error || `Gagal mengirim reaction (HTTP ${res.status}).`)
      }

      try {
        if (typeof react === 'function') await react('✅')
      } catch {}

      return reply(
        `✅ *Reaction berhasil dikirim!*\n\n` +
        `💬 Reaction : ${reaction}\n` +
        `📢 Channel : WhatsApp Channel\n` +
        `🔗 Target : ${url}\n` +
        `📝 Status : Berhasil mengirim react ke pesan channel`
      )
    } catch (error) {
      console.error('[RCH ERROR]', error)
      try {
        if (typeof react === 'function') await react('❌')
      } catch {}
      return reply('❌ *GAGAL*\n\n> ' + (error?.message || error))
    }
  }
}
