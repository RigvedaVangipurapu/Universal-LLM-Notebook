export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

export interface SavedChat {
  id: string;
  source: 'ChatGPT' | 'Claude' | 'Gemini';
  originalUrl: string;
  title: string;
  notebookId: string;
  messages: Message[];
  capturedAt: number;
}

export interface Notebook {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

