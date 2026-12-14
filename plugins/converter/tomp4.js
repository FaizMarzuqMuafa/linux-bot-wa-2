import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-tomp4":
{
  const quoted = m.quoted
  if (!quoted) return replyV1('Balas sticker WebP terlebih dahulu dengan .tomp4.')
  const mime = String((quoted.msg || quoted).mimetype || (quoted.m || quoted).mimetype || '').toLowerCase()
  if (!mime.includes('webp')) return replyV1('Perintah .tomp4 membutuhkan sticker WebP yang dibalas.')
  const fs = (fsModule.default ?? fsModule)
  const fsPromises = (fsPromisesModule.default ?? fsPromisesModule)
  const path = (pathModule.default ?? pathModule)
  const os = (osModule.default ?? osModule)
  const crypto = (cryptoModule.default ?? cryptoModule)
  const { execFile } = (childProcessModule.default ?? childProcessModule)
  const { promisify } = (utilModule.default ?? utilModule)
  const runFile = promisify(execFile)
  const stem = \`xeryuu-tomp4-\${process.pid}-\${crypto.randomBytes(8).toString('hex')}\`
  const inputPath = path.join(os.tmpdir(), \`\${stem}.webp\`)
  const outputPath = path.join(os.tmpdir(), \`\${stem}.mp4\`)
  try {
    let media
    if (typeof quoted.download === 'function') media = await quoted.download()
    if (!Buffer.isBuffer(media) || !media.length) {
      if (typeof conn.downloadMediaMessage === 'function') media = await conn.downloadMediaMessage(quoted)
    }
    if (!Buffer.isBuffer(media) || !media.length) return replyV1('Gagal mengunduh sticker dari pesan yang dibalas.')
    if (media.length > 15 * 1024 * 1024) return replyV1('Ukuran sticker melebihi batas 15 MB.')
    await fsPromises.writeFile(inputPath, media, { flag: 'wx', mode: 0o600 })
    await runFile('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y', '-i', inputPath,
      '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0,fps=15',
      '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-preset', 'fast', '-crf', '28', outputPath
    ], { timeout: 45000, maxBuffer: 2 * 1024 * 1024 })
    const output = await fsPromises.readFile(outputPath)
    if (!output.length || output.length > 20 * 1024 * 1024) throw new Error('Output MP4 kosong atau melebihi 20 MB.')
    await conn.sendMessage(m.chat, { video: output, mimetype: 'video/mp4', caption: '✅ Sticker dikonversi ke MP4.' }, { quoted: m })
  } catch (error) {
    console.error('[TOMP4]', error?.stack || error)
    await replyV1(\`❌ Gagal mengonversi sticker ke MP4: \${String(error?.message || error).slice(0, 180)}\`)
  } finally {
    await fsPromises.unlink(inputPath).catch(() => {})
    await fsPromises.unlink(outputPath).catch(() => {})
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tomp4",
  commands: ["legacy-tomp4"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
