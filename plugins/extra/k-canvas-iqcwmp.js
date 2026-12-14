import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:canvas/iqcwmp",
  commands: ["iqcwmp", "wmp"],
  file: "canvas/iqcwmp.js",
});
