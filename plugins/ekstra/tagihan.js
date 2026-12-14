import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tagihan",
  commands: ["tagihan", "bill", "bayar", "tagihanku"],
  execute: createXeryuuFeatureAdapter({
    name: "tagihan",
    commands: ["tagihan", "bill", "bayar", "tagihanku"],
    sourceFile: "ekstra/tagihan.js",
  }),
};
