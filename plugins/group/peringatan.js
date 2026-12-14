import warnPlugin from './warn.js';

// .peringatan = alias .warn (sebelumnya lewat plugin lama yang menolak admin).
export default {
  name: 'group:peringatan',
  commands: ['peringatan'],
  execute: context => warnPlugin.execute(context)
};
