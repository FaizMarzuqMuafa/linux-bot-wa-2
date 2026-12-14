import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-remini":
{
    const availableScaleRatio = [2, 4];

    const imgupscale = {
        req: async (imagePath, scaleRatio) => {
            const FormData = (formDataModule.default ?? formDataModule);
            const fs = (fsModule.default ?? fsModule);
            const axios = (axiosModule.default ?? axiosModule);
            const form = new FormData();
            form.append('myfile', fs.createReadStream(imagePath));
            form.append('scaleRadio', scaleRatio.toString());

            const response = await axios.request({
                method: 'POST',
                url: 'https://get1.imglarger.com/api/UpscalerNew/UploadNew',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/5.37.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/5.37.36',
                    'Accept': 'application/json, text/plain, */*',
                    'origin': 'https://imgupscaler.com',
                    'referer': 'https://imgupscaler.com/',
                    ...form.getHeaders()
                },
                data: form
            });
            return response.data;
        },

        cek: async (code, scaleRatio) => {
            const axios = (axiosModule.default ?? axiosModule);
            const response = await axios.request({
                method: 'POST',
                url: 'https://get1.imglarger.com/api/UpscalerNew/CheckStatusNew',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/5.37.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/5.37.36',
                    'Accept': 'application/json, text/plain, */*',
                    'Content-Type': 'application/json',
                    'origin': 'https://imgupscaler.com',
                    'referer': 'https://imgupscaler.com/'
                },
                data: JSON.stringify({ code, scaleRadio: scaleRatio })
            });
            return response.data;
        },

        upscale: async (imagePath, scaleRatio, maxRetries = 30, retryDelay = 2000) => {
            const uploadResult = await imgupscale.req(imagePath, scaleRatio);
            if (uploadResult.code !== 200) {
                throw new Error(\`Upload failed: \${uploadResult.msg}\`);
            }

            const { code } = uploadResult.data;
            for (let i = 0; i < maxRetries; i++) {
                const statusResult = await imgupscale.cek(code, scaleRatio);

                if (statusResult.code === 200 && statusResult.data.status === 'success') {
                    return {
                        success: true,
                        downloadUrls: statusResult.data.downloadUrls
                    };
                }

                if (statusResult.data.status === 'error') {
                    throw new Error('Processing failed on server');
                }
                await new Promise(resolve => setTimeout(resolve, retryDelay));
            }
            throw new Error('Processing timeout - maximum retries exceeded');
        }
    };

    if (!/image/.test(m.quoted.mimetype || '')) {
        return replyV1('Reply/kirim gambar dengan command .hd 2x atau .hd 4x');
    }

    const scale = args[0]?.replace(/x/i, '') || '2';
    if (!availableScaleRatio.includes(Number(scale))) {
        return replyV1('Pilih resolusi: 2x atau 4x');
    }

    let tmpPath;
    try {
        await replyV1('⏳ Sedang memproses gambar, mohon tunggu...');

const buffer = await conn.downloadMediaMessage(m.quoted);
        const tmpDir = './tmp';
        const fs = (fsModule.default ?? fsModule);
        if (!fs.existsSync(tmpDir)) {
            fs.mkdirSync(tmpDir, { recursive: true });
        }

        const { default: path } = await import('path');
        tmpPath = path.join(tmpDir, \`sanhua_hd_\${Date.now()}.jpg\`);
        fs.writeFileSync(tmpPath, buffer);

        const result = await imgupscale.upscale(tmpPath, Number(scale));

        if (!result.success || !result.downloadUrls?.length) {
            throw new Error('Gagal melakukan upscale gambar.');
        }

        await conn.sendMessage(m.chat, {
            image: { url: result.downloadUrls[0] },
            caption: \`✅ Gambar berhasil ditingkatkan menjadi \${scale}x\`
        }, { quoted: m });

    } catch (e) {
        await replyV1(\`Terjadi error: \${e.message}\`);
    } finally {
        const fs = (fsModule.default ?? fsModule);
        if (tmpPath && fs.existsSync(tmpPath)) {
            fs.unlinkSync(tmpPath);
        }
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:remini",
  commands: ["legacy-remini"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
