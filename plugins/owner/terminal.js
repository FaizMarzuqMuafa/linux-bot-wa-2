import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "terminal":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text?.trim()) return replyV1(\`Contoh:\\n\${prefix + command} ls -la\`)
    try {
        const { exec } = (childProcessModule.default ?? childProcessModule)
        exec(text, {
            cwd: __dirname,
            timeout: 30000,
            maxBuffer: 1024 * 1024,
            windowsHide: true,
            env: process.env
        }, async (error, stdout, stderr) => {
            const sections = []
            if (stdout && String(stdout).trim()) sections.push(\`STDOUT\\n\${String(stdout).trim()}\`)
            if (stderr && String(stderr).trim()) sections.push(\`STDERR\\n\${String(stderr).trim()}\`)
            if (error) sections.unshift(\`❌ TERMINAL ERROR: \${error.killed ? 'waktu eksekusi melewati 30 detik' : error.message}\`)
            if (!sections.length) sections.push('✅ Perintah selesai tanpa output.')
            let output = sections.join('\\n\\n')
            if (output.length > 3500) output = \`\${output.slice(0, 3500)}\\n… output dipotong agar aman dikirim.\`
            try { await replyV1(output) }
            catch (sendError) { console.error('[TERMINAL REPLY]', sendError?.message || sendError) }
        })
    } catch (err) {
        await replyV1(\`❌ Gagal menjalankan perintah terminal: \${String(err?.message || err).slice(0, 220)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:terminal",
  commands: ["terminal"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
