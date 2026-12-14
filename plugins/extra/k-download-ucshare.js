import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:download/ucshare",
  commands: ["ucshare"],
  file: "download/ucshare.js",
});
