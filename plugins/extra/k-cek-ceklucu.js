import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceklucu",
  commands: ["ceklucu"],
  file: "cek/ceklucu.js",
});
