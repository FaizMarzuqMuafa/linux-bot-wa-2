import cekQr from '../../library/cekQr.js';

export default {
  name: "xeryuu:cekqr",
  commands: ["cekqr"],
  async execute(context) {
    return cekQr.handleCommand(context);
  },
};
