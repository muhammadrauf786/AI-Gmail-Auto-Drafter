// Target Gmail's reply button area and body
function injectButton() {
  const replyBars = document.querySelectorAll('.aKh, .gA.gB'); // Typical action bar areas in Gmail

  replyBars.forEach((bar) => {
    if (!bar.querySelector('.ai-draft-btn')) {
      const btn = document.createElement('button');
      btn.innerText = '✨ AI Draft Reply';
      btn.className = 'ai-draft-btn';
      btn.style.margin = '0 10px';
      btn.style.padding = '8px 16px';
      btn.style.backgroundColor = '#1a73e8';
      btn.style.color = '#fff';
      btn.style.border = 'none';
      btn.style.borderRadius = '4px';
      btn.style.cursor = 'pointer';

      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.disabled) {
          return;
        }
        btn.disabled = true;
        btn.innerText = '⏳ Drafting...';
        const resetButton = () => {
          btn.disabled = false;
          btn.innerText = '✨ AI Draft Reply';
        };

        // Find email body context
        const emailBodyEl = document.querySelector('.a3s');
        const emailContent = emailBodyEl ? emailBodyEl.innerText : '';

        if (!emailContent) {
          alert('Could not read email body.');
          resetButton();
          return;
        }

        // Send to background script
        chrome.runtime.sendMessage({ action: 'draftReply', text: emailContent }, (response) => {
          resetButton();
          if (chrome.runtime.lastError) {
            alert('Error: ' + chrome.runtime.lastError.message);
            return;
          }
          if (response && response.drafts) {
            // Insert into the compose window as plain text only. Model output
            // is untrusted: it must never be parsed as HTML inside Gmail.
            const composeBox = document.querySelector('.editable');
            if (composeBox) {
              const block = document.createElement('div');
              const heading = document.createElement('b');
              heading.textContent = 'AI Suggestions:';
              const body = document.createElement('div');
              body.style.whiteSpace = 'pre-wrap';
              body.textContent = response.drafts;
              block.appendChild(document.createElement('br'));
              block.appendChild(document.createElement('br'));
              block.appendChild(heading);
              block.appendChild(body);
              composeBox.appendChild(block);
            } else {
              alert('Please open the reply window first!');
            }
          } else if (response && response.error) {
            alert('Error: ' + response.error);
          } else {
            alert('Error: No response from the extension background worker.');
          }
        });
      });

      bar.appendChild(btn);
    }
  });
}

// Observe DOM for changes
const observer = new MutationObserver(() => {
  injectButton();
});
observer.observe(document.body, { childList: true, subtree: true });
