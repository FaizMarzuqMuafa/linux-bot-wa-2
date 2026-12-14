import { handleCheckError } from '../../library/errorAssistant.js';

export default {
  name: 'checkerror',
  commands: ['checkerror'],
  async execute(context = {}) {
    return handleCheckError(context);
  }
};
