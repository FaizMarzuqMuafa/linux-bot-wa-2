import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpemarah",
  commands: ["cekpemarah"],
  file: "cek/cekpemarah.js",
});
