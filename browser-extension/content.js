// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'savePage') {
    const pageData = {
      title: document.title,
      url: window.location.href,
      description: document.querySelector('meta[name="description"]')?.content || '',
      tags: Array.from(document.querySelectorAll('meta[name="keywords"]'))
        .map(meta => meta.content.split(','))
        .flat()
        .map(tag => tag.trim())
        .filter(Boolean)
    };
    
    // Send the data back to the background script
    chrome.runtime.sendMessage({ 
      action: 'pageData', 
      data: pageData 
    });
  }
});

// Listen for page load to extract metadata
window.addEventListener('load', () => {
  // This can be used to enhance the extension's capabilities
  // For example, extracting more metadata or setting up page-specific behaviors
});
