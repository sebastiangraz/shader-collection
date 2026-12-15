#!/usr/bin/env node
// Rewrites the shader table in README.md (between the shaders:start/end markers) from shaders.json.
//
//   npm run sync-readme

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const OWNER = 'sebastiangraz';
export const HUB = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function syncReadme() {
  const shaders = JSON.parse(readFileSync(join(HUB, 'shaders.json'), 'utf8'));
  const path = join(HUB, 'README.md');
  const readme = readFileSync(path, 'utf8');
  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  const cell = (s) => String(s ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');

  const table = [
    '| Shader | What it does | Source |',
    '| --- | --- | --- |',
    ...shaders.map(
      (s) =>
        `| [${cell(s.name || s.repo)}](${s.url || `https://${OWNER}.github.io/${s.repo}/`}) | ${cell(s.description)} | [${s.repo}](https://github.com/${OWNER}/${s.repo}) |`,
    ),
  ].join(eol);

  const block = /<!-- shaders:start -->[\s\S]*?<!-- shaders:end -->/;
  if (!block.test(readme)) throw new Error('README.md has no <!-- shaders:start --> … <!-- shaders:end --> block');
  const next = readme.replace(block, () => `<!-- shaders:start -->${eol}${table}${eol}<!-- shaders:end -->`);
  if (next !== readme) writeFileSync(path, next);
  return next !== readme;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(syncReadme() ? 'README.md updated' : 'README.md already up to date');
}
