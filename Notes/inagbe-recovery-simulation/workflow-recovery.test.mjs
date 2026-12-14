import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

const MAX_PDF = 5 * 1024 * 1024;
const state = { documents: [], renewals: [] };
let server;
let base;

function classifyStatus(status) {
  if (status >= 200 && status < 300) return 'HTTP_ACCEPTED';
  if (status === 400 || status === 422) return 'VALIDATION_ERROR';
  if (status === 401) return 'SESSION_EXPIRED';
  if (status === 403) return 'ADMINISTRATIVE_BLOCK';
  if (status === 409) return 'DUPLICATE';
  if (status === 413) return 'FILE_TOO_LARGE';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 500 || status === 503) return 'SERVER_ERROR';
  return 'UNKNOWN';
}

function validatePdf({ mime, bytes, header }) {
  if (mime !== 'application/pdf' || header !== '%PDF-') return 'INVALID_PDF';
  if (bytes > MAX_PDF) return 'FILE_TOO_LARGE';
  return 'READY';
}

function canSubmit({ authenticated, course, frequencyYear, academicYear, requiredDocs, validityKnown }) {
  if (!authenticated) return 'AUTHENTICATION_REQUIRED';
  if (!course || !frequencyYear || !academicYear) return 'ACADEMIC_DATA_MISSING';
  if (!requiredDocs?.every(Boolean)) return 'DOCUMENTS_MISSING';
  if (validityKnown === false) return 'DOCUMENT_VALIDITY_UNKNOWN';
  return 'READY';
}

class SubmitOnce {
  constructor() { this.state = 'READY'; }
  begin() {
    if (this.state !== 'READY') return false;
    this.state = 'SUBMITTING';
    return true;
  }
  accepted() { this.state = 'VERIFYING'; }
  confirmed() { this.state = 'SUCCESS'; }
  unknown() { this.state = 'UNCONFIRMED'; }
  reconcile(found) { this.state = found ? 'SUCCESS' : 'READY'; }
}

before(async () => {
  server = createServer(async (req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    const send = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(data));
    };
    if (u.pathname === '/status') return send(Number(u.searchParams.get('code') || 200), { synthetic: true });
    if (u.pathname === '/documents' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const doc = JSON.parse(body || '{}');
      if (!doc.valid) return send(422, { code: 'INVALID_DOCUMENT' });
      state.documents.push(doc.type);
      return send(201, { saved: true });
    }
    if (u.pathname === '/renewals' && req.method === 'GET') return send(200, { data: state.renewals });
    if (u.pathname === '/renewals' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const payload = JSON.parse(body || '{}');
      if (u.searchParams.get('mode') === 'accept-then-hold') {
        state.renewals.push({ period: payload.period, synthetic: true });
        return;
      }
      if (state.renewals.some(x => x.period === payload.period)) return send(409, { code: 'DUPLICATE' });
      if (u.searchParams.get('mode') === 'invalid') return send(422, { code: 'VALIDATION' });
      state.renewals.push({ period: payload.period, synthetic: true });
      return send(201, { accepted: true });
    }
    return send(404, { code: 'NOT_FOUND' });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
});

test('valid synthetic PDF under 5 MB is ready', () => {
  assert.equal(validatePdf({ mime: 'application/pdf', bytes: 1000, header: '%PDF-' }), 'READY');
});

test('wrong MIME, wrong signature, and oversize PDFs are rejected', () => {
  assert.equal(validatePdf({ mime: 'text/plain', bytes: 10, header: 'hello' }), 'INVALID_PDF');
  assert.equal(validatePdf({ mime: 'application/pdf', bytes: 10, header: 'hello' }), 'INVALID_PDF');
  assert.equal(validatePdf({ mime: 'application/pdf', bytes: MAX_PDF + 1, header: '%PDF-' }), 'FILE_TOO_LARGE');
});

test('missing academic course or frequency blocks readiness', () => {
  assert.equal(canSubmit({ authenticated: true, course: '', frequencyYear: 5, academicYear: '2026/2027', requiredDocs: [true], validityKnown: true }), 'ACADEMIC_DATA_MISSING');
});

