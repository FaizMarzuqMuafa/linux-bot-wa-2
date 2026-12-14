import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceknyebelin",
  commands: ["ceknyebelin"],
  file: "cek/ceknyebelin.js",
});
