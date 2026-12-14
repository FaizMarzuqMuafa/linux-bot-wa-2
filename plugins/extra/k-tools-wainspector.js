import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/wainspector",
  commands: ["wainspector"],
  file: "tools/wainspector.js",
});
