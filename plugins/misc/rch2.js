import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "rch2":
{
    if (!text) return replyV1("Contoh:\\n.reactch https://whatsapp.com/channel/xxx/123 ❤️XnalzNotDev\\n.reactch https://whatsapp.com/channel/xxx/123 ❤️XnalzNotDev|5");

    const hurufGaya = {
        a: '🅐', b: '🅑', c: '🅒', d: '??', e: '🅔', f: '🅕', g: '🅖',
        h: '🅗', i: '🅘', j: '🅙', k: '🅚', l: '🅛', m: '🅜', n: '🅝',
        o: '🅞', p: '🅟', q: '🅠', r: '🅡', s: '🅢', t: '🅣', u: '🅤',
        v: '🅥', w: '🅦', x: '🅧', y: '🅨', z: '🅩',
        '0': '⓿', '1': '➊', '2': '➋', '3': '➌', '4': '➍',
        '5': '➎', '6': '➏', '7': '➐', '8': '➑', '9': '➒'
    };

    const [mainText, offsetStr] = text.split('|');
    const args = mainText.trim().split(" ");
    const link = args[0];

    if (!link.includes("https://whatsapp.com/channel/")) {
        return replyV1("Link tidak valid!\\nContoh: .reactch https://whatsapp.com/channel/xxx/idpesan ❤️XnalzNotDev|3");
    }

    const channelId = link.split('/')[4];
    const rawMessageId = parseInt(link.split('/')[5]);
    if (!channelId || isNaN(rawMessageId)) return replyV1("Link tidak lengkap!");
    const offset = parseInt(offsetStr?.trim()) || 1;
    const teksNormal = args.slice(1).join(' ');
    const teksTanpaLink = teksNormal.replace(link, '').trim();
    if (!teksTanpaLink) return replyV1("Masukkan teks/emoji untuk direaksikan.");
    const emoji = teksTanpaLink.toLowerCase().split('').map(c => {
        if (c === ' ') return '―';
        return hurufGaya[c] || c;
    }).join('');

    try {
        const metadata = await conn.newsletterMetadata("invite", channelId);
        let success = 0, failed = 0;
        for (let i = 0; i < offset; i++) {
            const msgId = (rawMessageId - i).toString();
            try {
                await conn.newsletterReactMessage(metadata.id, msgId, emoji);
                success++;
            } catch (e) {
                failed++;
            }
        }
        await replyV1(\`✅ Berhasil kirim reaction *\${emoji}* ke \${success} pesan di channel *\${metadata.name}*\\n❌ Gagal di \${failed} pesan\`);
    } catch (err) {
        console.error(err);
        await replyV1("❌ Gagal memproses permintaan!");
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:rch2",
  commands: ["rch2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
