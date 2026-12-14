import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekmalas",
  commands: ["cekmalas"],
  file: "cek/cekmalas.js",
});
