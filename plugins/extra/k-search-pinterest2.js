import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:search/pinterest2",
  commands: ["pinterest2"],
  file: "search/pinterest2.js",
});
