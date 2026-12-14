import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttscrollclose": {
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.close(ctx);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttscrollclose",
  commands: ["ttscrollclose"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
