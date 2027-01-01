# Changelog

## [Unreleased]

- Drafts are inserted into the Gmail compose box as plain text only. Model output was previously appended as raw HTML, so markup shaped by sender text could render inside Gmail.
- The draft button is disabled while a request is running, so a double click no longer makes two model calls, and messaging errors are checked and shown instead of staying silent.
- The manifest now declares the model host permission, so the central request is allowed on a clean install.
- Empty email text is rejected before any call, and long threads are capped at the most recent 12,000 characters instead of being sent whole.
- A malformed provider reply returns a clear error instead of crashing on a missing choice.
- Tests grew from 4 to 8 checks, covering empty text, malformed replies, the length cap, plain-text insertion, the disabled button, and the host permission.

## [0.1.0] - 2026-12-27

Initial public release, published 2026-12-27.

Repository created: 2026-08-01. First commit committer date: 2022-12-04, which predates repository creation. It is labelled here for honesty, not as the release date.

Sketch scope: Gmail reply button, email body read, and three model draft options, with compose insertion, thread reading, and disclosure as the central current limits. See README honest limits.
