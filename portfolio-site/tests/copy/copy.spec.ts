import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

const BANNED_WORDS = [
  'visionary',
  'passionate',
  'cutting-edge',
  'seamless',
  'elevate',
  'unleash',
  'crafted',
  'journey',
  'empower',
  'robust',
];

const UNFINISHED_RE = /\b(todo|tbd|fixme|lorem|placeholder)\b/i;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const ARROW_RE = /[\u2190-\u21FF\u2794-\u27BF]/;

function collectStrings(value: unknown, trail: string, out: { trail: string; text: string }[]): void {
  if (typeof value === 'string') {
    out.push({ trail, text: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${trail}[${index}]`, out));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      collectStrings(nested, `${trail}.${key}`, out);
    }
  }
}

test('all variation copy files pass copy rules', async () => {
  const variationsDir = path.resolve(process.cwd(), 'src', 'variations');
  const entries = fs.readdirSync(variationsDir, { withFileTypes: true });
  const copyFiles = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(variationsDir, entry.name, 'copy.ts'))
    .filter((file) => fs.existsSync(file));

  expect(copyFiles.length).toBeGreaterThan(0);

  let stringCount = 0;
  for (const file of copyFiles) {
    const mod = (await import(pathToFileURL(file).href)) as { copy?: unknown };
    expect(mod.copy, `${file} must export copy`).toBeDefined();
    const strings: { trail: string; text: string }[] = [];
    collectStrings(mod.copy, path.relative(process.cwd(), file), strings);
    stringCount += strings.length;

    for (const { trail, text } of strings) {
      expect(text.trim().length, `${trail}: empty or whitespace-only`).toBeGreaterThan(0);
      expect(text, `${trail}: contains "!"`).not.toContain('!');
      expect(EMOJI_RE.test(text), `${trail}: contains emoji`).toBe(false);
      expect(ARROW_RE.test(text), `${trail}: contains arrow`).toBe(false);
      expect(text, `${trail}: contains " · "`).not.toContain(' \u00B7 ');
      const lower = text.toLowerCase();
      for (const word of BANNED_WORDS) {
        expect(lower, `${trail}: contains banned word "${word}"`).not.toContain(word);
      }
      expect(UNFINISHED_RE.test(text), `${trail}: contains unfinished-work marker`).toBe(false);
    }
  }

  console.log(`Checked ${copyFiles.length} copy files and ${stringCount} string values.`);
});
