import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:download/applemusicdl",
  commands: ["amcari", "amplay", "applecari"],
  file: "download/applemusicdl.js",
});
