import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "totalgc":
{
if (!isCreator) return replyV1(mess.owner)

let groups = await conn.groupFetchAllParticipating()
let total = Object.keys(groups).length

await replyV1(\`Total Grup Bot : \${total}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:totalgc",
  commands: ["totalgc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
