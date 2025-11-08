document.addEventListener('DOMContentLoaded', async () => {
  const titleInput = document.getElementById('title');
  const urlInput = document.getElementById('url');
  const descriptionInput = document.getElementById('description');
  const tagsInput = document.getElementById('tags');
  const saveButton = document.getElementById('saveButton');
  const statusDiv = document.getElementById('status');

  // Get current tab info
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Pre-fill URL and title
  urlInput.value = tab.url || '';
  titleInput.value = tab.title || '';

  saveButton.addEventListener('click', async () => {
    const title = titleInput.value.trim();
    const url = urlInput.value.trim();
    const description = descriptionInput.value.trim();
    const tags = tagsInput.value.split(',').map(tag => tag.trim()).filter(Boolean);

    if (!title || !url) {
      showStatus('Title and URL are required', 'error');
      return;
    }

    try {
      saveButton.disabled = true;
      saveButton.textContent = 'Saving...';
      
      const response = await fetch('http://localhost:9002/api/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await getAuthToken()}`
        },
        body: JSON.stringify({
          url: url,
          metadata: {
            title,
            description,
            tags
          }
        })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      showStatus('Saved successfully!', 'success');
      setTimeout(() => window.close(), 1000);
    } catch (error) {
      console.error('Error saving item:', error);
      showStatus('Failed to save. ' + error.message, 'error');
      saveButton.disabled = false;
      saveButton.textContent = 'Save to MyRepo';
    }
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
  }

  async function getAuthToken() {
    // Get token from Chrome storage
    const result = await chrome.storage.sync.get(['authToken']);
    return result.authToken;
  }
});
