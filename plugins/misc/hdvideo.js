import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-hdvideo":
{
    conn.videohd = conn.videohd || {};
    if (m.sender in conn.videohd) return replyV1("Sabar, lagi proses ya, jangan dispam.");

    if (!text) return replyV1(\`Contoh: \${prefix + command} 1080 60fps\`);

    const resolutions = {
        "480": "480", "720": "720", "1080": "1080",
        "2k": "1440", "4k": "2160", "8k": "4320"
    };

    let [res, fpsText] = text?.trim().toLowerCase().split(" ");
    let fps = 60;
    if (fpsText && fpsText.endsWith("fps")) {
        fps = parseInt(fpsText.replace("fps", ""));
        if (isNaN(fps) || fps < 30 || fps > 240) {
            return replyV1("❗ FPS harus antara 30 - 240 (contoh: 60fps)");
        }
    }

    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || q.mediaType || '';
    if (!/^video/.test(mime)) return replyV1("Perintah ini hanya untuk video. Silakan Reply video yang ingin diubah.");

    if (!resolutions[res]) return replyV1(\`Resolusi tidak valid.\\n\\nPilihan: \${Object.keys(resolutions).join(", ")}\\nContoh: \${prefix + command} 1080\`);

    conn.videohd[m.sender] = true;
    let inputPath;
    let outputPath;

    try {
        await replyV1(\`⏳ Mengubah video ke \${res.toUpperCase()} \${fps}FPS...\`);

        const tmpDir = './tmp';
        if (!fs.existsSync(tmpDir)) {
            fs.mkdirSync(tmpDir, { recursive: true });
        }

        const id = m.sender.split("@")[0];
        inputPath = \`./tmp/input_\${id}.mp4\`;
        outputPath = \`./tmp/hdvideo_\${id}.mp4\`;

        const buffer = await downloadHd2MediaBuffer(q);
        fs.writeFileSync(inputPath, buffer);

        if (!fs.existsSync(inputPath)) {
            throw new Error("Gagal menyimpan file video sementara. Cek izin folder atau coba lagi.");
        }

        const targetHeight = resolutions[res];
        const form = new FormData();
        form.append("video", fs.createReadStream(inputPath));
        form.append("resolution", targetHeight);
        form.append("fps", fps);

        const response = await axios.post("http://193.149.164.168:4167/hdvideo", form, {
            headers: form.getHeaders(), maxBodyLength: Infinity,
            maxContentLength: Infinity, responseType: "stream"
        });

        const writer = fs.createWriteStream(outputPath);
        response.data.pipe(writer);

        writer.on("finish", async () => {
            try {
                const videoBuffer = fs.readFileSync(outputPath);
                await conn.sendMessage(m.chat, {
                    video: videoBuffer, mimetype: 'video/mp4',
                    fileName: \`video_\${res}_\${fps}fps.mp4\`,
                    caption: \`✅ Video berhasil diubah ke \${res.toUpperCase()} \${fps}FPS\`
                }, { quoted: m });
            } catch (sendError) {
                await replyV1("Gagal mengirim video yang telah diproses.");
            } finally {
                delete conn.videohd[m.sender];
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
            }
        });

        writer.on("error", (err) => {
            throw new Error("Gagal menulis file video yang telah diproses.");
        });

    } catch (e) {
        await replyV1("Terjadi kesalahan: " + e.message);
        delete conn.videohd[m.sender];
        if (inputPath && fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
        if (outputPath && fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hdvideo",
  commands: ["legacy-hdvideo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
