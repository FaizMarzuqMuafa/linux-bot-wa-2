import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listredem":
{

if (!isOwner) return replyV1(mess.owner || 'Command ini hanya bisa digunakan oleh owner.')
      if (!db.redeem) return replyV1('Tidak ada data redeem')
      if (db.redeem.user.length === 0) return replyV1('Tidak ada nomor yang sudah redeem')
      let list = 'Daftar Nomor yang Sudah Redeem:\\n\\n'
      db.redeem.user.forEach((nomor, index) => {
        list += \`\${index + 1}. \${nomor}\\n\`
      })
      await replyV1(list)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:listredem",
  commands: ["listredem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
