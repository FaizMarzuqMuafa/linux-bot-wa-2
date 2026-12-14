import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ai/blackbox",
  commands: ["blackbox"],
  file: "ai/blackbox.js",
});
