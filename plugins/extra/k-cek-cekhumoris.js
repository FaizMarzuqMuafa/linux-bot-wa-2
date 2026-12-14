import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekhumoris",
  commands: ["cekhumoris"],
  file: "cek/cekhumoris.js",
});
