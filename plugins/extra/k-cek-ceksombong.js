import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/ceksombong",
  commands: ["ceksombong"],
  file: "cek/ceksombong.js",
});
