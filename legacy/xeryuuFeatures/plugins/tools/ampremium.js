/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const axios = require('axios')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const ST = require('../../lib/style')
const B = ST.B

const DBF = path.join(__dirname, '..', '..', 'lib', 'database', 'amprem.json')

const cfg = {
  key: 'AIzaSyDtG1AU22ErnQD60AzBAcaknySiz9_CEq0',
  idt: 'https://www.googleapis.com/identitytoolkit/v3/relyingparty',
  stk: 'https://securetoken.googleapis.com/v1/token',
  vfy: 'https://us-central1-alight-creative.cloudfunctions.net/verifyPurchase'
}

const dip = () => [crypto.randomInt(1, 255), crypto.randomInt(0, 255), crypto.randomInt(0, 255), crypto.randomInt(1, 255)].join('.')

const sp = (h) => ({
  ...h,
  'x-forwarded-for': dip(),
  'x-real-ip': dip(),
  'client-ip': dip(),
  'x-client-ip': dip(),
  'x-originating-ip': dip(),
  'x-cluster-client-ip': dip()
})

const h1 = {
  'content-type': 'application/json',
  'x-android-package': 'com.alightcreative.motion',
  'x-android-cert': 'ECA6BF91B8715A6F810ED0BBFC65B6CD578F52A8',
  'user-agent': 'dalvik/2.1.0 (linux; u; android 15; 23127pn0cc build/bp1a.250505.005)'
}

const h2 = {
  'content-type': 'application/json; charset=utf-8',
  'user-agent': 'okhttp/3.12.1',
  'accept-encoding': 'gzip'
}

const bad = (e) => {
  const d = e.response?.data
  return d ? (typeof d === 'object' ? JSON.stringify(d) : String(d)) : e.message
}

const readDb = () => {
  try { return JSON.parse(fs.readFileSync(DBF, 'utf8')) } catch { return {} }
}
const writeDb = (o) => {
  try {
    fs.mkdirSync(path.dirname(DBF), { recursive: true })
    fs.writeFileSync(DBF, JSON.stringify(o, null, 2))
  } catch (e) { console.log('[ampremium] gagal simpan db:', e.message) }
}

const getUser = (jid) => {
  const db = readDb()
  return db[jid] || null
}
const putUser = (jid, data) => {
  const db = readDb()
  db[jid] = { ...data, at: new Date().toISOString() }
  writeDb(db)
}

async function sendLink(email) {
  const c1 = { identifier: email, continueUri: 'http://localhost' }
  const c2 = {
    requestType: 6,
    email: email,
    androidInstallApp: true,
    canHandleCodeInApp: true,
    continueUrl: 'https://alightcreative.com?ui_sid=0366624874&ui_sd=0',
    iosBundleId: 'com.alightcreative.motion',
    androidPackageName: 'com.alightcreative.motion',
    androidMinimumVersion: '585',
    clientType: 'CLIENT_TYPE_ANDROID'
  }
  try {
    await axios.post(`${cfg.idt}/createAuthUri?key=${cfg.key}`, c1, { headers: sp(h1), timeout: 20000 })
    const r = await axios.post(`${cfg.idt}/getOobConfirmationCode?key=${cfg.key}`, c2, { headers: sp(h1), timeout: 20000 })
    return { ok: true, r: r.data }
  } catch (e) { return { ok: false, why: bad(e) } }
}

function extractCode(raw) {
  if (!raw) return null
  let s = String(raw).replace(/&amp;/g, '&')
  try { s = decodeURIComponent(s) } catch {}
  try {
    const u = new URL(s)
    let c = u.searchParams.get('oobCode')
    if (!c) {
      const n = u.searchParams.get('link') || u.searchParams.get('q') || u.searchParams.get('url')
      if (n) { try { c = new URL(n).searchParams.get('oobCode') } catch {} }
    }
    if (c) return c.replace(/[^a-zA-Z0-9_-]/g, '')
  } catch {}
  const m = s.match(/oobCode=([a-zA-Z0-9_-]+)/i)
  if (m) return m[1]
  const t = String(raw).trim()
  if (/^[a-zA-Z0-9_-]{10,}$/.test(t) && !t.includes('://')) return t
  return null
}

async function verifyAuth(email, raw) {
  const c = extractCode(raw)
  if (!c) return { ok: false, why: 'Kode/link tidak ditemukan. Paste link lengkap dari email atau kode oobCode.' }
  try {
    const a = await axios.post(`${cfg.idt}/emailLinkSignin?key=${cfg.key}`, {
      email: email, oobCode: c, clientType: 'CLIENT_TYPE_ANDROID'
    }, { headers: sp(h1), timeout: 20000 })
    let u = null
    try {
      const b = await axios.post(`${cfg.idt}/getAccountInfo?key=${cfg.key}`, { idToken: a.data.idToken }, { headers: sp(h1), timeout: 15000 })
      u = b.data?.users?.[0] || null
    } catch {}
    return {
      ok: true,
      email: email,
      id: a.data.idToken,
      ref: a.data.refreshToken,
      uid: a.data.localId,
      baru: !!a.data.isNewUser,
      user: u
    }
  } catch (e) { return { ok: false, why: bad(e) } }
}

