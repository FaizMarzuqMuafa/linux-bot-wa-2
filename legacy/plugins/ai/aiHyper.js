import { askRinTextAI } from '../../../library/rinAiClient.js';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'openai/gpt-oss-120b'

async function askGroq(prompt) {
  const apiKey = String(process.env.GROQ_API_KEY || globalThis.groqApiKey || '').trim()
  if (!apiKey) return ''
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 45000)
  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: 'Jawab dengan jelas dan natural dalam Bahasa Indonesia bila sesuai.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_completion_tokens: 2048
      }),
      signal: controller.signal
    })
    const raw = await response.text()
    let payload
    try { payload = JSON.parse(raw) } catch { throw new Error(`Groq mengembalikan data bukan JSON (HTTP ${response.status}).`) }
    if (!response.ok) throw new Error(payload?.error?.message || `Groq gagal (HTTP ${response.status}).`)
    const answer = String(payload?.choices?.[0]?.message?.content || '').trim()
    if (!answer) throw new Error('Respons Groq kosong.')
    return answer
  } finally { clearTimeout(timer) }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim()
  if (!prompt) return m.reply(`Contoh: ${usedPrefix + command} Halo`)
  await m.react('⏳')
  try {
    try {
      const answer = await askGroq(prompt)
      if (answer) {
        await conn.sendMessage(m.chat, { text: answer }, { quoted: m })
        await m.react('✨')
        return
      }
    } catch (error) {
      console.warn('[AIHYPER] Groq gagal, mencoba Rin API lalu FAA:', error?.message || error)
    }

    try {
      const rinAnswer = await askRinTextAI(prompt, {
        providerName: 'aihyper',
        systemPrompt: 'Jawab dengan jelas dan natural dalam Bahasa Indonesia bila sesuai.',
        timeoutMs: 25000
      })
      if (rinAnswer) {
        await conn.sendMessage(m.chat, { text: rinAnswer }, { quoted: m })
        await m.react('✨')
        return
      }
    } catch (rinError) {
      console.warn('[AIHYPER] Rin API gagal, mencoba FAA:', rinError?.message || rinError)
    }

    const base = String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')
    const response = await fetch(`${base}/faa/ai-hyper?text=${encodeURIComponent(prompt)}`, {
      headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(45000)
    })
    const raw = await response.text()
    let payload
    try { payload = JSON.parse(raw) } catch { throw new Error(`FAA mengembalikan data bukan JSON (HTTP ${response.status}).`) }
    if (!response.ok || payload?.status === false) throw new Error(payload?.message || payload?.error || `FAA gagal (HTTP ${response.status}).`)
    const answer = String(payload?.result ?? payload?.data?.result ?? payload?.data ?? payload?.response ?? '').trim()
    if (!answer) throw new Error('API AI tidak mengembalikan jawaban.')
    await conn.sendMessage(m.chat, { text: answer }, { quoted: m })
    await m.react('✨')
  } catch (error) {
    console.error('[AIHYPER ERROR]', error?.stack || error)
    await m.react('❌')
    await m.reply(`❌ AI Hyper gagal dari semua provider: ${String(error?.message || error).slice(0, 240)}`)
  }
}
handler.help = ['aihyper <text>']
handler.tags = ['ai']
handler.command = /^aihyper$/i
handler.limit = false
export default handler
