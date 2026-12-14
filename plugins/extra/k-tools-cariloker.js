import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/cariloker",
  commands: ["cariloker"],
  file: "tools/cariloker.js",
});
