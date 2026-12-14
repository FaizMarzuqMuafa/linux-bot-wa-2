'use strict'

function norm(value) {
  return String(value ?? '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function compact(value) {
  return norm(value).replace(/ /g, '')
}

function splitAliases(answers) {
  const list = Array.isArray(answers) ? answers : [answers]
  return list
    .flatMap(item => String(item ?? '').split('/'))
    .map(item => item.trim())
    .filter(Boolean)
}

const NUM_WORDS = {
  nol: '0', satu: '1', dua: '2', tiga: '3', empat: '4', lima: '5',
  enam: '6', tujuh: '7', delapan: '8', sembilan: '9', sepuluh: '10'
}
// Kata sambung / pengisi yang tidak boleh dianggap jawaban sendiri.
const FILLER = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'itu', 'ini', 'ya', 'apa', 'kah', 'nih', 'deh', 'dong', 'sih',
  'the', 'of', 'an', 'si', 'sang', 'atau', 'adalah', 'untuk', 'pada', 'dengan', 'bukan', 'mungkin'
])

function canon(value) {
  return norm(value).split(' ').map(word => NUM_WORDS[word] || word).join(' ')
}

function isCorrect(input, answers, opts = {}) {
  const rawInput = String(input ?? '').trim()
  if (!rawInput) return false
  const inputNorm = norm(rawInput)
  const inputCanon = canon(rawInput)
  const inputCompact = inputNorm.replace(/ /g, '')
  const inputCanonCompact = inputCanon.replace(/ /g, '')
  const inputWords = inputCanon ? inputCanon.split(' ') : []
  const inputMeaningful = inputWords.filter(word => !FILLER.has(word))
  const lenient = !opts.strict
  for (const alias of splitAliases(answers)) {
    const aliasNorm = norm(alias)
    const aliasCompact = aliasNorm.replace(/ /g, '')
    if (!aliasCompact) {
      if (rawInput.toLowerCase() === String(alias).trim().toLowerCase()) return true
      continue
    }
    if (inputCompact && inputCompact === aliasCompact) return true
    const aliasCanon = canon(alias)
    const aliasCanonCompact = aliasCanon.replace(/ /g, '')
    // Huruf besar/kecil, spasi, tanda baca, dan angka vs kata ("3" = "tiga") dianggap sama.
    if (inputCanonCompact && inputCanonCompact === aliasCanonCompact) return true
    const canContain = aliasCompact.length >= 2 || /^\d+$/.test(aliasCompact)
    if (!opts.exact && canContain && inputNorm && inputNorm.length <= 120 && ` ${inputNorm} `.includes(` ${aliasNorm} `)) return true
    if (!lenient || /^\d+$/.test(aliasCanonCompact)) continue

    const aliasWords = aliasCanon.split(' ')
    // Jawaban singkat: kata-kata yang diketik semuanya bagian dari jawaban (mis. "soekarno" untuk "Ir. Soekarno").
    // Dilewati untuk game yang minta jawaban persis (bendera) karena nama bisa mirip (Sudan / Sudan Selatan).
    if (!opts.exact && inputMeaningful.length && inputCanonCompact.length >= 3 && aliasWords.length > 1) {
      const allInside = inputMeaningful.every(word => aliasWords.includes(word))
      if (allInside) {
        const coverage = inputMeaningful.join('').length / aliasCanonCompact.length
        const longest = aliasWords.filter(word => !FILLER.has(word)).sort((a, b) => b.length - a.length)[0] || ''
        if (coverage >= 0.5 || (longest.length >= 5 && inputMeaningful.includes(longest))) return true
      }
    }
  }
  return false
}

const TOP = '╭──'
const SIDE = '│'
const MID = '├─'
const END = '╰─'

function bar(done, total, size = 10) {
  const t = Math.max(1, Number(total) || 1)
  const d = Math.max(0, Math.min(t, Number(done) || 0))
  const filled = Math.round((d / t) * size)
  return '▰'.repeat(filled) + '▱'.repeat(size - filled)
}

