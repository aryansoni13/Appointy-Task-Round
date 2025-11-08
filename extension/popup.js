const API_ENDPOINT = 'http://localhost:9002/api/save'; // This should be configurable

document.addEventListener('DOMContentLoaded', () => {
  const savePageBtn = document.getElementById('save-page');
  const saveHighlightBtn = document.getElementById('save-highlight');
  const imageUploadInput = document.getElementById('image-upload');
  const statusDiv = document.getElementById('status');

  const showStatus = (message, isError = false) => {
    statusDiv.textContent = message;
    statusDiv.style.color = isError ? '#D9534F' : '#8458B3';
    setTimeout(() => {
      statusDiv.textContent = '';
    }, 3000);
  };

  const fakeApiCall = (payload) => {
    console.log('Simulating API call to:', API_ENDPOINT);
    console.log('Payload:', payload);

    showStatus('Saving to SynapseAI...');
    
    // Simulate network delay
    setTimeout(() => {
      // Simulate a successful response
      showStatus('Content saved!');
      // In a real extension, you would use fetch:
      /*
      fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      .then(response => response.json())
      .then(data => {
        console.log('Success:', data);
        showStatus('Content saved!');
      })
      .catch((error) => {
        console.error('Error:', error);
        showStatus('Failed to save.', true);
      });
      */
    }, 1000);
  };

  savePageBtn.addEventListener('click', () => {
    // In a real extension, you'd get the current tab's URL
    const fakeUrl = 'https://example.com/some/article/path';
    fakeApiCall({ url: fakeUrl });
  });

  saveHighlightBtn.addEventListener('click', () => {
    // In a real extension, you'd get the selected text from the page
    const fakeHighlight = 'This is a piece of text highlighted by the user on the page.';
    fakeApiCall({ text: fakeHighlight });
  });

  imageUploadInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result.split(',')[1];
        fakeApiCall({ imageBase64: base64Image });
      };
      reader.readAsDataURL(file);
    }
  });
});