test('unknown validity blocks only when the form declares it required', () => {
  assert.equal(canSubmit({ authenticated: true, course: 'synthetic', frequencyYear: 5, academicYear: '2026/2027', requiredDocs: [true], validityKnown: false }), 'DOCUMENT_VALIDITY_UNKNOWN');
  assert.equal(canSubmit({ authenticated: true, course: 'synthetic', frequencyYear: 5, academicYear: '2026/2027', requiredDocs: [true], validityKnown: true }), 'READY');
});

test('expired session and missing document have distinct recovery states', () => {
  assert.equal(canSubmit({ authenticated: false, course: 'synthetic', frequencyYear: 5, academicYear: '2026/2027', requiredDocs: [true], validityKnown: true }), 'AUTHENTICATION_REQUIRED');
  assert.equal(canSubmit({ authenticated: true, course: 'synthetic', frequencyYear: 5, academicYear: '2026/2027', requiredDocs: [true, false], validityKnown: true }), 'DOCUMENTS_MISSING');
});

test('HTTP status matrix distinguishes validation, auth, policy, duplicate, size, throttling and server errors', async () => {
  const cases = [[400,'VALIDATION_ERROR'],[401,'SESSION_EXPIRED'],[403,'ADMINISTRATIVE_BLOCK'],[409,'DUPLICATE'],[413,'FILE_TOO_LARGE'],[422,'VALIDATION_ERROR'],[429,'RATE_LIMITED'],[500,'SERVER_ERROR'],[503,'SERVER_ERROR']];
  for (const [status, expected] of cases) {
    const response = await fetch(`${base}/status?code=${status}`);
    assert.equal(classifyStatus(response.status), expected);
  }
});

test('document HTTP 201 does not create a renewal record', async () => {
  state.documents.length = 0;
  state.renewals.length = 0;
  const response = await fetch(`${base}/documents`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'synthetic-contract', valid: true }) });
  assert.equal(response.status, 201);
  const history = await fetch(`${base}/renewals`).then(r => r.json());
  assert.deepEqual(history.data, []);
});

test('mock server accepts one valid synthetic renewal and rejects a duplicate with 409', async () => {
  state.renewals.length = 0;
  const payload = JSON.stringify({ period: 'synthetic-2026-27' });
  const first = await fetch(`${base}/renewals`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload });
  const duplicate = await fetch(`${base}/renewals`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload });
  assert.equal(first.status, 201);
  assert.equal(duplicate.status, 409);
  assert.equal(classifyStatus(duplicate.status), 'DUPLICATE');
});

test('mock validation rejection returns 422 without creating a renewal', async () => {
  state.renewals.length = 0;
  const response = await fetch(`${base}/renewals?mode=invalid`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ period: 'synthetic-invalid' }) });
  assert.equal(response.status, 422);
  assert.equal((await fetch(`${base}/renewals`).then(r => r.json())).data.length, 0);
});

test('unknown transport outcome is not retried until history reconciliation', async () => {
  state.renewals.length = 0;
  const guard = new SubmitOnce();
  assert.equal(guard.begin(), true);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50);
  await assert.rejects(fetch(`${base}/renewals?mode=accept-then-hold`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ period: 'synthetic-ambiguous' }), signal: controller.signal }));
  clearTimeout(timer);
  guard.unknown();
  assert.equal(guard.begin(), false);
  const history = await fetch(`${base}/renewals`).then(r => r.json());
  guard.reconcile(history.data.some(x => x.period === 'synthetic-ambiguous'));
  assert.equal(guard.state, 'SUCCESS');
  assert.equal(guard.begin(), false);
});

test('a confirmed no-record reconciliation permits one controlled retry', () => {
  const guard = new SubmitOnce();
  assert.equal(guard.begin(), true);
  guard.unknown();
  assert.equal(guard.begin(), false);
  guard.reconcile(false);
  assert.equal(guard.begin(), true);
});
