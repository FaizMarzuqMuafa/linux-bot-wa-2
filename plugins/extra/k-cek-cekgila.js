import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekgila",
  commands: ["cekgila"],
  file: "cek/cekgila.js",
});
