import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cektegas",
  commands: ["cektegas"],
  file: "cek/cektegas.js",
});