async function activatePro(idToken) {
  const o = 'neo-' + crypto.randomBytes(6).toString('hex')
  const body = {
    data: {
      productId: 'am.full.sub.annual.19q4',
      token: 'mmgaobamlahbbeccfplmbkbb.AO-J1OzqG0or_GJJIx-ms8GrTm-jaglCRfhQSRPUZKpl2YspYS-oN7_94uv8RC5vQbvd_Ios2pPDStZ2n7F0hLE3FiOU7HS3R6Fquulv5xLXFECSv4ctElw',
      skuType: 'subs',
      orderId: o
    }
  }
  const h = {
    ...h2,
    authorization: 'Bearer ' + idToken,
    'firebase-instance-id-token': 'cSDnCyp3T-uwp07z3tL86T:APA91bFkmvvsHw5nnqa1SBFci-99DRsKClLiETdRrVcJjS5yBx1v_FbCb1d8WhBuea_zmwnYBktyTIzcRhN4b6uNOUur9wPc0gKXmJDoZic0LhNq5V2s0xI'
  }
  try {
    const r = await axios.post(cfg.vfy, body, { headers: sp(h), timeout: 25000 })
    return { ok: true, order: o, r: r.data }
  } catch (e) { return { ok: false, why: bad(e) } }
}

async function refreshToken(ref) {
  try {
    const r = await axios.post(`${cfg.stk}?key=${cfg.key}`, {
      grant_type: 'refresh_token',
      refresh_token: ref
    }, { timeout: 20000 })
    return { ok: true, id: r.data.id_token, ref: r.data.refresh_token }
  } catch (e) { return { ok: false, why: bad(e) } }
}

const HELP = `${B('AM PREMIUM')} — Alight Motion
Magic link login + aktivasi premium (tanpa password / Google).

${B('Perintah')}
• .ampremium kirim <email>
  Kirim magic link ke email

• .ampremium verif <email> <link/kode>
  Verifikasi link dari email + aktivasi premium
  (bisa reply pesan yang berisi link)

• .ampremium refresh
  Aktivasi ulang premium dari sesi tersimpan

• .ampremium sesi
  Lihat sesi Alight Motion milikmu

• .ampremium hapus
  Hapus sesi lokal

${B('Alur tipikal')}
1. .ampremium kirim email@gmail.com
2. Buka email → salin link magic
3. .ampremium verif email@gmail.com <paste link>
4. Selesai — premium aktif, sesi tersimpan

_Sumber: RynAmPrem by rynaqrtz_
_Disclaimer: tool riset independen, gunakan atas risiko sendiri._`

