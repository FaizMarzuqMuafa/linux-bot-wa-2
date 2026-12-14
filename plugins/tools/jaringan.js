import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dns",
  commands: ["dns", "cekdns", "cekip", "ipinfo", "domaininfo", "rdap", "whoisdomain"],
  execute: createXeryuuFeatureAdapter({
    name: "dns",
    commands: ["dns", "cekdns", "cekip", "ipinfo", "domaininfo", "rdap", "whoisdomain"],
    sourceFile: "tools/jaringan.js",
  }),
};