function card({ emoji = '🎮', title = 'GAME', body = [], foot = [], tail = '' } = {}) {
  const lines = [`${TOP}「 ${emoji} *${title}* 」`, SIDE]
  for (const line of body) {
    if (line === null || line === undefined || line === false) continue
    const parts = String(line).split('\n')
    for (const part of parts) lines.push(part === '' ? SIDE : `${SIDE} ${part}`)
  }
  const footLines = foot.filter(Boolean)
  if (footLines.length) {
    lines.push(SIDE)
    footLines.forEach(line => lines.push(`${MID} ${line}`))
  }
  lines.push(tail ? `${END} ${tail}` : `${END}──────────`)
  return lines.join('\n')
}

function money(n) {
  return Number(n || 0).toLocaleString('id-ID')
}

function hintText(answer, level = 0) {
  const text = String(answer ?? '')
  const chars = Array.from(text)
  const letters = chars.filter(c => /[\p{L}\p{N}]/u.test(c)).length
  let seen = 0
  const shown = chars.map(c => {
    if (!/[\p{L}\p{N}]/u.test(c)) return c === ' ' ? '  ' : c
    seen++
    const first = seen === 1
    if (level >= 3 && seen % 2 === 1) return c.toUpperCase()
    if (level >= 2 && (first || /[aiueo]/i.test(c))) return c.toUpperCase()
    if (level >= 1 && first) return c.toUpperCase()
    return '_'
  })
  return { text: shown.join(' '), letters }
}

function slots(answer) {
  return Array.from(String(answer ?? '')).map(c => (/[\p{L}\p{N}]/u.test(c) ? '▢' : c === ' ' ? ' ' : c)).join('')
}

function medal(index) {
  return ['🥇', '🥈', '🥉'][index] || `${index + 1}.`
}

// Tampilan tebak-tebakan: tanpa garis/kotak, hanya judul, isi, info, dan petunjuk balasan.
function tebakCard({ emoji = '🎮', title = 'TEBAK', body = [], foot = [], tail = '' } = {}) {
  const lines = [`${emoji} *${title}*`, '']
  for (const line of body) {
    if (line === null || line === undefined || line === false) continue
    for (const part of String(line).split('\n')) lines.push(part)
  }
  const footLines = foot.filter(Boolean)
  if (footLines.length || tail) lines.push('')
  for (const line of footLines) lines.push(line)
  if (tail) lines.push(tail)
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  return lines.join('\n')
}

const MAX_CHANCES = 3
const MAX_HINTS = 3
const isLetter = c => /[\p{L}\p{N}]/u.test(c)

function answerWords(answer) {
  return String(answer ?? '').trim().split(/\s+/).filter(Boolean)
}

function countLetters(answer) {
  return Array.from(String(answer ?? '')).filter(isLetter).length
}

function letterOrder(length) {
  const order = []
  const add = i => { if (i >= 0 && i < length && !order.includes(i)) order.push(i) }
  add(0); add(length - 1); add(Math.floor(length / 2)); add(Math.floor(length / 4)); add(Math.floor((length * 3) / 4))
  for (let i = 0; i < length; i += 1) add(i)
  return order
}

