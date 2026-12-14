import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const BANNED_FILE = path.join(ROOT, 'library', 'database', 'banned.json')

export function normalizeJid(value) {
  let raw = String(value ?? '').trim().replace(/^@/, '')
  if (!raw) return ''
  if (!raw.includes('@')) {
    const digits = raw.replace(/\D/g, '')
    return digits.length >= 5 && digits.length <= 20 ? `${digits}@s.whatsapp.net` : ''
  }
  return raw.replace(/:\d+(?=@)/, '').toLowerCase()
}

function pnDigits(value) {
  const jid = normalizeJid(value)
  if (!jid) return ''
  const domain = jid.slice(jid.lastIndexOf('@') + 1)
  if (domain !== 's.whatsapp.net' && domain !== 'c.us') return ''
  const digits = jid.slice(0, jid.lastIndexOf('@')).replace(/\D/g, '')
  return digits.length >= 5 && digits.length <= 20 ? digits : ''
}

function sameIdentity(left, right) {
  const a = normalizeJid(left)
  const b = normalizeJid(right)
  if (!a || !b) return false
  if (a === b) return true
  const aDigits = pnDigits(a)
  const bDigits = pnDigits(b)
  return Boolean(aDigits && bDigits && aDigits === bDigits)
}

function valuesFromRecord(record) {
  if (typeof record === 'string' || typeof record === 'number') return [String(record)]
  if (!record || typeof record !== 'object' || Array.isArray(record)) return []
  const values = []
  for (const key of ['jid', 'id', 'userJid', 'sender', 'phoneNumber', 'number', 'pn', 'lid']) {
    if (record[key] != null) values.push(String(record[key]))
  }
  if (Array.isArray(record.aliases)) values.push(...record.aliases.map(String))
  return values
}

function normalizeCandidates(value) {
  const values = Array.isArray(value)
    ? value.flatMap(item => (item && typeof item === 'object' && !Array.isArray(item)) ? valuesFromRecord(item) : [item])
    : (value && typeof value === 'object' && !Array.isArray(value))
      ? valuesFromRecord(value)
      : [value]
  return [...new Set(values.map(normalizeJid).filter(Boolean))]
}

function normalizeRecordInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    const jid = normalizeJid(value)
    return jid ? { legacyValue: jid, candidates: [jid] } : null
  }

  const candidates = normalizeCandidates(value)
  if (!candidates.length) return null
  const primary = normalizeJid(value.jid || value.id || value.userJid || candidates[0]) || candidates[0]
  const record = {
    jid: primary,
    aliases: candidates.filter(candidate => candidate !== primary)
  }
  for (const key of ['bannedAt', 'bannedBy', 'reason', 'source']) {
    if (value[key] != null) record[key] = value[key]
  }
  return { record, candidates }
}

export function readBannedRecords(file = BANNED_FILE) {
  let raw
  try {
    raw = fs.readFileSync(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return []
    throw error
  }
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new TypeError('Format banned.json harus berupa array.')
  return parsed
}

export function saveBannedRecords(records, file = BANNED_FILE) {
  if (!Array.isArray(records)) throw new TypeError('Daftar banned harus berupa array.')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`
  try {
    fs.writeFileSync(temp, JSON.stringify(records, null, 2), { encoding: 'utf8', mode: 0o600 })
    fs.renameSync(temp, file)
    return true
  } catch (error) {
    try { fs.rmSync(temp, { force: true }) } catch {}
    throw error
  }
}

export function isBannedIdentity(candidates, records = readBannedRecords()) {
  const candidateList = normalizeCandidates(candidates)
  if (!candidateList.length || !Array.isArray(records)) return false
  return records.some(record => valuesFromRecord(record).some(bannedId =>
    candidateList.some(candidate => sameIdentity(bannedId, candidate))
  ))
}

export function addBannedUser(value, file = BANNED_FILE) {
  const normalized = normalizeRecordInput(value)
  if (!normalized) return false
  const records = readBannedRecords(file)
  if (isBannedIdentity(normalized.candidates, records)) return false
  records.push(normalized.legacyValue || normalized.record)
  saveBannedRecords(records, file)
  return true
}

export function removeBannedUser(value, file = BANNED_FILE) {
  const candidates = normalizeCandidates(value)
  if (!candidates.length) return false
  const records = readBannedRecords(file)
  const next = records.filter(record => !valuesFromRecord(record).some(existing =>
    candidates.some(candidate => sameIdentity(existing, candidate))
  ))
  if (next.length === records.length) return false
  saveBannedRecords(next, file)
  return true
}

function participantIds(participant) {
  if (!participant || typeof participant !== 'object') return []
  return [participant.id, participant.jid, participant.lid, participant.phoneNumber, participant.pn]
    .filter(Boolean)
    .map(normalizeJid)
    .filter(Boolean)
}

function addCandidate(list, value) {
  const normalized = normalizeJid(value)
  if (normalized && !list.includes(normalized)) list.push(normalized)
}

async function resolveLidToPn(conn, lid) {
  const sources = [
    [conn?.signalRepository?.lidMapping, conn?.signalRepository?.lidMapping?.getPNForLID],
    [conn?.lidMapping, conn?.lidMapping?.getPNForLID],
    [conn, conn?.getPNForLID]
  ].filter(([, fn]) => typeof fn === 'function')
  for (const [owner, mapper] of sources) {
    try {
      const result = await mapper.call(owner, lid)
      const value = typeof result === 'string'
        ? result
        : (result?.jid || result?.phoneNumber || result?.pn || '')
      const mapped = normalizeJid(value)
      if (mapped && pnDigits(mapped)) return mapped
    } catch {}
  }
  return ''
}

export async function collectWhatsAppIdentityCandidates({ conn, message, serialized } = {}) {
  const key = message?.key || serialized?.key || {}
  const isGroup = String(key.remoteJid || serialized?.chat || '').endsWith('@g.us')
  const candidates = []
  for (const value of [
    serialized?.sender,
    serialized?.participant,
    key.participant,
    key.participantAlt,
    message?.participant,
    message?.participantAlt,
    serialized?.key?.participant,
    serialized?.key?.participantAlt,
    ...(!isGroup ? [key.remoteJid, key.remoteJidAlt, serialized?.chat] : [])
  ]) addCandidate(candidates, value)

  const participants = Array.isArray(serialized?.metadata?.participants)
    ? serialized.metadata.participants
    : (Array.isArray(message?.metadata?.participants) ? message.metadata.participants : [])
  if (participants.length && candidates.length) {
    for (const participant of participants) {
      const ids = participantIds(participant)
      if (ids.some(id => candidates.some(candidate => sameIdentity(id, candidate)))) {
        for (const id of ids) addCandidate(candidates, id)
      }
    }
  }

  for (const candidate of [...candidates]) {
    if (!candidate.endsWith('@lid')) continue
    const mapped = await resolveLidToPn(conn, candidate)
    if (mapped) addCandidate(candidates, mapped)
  }
  return candidates
}

export async function isWhatsAppUserBanned({ conn, message, serialized, file = BANNED_FILE } = {}) {
  const records = readBannedRecords(file)
  if (!records.length) return false
  const candidates = await collectWhatsAppIdentityCandidates({ conn, message, serialized })
  return isBannedIdentity(candidates, records)
}

export default {
  BANNED_FILE,
  normalizeJid,
  readBannedRecords,
  saveBannedRecords,
  isBannedIdentity,
  addBannedUser,
  removeBannedUser,
  collectWhatsAppIdentityCandidates,
  isWhatsAppUserBanned
}
