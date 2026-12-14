import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "semua2":
{
    return sendXeryuuCategoryPicker(1)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:semua2",
  commands: ["semua2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
