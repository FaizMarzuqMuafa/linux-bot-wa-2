import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "totalfitur":
{
    try {
        const countActiveFeatures = globalThis.__xeryuuTotalFeatures;
        if (typeof countActiveFeatures !== 'function') throw new Error('Penghitung fitur aktif belum siap.');
        let total = await countActiveFeatures();
        await replyV1(\`Total fitur aktif saat ini: \${total} fitur!\`);
    } catch (e) {
        await replyV1(\`Gagal membaca total fitur:\\n\${e.message}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:totalfitur",
  commands: ["totalfitur"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
