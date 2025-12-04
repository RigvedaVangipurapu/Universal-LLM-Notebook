import { useState, useEffect } from 'react';
import { getChats, getNotebooks, saveNotebook, deleteNotebook, deleteChat, searchChats, initializeDefaultNotebook } from '../storage';
import { generateId } from '../utils';
import type { SavedChat, Notebook } from '../types';

export default function Dashboard() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [chats, setChats] = useState<SavedChat[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string | null>(null);
  const [selectedChat, setSelectedChat] = useState<SavedChat | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewNotebook, setShowNewNotebook] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      searchChats(searchQuery).then(setChats);
    } else {
      loadChats();
    }
  }, [searchQuery]);

  async function loadData() {
    await initializeDefaultNotebook();
    const nbks = await getNotebooks();
    setNotebooks(nbks);
    if (nbks.length > 0 && !selectedNotebookId) {
      setSelectedNotebookId(nbks[0].id);
    }
    loadChats();
  }

  async function loadChats() {
    const allChats = await getChats();
    if (selectedNotebookId) {
      setChats(allChats.filter(c => c.notebookId === selectedNotebookId));
    } else {
      setChats(allChats);
    }
  }

  useEffect(() => {
    loadChats();
  }, [selectedNotebookId]);

  async function handleCreateNotebook() {
    if (!newNotebookName.trim()) return;
    
    const notebook: Notebook = {
      id: generateId(),
      name: newNotebookName.trim(),
      color: '#3b82f6',
      createdAt: Date.now()
    };
    
    await saveNotebook(notebook);
    setNewNotebookName('');
    setShowNewNotebook(false);
    loadData();
  }

  async function handleDeleteNotebook(id: string) {
    if (confirm('Delete this notebook? All chats in it will be deleted too.')) {
      await deleteNotebook(id);
      if (selectedNotebookId === id) {
        setSelectedNotebookId(null);
      }
      loadData();
    }
  }

  async function handleDeleteChat(id: string) {
    if (confirm('Delete this chat?')) {
      await deleteChat(id);
      loadChats();
      if (selectedChat?.id === id) {
        setSelectedChat(null);
      }
    }
  }

  const filteredChats = selectedNotebookId 
    ? chats.filter(c => c.notebookId === selectedNotebookId)
    : chats;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold">Notebooks</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          <button
            onClick={() => setSelectedNotebookId(null)}
            className={`w-full text-left px-3 py-2 rounded mb-1 ${
              selectedNotebookId === null ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
            }`}
          >
            All Chats
          </button>
          
          {notebooks.map((nb) => (
            <div key={nb.id} className="flex items-center group">
              <button
                onClick={() => setSelectedNotebookId(nb.id)}
                className={`flex-1 text-left px-3 py-2 rounded mb-1 ${
                  selectedNotebookId === nb.id ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: nb.color }}
                  />
                  {nb.name}
                </div>
              </button>
              <button
                onClick={() => handleDeleteNotebook(nb.id)}
                className="opacity-0 group-hover:opacity-100 text-red-500 px-2"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {showNewNotebook ? (
          <div className="p-4 border-t border-gray-200">
            <input
              type="text"
              value={newNotebookName}
              onChange={(e) => setNewNotebookName(e.target.value)}
              placeholder="Notebook name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-2"
              onKeyPress={(e) => e.key === 'Enter' && handleCreateNotebook()}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreateNotebook}
                className="flex-1 bg-blue-500 text-white py-1 px-3 rounded text-sm"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowNewNotebook(false);
                  setNewNotebookName('');
                }}
                className="flex-1 bg-gray-200 py-1 px-3 rounded text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => setShowNewNotebook(true)}
              className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
            >
              + New Notebook
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Search Bar */}
        <div className="p-4 bg-white border-b border-gray-200">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Chat List */}
        {!selectedChat ? (
          <div className="flex-1 overflow-y-auto p-4">
            {filteredChats.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                {searchQuery ? 'No chats found' : 'No chats saved yet'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer"
                    onClick={() => setSelectedChat(chat)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{chat.title}</h3>
                        <div className="text-sm text-gray-500 mb-2">
                          {chat.source} • {new Date(chat.capturedAt).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-600 line-clamp-2">
                          {chat.messages[0]?.content.substring(0, 100)}...
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChat(chat.id);
                        }}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Chat Viewer */
          <div className="flex-1 overflow-y-auto p-4">
            <div className="max-w-4xl mx-auto">
              <div className="mb-4 flex items-center justify-between">
                <button
                  onClick={() => setSelectedChat(null)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  ← Back
                </button>
                <button
                  onClick={() => handleDeleteChat(selectedChat.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
              
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h1 className="text-2xl font-bold mb-2">{selectedChat.title}</h1>
                <div className="text-sm text-gray-500 mb-6">
                  {selectedChat.source} • {new Date(selectedChat.capturedAt).toLocaleString()}
                </div>

                <div className="space-y-4">
                  {selectedChat.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-blue-50 border-l-4 border-blue-500'
                          : 'bg-gray-50 border-l-4 border-gray-400'
                      }`}
                    >
                      <div className="font-semibold text-sm mb-2 text-gray-600">
                        {msg.role === 'user' ? 'You' : selectedChat.source}
                      </div>
                      <div className="whitespace-pre-wrap text-gray-800">
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

