import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjulid",
  commands: ["cekjulid"],
  file: "cek/cekjulid.js",
});
