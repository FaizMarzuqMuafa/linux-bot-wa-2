import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekngeselin",
  commands: ["cekngeselin"],
  file: "cek/cekngeselin.js",
});
