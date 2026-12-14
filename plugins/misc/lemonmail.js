import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lemonmail":
{
 const argsxx = text.split('|'); if (argsxx.length < 3) return replyV1('Format salah! Gunakan: email|subject|pesan');
const [target, subject, message] = argsxx;
        await replyV1('Mengirim email...');
        try {
            const data = JSON.stringify({ "to": target.trim(), "subject": subject.trim(), "message": message.trim() });
            const config = {
                method: 'POST',
                url: 'https://lemon-email.vercel.app/send-email',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
                    'Content-Type': 'application/json',
                    'sec-ch-ua-platform': '"Android"',
                    'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
                    'sec-ch-ua-mobile': '?1',
                    'origin': 'https://lemon-email.vercel.app',
                    'sec-fetch-site': 'same-origin',
                    'sec-fetch-mode': 'cors',
                    'sec-fetch-dest': 'empty',
                    'referer': 'https://lemon-email.vercel.app/',
                    'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
                    'priority': 'u=1, i'
                },
                data: data
            };
            const axios = (axiosModule.default ?? axiosModule);
            const api = await axios.request(config);
            await replyV1(\`Hasil: \${JSON.stringify(api.data, null, 2)}\`);
        } catch (error) {
            await replyV1(\`Error: \${error.message}\`);
        }
        }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:lemonmail",
  commands: ["lemonmail"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
