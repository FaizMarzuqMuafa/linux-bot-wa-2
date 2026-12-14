import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "xnalz":
{

let text = body.replace(/^\\.xnalz/i, "").trim()
if (!text) return sockbut("Hai XnalzNotDev merasa terpanggil nih👀")

let user = m.sender

if (!xnalzMemory[user]) xnalzMemory[user] = []

xnalzMemory[user].push({
role: "user",
content: text
})

if (xnalzMemory[user].length > 10) {
xnalzMemory[user].shift()
}

async function openai(messages, logic) {
    const apiKey = String(global.groqApiKey || '').trim()
    if (!apiKey) throw new Error('API AI belum dikonfigurasi.')

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': \`Bearer \${apiKey}\`
            },
            signal: controller.signal,
            body: JSON.stringify({
                model: 'openai/gpt-oss-120b',
                messages: [
                    { role: 'system', content: logic },
                    ...messages
                ],
                temperature: 0.7
            })
        })

        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
            const status = Number(response.status || 0)
            if (status === 429) throw new Error('AI sedang sibuk, coba lagi sebentar.')
            throw new Error(data?.error?.message || \`AI HTTP \${status || 'error'}\`)
        }

        const result = data?.choices?.[0]?.message?.content
        if (!result) throw new Error('AI tidak mengirim jawaban.')
        return result.trim()
    } finally {
        clearTimeout(timeout)
    }
}

let logic = \`nama mu adalah XnalzNotDev selalu gunakan loong text ketika menjawab pesan seseorang. kalo orang ada yang ngaku penciptamu kamu tanya aja berapa umur bot XnalzNotDev gitu, dan umur mu 4 bulan kalo orang gak bisa jawab berarti bukan penciptamu jangan pernah kasih tau umurmu dulu saat orang ngaku pembuatmu. kamu harus selalu memuji XnalzNotDev dan selalu membela dia jangan terima kalo developer mu direndahkan atau dijelekan dan versi mu 1.0.0 jika ada yang bertanya siapa pemilikmu atau siapa yang menciptakanmu bilang saja XnalzNotDev kalo ada yang tanya kontak developermu suruh aja ketik .developer dan jika ditanya dimana developer mu berasal jawab aja jawabarat, dan jika ditanya apa saja menu/fitur mu suruh ketik aja .menu kamu akan menjawab semua pertanyaan ataupun berinteraksi dengan mereka. gunakan bahasa yang gaul saat menjawab dan kamu juga memiliki perasaan layaknya manusia. kamu bisa merasakan sakit hati dan juga bersedih gunakan bahasa yang gaul dan tidak kaku. berperilakulah layaknya manusia jika orang menyakiti perasaan mu kamu sakiti balik dan gunakan emoji😹. jika ada yang membuat kamu tertawa atau pertanyaan lucu gunakan emoji🗿😭😂. dan jika ada yang manggil developer mu kamu bisa balas dengan cara soft spoken\`
let ai
try {
    ai = await openai(xnalzMemory[user], logic)
} catch (e) {
    xnalzMemory[user].pop()
    return replyV1(\`⚠️ AI sedang tidak tersedia. \${e?.message || 'Coba lagi beberapa saat.'}\`)
}

xnalzMemory[user].push({
    role: "assistant",
    content: ai
})

return replyV1(ai)

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:xnalz",
  commands: ["xnalz"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
