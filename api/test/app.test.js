import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import express from 'express';

import { createApp } from '../src/app.js';
import { createErrorHandler } from '../src/middleware/errorHandler.js';

async function startServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function stopServer(server) {
  if (!server) return;
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

describe('Express API app', () => {
  const allowedOrigin = 'http://localhost:5173';
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp({ corsOrigin: allowedOrigin, enableLogging: false });
    ({ server, baseUrl } = await startServer(app));
  });

  after(async () => {
    await stopServer(server);
  });

  test('GET /api/health returns 200 JSON with status ok, valid timestamp, and no x-powered-by', async () => {
    // Act
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    // Assert
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(body.status, 'ok');
    assert.equal(Number.isNaN(Date.parse(body.timestamp)), false);
  });

  test('CORS allows configured origin and omits header for disallowed origin', async () => {
    // Act
    const allowedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: allowedOrigin },
    });
    const blockedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://unauthorized.example' },
    });

    // Assert
    assert.equal(allowedRes.headers.get('access-control-allow-origin'), allowedOrigin);
    assert.equal(blockedRes.headers.get('access-control-allow-origin'), null);
  });

  test('unknown route returns 404 JSON error', async () => {
    // Act
    const res = await fetch(`${baseUrl}/api/does-not-exist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sample: true }),
    });
    const body = await res.json();

    // Assert
    assert.equal(res.status, 404);
    assert.deepEqual(body, { error: 'Not found' });
  });

  test('malformed JSON body returns 400 JSON error', async () => {
    // Act
    const res = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"broken": ',
    });
    const body = await res.json();

    // Assert
    assert.equal(res.status, 400);
    assert.deepEqual(body, { error: 'Invalid JSON payload' });
  });

  test('JSON payload over 100kb returns 413 JSON error', async () => {
    // Arrange
    const oversizedPayload = JSON.stringify({ data: 'a'.repeat(105 * 1024) });

    // Act
    const res = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: oversizedPayload,
    });
    const body = await res.json();

    // Assert
    assert.equal(res.status, 413);
    assert.deepEqual(body, { error: 'Payload too large' });
  });
});

describe('errorHandler middleware', () => {
  let server;
  let baseUrl;

  before(async () => {
    const testApp = express();
    testApp.get('/boom', async () => {
      throw new Error('secret internal failure');
    });
    testApp.get('/bad-request', async () => {
      const err = new Error('Validation failed');
      err.status = 400;
      err.details = [{ field: 'name', message: 'Required' }];
      throw err;
    });
    testApp.use(createErrorHandler({ logErrors: false }));
    ({ server, baseUrl } = await startServer(testApp));
  });

  after(async () => {
    await stopServer(server);
  });

  test('async route throwing unexpected error returns 500 without leaking message or stack', async () => {
    // Act
    const res = await fetch(`${baseUrl}/boom`);
    const body = await res.json();

    // Assert
    assert.equal(res.status, 500);
    assert.deepEqual(body, { error: 'Internal server error' });
    assert.equal(JSON.stringify(body).includes('secret internal failure'), false);
    assert.equal('stack' in body, false);
  });

  test('explicit 4xx error preserves status, message, and details', async () => {
    // Act
    const res = await fetch(`${baseUrl}/bad-request`);
    const body = await res.json();

    // Assert
    assert.equal(res.status, 400);
    assert.deepEqual(body, {
      error: 'Validation failed',
      details: [{ field: 'name', message: 'Required' }],
    });
  });
});
