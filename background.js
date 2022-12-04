chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'draftReply') {
    chrome.storage.local.get(['openaiApiKey'], async (result) => {
      const apiKey = result.openaiApiKey;
      if (!apiKey) {
        sendResponse({ error: 'No API Key found. Please set it in the extension popup.' });
        return;
      }

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{
              role: "system",
              content: "You are an AI assistant helping to draft email replies. Generate 3 short options: Accept, Decline politely, and Ask for more details."
            }, {
              role: "user",
              content: `Original email:\n\n${request.text}`
            }],
            temperature: 0.7
          })
        });

        const data = await response.json();
        if (data.error) {
          sendResponse({ error: data.error.message });
        } else {
          sendResponse({ drafts: data.choices[0].message.content });
        }
      } catch (err) {
        sendResponse({ error: err.message });
      }
    });

    return true; // Keep channel open for async
  }
});
