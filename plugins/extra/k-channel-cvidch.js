import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:channel/cvidch",
  commands: ["cvidch"],
  file: "channel/cvidch.js",
});
