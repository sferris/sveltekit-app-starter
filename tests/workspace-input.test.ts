import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseInternalNote } from '../src/lib/server/workspace-input.ts';

function note(value: string) {
  const data = new FormData();
  data.set('internalNote', value);
  return data;
}

test('allows notes at the limit and clearing the note', () => {
  assert.equal(parseInternalNote(note('')), '');
  assert.equal(parseInternalNote(note('📝'.repeat(500))), '📝'.repeat(500));
});

test('rejects overlong notes, NUL characters, and files', () => {
  assert.equal(parseInternalNote(note('a'.repeat(501))), null);
  assert.equal(parseInternalNote(note('a\0b')), null);
  const data = new FormData();
  data.set('internalNote', new Blob(['a']), 'note.txt');
  assert.equal(parseInternalNote(data), null);
});

test('rejects missing, duplicate, and unexpected fields', () => {
  assert.equal(parseInternalNote(new FormData()), null);
  const duplicate = note('a');
  duplicate.append('internalNote', 'b');
  assert.equal(parseInternalNote(duplicate), null);
  const unexpected = note('a');
  unexpected.set('title', 'unauthorized change');
  assert.equal(parseInternalNote(unexpected), null);
});
