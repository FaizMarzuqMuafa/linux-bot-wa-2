import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekrakus",
  commands: ["cekrakus"],
  file: "cek/cekrakus.js",
});
