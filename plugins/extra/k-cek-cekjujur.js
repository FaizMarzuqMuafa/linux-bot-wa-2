import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjujur",
  commands: ["cekjujur"],
  file: "cek/cekjujur.js",
});
