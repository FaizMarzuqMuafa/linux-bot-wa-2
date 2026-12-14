import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "restart":
{
if (!isCreator) return replyV1(mess.owner)
await replyV1("Memproses _restart server_ . . .")
var file = await fs.readdirSync(projectPath('connection'))
var anu = await file.filter(i => i !== "creds.json")
for (let t of anu) {
await fs.unlinkSync(projectPath('connection', t))
}
await process.send('reset')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:restart",
  commands: ["restart"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
