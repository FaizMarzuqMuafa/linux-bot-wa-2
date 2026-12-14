import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkuat",
  commands: ["cekkuat"],
  file: "cek/cekkuat.js",
});
