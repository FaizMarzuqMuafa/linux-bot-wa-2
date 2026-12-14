import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "xnalzairespon":
{
if (!isCreator) return replyV1(mess.owner)
if (args[0] === "on") {
xnalzAuto = true
await replyV1("✅ Auto respon XnalzNotDev diaktifkan")
}
else if (args[0] === "off") {
xnalzAuto = false
await replyV1("❌ Auto respon XnalzNotDev dimatikan")
}
else {
await replyV1("contoh:\\n.xnalzairespon on\\n.xnalzairespon off")
}

}
break
break
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:xnalzairespon",
  commands: ["xnalzairespon"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
