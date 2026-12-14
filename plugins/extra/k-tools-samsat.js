import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/samsat",
  commands: ["samsat", "infoplat", "platsamsat"],
  file: "tools/samsat.js",
});
