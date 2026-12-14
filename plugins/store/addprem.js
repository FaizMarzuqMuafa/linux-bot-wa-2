import { runAddPremium } from '../../library/premiumCommand.js';

export default {
  name: 'addprem',
  commands: ['addprem'],
  async execute(context = {}) {
    return runAddPremium(context, 'ADDPREM');
  }
};
