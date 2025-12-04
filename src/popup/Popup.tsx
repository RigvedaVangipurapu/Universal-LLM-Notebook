import { useState, useEffect } from 'react';
import { detectPlatform, generateId } from '../utils';
import { saveChat, getNotebooks, initializeDefaultNotebook } from '../storage';
import type { SavedChat, Notebook } from '../types';

export default function Popup() {
  const [platform, setPlatform] = useState<'ChatGPT' | 'Claude' | 'Gemini' | null>(null);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function init() {
      await initializeDefaultNotebook();
      const nbks = await getNotebooks();
      setNotebooks(nbks);
      if (nbks.length > 0) {
        setSelectedNotebookId(nbks[0].id);
      }
      
      // Detect current platform
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url) {
        const detected = detectPlatform(tab.url);
        setPlatform(detected);
      }
    }
    init();
  }, []);

  const handleSave = async () => {
    if (!platform) {
      setError('Platform not detected. Please navigate to ChatGPT, Claude, or Gemini.');
      return;
    }

    setStatus('saving');
    setError('');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id || !tab.url) {
        throw new Error('Could not access current tab');
      }

      // Try to send message first (content script might already be loaded)
      let response;
      try {
        response = await chrome.tabs.sendMessage(tab.id, { action: 'scrape' });
      } catch (msgError) {
        // Content script not loaded, inject it
        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          });
          // Wait for script to initialize
          await new Promise(resolve => setTimeout(resolve, 200));
          // Retry sending message
          response = await chrome.tabs.sendMessage(tab.id, { action: 'scrape' });
        } catch (injectError) {
          throw new Error('Failed to load content script. Please refresh the page and try again.');
        }
      }
      
      if (!response || !response.success) {
        throw new Error('Failed to scrape chat. Make sure you are on a chat page.');
      }

      if (response.messages.length === 0) {
        throw new Error('No messages found. Make sure the chat is loaded.');
      }

      const chat: SavedChat = {
        id: generateId(),
        source: response.platform,
        originalUrl: response.url,
        title: response.title,
        notebookId: selectedNotebookId,
        messages: response.messages,
        capturedAt: Date.now()
      };

      await saveChat(chat);
      setStatus('success');
      
      setTimeout(() => {
        setStatus('idle');
      }, 2000);
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to save chat');
    }
  };

  return (
    <div className="w-80 p-4 bg-white">
      <h1 className="text-xl font-bold mb-4">Save Chat</h1>
      
      {platform ? (
        <div className="mb-4">
          <div className="text-sm text-gray-600 mb-2">Platform detected:</div>
          <div className="text-lg font-semibold text-blue-600">{platform}</div>
        </div>
      ) : (
        <div className="mb-4 text-sm text-red-600">
          Please navigate to ChatGPT, Claude, or Gemini
        </div>
      )}

      {notebooks.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Notebook:
          </label>
          <select
            value={selectedNotebookId}
            onChange={(e) => setSelectedNotebookId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>
                {nb.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="mb-4 p-2 bg-red-50 text-red-600 text-sm rounded">
          {error}
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={!platform || status === 'saving' || notebooks.length === 0}
        className={`w-full py-2 px-4 rounded-md font-medium ${
          status === 'success'
            ? 'bg-green-500 text-white'
            : status === 'saving'
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : platform && notebooks.length > 0
            ? 'bg-blue-500 text-white hover:bg-blue-600'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {status === 'saving' && 'Saving...'}
        {status === 'success' && '✓ Saved!'}
        {status === 'idle' && 'Save Chat'}
        {status === 'error' && 'Try Again'}
      </button>

      <button
        onClick={() => chrome.runtime.openOptionsPage()}
        className="w-full mt-2 py-2 px-4 text-blue-600 hover:text-blue-800 text-sm"
      >
        Open Dashboard →
      </button>
    </div>
  );
}

