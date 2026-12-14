import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksigma",
  commands: ["ceksigma"],
  file: "cek/ceksigma.js",
});
