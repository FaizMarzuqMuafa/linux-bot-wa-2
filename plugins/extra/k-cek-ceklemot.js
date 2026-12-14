import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceklemot",
  commands: ["ceklemot"],
  file: "cek/ceklemot.js",
});
