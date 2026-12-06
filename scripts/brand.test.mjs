import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

function contrast(foreground, background) {
  const luminance = (hex) => {
    const channels = hex.match(/\w\w/g).map((channel) => {
      const value = Number.parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('brand text and focus colors meet contrast on their surfaces', async () => {
  const css = await read('src/marketing/styles/site.css');
  assert.match(css, /--accent-text: #0F766E/);
  assert.match(css, /--focus: #0F766E/);
  for (const surface of ['#ffffff', '#F7ECD7']) {
    assert.ok(contrast('#0B1C36', surface) >= 4.5);
    assert.ok(contrast('#42526A', surface) >= 4.5);
    assert.ok(contrast('#0F766E', surface) >= 4.5);
  }
  assert.ok(contrast('#F7ECD7', '#020617') >= 4.5);
  assert.ok(contrast('#2DD4BF', '#020617') >= 4.5);
  assert.ok(contrast('#179D87', '#F7ECD7') < 3);
});

test('fonts are self-hosted latin WOFF2 subsets with swap', async () => {
  const css = await read('src/styles/fonts.css');
  const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map((match) => match[1]);
  assert.equal(urls.length, 4);
  assert.equal([...css.matchAll(/font-display: swap/g)].length, 4);
  assert.doesNotMatch(css, /https?:\/\//);
  for (const url of urls) {
    assert.match(url, /^\/fonts\/.*-latin-.*\.woff2$/);
    const font = await readFile(new URL(`public${url}`, root));
    assert.equal(font.subarray(0, 4).toString(), 'wOF2');
  }
});

test('favicons have the intended dimensions and pricing stays planned', async () => {
  for (const [name, size] of [['favicon.png', 512], ['favicon-32.png', 32]]) {
    const png = await readFile(new URL(`public/${name}`, root));
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  const homepage = await read('src/marketing/pages/index.astro');
  assert.ok(homepage.includes("Planned: Mr. Lister works for free. Ten dollars and he'll follow you to another machine."));
  assert.doesNotMatch(homepage, /your AI/);
});
