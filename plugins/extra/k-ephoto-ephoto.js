import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ephoto/ephoto",
  commands: ["ephoto"],
  file: "ephoto/ephoto.js",
});
