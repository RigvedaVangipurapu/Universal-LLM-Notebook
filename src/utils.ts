export function detectPlatform(url: string): 'ChatGPT' | 'Claude' | 'Gemini' | null {
  if (url.includes('chat.openai.com') || url.includes('chatgpt.com')) return 'ChatGPT';
  if (url.includes('claude.ai')) return 'Claude';
  if (url.includes('gemini.google.com')) return 'Gemini';
  return null;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

