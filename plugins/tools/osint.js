import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';
import { createOsintMessageGuard } from '../../library/osintMessageGuard.js';

const claimMessage = createOsintMessageGuard();
const executeFeature = createXeryuuFeatureAdapter({
  name: "osint",
  commands: ["osint", "cekosint", "telusur"],
  sourceFile: "tools/osint.js",
});

export default {
  name: "xeryuu:osint",
  commands: ["osint", "cekosint", "telusur"],
  async execute(context = {}) {
    if (!claimMessage(context?.m)) return true;
    return executeFeature(context);
  },
};
