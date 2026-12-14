import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjelek",
  commands: ["cekjelek"],
  file: "cek/cekjelek.js",
});
