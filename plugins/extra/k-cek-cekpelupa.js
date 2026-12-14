import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpelupa",
  commands: ["cekpelupa"],
  file: "cek/cekpelupa.js",
});
