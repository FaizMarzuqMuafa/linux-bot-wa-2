import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekpemalas",
  commands: ["cekpemalas"],
  file: "cek/cekpemalas.js",
});
