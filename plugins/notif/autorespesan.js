import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "autorespesan":
{
if (!isOwner) return replyV1("Owner only")

if (args[0] === "on") {
autoRes = true
await replyV1("Auto respon diaktifkan")
} else if (args[0] === "off") {
autoRes = false
await replyV1("Auto respon dimatikan")
} else {
await replyV1("Contoh:\\n.autores on\\n.autores off")
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:autorespesan",
  commands: ["autorespesan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
