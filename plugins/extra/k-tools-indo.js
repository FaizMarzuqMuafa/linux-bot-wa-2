import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/indo",
  commands: ["indo"],
  file: "tools/indo.js",
});
