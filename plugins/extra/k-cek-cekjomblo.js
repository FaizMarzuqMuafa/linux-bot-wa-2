import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjomblo",
  commands: ["cekjomblo"],
  file: "cek/cekjomblo.js",
});
