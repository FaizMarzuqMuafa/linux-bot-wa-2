import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/driveinfo",
  commands: ["driveinfo"],
  file: "tools/driveinfo.js",
});
