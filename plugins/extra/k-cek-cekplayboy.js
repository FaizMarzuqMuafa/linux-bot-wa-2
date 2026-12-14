import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekplayboy",
  commands: ["cekplayboy"],
  file: "cek/cekplayboy.js",
});
