// Content script for scraping chat conversations

function scrapeChatGPT() {
  const messages = [];
  const messageElements = document.querySelectorAll('[data-message-author-role]');
  
  messageElements.forEach((el, index) => {
    const role = el.getAttribute('data-message-author-role');
    if (role === 'user' || role === 'assistant') {
      // Find the message content - ChatGPT structure may vary
      const contentEl = el.querySelector('[data-message-content]') || 
                       el.querySelector('.markdown') ||
                       el.querySelector('.whitespace-pre-wrap');
      
      if (contentEl) {
        messages.push({
          id: `msg-${index}`,
          role: role === 'user' ? 'user' : 'assistant',
          content: contentEl.textContent || contentEl.innerText || '',
          timestamp: Date.now()
        });
      }
    }
  });
  
  return messages;
}

function scrapeClaude() {
  const messages = [];
  // Claude selectors - may need adjustment
  const userMessages = document.querySelectorAll('.font-user-message, [class*="user-message"]');
  const assistantMessages = document.querySelectorAll('.font-claude-message, [class*="claude-message"]');
  
  // Try to match user and assistant messages in order
  const allMessages = document.querySelectorAll('[class*="message"], [class*="Message"]');
  
  allMessages.forEach((el, index) => {
    const text = el.textContent || el.innerText || '';
    if (!text.trim()) return;
    
    // Determine role based on class or position
    let role = 'assistant';
    if (el.className.includes('user') || el.className.includes('User')) {
      role = 'user';
    }
    
    messages.push({
      id: `msg-${index}`,
      role,
      content: text.trim(),
      timestamp: Date.now()
    });
  });
  
  return messages;
}

function scrapeGemini() {
  const messages = [];
  // Gemini selectors - may need adjustment
  const messageElements = document.querySelectorAll('[class*="message"], [class*="Message"], [data-message]');
  
  messageElements.forEach((el, index) => {
    const text = el.textContent || el.innerText || '';
    if (!text.trim()) return;
    
    let role = 'assistant';
    if (el.className.includes('user') || el.getAttribute('data-role') === 'user') {
      role = 'user';
    }
    
    messages.push({
      id: `msg-${index}`,
      role,
      content: text.trim(),
      timestamp: Date.now()
    });
  });
  
  return messages;
}

// Listen for scrape requests from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scrape') {
    const url = window.location.href;
    let messages = [];
    let platform = 'ChatGPT';
    
    if (url.includes('chat.openai.com') || url.includes('chatgpt.com')) {
      messages = scrapeChatGPT();
      platform = 'ChatGPT';
    } else if (url.includes('claude.ai')) {
      messages = scrapeClaude();
      platform = 'Claude';
    } else if (url.includes('gemini.google.com')) {
      messages = scrapeGemini();
      platform = 'Gemini';
    }
    
    const title = document.title || messages[0]?.content?.substring(0, 50) || 'Untitled Chat';
    
    sendResponse({
      success: true,
      platform,
      title,
      url,
      messages
    });
    
    return true; // Keep channel open for async response
  }
});

