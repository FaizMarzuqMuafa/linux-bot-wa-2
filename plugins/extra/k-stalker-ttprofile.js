import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:stalker/ttprofile",
  commands: ["ttprofile"],
  file: "stalker/ttprofile.js",
});
