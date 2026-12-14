import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksabar",
  commands: ["ceksabar"],
  file: "cek/ceksabar.js",
});
