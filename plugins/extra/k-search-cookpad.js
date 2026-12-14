import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:search/cookpad",
  commands: ["cookpad"],
  file: "search/cookpad.js",
});
