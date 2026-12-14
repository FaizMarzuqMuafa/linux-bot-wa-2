import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "metaai":
{
    if (!text) return replyV1("*Contoh:* .metaai Apa itu JavaScript?");
    await replyV1(mess.wait);
    try {
        const apiUrl = \`https://api.siputzx.my.id/api/ai/metaai?query=\${encodeURIComponent(q)}\`;
        const response = await axios.get(apiUrl);
        const data = response.data;

        if (data.status && data.data) {
            await replyV1(\`*Meta AI*\\n\\n\${data.data}\`);
        } else {
            throw new Error(data?.message || "Provider Meta AI tidak mengembalikan jawaban.");
        }
    } catch (error) {
        console.warn("Meta AI provider gagal, mencoba Rin API lalu Groq:", error?.message || error);
        try {
            let rinAnswer = '';
            try {
                rinAnswer = await askRinTextAI(String(q || text || '').trim(), {
                    providerName: 'metaai',
                    systemPrompt: 'Jawab santai, gaul sewajarnya, natural, dan akurat dalam bahasa pengguna. Jangan membuat tabel Markdown/ASCII atau fake table. Jangan mengarang sumber atau fakta.'
                }) || '';
            } catch (rinError) {
                console.warn('Meta AI Rin fallback gagal, mencoba Groq:', rinError?.message || rinError);
            }
            if (rinAnswer) {
                await replyV1('*Meta AI · Rin fallback*' + String.fromCharCode(10, 10) + rinAnswer);
                return true;
            }
            const apiKey = String(process.env.GROQ_API_KEY || global.groqApiKey || '').trim();
            if (!apiKey) throw new Error('GROQ_API_KEY belum diatur.');
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 45000);
            let fallbackResponse;
            try {
                fallbackResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
                    body: JSON.stringify({
                        model: 'openai/gpt-oss-120b',
                        messages: [
                            { role: 'system', content: 'Jawab santai, gaul sewajarnya, natural, dan akurat dalam bahasa pengguna. Jangan membuat tabel Markdown/ASCII atau fake table. Jangan mengarang sumber atau fakta.' },
                            { role: 'user', content: String(q || text || '').trim() }
                        ],
                        max_completion_tokens: 2048,
                        temperature: 0.7
                    }),
                    signal: controller.signal
                });
            } finally { clearTimeout(timeout); }
            const raw = await fallbackResponse.text();
            let payload;
            try { payload = JSON.parse(raw); } catch { throw new Error('Groq mengembalikan respons non-JSON (HTTP ' + fallbackResponse.status + ').'); }
            if (!fallbackResponse.ok) throw new Error(payload?.error?.message || 'Groq gagal (HTTP ' + fallbackResponse.status + ').');
            const answer = String(payload?.choices?.[0]?.message?.content || '').trim();
            if (!answer) throw new Error('Groq tidak mengembalikan jawaban.');
            await replyV1('*Meta AI · fallback*' + String.fromCharCode(10, 10) + answer);
        } catch (fallbackError) {
            console.error('Meta AI fallback gagal:', fallbackError?.stack || fallbackError);
            await replyV1('❌ Meta AI gagal: ' + String(fallbackError?.message || fallbackError).slice(0, 220));
        }
    }
}
break
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:metaai",
  commands: ["metaai"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
