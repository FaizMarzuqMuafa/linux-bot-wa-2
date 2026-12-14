import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttscrollprev": {
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.prev(ctx);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttscrollprev",
  commands: ["ttscrollprev"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
