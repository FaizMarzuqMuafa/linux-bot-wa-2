import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:download/apkdl",
  commands: ["apkdl"],
  file: "download/apkdl.js",
});
