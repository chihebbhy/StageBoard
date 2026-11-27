// Integration tests for the access rules. They need a running API (e.g. `docker compose up`)
// and are skipped otherwise. Each run registers its own users, so the seed data is never modified.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL ?? 'http://localhost:3000/api';
const up = await fetch(`${BASE}/health`).then((r) => r.ok).catch(() => false);
const run = Date.now();

async function call(method, path, token, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}

async function register(role, name) {
  const { body } = await call('POST', '/auth/register', null, { name, email: `${name}-${run}@test.tn`, password: 'secret123', role });
  return body.token;
}

test('access rules', { skip: !up && `API not reachable at ${BASE}` }, async (t) => {
  const companyA = await register('COMPANY', 'a');
  const companyB = await register('COMPANY', 'b');
  const student = await register('STUDENT', 's');
  const admin = (await call('POST', '/auth/login', null, { email: 'admin@jobboard.tn', password: 'password123' })).body.token;

  const coA = await call('POST', '/companies', companyA, { name: 'A Corp', city: 'Tunis' });
  const coB = await call('POST', '/companies', companyB, { name: 'B Corp', city: 'Sfax' });
  // keep the demo company list clean (users stay: there is no account deletion endpoint)
  t.after(() => Promise.all([call('DELETE', `/companies/${coA.body.id}`, companyA), call('DELETE', `/companies/${coB.body.id}`, companyB)]));
  const offer = await call('POST', '/offers', companyA, {
    title: 'Stage', description: 'Description du stage', location: 'Tunis',
    durationMonths: 3, deadline: new Date(Date.now() + 7 * 864e5).toISOString(),
  });
  assert.equal(offer.status, 201);
  const offerId = offer.body.id;

  await t.test('rejects requests without a token', async () => {
    assert.equal((await call('GET', '/applications')).status, 401);
  });

  await t.test('only companies post offers', async () => {
    assert.equal((await call('POST', '/offers', student, {})).status, 403);
  });

  await t.test('a company cannot edit or delete another company', async () => {
    assert.equal((await call('PUT', `/offers/${offerId}`, companyB, { title: 'Piraté' })).status, 403);
    assert.equal((await call('DELETE', `/companies/${coA.body.id}`, companyB)).status, 403);
  });

  await t.test('every role edits its own profile; the public profile hides the email', async () => {
    const updated = await call('PUT', '/auth/me', student, { avatarUrl: 'https://img.test/a.png', bio: 'Bonjour' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.avatarUrl, 'https://img.test/a.png');
    assert.equal((await call('PUT', '/auth/me', student, { avatarUrl: 'pas-une-url' })).status, 400);
    assert.equal((await call('PUT', '/auth/me', student, { name: '' })).status, 400);
    assert.equal((await call('PUT', '/auth/me', null, { bio: 'x' })).status, 401);
    const pub = await call('GET', `/users/${updated.body.id}`, companyA);
    assert.equal(pub.body.bio, 'Bonjour');
    assert.equal(pub.body.email, undefined);
  });

  await t.test('a company personalises its page', async () => {
    const res = await call('PUT', `/companies/${coA.body.id}`, companyA, { sector: 'Fintech', size: '11-50', foundedYear: 2015, logoUrl: 'https://img.test/logo.svg' });
    assert.equal(res.status, 200);
    assert.equal(res.body.size, '11-50');
    assert.equal((await call('PUT', `/companies/${coA.body.id}`, companyA, { size: 'énorme' })).status, 400);
    assert.equal((await call('PUT', `/companies/${coA.body.id}`, companyA, { foundedYear: 3000 })).status, 400);
  });

  await t.test('one company per account', async () => {
    assert.equal((await call('POST', '/companies', companyA, { name: 'Again', city: 'Tunis' })).status, 409);
  });

  const app = await call('POST', '/applications', student, { offerId, coverLetter: 'Motivé', cvUrl: 'https://x.tn/cv.pdf' });

  await t.test('a student applies only once per offer', async () => {
    assert.equal(app.status, 201);
    assert.equal((await call('POST', '/applications', student, { offerId, coverLetter: 'Bis', cvUrl: 'https://x.tn/cv.pdf' })).status, 409);
  });

  await t.test('only the offer owner sees and decides on an application', async () => {
    assert.equal((await call('GET', `/applications/${app.body.id}`, companyB)).status, 403);
    assert.equal((await call('PUT', `/applications/${app.body.id}`, companyB, { status: 'ACCEPTED' })).status, 403);
    const accepted = await call('PUT', `/applications/${app.body.id}`, companyA, { status: 'ACCEPTED' });
    assert.equal(accepted.body.status, 'ACCEPTED');
  });

  await t.test('the decision is final', async () => {
    assert.equal((await call('PUT', `/applications/${app.body.id}`, companyA, { status: 'REJECTED' })).status, 400);
    assert.equal((await call('PUT', `/applications/${app.body.id}`, admin, { status: 'PENDING' })).status, 400);
    assert.equal((await call('GET', `/applications/${app.body.id}`, companyA)).body.status, 'ACCEPTED');
  });

  await t.test('a processed application can no longer be edited by the student', async () => {
    assert.equal((await call('PUT', `/applications/${app.body.id}`, student, { coverLetter: 'Changée' })).status, 400);
  });

  await t.test('an admin can delete any offer', async () => {
    assert.equal((await call('DELETE', `/offers/${offerId}`, admin)).status, 204);
    assert.equal((await call('GET', `/offers/${offerId}`)).status, 404);
  });
});
