// Penyelesai mention terpusat untuk semua pesan keluar bot.
//
// Masalah yang diperbaiki: di grup/chat berbasis LID, m.sender berbentuk "16263712828@lid".
// Banyak fitur menulis "@16263712828" di teks lalu mengirim mention "16263712828@s.whatsapp.net",
// sehingga WhatsApp menampilkan "@+16263712828" (angka acak, bukan nama user).
//
// Dipasang sekali di conn.sendMessage, jadi berlaku untuk SEMUA mention bot (reply, tag, game, welcome, dst):
//   1. Kumpulkan semua JID mention + token "@angka" di teks/caption.
//   2. Petakan LID -> nomor asli (metadata grup, lidMapping Baileys, pasangan yang pernah dilihat).
//   3. Nomor asli ketemu       -> mention memakai nomor asli dan token di teks ikut diganti (klien WA menampilkan nama).
//   4. Nomor asli belum ketemu -> token diganti "@NamaUser" (pushName). JID tetap ikut di daftar mention
//      supaya user tetap dapat notifikasi. Angka LID tidak pernah ditampilkan ke user.

const TOKEN_RE = /@(\d{5,20})(?!\d)/g
const LID_SERVER = /@lid$/i
const PN_SERVER = /@(?:s\.whatsapp\.net|c\.us)$/i
const FALLBACK_NAME = 'Pengguna'
const META_TIMEOUT_MS = 2500
const CACHE_MAX = 4000

const looksLikeNumber = value => /^\+?[\d\s().-]{5,}$/.test(String(value || '').trim())
const cleanJid = value => String(value || '').trim().replace(/:\d+(?=@)/, '')
const digitsOf = value => String(value || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const isPlainObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value) && !Buffer.isBuffer(value)

function cleanName(value) {
  const name = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!name || looksLikeNumber(name)) return ''
  return name.slice(0, 40)
}

function boundedSet(map, key, value) {
  if (!key) return
  if (!map.has(key) && map.size >= CACHE_MAX) map.delete(map.keys().next().value)
  map.set(key, value)
}

function stateOf(conn) {
  if (!conn.__xeryuuMentionState) {
    Object.defineProperty(conn, '__xeryuuMentionState', {
      value: { lidToPn: new Map(), pnToLid: new Map(), names: new Map(), notLid: new Map() },
      configurable: true
    })
  }
  return conn.__xeryuuMentionState
}

function rememberPair(state, a, b) {
  const x = cleanJid(a)
  const y = cleanJid(b)
  if (!x || !y) return
  const lid = LID_SERVER.test(x) ? x : (LID_SERVER.test(y) ? y : '')
  const pn = PN_SERVER.test(x) ? x : (PN_SERVER.test(y) ? y : '')
  if (!lid || !pn) return
  boundedSet(state.lidToPn, digitsOf(lid), pn)
  boundedSet(state.pnToLid, digitsOf(pn), lid)
}

function rememberName(state, name, ...jids) {
  const clean = cleanName(name)
  if (!clean) return
  for (const jid of jids) boundedSet(state.names, digitsOf(jid), clean)
}

const participantIds = participant => [participant?.id, participant?.jid, participant?.lid, participant?.phoneNumber, participant?.pn]
  .filter(value => typeof value === 'string' && value)
  .map(cleanJid)

const participantName = participant => cleanName(participant?.name || participant?.notify || participant?.pushName || participant?.verifiedName || '')

async function getParticipants(conn, chat) {
  if (!String(chat || '').endsWith('@g.us')) return []
  const cached = conn.__xeryuuGroupMetadataCache?.get(chat)?.data
  if (Array.isArray(cached?.participants) && cached.participants.length) return cached.participants
  if (typeof conn.groupMetadata !== 'function') return []
  let timer
  try {
    const metadata = await Promise.race([
      conn.groupMetadata(chat),
      new Promise((unused, reject) => { timer = setTimeout(() => reject(new Error('timeout')), META_TIMEOUT_MS) })
    ])
    return Array.isArray(metadata?.participants) ? metadata.participants : []
  } catch {
    return Array.isArray(cached?.participants) ? cached.participants : []
  } finally {
    clearTimeout(timer)
  }
}

async function mapLidToPn(conn, lid) {
  for (const owner of [conn?.signalRepository?.lidMapping, conn?.lidMapping, conn]) {
    const fn = owner?.getPNForLID
    if (typeof fn !== 'function') continue
    try {
      const result = await fn.call(owner, lid)
      const value = typeof result === 'string' ? result : (result?.jid || result?.phoneNumber || result?.pn || '')
      const pn = cleanJid(value)
      if (pn && PN_SERVER.test(pn) && digitsOf(pn)) return pn
    } catch {}
  }
  return ''
}

