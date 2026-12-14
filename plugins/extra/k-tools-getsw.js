import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/getsw",
  commands: ["getsw"],
  file: "tools/getsw.js",
});
