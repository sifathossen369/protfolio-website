import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEditModeUrl, isEditModeEnabled } from './editMode';

test('isEditModeEnabled activates only when ?edit=1 is present', () => {
  assert.equal(isEditModeEnabled(''), false);
  assert.equal(isEditModeEnabled('?edit=0'), false);
  assert.equal(isEditModeEnabled('?foo=bar'), false);
  assert.equal(isEditModeEnabled('?edit=1'), true);
  assert.equal(isEditModeEnabled('?foo=bar&edit=1'), true);
});

test('buildEditModeUrl toggles edit=1 cleanly without dropping other query params', () => {
  const enabled = buildEditModeUrl('https://example.com/?tab=rag', true);
  assert.equal(enabled, 'https://example.com/?tab=rag&edit=1');

  const disabled = buildEditModeUrl('https://example.com/?tab=rag&edit=1', false);
  assert.equal(disabled, 'https://example.com/?tab=rag');
});
