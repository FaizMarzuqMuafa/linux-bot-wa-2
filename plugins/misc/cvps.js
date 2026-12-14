import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cvps":
{
if (!text) return replyV1(example("hostname"))
const vpsSettings = global.vpsConfig || {}
const vpsToken = String(vpsSettings.apiToken || global.apiDigitalOcean || "").trim()
if (vpsSettings.enabled === false) return replyV1("Sistem auto-order VPS sedang dinonaktifkan. Aktifkan global.vpsConfig.enabled di settings.js.")
if (!vpsToken || vpsToken === "-") return replyV1("Konfigurasi auto-order VPS belum lengkap. Buka settings.js lalu isi global.vpsConfig.apiToken dengan Personal Access Token DigitalOcean. Jangan gunakan apikey/capikey Panel.")
return conn.sendMessage(m.chat, {
  buttons: [
    {
    buttonId: 'action',
    buttonText: { displayText: 'ini pesan interactiveMeta' },
    type: 4,
    nativeFlowInfo: {
        name: 'single_select',
        paramsJson: JSON.stringify({
          title: 'Pilih Spesifikasi Vps',
          sections: [
            {
              title: 'List Ram & Cpu Vps',
              highlight_label: 'Recommended',
              rows: [
                {
                  title: 'Ram 16GB || CPU 4',
                  id: \`.r16c4 \${text}\`
                },
                {
                  title: 'Ram 1GB || CPU 1',
                  id: \`.r1c1 \${text}\`
                },
                {
                  title: 'Ram 2GB || CPU 1',
                  id: \`.r2c1 \${text}\`
                },
                {
                  title: 'Ram 2GB || CPU 2',
                  id: \`.r2c2 \${text}\`
                },
                {
                  title: 'Ram 4GB || CPU 2',
                  id: \`.r4c2 \${text}\`
                },
                {
                  title: 'Ram 8GB || CPU 4',
                  id: \`.r8c4 \${text}\`
                }
              ]
            }
          ]
        })
      }
      }
  ],
  footer: \`© 2025 \${botname}\`,
  headerType: 1,
  viewOnce: true,
  text: "Pilih Spesifikasi Vps Yang Tersedia\\n",
  contextInfo: {
   isForwarded: true,
   mentionedJid: [m.sender, global.owner+"@s.whatsapp.net"],
  },
}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cvps",
  commands: ["cvps"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
