import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksholeh",
  commands: ["ceksholeh"],
  file: "cek/ceksholeh.js",
});
