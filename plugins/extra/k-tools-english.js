import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/english",
  commands: ["english"],
  file: "tools/english.js",
});
