// Context menu for right-click saving
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveToMyRepo',
    title: 'Save to MyRepo',
    contexts: ['page', 'selection', 'link']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'saveToMyRepo') {
    const url = info.linkUrl || info.pageUrl;
    const title = info.selectionText || tab.title;
    
    // Open popup with pre-filled data
    chrome.windows.create({
      url: `popup.html?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      type: 'popup',
      width: 400,
      height: 500
    });
  }
});

// Handle keyboard shortcut
chrome.commands.onCommand.addListener((command) => {
  if (command === 'save-current-page') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      chrome.windows.create({
        url: `popup.html?url=${encodeURIComponent(tab.url)}&title=${encodeURIComponent(tab.title)}`,
        type: 'popup',
        width: 400,
        height: 500
      });
    });
  }
});

// Handle authentication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveAuthToken') {
    chrome.storage.sync.set({ authToken: request.token }, () => {
      sendResponse({ success: true });
    });
    return true; // Required for async response
  } else if (request.action === 'getAuthToken') {
    chrome.storage.sync.get(['authToken'], (result) => {
      sendResponse({ token: result.authToken });
    });
    return true; // Required for async response
  }
});
