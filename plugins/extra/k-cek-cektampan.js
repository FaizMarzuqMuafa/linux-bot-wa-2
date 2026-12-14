import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cektampan",
  commands: ["cektampan"],
  file: "cek/cektampan.js",
});
