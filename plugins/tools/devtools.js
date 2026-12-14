import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:devtools",
  commands: ["devtools", "urlenc", "urldec", "hexenc", "hexdec", "jwt", "epoch", "timestamp", "regex", "jsonfmt", "json", "slug", "bytes", "htmlenc", "htmldec", "csvjson", "cron"],
  execute: createXeryuuFeatureAdapter({
    name: "devtools",
    commands: ["devtools", "urlenc", "urldec", "hexenc", "hexdec", "jwt", "epoch", "timestamp", "regex", "jsonfmt", "json", "slug", "bytes", "htmlenc", "htmldec", "csvjson", "cron"],
    sourceFile: "tools/devtools.js",
  }),
};
