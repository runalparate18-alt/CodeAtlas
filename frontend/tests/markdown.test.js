import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isSafeUrl,
  parseInlineTokens,
  parseMarkdownBlocks,
} from '../src/utils/markdownParser.js';

test('parses headings h1-h4 cleanly without literal # symbols', () => {
  const md = '# Title\n## Section\n### Sub\n#### Deep';
  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks.length, 4);
  assert.deepEqual(blocks[0], { type: 'heading', level: 1, text: 'Title' });
  assert.deepEqual(blocks[2], { type: 'heading', level: 3, text: 'Sub' });
  assert.deepEqual(blocks[3], { type: 'heading', level: 4, text: 'Deep' });
});

test('parses bold, italic, inline code, and safe links', () => {
  const tokens = parseInlineTokens(
    'Use **Express** with *async* `auth()` and [Docs](https://expressjs.com).'
  );
  assert.equal(tokens.some((t) => t.type === 'bold' && t.value === 'Express'), true);
  assert.equal(tokens.some((t) => t.type === 'italic' && t.value === 'async'), true);
  assert.equal(tokens.some((t) => t.type === 'code' && t.value === 'auth()'), true);
  assert.equal(
    tokens.some(
      (t) => t.type === 'link' && t.label === 'Docs' && t.href === 'https://expressjs.com'
    ),
    true
  );
});

test('blocks unsafe javascript: links and keeps raw HTML as literal text', () => {
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('https://github.com/expressjs/cors'), true);

  const tokens = parseInlineTokens('Click [xss](javascript:alert(1)) <script>alert(1)</script>');
  assert.equal(tokens.some((t) => t.type === 'link'), false);
  assert.equal(
    tokens.some((t) => t.type === 'text' && t.value.includes('<script>')),
    true
  );
});

test('parses ordered lists, unordered lists, and fenced code blocks', () => {
  const md = [
    '- First item',
    '- Second item',
    '',
    '1. Step one',
    '2. Step two',
    '',
    '```js',
    'const ok = true;',
    '```',
  ].join('\n');

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks[0].type, 'ul');
  assert.deepEqual(blocks[0].items, ['First item', 'Second item']);
  assert.equal(blocks[1].type, 'ol');
  assert.deepEqual(blocks[1].items, ['Step one', 'Step two']);
  assert.deepEqual(blocks[2], {
    type: 'codeblock',
    language: 'js',
    code: 'const ok = true;',
  });
});
