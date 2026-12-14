import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekmunafik",
  commands: ["cekmunafik"],
  file: "cek/cekmunafik.js",
});
