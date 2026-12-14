import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:download/appteka",
  commands: ["appteka"],
  file: "download/appteka.js",
});
