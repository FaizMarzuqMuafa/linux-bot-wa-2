import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/cekhosting",
  commands: ["cekhosting"],
  file: "tools/cekhosting.js",
});
