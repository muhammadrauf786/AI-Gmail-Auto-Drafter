const MAX_EMAIL_CHARS = 12000;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!request || request.action !== 'draftReply') {
    return false;
  }

  const emailText = typeof request.text === 'string' ? request.text.trim() : '';
  if (!emailText) {
    sendResponse({ error: 'No email text was provided to draft a reply from.' });
    return false;
  }
  // Cap what leaves the browser: a very long thread is trimmed to its most
  // recent part instead of being sent whole.
  const cappedText = emailText.length > MAX_EMAIL_CHARS
    ? emailText.slice(-MAX_EMAIL_CHARS)
    : emailText;

  chrome.storage.local.get(['openaiApiKey'], async (result) => {
    const apiKey = result && result.openaiApiKey;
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
            content: `Original email:\n\n${cappedText}`
          }],
          temperature: 0.7
        })
      });

      let data = null;
      try {
        data = await response.json();
      } catch (parseErr) {
        data = null;
      }
      if (data && data.error) {
        const message = typeof data.error.message === 'string' && data.error.message
          ? data.error.message
          : 'The model provider returned an error.';
        sendResponse({ error: message });
        return;
      }
      const choice = data && Array.isArray(data.choices) ? data.choices[0] : null;
      const drafts = choice && choice.message && typeof choice.message.content === 'string'
        ? choice.message.content.trim()
        : '';
      if (!drafts) {
        const status = response && response.status ? ` (HTTP ${response.status})` : '';
        sendResponse({ error: `The model returned no draft options${status}. Please try again.` });
        return;
      }
      sendResponse({ drafts });
    } catch (err) {
      sendResponse({ error: err && err.message ? err.message : 'Draft request failed.' });
    }
  });

  return true; // Keep channel open for async
});
