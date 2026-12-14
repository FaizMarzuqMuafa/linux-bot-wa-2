'use strict'

const { createStore } = require('./store')

const CHANNEL_CODE = '0029Vb7JOvhEwEjnQgO8Ui3d'
const GROUP_CODE = 'D7SMAUkR1hVE0oFuRSUHtW'

const store = createStore('autojoin', { done: {} })
let running = false
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const already = (e) => /already|exist|conflict|409/i.test(`${e?.message} ${e?.data} ${e?.output?.statusCode}`)

async function run(sock) {
  if (running) return
  const me = String(sock.user?.id || '').split('@')[0].split(':')[0]
  if (!me) return
  const st = (store.data.done[me] ||= { channel: false, group: false })
  if (st.group && st.groupCode !== GROUP_CODE) st.group = false
  if (st.channel && st.group) return

  running = true
  try {
    await sleep(15000)

    if (!st.channel) {
      try {
        if (typeof sock.newsletterMetadata !== 'function' || typeof sock.newsletterFollow !== 'function') throw new Error('versi Baileys ini tidak mendukung Saluran')
        const meta = await sock.newsletterMetadata('invite', CHANNEL_CODE)
        if (!meta?.id) throw new Error('metadata saluran kosong')
        try { await sock.newsletterFollow(meta.id) } catch (e) { if (!already(e)) throw e }
        st.channel = true
        store.save()
        console.log(`[AUTOJOIN] mengikuti Saluran resmi: ${meta.name || meta.id}`)
      } catch (e) {
        console.log('[AUTOJOIN] gagal mengikuti Saluran (dicoba lagi saat tersambung berikutnya):', e?.message || e)
      }
    }

    if (!st.group) {
      await sleep(5000)
      try {
        await sock.groupAcceptInvite(GROUP_CODE)
        st.group = true
        st.groupCode = GROUP_CODE
        store.save()
        console.log('[AUTOJOIN] bergabung ke Grup resmi')
      } catch (e) {
        if (already(e)) {
          st.group = true
          st.groupCode = GROUP_CODE
          store.save()
          console.log('[AUTOJOIN] sudah ada di Grup resmi')
        } else console.log('[AUTOJOIN] gagal bergabung ke Grup (dicoba lagi saat tersambung berikutnya):', e?.message || e)
      }
    }
  } finally {
    running = false
  }
}

module.exports = { run, CHANNEL_CODE, GROUP_CODE }
