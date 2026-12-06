import assert from 'node:assert/strict';
import test from 'node:test';
import { withFrontmatter } from './sync-docs.mjs';

test('adds a YAML-safe title without rewriting the source', () => {
  const source = '# A title: "quoted"\r\n\r\nUnchanged [link](../README.md).\r\n';
  const output = withFrontmatter(source, 'source.md');
  assert.equal(output, '---\ntitle: "A title: \\"quoted\\""\n---\n\n' + source);
});

test('preserves existing frontmatter byte for byte', () => {
  const source = '---\r\ntitle: Existing\r\n---\r\n# Heading\r\n';
  assert.equal(withFrontmatter(source, 'source.md'), source);
});

test('requires a source H1 when frontmatter is absent', () => {
  assert.throws(() => withFrontmatter('## Not an H1\n', 'missing.md'), /Missing H1/);
});
