import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kerangajaib":
{
    return replyV1(funMenu.magicShell(text))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kerangajaib",
  commands: ["kerangajaib"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
