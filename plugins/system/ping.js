import { handlePingCommand, warmUpPingGeo } from '../../library/pingCard.js';

// Ambil lokasi/ISP server di latar belakang saat bot start, supaya .ping pertama tidak menunggu.
warmUpPingGeo();

export default {
  name: 'command:ping',
  commands: ['ping'],
  execute: handlePingCommand
};
