import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkacung",
  commands: ["cekkacung"],
  file: "cek/cekkacung.js",
});
