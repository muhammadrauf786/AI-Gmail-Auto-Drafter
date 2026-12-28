# AI Gmail Auto-Drafter: Gmail Reply Button Sketch, Honest Limits

A Manifest V3 Chrome extension sketch: a Draft Reply button inside Gmail reads the open email and asks a language model for three short options, accept, decline politely, and ask for more details. Your own API key. A trustworthy inbox tool is not yet built.

Write-up with honest limits: https://muhammadrauf.com/ai-gmail-auto-drafter-gmail-reply-extension/

![Screenshot](docs/screenshot.png)

![Extension popup](docs/popup.png)

The real extension popup in `popup.html`, rendered locally.

Test run of `tests/background.test.js`, exercising the real background worker with Chrome and fetch mocked.

## Honest scope first

This is an educational sketch. Read this before letting it draft real mail.

- All three options are appended into the first compose box found, as raw HTML, under whatever you already typed. There is no picker, insert choice, or undo. A hurried send can include accept, decline, and question together. Model output shaped by sender text can render markup inside Gmail.
- It reads the first email body element on the page, which in a thread can be the oldest or quoted message, not the one you are answering. Subject, sender, recipients, date, attachments, tone, language, and signature are never captured.
- The whole visible email body is sent to the model provider with no length cap, preview, redaction, or interface disclosure. Sender instructions hidden in the email can steer the drafts. Fixed prompt, no intent control, older hardcoded model, no output cap, timeout, retry, or reply validation.
- Button, body, and compose placement depend on obfuscated Gmail class names with no fallback. When Gmail changes them, the tool can vanish or read the wrong node silently.
- A mutation observer watches the entire Gmail document body with no debounce, searching for reply bars on every change. The button is not disabled while drafting, so double click means double model call. Messaging errors are unchecked, failures can stay silent, and errors surface as browser alerts.
- Manifest declares only storage permission, but no host permission for the model endpoint, so the central request may fail on a clean install.
- API key stored plain in extension local storage and shown back in the popup. Empty save does nothing silently. No validation, clear control, or test request.
- Icon file is eleven bytes of dummy text with a png name. No tests.

## Installation

```bash
git clone https://github.com/muhammadrauf786/AI-Gmail-Auto-Drafter.git
cd AI-Gmail-Auto-Drafter
# Open the extensions page in Chrome, enable Developer mode,
# choose Load unpacked, and select this folder.
```

## Usage

Save a valid key in the popup, open an email in Gmail, open the reply box, and click AI Draft Reply. Read everything inserted before sending, delete the options you do not mean, and never use it on sensitive mail until disclosure and preview exist.

## Testing

Run `node tests/background.test.js`. It exercises the real background worker with Chrome storage and fetch mocked and covers the missing API key error, the drafts happy path, API error passthrough, and manifest validity. Checked 28 December 2026, all 4 tests passed. No live Gmail account or model call was made.

## Build order

1. Show three draft cards, insert only the chosen one.
2. Insert as plain text, never raw HTML into compose.
3. Read the open message in the thread, with subject and sender.
4. Write into the compose window tied to that reply.
5. Preview what will be sent, cap length, allow redaction.
6. Disclose that email content goes to the provider.
7. Add intent, tone, language, and signature controls.
8. Debounce the observer and disable the button while drafting.
9. Declare host permission, validate and clear the key.
10. Tests for threads, two drafts, hostile email, bad replies.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Every drafting claim needs a Gmail fixture.

## License

MIT, see [LICENSE](LICENSE).
