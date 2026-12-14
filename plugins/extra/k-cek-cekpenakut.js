import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpenakut",
  commands: ["cekpenakut"],
  file: "cek/cekpenakut.js",
});
