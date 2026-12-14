import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkeren",
  commands: ["cekkeren"],
  file: "cek/cekkeren.js",
});
