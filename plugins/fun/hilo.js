import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hilo",
  commands: ["hilo", "hiloambil", "hilostop", "higherlower"],
  execute: createXeryuuFeatureAdapter({
    name: "hilo",
    commands: ["hilo", "hiloambil", "hilostop", "higherlower"],
    sourceFile: "fun/hilo.js",
  }),
};
