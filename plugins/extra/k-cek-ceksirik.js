import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksirik",
  commands: ["ceksirik"],
  file: "cek/ceksirik.js",
});
