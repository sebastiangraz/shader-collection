#!/usr/bin/env node
// Creates a new shader repo from shader-template, turns on GitHub Pages and adds it to the gallery.
//
//   npm run new -- <repo-name> "<Display Name>" "<one-line description>"
//
// Needs gh (logged in) and git on PATH. The new repo is cloned next to this one.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { HUB, OWNER, syncReadme } from './sync-readme.mjs';

const TEMPLATE = `${OWNER}/shader-template`;

async function main() {
  const [repo, name = repo, description = ''] = process.argv.slice(2);
  if (!repo || !/^[a-z0-9][a-z0-9-]*$/.test(repo)) {
    fail('usage: npm run new -- <repo-name> "<Display Name>" "<one-line description>"\nThe repo name takes lowercase letters, digits and dashes.');
  }

  const dest = join(dirname(HUB), repo);
  const listPath = join(HUB, 'shaders.json');
  const list = JSON.parse(readFileSync(listPath, 'utf8'));
  if (list.some((s) => s.repo === repo)) fail(`${repo} is already in shaders.json.`);
  if (existsSync(dest)) fail(`${dest} already exists.`);

  const url = `https://${OWNER}.github.io/${repo}/`;

  step(`Creating ${OWNER}/${repo} from ${TEMPLATE}`);
  run('gh', ['repo', 'create', `${OWNER}/${repo}`, '--public', '--template', TEMPLATE, '--description', description, '--homepage', url]);
  run('gh', ['repo', 'edit', `${OWNER}/${repo}`, '--add-topic', 'shader-collection', '--add-topic', 'shader']);

  step('Turning on GitHub Pages, deployed by GitHub Actions');
  run('gh', ['api', '-X', 'POST', `repos/${OWNER}/${repo}/pages`, '-f', 'build_type=workflow'], { stdio: ['ignore', 'ignore', 'inherit'] });

  step(`Cloning into ${dest}`);
  // A repo made from a template takes a few seconds to fill in.
  const ready = () => existsSync(join(dest, '.github', 'workflows', 'deploy.yml'));
  for (let i = 0; i < 15 && !ready(); i++) {
    rmSync(dest, { recursive: true, force: true });
    try {
      run('git', ['clone', '-q', `https://github.com/${OWNER}/${repo}.git`, dest], { stdio: 'ignore' });
    } catch {}
    if (!ready()) await sleep(2000);
  }
  if (!ready()) fail(`Couldn't clone the new repo. Try: gh repo clone ${OWNER}/${repo} "${dest}"`);

  step('Writing the README and pushing');
  const intro = description ? `\n${description}\n` : '';
  writeFileSync(
    join(dest, 'README.md'),
    `# ${name}\n${intro}\n${url} · part of the [Shader Collection](https://${OWNER}.github.io/shader-collection/)\n`,
  );
  run('git', ['-C', dest, 'commit', '-q', '-am', `Set up ${name}`]);
  run('git', ['-C', dest, 'push', '-q']);

  step('Adding it to shaders.json and README.md');
  list.push({ repo, name, description });
  writeFileSync(listPath, JSON.stringify(list, null, 2) + '\n');
  syncReadme();

  console.log(`
Done.
  Repo:   https://github.com/${OWNER}/${repo}
  Site:   ${url}
  Local:  ${dest}

Scaffold your stack in ${dest} and push to main to deploy.
Commit shaders.json and README.md in shader-collection to add it to the gallery.`);
}

function run(cmd, args, opts = {}) {
  return execFileSync(cmd, args, { stdio: 'inherit', ...opts });
}
function step(msg) {
  console.log(`\n→ ${msg}`);
}
function fail(msg) {
  console.error(msg);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((err) => fail(err.message));
}
