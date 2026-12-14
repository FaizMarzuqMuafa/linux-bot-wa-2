import { tidyWaText } from './waTidy.js';

const PLAIN_COMMANDS = new Set([
  'ai', 'ask', 'pix', 'chatgpt', 'chatgpt2', 'gpt', 'openai', 'gemini', 'gem', 'gai',
  'claude', 'bard', 'copilotthink', 'agent', 'agen', 'omp', 'aiagent', 'dolphin',
  'epsilon', 'felo', 'gita', 'jeeves', 'kurumi', 'muslim-ai', 'powerbrain', 'publicai',
  'quillbot', 'airealtime', 'paimon', 'aipaimon', 'dion', 'dionreset', 'dionclear',
  'duckai', 'duck', 'duckchat', 'ddgai', 'fishai', 'fixerror', 'kimi', 'koding', 'kode',
  'code', 'coding', 'ngoding', 'metaai', 'richaim', 'characterai', 'cai', 'csearch',
  'cimport', 'cchat', 'creset', 'parafrase', 'aiclear', 'resetai', 'translate', 'tr',
  'terjemah', 'ringkas', 'summarize', 'rangkum', 'guildmaster', 'xnalzairespon',
  'waguri', 'privateai', 'weton', 'weton2', 'primbon', 'lirik', 'liriklagu',
  'lyrics', 'tebaklirik', 'dongeng', 'pantun', 'quotes', 'quote', 'cerpen', 'cerita',
  'puisi', 'syair', 'ramalan', 'zodiak', 'motivasi', 'kisah', 'story', 'storywa'
]);

function convertMarkdownTables(value) {
  const lines = String(value || '').split('\n');
  const output = [];
  let inCode = false;
  const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
  const isDivider = line => /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.trim().startsWith('```')) { inCode = !inCode; output.push(line); continue; }
    if (inCode || !line.includes('|') || !isDivider(lines[index + 1] || '')) { output.push(line); continue; }
    const headers = cells(line);
    index += 2;
    while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
      const values = cells(lines[index]);
      const fields = headers.map((header, cellIndex) => ({ header, value: values[cellIndex] || '' }))
        .filter(field => field.header && field.value);
      if (fields.length) output.push(`• ${fields.map(field => `**${field.header}:** ${field.value}`).join(' · ')}`);
      index += 1;
    }
    index -= 1;
  }
  return output.join('\n').replace(/\n{3,}/g, '\n\n');
}

function convertAsciiTables(value) {
  const lines = String(value || '').split('\n');
  const output = [];
  let inCode = false;
  const isBorder = line => /^\s*\+(?:[-=]+\+){2,}\s*$/.test(line);
  const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.trim().startsWith('```')) { inCode = !inCode; output.push(line); continue; }
    if (inCode || !isBorder(line) || !lines[index + 1]?.includes('|') || !isBorder(lines[index + 2] || '')) {
      output.push(line);
      continue;
    }

    const headers = cells(lines[index + 1]);
    const rows = [];
    let cursor = index + 3;
    while (cursor < lines.length && !isBorder(lines[cursor])) {
      if (lines[cursor].includes('|')) {
        const values = cells(lines[cursor]);
        const fields = headers.map((header, cellIndex) => ({ header, value: values[cellIndex] || '' }))
          .filter(field => field.header && field.value);
        if (fields.length) rows.push(`• ${fields.map(field => `**${field.header}:** ${field.value}`).join(' · ')}`);
      } else if (lines[cursor].trim()) {
        break;
      }
      cursor += 1;
    }

    if (!rows.length) {
      output.push(line);
      continue;
    }
    output.push(...rows);
    index = cursor < lines.length && isBorder(lines[cursor]) ? cursor : cursor - 1;
  }
  return output.join('\n').replace(/\n{3,}/g, '\n\n');
}

function shouldUsePlainText(text, commandName) {
  const command = String(commandName || '').trim().toLowerCase();
  if (PLAIN_COMMANDS.has(command)) return true;
  if (/^(?:ai|chatgpt|gpt|claude|gemini|copilot|deepseek|perplexity|agent)/.test(command)) return true;
  if (text.length > 280) return true;
  if ((text.match(/\n/g) || []).length >= 7) return true;
  if (/\n\s*\n/.test(text)) return true;
  if (/\b(menu|daftar fitur|list fitur|katalog|pilih menu)\b/i.test(text)) return true;
  return false;
}

export function styleXeryuuReplyText(value, commandName = '') {
  const original = String(value ?? '');
  const text = original.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\r/g, '\r');
  const command = String(commandName || '').trim().toLowerCase();
  const aiLike = PLAIN_COMMANDS.has(command) || /^(?:ai|chatgpt|gpt|claude|gemini|copilot|deepseek|perplexity|agent)/.test(command);
  const normalized = aiLike ? convertAsciiTables(convertMarkdownTables(text)) : text;
  const trimmed = normalized.trim();
  if (!trimmed || /^```[\s\S]*```$/.test(trimmed)) return text;
  if (/@[1-9]\d{4,15}(?!\d)/.test(normalized)) return tidyWaText(normalized);
  if (shouldUsePlainText(normalized, commandName)) return tidyWaText(normalized);
  return '```' + normalized.replace(/\*/g, '') + '```';
}

export default styleXeryuuReplyText;
