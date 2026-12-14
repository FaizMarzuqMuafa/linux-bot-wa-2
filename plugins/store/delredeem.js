import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delredeem":
{

if (!isOwner) return replyV1(mess.owner || 'Command ini hanya bisa digunakan oleh owner.')
      db.redeem = db.redeem || {
        isRedeem: false,
        code: "",
        user: [],
        maxRedeem: 0
      }
      if (db.redeem.isRedeem) {
        await replyV1('*Redeem Code Dihapus!*')
        delete db.redeem
      } else {
        await replyV1('*Tidak ada sesi redeem*')
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delredeem",
  commands: ["delredeem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
