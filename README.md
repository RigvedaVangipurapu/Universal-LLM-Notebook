# Universal LLM Notebooks Extension

A Chrome Extension (Manifest V3) that allows you to save chat threads from ChatGPT, Claude, and Gemini into organized, searchable notebooks.

## Features

- **Save Chats**: Clip conversations from ChatGPT, Claude, and Gemini
- **Organize**: Create multiple notebooks to organize your saved chats
- **Search**: Full-text search across all saved chats
- **Privacy**: All data stored locally using Chrome's storage API

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. The extension icon should appear in your Chrome toolbar

## Quick Start

1. Navigate to a chat on **ChatGPT** (chat.openai.com), **Claude** (claude.ai), or **Gemini** (gemini.google.com)
2. Click the extension icon in your Chrome toolbar
3. The popup will detect the platform automatically
4. Select a notebook (or use the default "General" notebook)
5. Click "Save Chat" to save the conversation
6. Click "Open Dashboard" to view and search your saved chats

## Usage

1. Navigate to a chat on ChatGPT, Claude, or Gemini
2. Click the extension icon in your Chrome toolbar
3. Select a notebook (or create a new one)
4. Click "Save Chat"
5. Open the Dashboard to view and search your saved chats

## Development

```bash
# Development mode
npm run dev

# Build for production
npm run build
```

## Project Structure

```
├── src/
│   ├── popup/          # Popup UI components
│   ├── dashboard/      # Dashboard UI components
│   ├── types.ts        # TypeScript interfaces
│   ├── storage.ts      # Chrome storage utilities
│   ├── utils.ts        # Utility functions
│   ├── content.js      # Content script for scraping
│   └── background.js   # Background service worker
├── manifest.json       # Extension manifest
└── package.json        # Dependencies
```

## Notes

- The content script selectors may need to be updated if the LLM platforms change their DOM structure
- Icons are placeholder files - replace with actual icons for production
- Storage is limited by Chrome's quota (typically 10MB for extensions)

