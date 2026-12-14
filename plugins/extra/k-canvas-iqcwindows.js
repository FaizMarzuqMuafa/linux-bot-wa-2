import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:canvas/iqcwindows",
  commands: ["iqcwin", "iqcwindow"],
  file: "canvas/iqcwindows.js",
});
