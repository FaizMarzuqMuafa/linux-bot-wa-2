import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:listreq",
  commands: ["listreq", "terimareq", "tolakreq", "acceptreq", "rejectreq", "terimasemua", "tolaksemua"],
  execute: createXeryuuFeatureAdapter({
    name: "listreq",
    commands: ["listreq", "terimareq", "tolakreq", "acceptreq", "rejectreq", "terimasemua", "tolaksemua"],
    sourceFile: "group/request.js",
  }),
};
