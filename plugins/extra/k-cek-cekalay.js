import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekalay",
  commands: ["cekalay"],
  file: "cek/cekalay.js",
});