function storedName(conn, state, ...jids) {
  for (const jid of jids) {
    const hit = state.names.get(digitsOf(jid))
    if (hit) return hit
  }
  for (const jid of jids) {
    if (!jid) continue
    const contact = conn?.store?.contacts?.[jid] || global.store?.contacts?.[jid]
    const name = cleanName(contact?.name || contact?.notify || contact?.verifiedName || contact?.pushName)
    if (name) return name
  }
  return ''
}

/**
 * Menyelesaikan satu identitas (JID atau angka mentah) menjadi { pn, lid, name, known }.
 * known=false berarti angka mentah itu tidak dikenali sebagai anggota/LID manapun (jangan diubah).
 */
async function resolveIdentity(conn, raw, participants) {
  const state = stateOf(conn)
  const input = cleanJid(raw)
  const digits = digitsOf(input)
  const bare = !input.includes('@')
  let pn = ''
  let lid = ''
  let name = ''
  let known = false

  const participant = participants.find(p => participantIds(p).some(id => digitsOf(id) === digits))
  if (participant) {
    known = true
    const ids = participantIds(participant)
    lid = ids.find(id => LID_SERVER.test(id)) || ''
    pn = ids.find(id => PN_SERVER.test(id)) || ''
    name = participantName(participant)
  } else if (LID_SERVER.test(input)) {
    known = true
    lid = input
  } else {
    // PN-server / angka mentah tanpa peserta cocok: cek apakah sebenarnya LID yang salah dianggap nomor.
    const learnedPn = state.lidToPn.get(digits)
    if (learnedPn) {
      known = true
      lid = `${digits}@lid`
      pn = learnedPn
    } else if (!state.notLid.has(digits)) {
      const mapped = await mapLidToPn(conn, `${digits}@lid`)
      if (mapped) {
        known = true
        lid = `${digits}@lid`
        pn = mapped
      } else {
        boundedSet(state.notLid, digits, true)
      }
    }
    if (!known && !bare && PN_SERVER.test(input)) { known = true; pn = input }
    if (!known && bare && state.pnToLid.has(digits)) { known = true; pn = `${digits}@s.whatsapp.net`; lid = state.pnToLid.get(digits) }
  }

  if (!pn && lid) pn = state.lidToPn.get(digitsOf(lid)) || ''
  if (!pn && lid) pn = await mapLidToPn(conn, lid)
  if (pn && lid) rememberPair(state, lid, pn)

  if (!name) name = storedName(conn, state, pn, lid, input)
  if (!name && pn && typeof conn.getName === 'function') {
    try { name = cleanName(await conn.getName(pn)) } catch {}
  }
  if (name) rememberName(state, name, pn, lid, input)
  return { digits, pn, lid, name, known }
}

/**
 * Menulis ulang satu isi pesan. Mengembalikan objek baru (objek asli tidak diubah),
 * atau objek yang sama bila tidak ada mention yang perlu diperbaiki.
 */
