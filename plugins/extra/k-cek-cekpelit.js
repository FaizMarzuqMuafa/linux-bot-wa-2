import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpelit",
  commands: ["cekpelit"],
  file: "cek/cekpelit.js",
});
