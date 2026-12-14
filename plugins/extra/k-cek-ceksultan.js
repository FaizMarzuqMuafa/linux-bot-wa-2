import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksultan",
  commands: ["ceksultan"],
  file: "cek/ceksultan.js",
});
