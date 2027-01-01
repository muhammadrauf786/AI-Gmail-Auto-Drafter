const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'background.js'), 'utf8');

function loadBackground({ apiKey, fetchImpl }) {
  let listener;
  const sandbox = {
    console,
    fetch: fetchImpl,
    chrome: {
      runtime: { onMessage: { addListener: (fn) => { listener = fn; } } },
      storage: { local: { get: (keys, cb) => cb(apiKey ? { openaiApiKey: apiKey } : {}) } },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return listener;
}

function sendAny(listener, request) {
  return new Promise((resolve) => { listener(request, {}, resolve); });
}

function send(listener, request) {
  return new Promise((resolve) => {
    const keepOpen = listener(request, {}, resolve);
    assert.strictEqual(keepOpen, true, 'listener must keep the channel open');
  });
}

(async () => {
  // 1. No API key saved: clear error, no fetch call.
  let fetched = false;
  let listener = loadBackground({
    apiKey: null,
    fetchImpl: async () => { fetched = true; throw new Error('must not be called'); },
  });
  let res = await send(listener, { action: 'draftReply', text: 'Hello' });
  assert.match(res.error, /No API Key found/);
  assert.strictEqual(fetched, false);
  console.log('ok 1 - missing API key returns a clear error without fetching');

  // 2. Happy path: drafts returned, request carries the email text.
  let sentBody;
  listener = loadBackground({
    apiKey: 'test-key',
    fetchImpl: async (url, options) => {
      assert.strictEqual(url, 'https://api.openai.com/v1/chat/completions');
      assert.strictEqual(options.headers.Authorization, 'Bearer test-key');
      sentBody = JSON.parse(options.body);
      return { json: async () => ({ choices: [{ message: { content: 'Accept: ...' } }] }) };
    },
  });
  res = await send(listener, { action: 'draftReply', text: 'Can we meet Tuesday?' });
  assert.strictEqual(res.drafts, 'Accept: ...');
  assert.match(sentBody.messages[1].content, /Can we meet Tuesday\?/);
  console.log('ok 2 - drafts are returned and the email text is sent');

  // 3. API error is passed through, not swallowed.
  listener = loadBackground({
    apiKey: 'bad-key',
    fetchImpl: async () => ({ json: async () => ({ error: { message: 'Incorrect API key' } }) }),
  });
  res = await send(listener, { action: 'draftReply', text: 'Hi' });
  assert.strictEqual(res.error, 'Incorrect API key');
  console.log('ok 3 - API error message is passed through');

  // 4. Manifest is valid MV3 and points at real files.
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.manifest_version, 3);
  assert.ok(fs.existsSync(path.join(root, manifest.background.service_worker)));
  assert.ok(fs.existsSync(path.join(root, manifest.action.default_popup)));
  for (const cs of manifest.content_scripts) {
    for (const js of cs.js) assert.ok(fs.existsSync(path.join(root, js)), js);
  }
  console.log('ok 4 - manifest is MV3 and every referenced file exists');

  // 5. Empty or missing email text: clear error, no fetch call.
  fetched = false;
  listener = loadBackground({
    apiKey: 'test-key',
    fetchImpl: async () => { fetched = true; throw new Error('must not be called'); },
  });
  res = await sendAny(listener, { action: 'draftReply', text: '   ' });
  assert.match(res.error, /No email text/);
  res = await sendAny(listener, { action: 'draftReply' });
  assert.match(res.error, /No email text/);
  assert.strictEqual(fetched, false);
  console.log('ok 5 - empty email text returns a clear error without fetching');

  // 6. Malformed success payload: no crash, clear error instead of drafts.
  listener = loadBackground({
    apiKey: 'test-key',
    fetchImpl: async () => ({ status: 200, json: async () => ({ choices: [] }) }),
  });
  res = await send(listener, { action: 'draftReply', text: 'Hi' });
  assert.match(res.error, /no draft options/);
  assert.strictEqual(res.drafts, undefined);
  console.log('ok 6 - empty choices returns a clear error, not a crash');

  // 7. Very long email text is capped before it is sent.
  listener = loadBackground({
    apiKey: 'test-key',
    fetchImpl: async (url, options) => {
      sentBody = JSON.parse(options.body);
      return { status: 200, json: async () => ({ choices: [{ message: { content: 'Ok' } }] }) };
    },
  });
  res = await send(listener, { action: 'draftReply', text: 'x'.repeat(20000) + 'END' });
  assert.strictEqual(res.drafts, 'Ok');
  assert.ok(sentBody.messages[1].content.length < 13000, 'sent text is capped');
  assert.match(sentBody.messages[1].content, /END$/);
  console.log('ok 7 - long email text is capped to the most recent part');

  // 8. Content script never inserts model output as HTML and disables the
  // button while drafting; manifest declares the model host permission.
  const contentCode = fs.readFileSync(path.join(root, 'scripts/content.js'), 'utf8');
  assert.ok(!contentCode.includes('innerHTML'), 'content script must not use innerHTML');
  assert.match(contentCode, /textContent = response\.drafts/);
  assert.match(contentCode, /btn\.disabled = true/);
  assert.match(contentCode, /chrome\.runtime\.lastError/);
  assert.deepStrictEqual(manifest.host_permissions, ['https://api.openai.com/*']);
  console.log('ok 8 - plain-text insertion, disabled button, host permission declared');

  console.log('All 8 tests passed.');
})().catch((err) => { console.error(err); process.exit(1); });
