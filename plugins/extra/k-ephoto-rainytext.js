import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ephoto/rainytext",
  commands: ["rainytext"],
  file: "ephoto/rainytext.js",
});
