import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekcerdas",
  commands: ["cekcerdas"],
  file: "cek/cekcerdas.js",
});
