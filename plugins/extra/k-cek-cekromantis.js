import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekromantis",
  commands: ["cekromantis"],
  file: "cek/cekromantis.js",
});
