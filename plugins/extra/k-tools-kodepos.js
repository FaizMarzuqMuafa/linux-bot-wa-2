import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/kodepos",
  commands: ["kodepos"],
  file: "tools/kodepos.js",
});