export async function resolveMentionsInContent(conn, chat, content) {
  if (!isPlainObject(content)) return content
  const textKeys = ['text', 'caption'].filter(key => typeof content[key] === 'string' && content[key])
  const listKeys = []
  if (Array.isArray(content.mentions)) listKeys.push('mentions')
  if (Array.isArray(content.contextInfo?.mentionedJid)) listKeys.push('mentionedJid')

  const tokenDigits = new Set()
  for (const key of textKeys) for (const match of content[key].matchAll(TOKEN_RE)) tokenDigits.add(match[1])
  const jidList = [
    ...(listKeys.includes('mentions') ? content.mentions : []),
    ...(listKeys.includes('mentionedJid') ? content.contextInfo.mentionedJid : [])
  ].filter(jid => typeof jid === 'string' && jid).map(cleanJid)
  if (!tokenDigits.size && !jidList.length) return content

  const participants = await getParticipants(conn, chat)
  const targets = new Map() // digits -> { raw, hadJid }
  for (const jid of jidList) if (digitsOf(jid) && !targets.has(digitsOf(jid))) targets.set(digitsOf(jid), { raw: jid, hadJid: true })
  for (const digits of tokenDigits) if (!targets.has(digits)) targets.set(digits, { raw: digits, hadJid: false })

  const newToken = new Map() // digits lama -> teks pengganti
  const newJid = new Map()   // digits lama -> JID mention akhir
  for (const [digits, { raw, hadJid }] of targets) {
    const info = await resolveIdentity(conn, raw, participants)
    if (!info.known) continue
    if (info.pn) {
      if (digitsOf(info.pn) !== digits) {
        newToken.set(digits, `@${digitsOf(info.pn)}`)
        newJid.set(digits, info.pn)
      }
    } else if (info.lid) {
      newToken.set(digits, `@${info.name || FALLBACK_NAME}`)
      newJid.set(digits, info.lid)
    }
  }
  if (!newJid.size) return content

  const next = { ...content }
  for (const key of textKeys) next[key] = content[key].replace(TOKEN_RE, (whole, digits) => newToken.get(digits) ?? whole)

  const rewrite = list => {
    const out = []
    const seen = new Set()
    for (const jid of [...list, ...newJid.values()]) {
      if (typeof jid !== 'string' || !jid) continue
      const mapped = newJid.get(digitsOf(jid)) || jid
      const key = cleanJid(mapped)
      if (seen.has(key)) continue
      seen.add(key)
      out.push(mapped)
    }
    return out
  }
  if (listKeys.includes('mentions')) next.mentions = rewrite(content.mentions)
  if (listKeys.includes('mentionedJid')) next.contextInfo = { ...content.contextInfo, mentionedJid: rewrite(content.contextInfo.mentionedJid) }
  if (!listKeys.length && textKeys.length) next.mentions = [...new Set(newJid.values())]
  return next
}

/** Catat pasangan LID<->nomor dan pushName dari pesan masuk supaya mention berikutnya akurat. */
export function catatIdentitasPesan(conn, msg) {
  if (!conn || !msg) return
  const state = stateOf(conn)
  const key = msg.key || {}
  rememberPair(state, key.participant, key.participantAlt)
  rememberPair(state, key.remoteJid, key.remoteJidAlt)
  rememberPair(state, msg.participant, msg.participantAlt)
  if (msg.pushName && !key.fromMe) {
    rememberName(state, msg.pushName, key.participant, key.participantAlt, msg.participant, msg.participantAlt, key.remoteJid, key.remoteJidAlt)
  }
}

/** Dipasang sekali per koneksi (aman dipanggil berulang). */
export function pasangPenyelesaiMention(conn) {
  if (!conn || typeof conn.sendMessage !== 'function' || conn.__xeryuuMentionResolverPasang) return conn
  Object.defineProperty(conn, '__xeryuuMentionResolverPasang', { value: true, configurable: true })
  const state = stateOf(conn)

  try {
    conn.ev?.on?.('messages.upsert', ({ messages } = {}) => { for (const msg of messages || []) catatIdentitasPesan(conn, msg) })
    const learnContacts = list => {
      for (const contact of list || []) {
        rememberPair(state, contact?.id, contact?.lid || contact?.phoneNumber)
        rememberName(state, contact?.name || contact?.notify || contact?.verifiedName, contact?.id, contact?.lid, contact?.phoneNumber)
      }
    }
    conn.ev?.on?.('contacts.upsert', learnContacts)
    conn.ev?.on?.('contacts.update', learnContacts)
    conn.ev?.on?.('lid-mapping.update', mapping => {
      for (const item of (Array.isArray(mapping) ? mapping : [mapping])) rememberPair(state, item?.lid, item?.pn || item?.jid)
    })
  } catch (error) {
    console.warn('[MENTION] listener tidak terpasang:', error?.message || error)
  }

  const original = conn.sendMessage.bind(conn)
  conn.sendMessage = async (chat, content, ...rest) => {
    let outgoing = content
    try {
      outgoing = await resolveMentionsInContent(conn, chat, content)
    } catch (error) {
      console.warn('[MENTION] gagal memperbaiki mention, pesan dikirim apa adanya:', error?.message || error)
    }
    return original(chat, outgoing, ...rest)
  }
  return conn
}

/** Helper untuk plugin yang butuh nomor asli dari JID apa pun (mis. wastalk). */
export async function resolveToPhoneJid(conn, chat, jid) {
  const participants = await getParticipants(conn, chat)
  const info = await resolveIdentity(conn, jid, participants)
  return { pn: info.pn, lid: info.lid, name: info.name, known: info.known }
}

export default { pasangPenyelesaiMention, resolveMentionsInContent, resolveToPhoneJid, catatIdentitasPesan }
