import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-tomp3":
{
    try {
        let q = m.quoted ? m.quoted : m
        let mime = (q.msg || q).mimetype || ""

        if (!/video/.test(mime)) {
            return replyV1("Kirim / reply video dulu!")
        }

        await replyV1("⏳ Mengubah video ke audio...")

        let media = await q.download()

        const fs = (fsModule.default ?? fsModule)
        const { exec } = (childProcessModule.default ?? childProcessModule)

        let input = "./temp_video.mp4"
        let output = "./temp_audio.mp3"

        fs.writeFileSync(input, media)

        exec(\`ffmpeg -i \${input} -vn -ab 128k -ar 44100 -y \${output}\`, async (err) => {
            if (err) {
                console.log(err)
                return replyV1("❌ Gagal convert!")
            }

            await conn.sendMessage(m.chat, {
                audio: fs.readFileSync(output),
                mimetype: "audio/mpeg",
                ptt: false
            }, { quoted: m })

            fs.unlinkSync(input)
            fs.unlinkSync(output)
        })

    } catch (e) {
        console.log(e)
        await replyV1("❌ Terjadi error!")
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:tomp3",
  commands: ["legacy-tomp3"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
