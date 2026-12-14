import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "menucategories3":
{
    return sendXeryuuCategoryPicker(3)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:menucategories3",
  commands: ["menucategories3"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
