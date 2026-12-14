import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbersyukur",
  commands: ["cekbersyukur"],
  file: "cek/cekbersyukur.js",
});
