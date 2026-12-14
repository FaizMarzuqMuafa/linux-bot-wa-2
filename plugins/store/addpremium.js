import { runAddPremium } from '../../library/premiumCommand.js';

export default {
  name: 'addpremium',
  commands: ['addpremium'],
  async execute(context = {}) {
    return runAddPremium(context, 'ADDPREMIUM');
  }
};
