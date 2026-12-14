import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "caklontong":
{
    try {
        await caklontongService.start({
            conn,
            m,
            args,
            prefix,
            reply: (message, options = {}) => replyV1(message, options)
        })
    } catch (error) {
        console.error('[CAKLONTONG START]', error?.stack || error)
        await replyV1(\`❌ Gagal memulai Cak Lontong.\\n\${String(error?.message || error).slice(0, 280)}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:caklontong",
  commands: ["caklontong"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
