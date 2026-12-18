export const KNOWN_BOTS: { bot: string; re: RegExp }[] = [
  { bot: 'GPTBot', re: /GPTBot/i },
  { bot: 'OAI-SearchBot', re: /OAI-SearchBot/i },
  { bot: 'ChatGPT-User', re: /ChatGPT-User/i },
  { bot: 'ClaudeBot', re: /ClaudeBot/i },
  { bot: 'anthropic-ai', re: /anthropic-ai/i },
  { bot: 'Google-Extended', re: /Google-Extended/i },
  { bot: 'PerplexityBot', re: /PerplexityBot/i },
  { bot: 'Googlebot', re: /Googlebot/i },
  { bot: 'Bingbot', re: /bingbot/i },
];

export function detectBot(ua?: string): string | null {
  if (!ua) return null;
  for (const b of KNOWN_BOTS) if (b.re.test(ua)) return b.bot;
  return null;
}
