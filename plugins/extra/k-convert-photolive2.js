import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:convert/photolive2",
  commands: ["photolive2"],
  file: "convert/photolive2.js",
});
