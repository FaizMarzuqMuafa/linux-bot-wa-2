import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpemberani",
  commands: ["cekpemberani"],
  file: "cek/cekpemberani.js",
});
