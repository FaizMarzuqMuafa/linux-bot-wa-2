import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cp":
{
    return showConvertPulsaOperators(0)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cp",
  commands: ["cp"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
