import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekgenit",
  commands: ["cekgenit"],
  file: "cek/cekgenit.js",
});
