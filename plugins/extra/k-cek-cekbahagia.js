import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbahagia",
  commands: ["cekbahagia"],
  file: "cek/cekbahagia.js",
});
