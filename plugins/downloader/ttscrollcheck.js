import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttscrollcheck": {
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.checkProvider(ctx);
}
break
}`;

export default createLegacyCommandPlugin({
  name: 'command:ttscrollcheck',
  commands: ['ttscrollcheck'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
