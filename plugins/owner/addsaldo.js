import crypto from 'node:crypto';
import economy from '../../library/economy.js';

const MAX_PER_COMMAND = 10_000_000;
const rp = value => `Rp${Number(value || 0).toLocaleString('id-ID')}`;

function parseAmount(raw) {
  const text = String(raw || '').toLowerCase().replace(/[.,_\s]/g, '');
  const match = text.match(/^(\d+)(k|rb|jt)?$/);
  if (!match) return null;
  const value = Number(match[1]) * ({ k: 1e3, rb: 1e3, jt: 1e6 }[match[2]] || 1);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

const looksLikePhone = token => /^\+?\d{10,15}$/.test(String(token).replace(/[\s\-()]/g, ''));

function resolveTarget(ctx, args) {
  const message = ctx.m || {};
  const mentioned = Array.isArray(message.mentionedJid) ? message.mentionedJid[0] : '';
  const quoted = message.quoted?.sender || '';
  const phoneToken = args.find(looksLikePhone);
  const phone = phoneToken ? String(phoneToken).replace(/\D/g, '') : '';
  const target = mentioned || quoted || (phone ? `${phone}@s.whatsapp.net` : '') || message.sender || '';
  return /^[^@\s]+@(s\.whatsapp\.net|lid)$/.test(target) ? target : '';
}

export default {
  name: 'addsaldo',
  commands: ['addsaldo'],

  async execute(ctx = {}) {
    const reply = ctx.replyV1 || ctx.reply;
    const say = async text => { if (typeof reply === 'function') await reply(text); return true; };
    const prefix = ctx.prefix || '.';

    if (!ctx.isCreator) return say('⛔ Command ini khusus owner.');

    const args = Array.isArray(ctx.args) ? ctx.args.map(String) : [];
    const amountToken = args.find(token => !token.startsWith('@') && !looksLikePhone(token) && parseAmount(token));
    const amount = parseAmount(amountToken);
    if (!amount) {
      return say(`Contoh:\n${prefix}addsaldo 10000\n${prefix}addsaldo 10k @user\n${prefix}addsaldo 5000 628123456789\n\nTanpa target = saldo kamu sendiri. Maksimal ${rp(MAX_PER_COMMAND)} per command.`);
    }
    if (amount > MAX_PER_COMMAND) return say(`❌ Maksimal ${rp(MAX_PER_COMMAND)} per command.`);

    const target = resolveTarget(ctx, args);
    if (!target) return say('❌ Target tidak valid. Mention user, balas pesannya, atau tulis nomor lengkap (contoh 628123456789).');

    try {
      const key = `owner-addsaldo:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`;
      const result = economy.applyMoneyTransaction(target, amount, key, `Tambah saldo oleh owner (addsaldo) dari ${ctx.m?.sender || 'owner'}`);
      return say(`✅ Saldo ditambah ${rp(amount)}\nUser: ${target.split('@')[0]}\nSaldo sekarang: ${rp(result.balance)}\n\nSaldo ini bisa dipakai untuk membeli NOKOS dan top up game.`);
    } catch (error) {
      return say(`❌ Gagal menambah saldo: ${error?.message || error}`);
    }
  }
};
