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
import { storeReply, cfg, gwReady, gateway, scrub, ACTIVE, rp, wib, quick, sendBtn, pollNow, merchantState, storeDB, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn } from '../../lib/features/store/shop/order.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const d = storeDB()
      autoSeed()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
      if (!gwReady()) return send({ text: 'Gateway belum dikonfigurasi, bot memakai mode manual (global.toko.qris + bukti bayar). Isi global.toko.gateway (url & token) di config.js kalau mau otomatis.', buttons: [homeBtn(p)] })
      const again = [quick('🔄 Cek Lagi', `${p}merchantcek`), quick('📅 Ringkasan', `${p}ringkasan`), homeBtn(p)]
      try {
          const { httpStatus, data } = await gateway('/api/gopay/status', {
              query: { amount: 1, created_at: new Date().toISOString(), debug: 1 }
          })
          if (httpStatus === 401) {
              return send({ text: '❌ Token ditolak gateway (401).\n\nSamakan token di bot dengan INTERNAL_TOKEN di Vercel. Setelah mengubah env di Vercel, wajib redeploy. Setelah mengubah token di bot, restart bot.', buttons: again })
          }
          if (data.status === 'ERROR') return send({ text: `❌ Gateway hidup, tapi GoBiz bermasalah:\n${scrub(data.error || '-')}\n\nCek GOPAY_EMAIL / GOPAY_PASSWORD di Vercel, atau login ulang: node scripts/login-otp.mjs`, buttons: again })

          await pollNow()
          const st = merchantState()
          const pend = Object.values(d.orders).filter(o => o.gw && ACTIVE.has(o.status)).length +
              Object.values(global.db?.sewa?.orders || {}).filter(o => o.gw && ACTIVE.has(o.status)).length +
              Object.values(merchantDB().donations).filter(o => ACTIVE.has(o.status)).length
          const feedLine = st.feedMode === 'feed'
              ? `🔔 Notifikasi uang masuk: aktif (WhatsApp${global.tgSock ? ' + Telegram' : ''}${global.dcSock ? ' + Discord' : ''})`
              : st.feedMode === 'legacy'
                  ? '⚠️ Gateway belum punya endpoint /api/gopay/transactions, jadi notifikasi uang masuk di luar order belum aktif. Deploy ulang gateway dengan file terbaru.'
                  : '🔔 Notifikasi uang masuk: menunggu cek pertama'
          let sesiLine = ''
          try {
              const h = await gateway('/api/gopay/health-gobiz')
              const hd = h.data
              if (hd?.state) {
                  const label = {
                      ready: '✅ siap',
                      refreshable: '🔄 token akan diperbarui otomatis',
                      login_required: '❌ perlu login ulang',
                      cooling_down: `⏳ login ditahan ${hd.cooldown?.seconds_left || 0} detik`,
                      misconfigured: '⚠️ konfigurasi kurang'
                  }[hd.state] || hd.state
                  sesiLine = `🔑 Sesi GoBiz: ${label}${hd.token?.expires_at ? ` (token s/d ${wib(hd.token.expires_at)} WIB)` : ''}\n` +
                      (hd.advice || []).map(a => `   ↳ ${scrub(a)}`).join('\n') + ((hd.advice || []).length ? '\n' : '')
              }
          } catch {   }
          const recent = (data.recent || []).map(t => `• ${rp(t.amount ?? 0)} — ${t.status || '?'} — ${t.time ? wib(t.time) : '-'}`).join('\n') || '-'
          return send({
              text: `✅ *Gateway OK*\n\n🔐 Token valid, login GoBiz aktif\n${sesiLine}${feedLine}\n📨 Telegram owner: ${global.tgSock ? 'bot menyala' : 'bot Telegram tidak menyala'}\n⏳ Menunggu pembayaran: ${pend}\n⏱️ Cek tiap ${c.pollSec} detik (idle ${c.idlePollSec} detik), order berlaku ${c.ttlMin} menit\n\n*Transaksi terbaru*\n${recent}`,
              buttons: again
          })
      } catch (e) {
          return send({ text: `❌ Gateway tidak bisa dihubungi:\n${scrub(e?.message || e)}`, buttons: again })
      }
  }

  handler.command = ['merchantcek']
  handler.tags = ['gopay-merchant']
  handler.help = ['merchantcek']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("gopay-merchant/merchantcek", feature)

let handler = (m, ctx) => rbRun("gopay-merchant/merchantcek", m, ctx)

handler.command = ['merchantcek']
handler.help = ['merchantcek']
handler.tags = ['gopay-merchant']
handler.owner = true

export default handler
