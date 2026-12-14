import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "clc":
{
if (!isCreator) return replyV1(mess.owner)
conn.chatModify({ delete: true, lastMessages: [{ key: m.key, messageTimestamp: m.timestamp }]}, m.chat)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:clc",
  commands: ["clc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
