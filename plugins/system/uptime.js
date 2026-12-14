import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "uptime":
{
let timestamp = speed();
let latensi = speed() - timestamp;
let tio = await nou.os.oos();
var tot = await nou.drive.info();
let respon = \`
*🔴 INFORMATION SERVER*

*• Platform :* \${nou.os.type()}
*• Total Ram :* \${formatp(os.totalmem())}
*• Total Disk :* \${tot.totalGb} GB
*• Total Cpu :* \${os.cpus().length} Core
*• Runtime Vps :* \${runtime(os.uptime())}

*🔵 INFORMATION \${global.botname}*

*• Respon Speed :* \${latensi.toFixed(4)} detik
*• Runtime Bot :* \${runtime(process.uptime())}
\`
await conn.sendMessage(m.chat, { react: { text: '🏓', key: m.key } })
await replyV1(respon)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:uptime",
  commands: ["uptime"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
