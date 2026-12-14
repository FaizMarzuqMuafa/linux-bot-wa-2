export const getMedia = async (conn, m, allowedTypes) => {
  let q = m.quoted ? m.quoted : m
  let type = q.mtype

  if (!allowedTypes.includes(type)) return null

  let buffer = await q.download?.()
  if (!buffer) throw new Error('Buffer media kosong')

  return {
    type: type,
    buffer: buffer,
    info: {
      mimetype: q.mimetype || '',
      ptt: q.ptt || false
    }
  }
}

export const getQuotedText = (m) => {
  if (!m.quoted) return null
  return m.quoted.text || m.quoted.caption || m.quoted.description || null
}
