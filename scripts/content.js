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
        
        btn.innerText = '⏳ Drafting...';
        
        // Find email body context
        const emailBodyEl = document.querySelector('.a3s');
        const emailContent = emailBodyEl ? emailBodyEl.innerText : '';

        if (!emailContent) {
          alert('Could not read email body.');
          btn.innerText = '✨ AI Draft Reply';
          return;
        }

        // Send to background script
        chrome.runtime.sendMessage({ action: 'draftReply', text: emailContent }, (response) => {
          btn.innerText = '✨ AI Draft Reply';
          if (response && response.drafts) {
            // Inject into compose window
            const composeBox = document.querySelector('.editable');
            if (composeBox) {
              composeBox.innerHTML += `<br><br><b>AI Suggestions:</b><br>${response.drafts.replace(/\n/g, '<br>')}`;
            } else {
              alert('Please open the reply window first!');
            }
          } else if (response && response.error) {
            alert('Error: ' + response.error);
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
