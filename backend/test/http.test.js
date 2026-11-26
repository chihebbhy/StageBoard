import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pick, HttpError } from '../src/http.js';

const spec = { title: 'string', 'stipend?': 'int', deadline: 'date' };

test('pick keeps allowed fields, converts dates and drops unknown ones', () => {
  const out = pick({ title: ' Dev ', stipend: 500, deadline: '2030-01-01', hacker: true }, spec);
  assert.equal(out.title, 'Dev');
  assert.equal(out.stipend, 500);
  assert.ok(out.deadline instanceof Date);
  assert.equal('hacker' in out, false);
});

test('pick rejects missing required and invalid fields', () => {
  assert.throws(() => pick({ deadline: '2030-01-01' }, spec), HttpError);
  assert.throws(() => pick({ title: 'x', deadline: 'not a date' }, spec), /deadline/);
  assert.throws(() => pick({ status: 'HACKED' }, { status: ['PENDING', 'ACCEPTED'] }), /status/);
});

test('partial pick skips missing required fields and nulls cleared optionals', () => {
  assert.deepEqual(pick({ stipend: '' }, spec, true), { stipend: null });
});
