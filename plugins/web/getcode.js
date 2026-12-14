import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "getcode":
{
  const messType = m.quoted ? { [m.quoted.mtype]:m.quoted } : { [m.mtype]:m.message };
  const formattedJson = JSON.stringify(messType, null, 2);
  conn.relayMessage(m.chat, {
    "extendedTextMessage": {
      "text": formattedJson
    }
  }, {});
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:getcode",
  commands: ["getcode"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
