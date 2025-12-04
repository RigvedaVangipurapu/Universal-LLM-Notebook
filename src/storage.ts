import type { SavedChat, Notebook } from './types';

const NOTEBOOKS_KEY = 'notebooks';
const CHATS_KEY = 'chats';

export async function getNotebooks(): Promise<Notebook[]> {
  const result = await chrome.storage.local.get(NOTEBOOKS_KEY);
  return result[NOTEBOOKS_KEY] || [];
}

export async function saveNotebook(notebook: Notebook): Promise<void> {
  const notebooks = await getNotebooks();
  const index = notebooks.findIndex(n => n.id === notebook.id);
  if (index >= 0) {
    notebooks[index] = notebook;
  } else {
    notebooks.push(notebook);
  }
  await chrome.storage.local.set({ [NOTEBOOKS_KEY]: notebooks });
}

export async function deleteNotebook(notebookId: string): Promise<void> {
  const notebooks = await getNotebooks();
  const filtered = notebooks.filter(n => n.id !== notebookId);
  await chrome.storage.local.set({ [NOTEBOOKS_KEY]: filtered });
  
  // Also remove chats from this notebook
  const chats = await getChats();
  const updatedChats = chats.filter(c => c.notebookId !== notebookId);
  await chrome.storage.local.set({ [CHATS_KEY]: updatedChats });
}

export async function getChats(): Promise<SavedChat[]> {
  const result = await chrome.storage.local.get(CHATS_KEY);
  return result[CHATS_KEY] || [];
}

export async function saveChat(chat: SavedChat): Promise<void> {
  const chats = await getChats();
  chats.push(chat);
  await chrome.storage.local.set({ [CHATS_KEY]: chats });
}

export async function deleteChat(chatId: string): Promise<void> {
  const chats = await getChats();
  const filtered = chats.filter(c => c.id !== chatId);
  await chrome.storage.local.set({ [CHATS_KEY]: filtered });
}

export async function searchChats(query: string): Promise<SavedChat[]> {
  const chats = await getChats();
  const lowerQuery = query.toLowerCase();
  return chats.filter(chat => 
    chat.title.toLowerCase().includes(lowerQuery) ||
    chat.messages.some(msg => msg.content.toLowerCase().includes(lowerQuery))
  );
}

// Initialize default notebook
export async function initializeDefaultNotebook(): Promise<void> {
  const notebooks = await getNotebooks();
  if (notebooks.length === 0) {
    const defaultNotebook: Notebook = {
      id: 'general',
      name: 'General',
      color: '#3b82f6',
      createdAt: Date.now()
    };
    await saveNotebook(defaultNotebook);
  }
}

