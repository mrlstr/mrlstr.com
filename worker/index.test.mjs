import assert from 'node:assert/strict';
import test from 'node:test';
import worker from './index.ts';

test('docs host preserves a nested path and query', async () => {
  const response = await worker.fetch(new Request('https://docs.mrlstr.com/glossary/?q=Grant'), {});
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), 'https://mrlstr.com/docs/glossary/?q=Grant');
});

test('docs root redirects under the docs base without doubling it', async () => {
  for (const [path, target] of [['/', '/docs/'], ['/docs/', '/docs/'], ['/docs/glossary/', '/docs/glossary/']]) {
    const response = await worker.fetch(new Request('https://docs.mrlstr.com' + path), {});
    assert.equal(response.headers.get('location'), 'https://mrlstr.com' + target);
  }
});

test('www redirects to the canonical host', async () => {
  const response = await worker.fetch(new Request('https://www.mrlstr.com/privacy/?a=1'), {});
  assert.equal(response.headers.get('location'), 'https://mrlstr.com/privacy/?a=1');
});

test('canonical host delegates to assets unchanged', async () => {
  const request = new Request('https://mrlstr.com/docs/');
  const response = await worker.fetch(request, {
    ASSETS: { fetch: async (received) => {
      assert.equal(received, request);
      return new Response('assets', { status: 200 });
    } },
  });
  assert.equal(await response.text(), 'assets');
});
