import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { handleFixError } from '../../library/errorAssistant.js';

export default withAIImageSupport({
  name: 'fixerror',
  commands: ['fixerror'],
  async execute(context = {}) {
    return handleFixError(context);
  }
});