function hintView(answer, { level = 0, start = 'blank', maxHints = MAX_HINTS } = {}) {
  const words = answerWords(answer)
  const letters = countLetters(answer)
  const multi = words.length > 1
  const startRevealed = start === 'first' ? 1 : 0
  const singleCap = Math.max(0, letters - 1 - startRevealed)
  const max = multi ? Math.min(maxHints, words.length - 1) : Math.min(maxHints, singleCap)
  const lv = Math.max(0, Math.min(max, Number(level) || 0))

  const shown = words.map((word, wi) => {
    const chars = Array.from(word)
    const letterIdx = chars.map((c, i) => (isLetter(c) ? i : -1)).filter(i => i >= 0)
    let open = new Set()
    if (multi) {
      if (wi < lv) open = new Set(letterIdx)
      else if (start === 'first' && letterIdx.length) open.add(letterIdx[0])
    } else {
      const order = letterOrder(letterIdx.length)
      const count = Math.min(Math.max(0, letterIdx.length - 1), startRevealed + lv)
      for (const pos of order.slice(0, count)) open.add(letterIdx[pos])
    }
    return chars.map((c, i) => (isLetter(c) ? (open.has(i) ? c.toUpperCase() : '_') : c)).join(' ')
  })

  if (letters > 1 && shown.length && !shown.some(w => w.includes('_'))) {
    const last = Array.from(words[words.length - 1])
    shown[shown.length - 1] = last.map(c => (isLetter(c) ? '_' : c)).join(' ')
  }
  return {
    text: shown.join('    '),
    letters,
    level: lv,
    max,
    exhausted: lv >= max,
    words: words.length
  }
}

function lives(left, max = MAX_CHANCES) {
  const l = Math.max(0, Math.min(max, left))
  return '❤️'.repeat(l) + '🖤'.repeat(max - l)
}

function looksLikeAttempt(text, answer) {
  const t = String(text ?? '').trim()
  if (!t || t.length > 80) return false
  if (/https?:\/\/|www\./i.test(t)) return false
  if (/^[.!#/$][a-z]/i.test(t)) return false
  const compactText = t.toLowerCase().replace(/\s+/g, '')
  if (/^(w+k+)+w*$|^(ha)+h*$|^(he)+h*$|^(xi)+x*$|^lo+l+$|^a{2,}$|^o{2,}$/.test(compactText)) return false
  const limit = Math.max(5, answerWords(answer).length + 3)
  return t.split(/\s+/).length <= limit
}

function registerWrong(room, jid, max = MAX_CHANCES) {
  room.chances = room.chances && typeof room.chances === 'object' ? room.chances : {}
  const used = (Number(room.chances[jid]) || 0) + 1
  room.chances[jid] = used
  return { used, left: Math.max(0, max - used), out: used >= max }
}

function chancesLeft(room, jid, max = MAX_CHANCES) {
  const used = Number(room?.chances?.[jid]) || 0
  return Math.max(0, max - used)
}

function wrongCard({ mention, left, max = MAX_CHANCES, prefix = '.', canHint = true }) {
  const body = [`👤 ${mention}`]
  // Tanpa batas kesempatan: baris hati hanya tampil kalau pemanggil masih mengirim `left`.
  if (Number.isFinite(left) && Number.isFinite(max)) body.push(`🎯 Kesempatan: ${lives(left, max)} (${left}/${max})`)
  return tebakCard({
    emoji: '❌', title: 'JAWABAN SALAH',
    body,
    foot: [canHint ? `💡 ${prefix}petunjuk · 🏳️ ${prefix}nyerah` : `🏳️ ${prefix}nyerah`],
    tail: '✍️ Coba lagi!'
  })
}

function outOfChancesCard({ mention, max = MAX_CHANCES, solo = false }) {
  return tebakCard({
    emoji: '🚫', title: 'KESEMPATAN HABIS',
    body: [`👤 ${mention}`, `${lives(0, max)} Kamu sudah salah ${max}x di soal ini.`],
    tail: solo ? '🏁 Soal berakhir' : '👀 Biarkan pemain lain yang menjawab'
  })
}

module.exports = {
  norm, compact, splitAliases, isCorrect,
  card, bar, money, hintText, slots, medal,
  tebakCard, hintView, answerWords, countLetters, lives, looksLikeAttempt,
  registerWrong, chancesLeft, wrongCard, outOfChancesCard,
  MAX_CHANCES, MAX_HINTS,
  TOP, SIDE, MID, END
}
