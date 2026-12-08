import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../app/research/[slug]/page.tsx', import.meta.url), 'utf8');
const editorialSystem = await readFile(new URL('../app/editorial-system.tsx', import.meta.url), 'utf8');
const contentLibrary = await readFile(new URL('../app/content-library.tsx', import.meta.url), 'utf8');

test('research metadata emits an exact production canonical route', () => {
  assert.match(source, /const baseUrl\s*=\s*['"]https:\/\/websitedesignoutsource\.com['"]/);
  assert.match(source, /const canonical\s*=\s*`\$\{baseUrl\}\/research\/\$\{(?:post|contentPost)\.slug\}`/);
  assert.match(source, /alternates\s*:\s*\{\s*canonical\s*\}/);
});

test('research records expose their modification date throughout the article template', () => {
  assert.match(contentLibrary, /updated\?: string/);
  assert.match(contentLibrary, /updated: fields\.updated \|\| undefined/);
  assert.match(source, /modifiedTime: post\.updated \|\| post\.published/);
  assert.match(editorialSystem, /const modified = displayDate\(post\.updated \|\| post\.published\)/);
  assert.match(editorialSystem, /dateModified:post\.updated \|\| post\.published/);
  assert.match(editorialSystem, /post\.updated \? <time dateTime=\{post\.updated\}>Updated/);
});
