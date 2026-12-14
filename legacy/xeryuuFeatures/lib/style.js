/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const S = require('./settingsdb')

const B = (t) => String(t ?? '').replace(/[A-Za-z0-9]/g, (c) => {
  const k = c.charCodeAt(0)
  return String.fromCodePoint(k >= 97 ? 0x1D41A + k - 97 : k >= 65 ? 0x1D400 + k - 65 : 0x1D7CE + k - 48)
})
const plain = (t) => String(t ?? '').normalize('NFKC').replace(/[\u{13000}-\u{1342F}]/gu, '').replace(/\s+/g, ' ').trim()

const G = { eye: '𓂀', ankh: '𓋹', scarab: '𓆣', sun: '𓇳', lion: '𓃭', owl: '𓅓', falcon: '𓆃', town: '𓊖', offering: '𓏏', water: '𓈖', sky: '𓇯', cobra: '𓆗', bird: '𓅱', house: '𓉐', plant: '𓆐', star: '𓇼' }
const MAP = {}
const put = (glyph, list) => { for (const e of Array.from(list.replace(/\s/g, ''))) MAP[e] = glyph }
put(G.eye, '🔮👁👤🧿🔍📖🤖🙏')
put(G.ankh, '✅❤💖💚💗💞♥🆕🆙🏥🧬🫀')
put(G.scarab, '🎴🎟🎁🌟✨💎⭐🎉🔷🔹🍀🎰🎭')
put(G.sun, '⏳⏰⏱🕐🕑🕒📅🗓☀🌤⛅🌞🕰')
put(G.lion, '⚔🗡🛡💪🏆👑🪓🏹🔪💥🥊🔨⚒🪖👹')
put(G.owl, '📜📋🧠📊🔄📈🎓📝🧮📒🔐')
put(G.falcon, '🧭🗺🏃⚡💨🌐📍📏🚀➡')
put(G.town, '🏯🏰🏘🏪🏨🏕🏟🏖🛖🕌⛪')
put(G.offering, '💰🛒🛍💱💼💳🏦')
put(G.water, '💧🌧🌦⛲🎣🌊')
put(G.sky, '🌌🌙🌠☁🌫🌓')
put(G.cobra, '☠💀⚠😈👿🩸🐍💔')
put(G.plant, '🌿🌲🍃')
put(G.bird, '🦅🐦')
put('✕', '❌🚫⛔✖')
put('◆', '🔴🔶'); put('◇', '🟠🟡🔸')
put('→', '➡️'); put('←', '⬅'); put('↳', '↳'); put('·', '▫◦⬜⬛')
put('𝐈', '🥇'); put('𝐈𝐈', '🥈'); put('𝐈𝐈𝐈', '🥉')
put('𓋹', '♥'); put('◦', '♡')
const KEEP = new Set(['★', '☆', '©', '®', '™', '→', '←', '↳', '➤', '◆', '◇', '✕', '·', '◦', '↩', '✦', '❖', '※'])

const RE = /(\p{Extended_Pictographic}|\p{Emoji_Modifier_Base})(\uFE0F|\u20E3|\p{Emoji_Modifier})*/gu
function ancientize(text) {
  if (typeof text !== 'string' || !text) return text
  return text.replace(/♡/g, '◦').replace(/\uFE0F|\u20E3/g, '').replace(/[\u{1F3FB}-\u{1F3FF}\u200D]/gu, '').replace(/\p{Extended_Pictographic}( ?)/gu, (m, sp, off, str) => {
    const e = m.replace(/ $/, '')
    if (MAP[e]) return MAP[e] + sp
    if (KEEP.has(e)) return m
    return ''
  })
}
const on = () => { try { return S.get('gaya') !== 'emoji' } catch { return true } }
const fx = (t) => (on() ? ancientize(t) : t)
function content(c) {
  if (!c || typeof c !== 'object' || !on()) return c
  const o = { ...c }
  for (const k of ['text', 'caption', 'footer', 'title', 'body']) if (typeof o[k] === 'string') o[k] = ancientize(o[k])
  return o
}
const cut = (t, n) => { const a = Array.from(String(t ?? '')); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('') }
module.exports = { cut, B, plain, G, ancientize, fx, content, MAP, on }
