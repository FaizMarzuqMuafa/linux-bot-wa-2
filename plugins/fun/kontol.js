import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kontol":
{
    try {
        if (!text) return replyV1('Nn?')
        const aiProxyToken = getXeryuuPrivateKey('aiProxyBearer', 'XERYUU_AI_PROXY_TOKEN', ['aiProxyToken']);
        if (!aiProxyToken) return replyV1('⚙️ API GPT belum dikonfigurasi. Isi XERYUU_AI_PROXY_TOKEN atau xeryuuApiKeys.aiProxyBearer di settings.js lokal.');

        let { data } = await axios.post(
            'https://mpzxsmlptc4kfw5qw2h6nat6iu0hvxiw.lambda-url.us-east-2.on.aws/process',
            {
                messages: [
                    { content: "Hello, how can i assist you today?", role: "system" },
                    { content: text, role: "user" }
                ],
                model: "gpt-3.5-turbo-0125",
                temperature: 0.9
            },
            {
                headers: {
                    'User-Agent': 'okhttp/3.14.9',
                    'Connection': 'Keep-Alive',
                    'Accept-Encoding': 'gzip',
                    'Authorization': \`Bearer \${aiProxyToken}\`,
                    'Content-Type': 'application/json'
                }
            }
        )

        await replyV1(data.choices[0].message.content)
    } catch (e) {
        await replyV1(e.message)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kontol",
  commands: ["kontol"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
