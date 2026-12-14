import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkepo",
  commands: ["cekkepo"],
  file: "cek/cekkepo.js",
});
