import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbaper",
  commands: ["cekbaper"],
  file: "cek/cekbaper.js",
});
