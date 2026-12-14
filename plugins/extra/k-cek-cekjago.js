import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjago",
  commands: ["cekjago"],
  file: "cek/cekjago.js",
});
