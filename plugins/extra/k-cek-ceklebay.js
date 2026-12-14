import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceklebay",
  commands: ["ceklebay"],
  file: "cek/ceklebay.js",
});
