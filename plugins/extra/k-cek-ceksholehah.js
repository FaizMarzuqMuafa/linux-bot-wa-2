import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksholehah",
  commands: ["ceksholehah"],
  file: "cek/ceksholehah.js",
});
