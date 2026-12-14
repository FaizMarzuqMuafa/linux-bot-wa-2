import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "balogo":
{
    try {

        if (!args[0]) {
            return replyV1(
                \`🍀 *Masukkan dua teks untuk logo! (pisahkan dengan |)*\\n\\n✨ *Contoh: \${command} XnalzNotDev|Gv*\`
            );
        }

        let [textL, textR] = args.join(' ').split('|');
        if (!textL || !textR) {
            return replyV1(
                \`☘️ *Format salah! Gunakan: \${command} TextKiri|TextKanan*\`
            );
        }

        const logoText = (textL.trim() + ' ' + textR.trim()).trim();
        const providers = [
            'https://api.nexray.web.id/maker/balogo?text=' + encodeURIComponent(logoText),
            'https://api.nexray.eu.cc/maker/balogo?text=' + encodeURIComponent(logoText),
            'https://api.nekolabs.my.id/canvas/ba-logo?textL=' + encodeURIComponent(textL.trim()) + '&textR=' + encodeURIComponent(textR.trim())
        ];
        let buffer = null;
        const failures = [];
        const isImage = data => data.length > 8 && (
            data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
            (data.length > 3 && data[0] === 255 && data[1] === 216 && data[2] === 255) ||
            (data.length > 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP')
        );
        const findUrl = (value, depth = 0) => {
            if (depth > 5 || value == null) return null;
            if (typeof value === 'string') return /^https:\\/\\//i.test(value.trim()) ? value.trim() : null;
            if (Array.isArray(value)) {
                for (const item of value) { const found = findUrl(item, depth + 1); if (found) return found; }
                return null;
            }
            if (typeof value === 'object') {
                for (const key of ['url', 'image', 'image_url', 'imageUrl', 'output', 'result', 'data']) {
                    if (Object.prototype.hasOwnProperty.call(value, key)) {
                        const found = findUrl(value[key], depth + 1);
                        if (found) return found;
                    }
                }
            }
            return null;
        };
        for (const apiUrl of providers) {
            try {
                const response = await fetch(apiUrl, {
                    headers: { Accept: 'image/png,image/jpeg,image/webp,application/json' },
                    signal: AbortSignal.timeout(60000)
                });
                if (!response.ok) throw new Error('HTTP ' + response.status);
                const contentType = String(response.headers.get('content-type') || '').toLowerCase();
                let data = Buffer.from(await response.arrayBuffer());
                if (!data.length) throw new Error('respons kosong');
                if (contentType.includes('json') || data.toString('utf8', 0, Math.min(32, data.length)).trimStart().startsWith('{')) {
                    let json;
                    try { json = JSON.parse(data.toString('utf8')); } catch { throw new Error('JSON tidak valid'); }
                    const imageUrl = findUrl(json);
                    if (!imageUrl) throw new Error('URL gambar tidak ditemukan dalam JSON');
                    const imageResponse = await fetch(imageUrl, { headers: { Accept: 'image/*' }, signal: AbortSignal.timeout(60000) });
                    if (!imageResponse.ok) throw new Error('unduh gambar HTTP ' + imageResponse.status);
                    data = Buffer.from(await imageResponse.arrayBuffer());
                }
                if (!isImage(data)) throw new Error('respons bukan gambar valid (' + (contentType || 'content-type kosong') + ')');
                buffer = data;
                break;
            } catch (providerError) {
                failures.push(new URL(apiUrl).hostname + ': ' + String(providerError?.message || providerError).slice(0, 100));
            }
        }
        if (!buffer) throw new Error('Semua provider logo gagal: ' + failures.join(' | '));
        await conn.sendFile(m.chat, buffer, 'ba-logo.png', '*✨ Logo berhasil dibuat!*', m);
    } catch (e) {
        console.error('[ba-logo Handler Error]', e);
        await replyV1(\`🍂 *Ups, gagal membuat logo!* \\nDetail: \${e.message || e}\`);
    } finally {
    }
}
;
break
}`;

export default createLegacyCommandPlugin({
  name: "command:balogo",
  commands: ["balogo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
