import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekerror":
{
    if (!isCreator) return replyV1(mess.owner)
    await replyV1('🔎 Pemeriksaan sintaks dan referensi lokal dimulai. Folder node_modules, sesi, cache, dan berkas runtime dikecualikan.')
    try {
        const report = await indonesiaTools.diagnoseProject(__dirname)
        await replyV1(indonesiaTools.formatDiagnostics(report))
    } catch (error) {
        console.error('[SCRIPT DIAGNOSTICS]', error?.stack || error)
        await replyV1(\`❌ Pemeriksaan script gagal dijalankan.\\n\${String(error?.message || error).slice(0, 260)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekerror",
  commands: ["cekerror"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
