import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:todo",
  commands: ["todo", "tugas", "tugasku", "todolist"],
  execute: createXeryuuFeatureAdapter({
    name: "todo",
    commands: ["todo", "tugas", "tugasku", "todolist"],
    sourceFile: "praktis/todo.js",
  }),
};
