import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekmiskin",
  commands: ["cekmiskin"],
  file: "cek/cekmiskin.js",
});
