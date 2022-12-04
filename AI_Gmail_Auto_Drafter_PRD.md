# Product Requirements Document (PRD)

**Project Title:** AI Gmail Auto-Drafter
**Category:** Chrome Extensions - AI Productivity
**Target Audience:** Busy Professionals, Sales Teams.

## 1. Executive Summary & Objective
The "AI Gmail Auto-Drafter" is a Chrome Extension that injects a magic "Draft Reply" button directly into the Gmail web interface. When clicked, it reads the current open email, analyzes the intent, and uses an LLM to generate 3 draft replies (e.g., "Accept Invite", "Polite Decline", "Ask for Details") directly in the Gmail compose window.

## 2. Core Features & Capabilities
- **DOM Injection:** Uses a content script (`content.js`) to target the Gmail UI classes (like `.adn` for email body and `.T-I-J3` for reply buttons).
- **Background Service Worker:** Safely handles the API call to OpenAI so the API key isn't exposed directly in the content script context.
- **Context Awareness:** The prompt includes the original email text to ensure the AI's reply is highly relevant to the specific sender and topic.

## 3. Technical Specifications & Architecture
- **Language:** HTML, CSS, JavaScript (ES6+).
- **Paradigm:** Chrome Extension V3.
- **Dependencies:** None (Pure Vanilla JS, Chrome Extension API).

### 3.1 Required Directory Structure
```text
AI_Gmail_Auto_Drafter/
├── AI_Gmail_Auto_Drafter_PRD.md
├── README.md
├── manifest.json
├── background.js
├── popup.html
├── popup.js
├── .gitignore
├── LICENSE
├── assets/
│   └── icon.png
└── scripts/
    └── content.js
```

## 4. Organic Git & Anti-Bot Strategy
- **README Style:** "Productivity Hack" style. Includes instructions on how to load unpacked extensions in Chrome.
- **Commit Strategy (Backdating Script):**
  - **Commit 1:** Message: `Init Gmail Auto-Drafter Extension`.
  - **Commit 2:** Message: `Add content script for DOM injection into Gmail`.
  - **Commit 3:** Message: `Implement background.js for LLM API routing`.

## 5. Security & Edge Cases
- **API Key Storage:** Users must provide their own OpenAI API key via the `popup.html` options page. It MUST be stored securely using `chrome.storage.local`, never hardcoded.
