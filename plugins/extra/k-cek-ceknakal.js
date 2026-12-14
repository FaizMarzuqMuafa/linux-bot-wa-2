import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceknakal",
  commands: ["ceknakal"],
  file: "cek/ceknakal.js",
});
