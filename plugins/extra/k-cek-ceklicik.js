import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceklicik",
  commands: ["ceklicik"],
  file: "cek/ceklicik.js",
});
