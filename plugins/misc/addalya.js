import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addalya":
{
    if (!isCreator) return replyV1(mess.owner);
    return replyV1(\`⚠️ \${command} belum memiliki implementasi fungsional di source Xeryuu V18 yang diberikan (hanya tercantum di menu). Tidak ada perubahan atau request API yang dijalankan agar bot tidak melakukan tindakan yang ditebak-tebak.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:addalya",
  commands: ["addalya"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
