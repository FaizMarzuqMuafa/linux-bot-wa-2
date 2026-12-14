import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceknoob",
  commands: ["ceknoob"],
  file: "cek/ceknoob.js",
});
