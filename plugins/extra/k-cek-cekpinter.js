import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpinter",
  commands: ["cekpinter"],
  file: "cek/cekpinter.js",
});
