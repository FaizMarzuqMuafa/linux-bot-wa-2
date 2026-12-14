import { askRinTextAI } from '../../../library/rinAiClient.js';

import { AIRich } from '../../lib/ui/MessageBuilder.js'

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'openai/gpt-oss-120b'
const MAX_HISTORY = 12

function getApiKey() {
  const envKey = String(process.env.GROQ_API_KEY || '').trim()
  const configured = String(globalThis.groqApiKey || '').trim()
  return envKey || configured
}

async function requestGroq(prompt, history) {
  const apiKey = getApiKey()
  if (!apiKey) throw new Error('Kunci Groq belum dikonfigurasi. Atur GROQ_API_KEY di Environment Pterodactyl.')
  const messages = [
    { role: 'system', content: 'Kamu adalah Xeryuu AI. Jawab dalam bahasa pengguna, terutama Bahasa Indonesia. Santai, jelas, dan akurat. Jangan mengarang hasil eksekusi kode atau mengklaim telah melakukan tindakan yang belum dilakukan.' },
    ...history.slice(-MAX_HISTORY),
    { role: 'user', content: prompt }
  ]
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 60000)
  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: GROQ_MODEL, messages, temperature: 0.7, max_completion_tokens: 4096 }),
      signal: controller.signal
    })
    const raw = await response.text()
    let data
    try { data = JSON.parse(raw) } catch { throw new Error(`Groq mengembalikan respons bukan JSON (HTTP ${response.status}).`) }
    if (!response.ok) throw new Error(data?.error?.message || `Groq gagal (HTTP ${response.status}).`)
    const answer = String(data?.choices?.[0]?.message?.content || '').trim()
    if (!answer) throw new Error('Respons Groq kosong.')
    return answer
  } finally {
    clearTimeout(timer)
  }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim()
  if (!prompt) return m.reply(`Kirim: ${usedPrefix + command} pertanyaan`)

  conn.chatgptSessions ||= {}
  const sessionId = String(m.sender || m.chat)
  const session = conn.chatgptSessions[sessionId] ||= { history: [] }
  if (!Array.isArray(session.history)) session.history = []

  try {
    await m.react?.('⏳')
    let answer = ''
    try {
      answer = await requestGroq(prompt, session.history)
    } catch (groqError) {
      console.warn('[XERYUU OPENAI/CHATGPT2] Groq gagal; mencoba Rin API:', groqError?.message || groqError)
      answer = await askRinTextAI([...session.history.slice(-MAX_HISTORY), { role: 'user', content: prompt }].map(item => `${item.role.toUpperCase()}: ${item.content}`).join('\n\n'), {
        providerName: 'openai',
        systemPrompt: 'Kamu adalah Xeryuu AI. Jawab dalam bahasa pengguna, terutama Bahasa Indonesia. Santai, jelas, dan akurat.'
      }) || ''
      if (!answer) throw groqError
    }
    session.history.push({ role: 'user', content: prompt }, { role: 'assistant', content: answer })
    session.history = session.history.slice(-MAX_HISTORY)

    try {
      const rich = new AIRich(conn)
      rich.addText(answer).addSuggest(['Jelaskan lebih lanjut', 'Beri contoh'])
      await rich.send(m.chat, { quoted: m })
    } catch (richError) {
      console.warn('[XERYUU AI] Tampilan rich gagal; memakai teks biasa:', richError?.message || richError)
      await conn.sendMessage(m.chat, { text: answer }, { quoted: m })
    }
    await m.react?.('✨')
  } catch (error) {
    console.error('[XERYUU AI]', error?.stack || error)
    try { if (typeof m.react === 'function') await m.react('❌') } catch {}
    await m.reply(`❌ AI tidak berhasil menjawab: ${String(error?.message || error).slice(0, 300)}`)
  }
}

handler.help = ['openai <text>', 'ai <text>']
handler.tags = ['ai']
handler.command = /^(openai|ai)$/i
handler.limit = true
handler.register = false
export default handler
