const BOLD_A = 0x1D5D4

function spacedBold(text) {
  return String(text || '').split(/\s+-\s+/).map(part =>
    Array.from(part.trim().toUpperCase()).map(ch => {
      const c = ch.charCodeAt(0)
      return c >= 65 && c <= 90 ? String.fromCodePoint(BOLD_A + c - 65) : ch
    }).join(' ')
  ).join('  -  ')
}

const has = (v) => v !== undefined && v !== null && v !== '' && !(typeof v === 'number' && !Number.isFinite(v))
const clean = (v, max = 500) => {
  const t = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}
const fmtNum = (v) => (has(v) && Number.isFinite(Number(v))) ? Number(v).toLocaleString('id-ID') : '-'

function headingFor(mode) {
  return mode === 'audio' ? 'TIKTOK - AUDIO' : mode === 'image' ? 'TIKTOK - PHOTO' : 'TIKTOK - DOWNLOADER'
}

function caption(meta = {}, mode = 'video') {
  const name = clean(meta.author, 100)
  const uid = clean(meta.username, 60).replace(/^@/, '')
  let authorLine = '-'
  if (name && uid && name.toLowerCase() !== uid.toLowerCase()) authorLine = `*${name}* (${uid})`
  else if (name || uid) authorLine = `*${name || uid}*`

  const music = [clean(meta.musicTitle, 120), clean(meta.musicAuthor, 80)].filter(Boolean).join(' - ') || '-'
  const sec = Math.round(Number(meta.duration) || 0)

  let uploaded = '-'
  const ts = Number(meta.createdAt) || 0
  if (ts > 0) {
    try {
      const d = new Date(ts < 1e11 ? ts * 1000 : ts), tz = 'Asia/Jakarta'
      const dp = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d)
      const tp = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(d).replace(/\u202f/g, ' ')
      uploaded = `${dp} at ${tp}`
    } catch {}
  }

  const lines = [
    `🎵 *${spacedBold(headingFor(mode))}*`,
    '',
    `- Author: ${authorLine}`,
    `- Caption: ${clean(meta.title, 500) || '-'}`,
    `- Music: ${music}`,
    `- Duration: ${sec > 0 ? sec + ' Seconds' : '-'}`,
    `- Uploaded: ${uploaded}`,
    `- Region: ${clean(meta.region, 10) || '-'}`,
  ]
  const st = meta.stats || {}
  if ([st.views, st.likes, st.comments, st.shares, st.downloads].some(has)) {
    lines.push(
      '', '*Statistik Video:*',
      `- Views: *${fmtNum(st.views)}*`,
      `- Likes: *${fmtNum(st.likes)}*`,
      `- Comments: *${fmtNum(st.comments)}*`,
      `- Shares: *${fmtNum(st.shares)}*`,
      `- Downloads: *${fmtNum(st.downloads)}*`
    )
  }
  if (mode === 'image' && meta.count) lines.push('', `- Foto: ${meta.count}`)
  return lines.join('\n')
}

module.exports = { caption, spacedBold }
