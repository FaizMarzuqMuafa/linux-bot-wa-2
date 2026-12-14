import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjenius",
  commands: ["cekjenius"],
  file: "cek/cekjenius.js",
});
