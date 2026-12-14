import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ephoto/amongustext",
  commands: ["amongustext"],
  file: "ephoto/amongustext.js",
});
