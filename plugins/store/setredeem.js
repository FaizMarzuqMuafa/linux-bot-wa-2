import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "setredeem":
{

if (!isOwner) return replyV1(mess.owner || 'Command ini hanya bisa digunakan oleh owner.')
      db.redeem = db.redeem || {
        isRedeem: false,
        code: "",
        user: [],
        maxRedeem: 0
      }
      if (!args[0]) return replyV1(\`*Masukin Kode Redemnya!*\\n\\nContoh:\\n\${prefix + command} NewUpdate 10\`)
      if (!args[1]) return replyV1(\`*Masukin Jumlah Tersedia!*\\n\\nContoh:\\n\${prefix + command} NewUpdate 10\`)
      if (isNaN(args[1])) return replyV1(\`*Jumlah Harus Angka!*\\n\\nContoh:\\n\${prefix + command} NewUpdate 10\`)
      db.redeem.isRedeem = true
      db.redeem.code = args[0]
      db.redeem.user = []
      db.redeem.maxRedeem = args[1]
      await replyV1('Code Redeem, Berhasil Di Setting*')
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:setredeem",
  commands: ["setredeem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
