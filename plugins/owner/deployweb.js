import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "deployweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text) return replyV1('📌 Contoh:\\n.deployweb XnalzNotDev-web')
    if (!m.quoted) return replyV1('❗ Reply file .zip / .html')
    if (!global.vercelToken) return replyV1('❌ Token Vercel belum diset!')

    const qmsg = m.quoted
    const mime = qmsg.mimetype || qmsg.msg?.mimetype || ''
    if (!/zip|html/.test(mime)) return replyV1('❌ Format harus .zip / .html')

    const webName = text.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '')

    let msg = await conn.sendMessage(m.chat, {
        text: \`⏳ *Memulai deploy...*\`
    }, { quoted: m })

    const edit = async (teks) => {
        await conn.sendMessage(m.chat, {
            text: teks,
            edit: msg.key
        })
    }

    let buffer
    try {
        await edit('📥 Mengambil file...')
        buffer = await qmsg.download()
    } catch {
        return edit('❌ Gagal ambil file!')
    }

    let files = []

    if (mime.includes('zip')) {
        await edit('📦 Mengekstrak file ZIP...')

        const unzipper = (unzipperModule.default ?? unzipperModule)
        const dir = await unzipper.Open.buffer(buffer)

        for (let file of dir.files) {
            if (file.type !== 'File') continue
            let content = await file.buffer()

            files.push({
                file: file.path,
                data: content.toString('base64'),
                encoding: 'base64'
            })
        }

        if (!files.some(v => v.file.toLowerCase().endsWith('index.html')))
            return edit('❌ index.html tidak ditemukan!')
    }

    if (mime.includes('html')) {
        await edit('📄 Memproses HTML...')

        files.push({
            file: 'index.html',
            data: buffer.toString('base64'),
            encoding: 'base64'
        })
    }

    const headers = {
        Authorization: \`Bearer \${global.vercelToken}\`,
        'Content-Type': 'application/json'
    }

    await edit('⚙️ Membuat project...')
    await fetch('https://api.vercel.com/v9/projects', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: webName })
    }).catch(() => {})

    await edit('🚀 Mengupload & deploy...')
    const res = await fetch('https://api.vercel.com/V17/deployments', {
        method: 'POST',
        headers,
        body: JSON.stringify({
            name: webName,
            project: webName,
            files,
            projectSettings: { framework: null }
        })
    })

    const json = await res.json()

    if (!json.url) return edit('❌ Deploy gagal!')

    await edit(\`✅ *XnalzNotDev OFFICIAL WEB*

🌐 https://\${webName}.vercel.app
⚡ Status: Online
🚀 Deploy Selesai\`)
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:deployweb",
  commands: ["deployweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