module.exports = {
  name: 'ampremium',
  alias: ['amprem', 'alightprem', 'amp'],
  category: 'tools',
  cmds: ['ampremium', 'amprem', 'alightprem', 'amp'],
  noLimit: true,
  desc: 'Alight Motion Premium via magic link (kirim link, verifikasi, aktivasi)',
  run: async ({ m, text, args, prefix, reply, command }) => {
    const jid = m.sender
    const sub = (args[0] || '').toLowerCase()
    const rest = args.slice(1).join(' ').trim()

    if (!sub || sub === 'help' || sub === 'bantuan' || sub === '?') {
      return reply(HELP.replace(/\.ampremium/g, prefix + command))
    }

    if (sub === 'kirim' || sub === 'send' || sub === 'link') {
      const email = (rest || args[1] || '').trim().toLowerCase()
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return reply(`${B('AM PREMIUM')}\nFormat: ${prefix}${command} kirim <email>\nContoh: ${prefix}${command} kirim kamu@gmail.com`)
      }
      await reply(`${B('AM PREMIUM')}\nMengirim magic link ke *${email}* ...`)
      const r = await sendLink(email)
      if (!r.ok) return reply(`${B('AM PREMIUM')}\nGagal kirim link:\n${r.why}`)
      const prev = getUser(jid) || {}
      putUser(jid, { ...prev, lastEmail: email, pro: prev.pro || false })
      return reply(`${B('AM PREMIUM')}\nMagic link terkirim ke *${email}*.\n\n1. Buka inbox (cek juga spam)\n2. Salin *seluruh link* dari email\n3. Jalankan:\n${prefix}${command} verif ${email} <paste link>\n\n_Bisa juga reply pesan berisi link lalu ketik_\n_${prefix}${command} verif ${email}_`)
    }

    if (sub === 'verif' || sub === 'verify' || sub === 'login' || sub === 'aktif') {
      let email = (args[1] || '').trim().toLowerCase()
      let linkRaw = args.slice(2).join(' ').trim()

      if (!email || !email.includes('@')) {
        const prev = getUser(jid)
        if (prev && prev.lastEmail) email = prev.lastEmail
      }

      if (!linkRaw && m.quoted) {
        linkRaw = String(m.quoted.text || m.quoted.caption || '').trim()
      }
      if (!linkRaw && rest) {
        if (email && rest.toLowerCase().startsWith(email)) {
          linkRaw = rest.slice(email.length).trim()
        } else if (!email) {
          linkRaw = rest
        } else {
          linkRaw = rest
        }
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return reply(`${B('AM PREMIUM')}\nFormat: ${prefix}${command} verif <email> <link/kode>\nAtau reply pesan berisi link lalu:\n${prefix}${command} verif <email>\n\nContoh:\n${prefix}${command} verif kamu@gmail.com https://...`)
      }
      if (!linkRaw) {
        return reply(`${B('AM PREMIUM')}\nLink/kode belum diisi.\nPaste link lengkap dari email setelah perintah, atau reply pesan yang berisi link.`)
      }

      await reply(`${B('AM PREMIUM')}\nMemverifikasi *${email}* ...`)
      const v = await verifyAuth(email, linkRaw)
      if (!v.ok) return reply(`${B('AM PREMIUM')}\nGagal verifikasi:\n${v.why}`)

      await reply(`${B('AM PREMIUM')}\nLogin berhasil (*${v.email}*).\nUser baru: ${v.baru ? 'Ya' : 'Tidak'}\nMengaktifkan premium ...`)
      const q = await activatePro(v.id)
      const proOk = q.ok
      putUser(jid, {
        email: v.email,
        id: v.id,
        ref: v.ref,
        uid: v.uid,
        pro: proOk,
        order: proOk ? q.order : null,
        lastEmail: v.email
      })

      if (proOk) {
        return reply(`${B('AM PREMIUM')}\nPremium *berhasil* diaktifkan.\nOrder: \`${q.order}\`\nEmail: ${v.email}\n\nSesi tersimpan. Pakai *${prefix}${command} refresh* nanti untuk aktivasi ulang.`)
      }
      return reply(`${B('AM PREMIUM')}\nLogin OK, tapi aktivasi premium gagal:\n${q.why}\n\nSesi tetap tersimpan. Coba *${prefix}${command} refresh* nanti.`)
    }

    if (sub === 'refresh' || sub === 'ulang' || sub === 're') {
      const s = getUser(jid)
      if (!s || !s.ref) {
        return reply(`${B('AM PREMIUM')}\nBelum ada sesi tersimpan.\nLakukan verifikasi dulu:\n${prefix}${command} verif <email> <link>`)
      }
      await reply(`${B('AM PREMIUM')}\nMemperbarui token untuk *${s.email || s.lastEmail || 'sesi'}* ...`)
      const r = await refreshToken(s.ref)
      if (!r.ok) {
        return reply(`${B('AM PREMIUM')}\nGagal refresh token:\n${r.why}\n\nSesi mungkin kedaluwarsa. Ulangi verifikasi.`)
      }
      const q = await activatePro(r.id)
      putUser(jid, {
        ...s,
        id: r.id,
        ref: r.ref,
        pro: q.ok,
        order: q.ok ? q.order : s.order
      })
      if (q.ok) {
        return reply(`${B('AM PREMIUM')}\nPremium *berhasil* diaktifkan ulang.\nOrder: \`${q.order}\`\nEmail: ${s.email || s.lastEmail}`)
      }
      return reply(`${B('AM PREMIUM')}\nRefresh token OK, tapi aktivasi premium gagal:\n${q.why}`)
    }

    if (sub === 'sesi' || sub === 'session' || sub === 'info') {
      const s = getUser(jid)
      if (!s) return reply(`${B('AM PREMIUM')}\nBelum ada sesi tersimpan untuk akunmu.`)
      const lines = [
        `${B('AM PREMIUM — SESI')}`,
        `Email   : ${s.email || s.lastEmail || '-'}`,
        `UID     : ${s.uid || '-'}`,
        `Premium : ${s.pro ? 'Ya ✓' : 'Belum / gagal'}`,
        s.order ? `Order   : ${s.order}` : null,
        s.at ? `Update  : ${s.at}` : null
      ].filter(Boolean)
      return reply(lines.join('\n'))
    }

    if (sub === 'hapus' || sub === 'del' || sub === 'delete' || sub === 'clear') {
      const db = readDb()
      if (!db[jid]) return reply(`${B('AM PREMIUM')}\nTidak ada sesi untuk dihapus.`)
      delete db[jid]
      writeDb(db)
      return reply(`${B('AM PREMIUM')}\nSesi lokal telah dihapus.`)
    }

    return reply(HELP.replace(/\.ampremium/g, prefix + command))
  }
}
