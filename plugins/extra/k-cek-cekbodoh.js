import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbodoh",
  commands: ["cekbodoh"],
  file: "cek/cekbodoh.js",
});
