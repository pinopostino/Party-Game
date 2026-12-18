#!/usr/bin/env node
/**
 * LUNATICI task runner — the ONLY way agents take, finish and give up work.
 * No dependencies. Works on Windows, macOS, Linux. Requires git + pnpm + a remote called "origin".
 *
 *   node tools/task.mjs list [--tier A|B|C]          show every card and its state (from origin/main)
 *   node tools/task.mjs next --tier C --agent NAME   claim the best READY card for your tier
 *   node tools/task.mjs claim T-XXX --agent NAME     claim a specific card
 *   node tools/task.mjs finish                       (inside your worktree) check paths, verify, merge into main
 *   node tools/task.mjs block "reason"               (inside your worktree) give up, explain why
 *   node tools/task.mjs release                      (inside your worktree) drop the claim, nothing merged
 *   node tools/task.mjs cleanup                      (in the main clone) delete finished worktrees, pull main
 *   node tools/task.mjs lint-cards                   validate every card file
 *   node tools/task.mjs lint-lines                   validate packages/i18n/src/lines/*.it.json
 *
 * How locking works: a card is CLAIMED when the branch card/<ID> exists on origin.
 * Creating that branch is atomic (a second push of the same new branch is rejected), so two agents
 * can never hold the same card. Repeatable cards use card/<ID>/<agent>-<time> and never collide.
 */
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TIER_RANK = { A: 3, B: 2, C: 1 };
const TIERS_FOR = { A: ['A', 'B', 'C'], B: ['B', 'C'], C: ['C'] };
const MAIN = 'main';

// ---------------------------------------------------------------- helpers

function sh(cmd, opts = {}) {
  return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: true, ...opts }).trim();
}
function tryRun(cmd, opts = {}) {
  const r = spawnSync(cmd, { encoding: 'utf8', shell: true, ...opts });
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim(), code: r.status };
}
function live(cmd, opts = {}) {
  const r = spawnSync(cmd, { stdio: 'inherit', shell: true, ...opts });
  return r.status === 0;
}
function die(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
function say(msg) {
  console.log(msg);
}
function arg(name, fallback = undefined) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
}

const REPO = sh('git rev-parse --show-toplevel');
const COMMON_DIR = resolve(REPO, sh('git rev-parse --git-common-dir'));
const MAIN_REPO = dirname(COMMON_DIR); // the original clone, even when run from a worktree
const WT_ROOT = join(dirname(MAIN_REPO), `${basename(MAIN_REPO)}-wt`);

/** Parse the front-matter block of a card. */
export function parseCard(text, file = '?') {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!m) throw new Error(`${file}: missing front-matter block`);
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-z_]+):\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('[') && v.endsWith(']')) {
      v = v
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else if (v === 'true' || v === 'false') v = v === 'true';
    else if (/^\d+$/.test(v)) v = Number(v);
    else v = v.replace(/^["']|["']$/g, '');
    meta[kv[1]] = v;
  }
  return { meta, body: text.slice(m[0].length) };
}

function globToRegex(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += '.*';
      i++;
      if (glob[i + 1] === '/') i++;
    } else if (c === '*') re += '[^/]*';
    else if ('.+?^${}()|[]\\'.includes(c)) re += `\\${c}`;
    else re += c;
  }
  return new RegExp(`^${re}$`);
}

function fetchMain() {
  const r = tryRun(`git fetch origin ${MAIN} --prune`, { cwd: MAIN_REPO });
  if (!r.ok) die(`git fetch failed:\n${r.out}`);
}

function listDir(ref, dir) {
  const r = tryRun(`git ls-tree --name-only ${ref} ${dir}/`, { cwd: MAIN_REPO });
  if (!r.ok || !r.out) return [];
  return r.out.split('\n').map((p) => p.trim()).filter((p) => p.endsWith('.md') && !p.endsWith('README.md'));
}

function remoteBranches() {
  const r = tryRun('git ls-remote --heads origin "card/*"', { cwd: MAIN_REPO });
  if (!r.ok) die(`cannot reach origin:\n${r.out}`);
  return new Set(
    r.out
      .split('\n')
      .map((l) => l.split('refs/heads/')[1])
      .filter(Boolean),
  );
}

/** Load every card from origin/main with its computed state. */
function loadBoard() {
  fetchMain();
  const ref = `origin/${MAIN}`;
  const done = new Set(listDir(ref, 'tasks/done').map((p) => basename(p, '.md')));
  const blocked = new Set(listDir(ref, 'tasks/blocked').map((p) => basename(p, '.md')));
  const branches = remoteBranches();
  const cards = [];
  for (const dir of ['tasks/open', 'tasks/blocked', 'tasks/done']) {
    for (const path of listDir(ref, dir)) {
      const text = sh(`git show ${ref}:${path}`, { cwd: MAIN_REPO });
      const { meta } = parseCard(text, path);
      const id = meta.id;
      let state;
      if (dir === 'tasks/done') state = 'DONE';
      else if (dir === 'tasks/blocked') state = 'BLOCKED';
      else if (!meta.repeat && branches.has(`card/${id}`)) state = 'CLAIMED';
      else if ((meta.depends ?? []).some((d) => !done.has(d))) state = 'WAITING';
      else state = 'READY';
      cards.push({ ...meta, path, state, depends: meta.depends ?? [], write: meta.write ?? [] });
    }
  }
  return { cards, done, blocked, branches };
}

function currentCard() {
  const branch = sh('git rev-parse --abbrev-ref HEAD');
  const m = /^card\/(T-[A-Z0-9-]+)/.exec(branch);
  if (!m) die(`you are on branch "${branch}". Run this inside your card worktree (branch card/<ID>).`);
  const id = m[1];
  const path = ['open', 'blocked', 'done'].map((d) => `tasks/${d}/${id}.md`).find((p) => existsSync(join(REPO, p)));
  if (!path) die(`card file for ${id} not found in tasks/`);
  const { meta } = parseCard(readFileSync(join(REPO, path), 'utf8'), path);
  return { id, branch, path, meta };
}

function setStatusLine(file, fields) {
  let text = readFileSync(file, 'utf8');
  for (const [k, v] of Object.entries(fields)) {
    const re = new RegExp(`^${k}:.*$`, 'm');
    const head = /^---\r?\n[\s\S]*?\r?\n---/.exec(text)[0];
    let newHead = re.test(head) ? head.replace(re, `${k}: ${v}`) : head.replace(/\r?\n---$/, `\n${k}: ${v}\n---`);
    text = text.replace(head, newHead);
  }
  writeFileSync(file, text);
}

// ---------------------------------------------------------------- commands

function cmdList() {
  const tier = arg('tier');
  const { cards } = loadBoard();
  const order = { READY: 0, CLAIMED: 1, WAITING: 2, BLOCKED: 3, DONE: 4 };
  const shown = cards
    .filter((c) => !tier || TIERS_FOR[tier]?.includes(c.tier))
    .sort((a, b) => order[a.state] - order[b.state] || (a.priority ?? 50) - (b.priority ?? 50) || a.id.localeCompare(b.id));
  for (const c of shown) {
    const extra = c.state === 'WAITING' ? `  (waits for ${c.depends.join(', ')})` : '';
    say(`${c.state.padEnd(8)} ${c.tier}  ${c.id.padEnd(22)} ${c.title}${c.repeat ? '  [repeatable]' : ''}${extra}`);
  }
  if (!shown.length) say('(no cards)');
}

function pickNext(cards, tier, branches) {
  const allowed = TIERS_FOR[tier];
  if (!allowed) die('--tier must be A, B or C (Claude Opus = A, Claude Sonnet = B, every other model = C)');
  const lockfileBusy = cards.some((c) => c.lockfile && c.state === 'CLAIMED');
  const ready = cards
    .filter((c) => c.state === 'READY' && allowed.includes(c.tier))
    .filter((c) => !(c.lockfile && lockfileBusy))
    .sort(
      (a, b) =>
        Number(!!a.repeat) - Number(!!b.repeat) || // real cards before evergreen ones
        TIER_RANK[b.tier] - TIER_RANK[a.tier] || // hardest card you are allowed to do first
        (a.priority ?? 50) - (b.priority ?? 50) ||
        a.id.localeCompare(b.id),
    );
  return ready;
}

function claim(card, agent) {
  const safeAgent = agent.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 30);
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
  const branch = card.repeat ? `card/${card.id}/${safeAgent}-${stamp}` : `card/${card.id}`;
  const wtName = card.repeat ? `${card.id}-${safeAgent}-${stamp}` : card.id;
  const wt = join(WT_ROOT, wtName);
  if (existsSync(wt)) return { ok: false, why: `worktree ${wt} already exists` };
  mkdirSync(WT_ROOT, { recursive: true });

  const add = tryRun(`git worktree add -b "${branch}" "${wt}" origin/${MAIN}`, { cwd: MAIN_REPO });
  if (!add.ok) return { ok: false, why: add.out };

  const cardFile = join(wt, card.path);
  if (!card.repeat) setStatusLine(cardFile, { status: 'claimed', agent: safeAgent, claimed_at: new Date().toISOString() });
  const msg = `chore(tasks): claim ${card.id} (${safeAgent})`;
  tryRun(`git add -A && git commit --allow-empty -m "${msg}"`, { cwd: wt });
  const push = tryRun(`git push origin "HEAD:refs/heads/${branch}"`, { cwd: wt });
  if (!push.ok) {
    tryRun(`git worktree remove --force "${wt}"`, { cwd: MAIN_REPO });
    tryRun(`git branch -D "${branch}"`, { cwd: MAIN_REPO });
    return { ok: false, why: 'someone claimed it a moment ago' };
  }
  tryRun(`git branch --set-upstream-to=origin/${branch}`, { cwd: wt });
  say(`\nInstalling dependencies in the worktree (fast, shared store)…`);
  live('pnpm install --frozen-lockfile --prefer-offline', { cwd: wt });
  return { ok: true, wt, branch };
}

function announce(card, res) {
  say(`
✔ CLAIMED ${card.id} — ${card.title}

  Your worktree:   ${res.wt}
  Your branch:     ${res.branch}
  Your card:       ${join(res.wt, card.path)}

  NEXT STEPS
  1. cd "${res.wt}"
  2. Read the card file completely, then the files in its "Read first" list.
  3. Only create/edit files matching:  ${card.write.join('  ')}
  4. When done:   node tools/task.mjs finish
     If stuck:    node tools/task.mjs block "what is missing"
`);
}

function cmdNext() {
  const tier = arg('tier');
  const agent = arg('agent', process.env.AGENT_NAME ?? 'agent');
  const { cards, branches } = loadBoard();
  const candidates = pickNext(cards, tier, branches);
  if (!candidates.length) die(`no READY card for tier ${tier}. Run "node tools/task.mjs list" and tell the Director.`);
  for (const card of candidates) {
    const res = claim(card, agent);
    if (res.ok) return announce(card, res);
    say(`  ${card.id}: ${res.why} — trying the next one`);
  }
  die('every candidate was taken while claiming. Run the command again.');
}

function cmdClaim() {
  const id = process.argv[3];
  const agent = arg('agent', process.env.AGENT_NAME ?? 'agent');
  if (!id) die('usage: node tools/task.mjs claim T-XXX --agent NAME');
  const { cards } = loadBoard();
  const card = cards.find((c) => c.id === id);
  if (!card) die(`no card ${id}`);
  if (card.state !== 'READY') die(`${id} is ${card.state}`);
  const res = claim(card, agent);
  if (!res.ok) die(res.why);
  announce(card, res);
}

function changedFiles() {
  const committed = tryRun(`git diff --name-only origin/${MAIN}...HEAD`, { cwd: REPO }).out;
  const pending = tryRun('git status --porcelain', { cwd: REPO })
    .out.split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  return [...new Set([...committed.split('\n'), ...pending].map((s) => s.trim()).filter(Boolean))];
}

function checkPaths(id, meta) {
  const allowed = [...meta.write, `tasks/open/${id}.md`, `tasks/done/${id}.md`, `tasks/blocked/${id}.md`].map(globToRegex);
  const bad = changedFiles().filter((f) => !allowed.some((re) => re.test(f)));
  if (bad.length) {
    die(
      `you changed files outside your card's write paths:\n  ${bad.join('\n  ')}\n\nAllowed: ${meta.write.join(', ')}\nUndo those changes (git checkout -- <file> / delete new files) and run finish again.`,
    );
  }
}

function runVerify(meta) {
  const cmd = meta.verify || 'pnpm verify';
  say(`\n▶ verify: ${cmd}\n`);
  return live(cmd, { cwd: REPO });
}

/** Rebase on main, re-verify if main moved, fast-forward push. Retries when someone merged first. */
function mergeToMain(meta) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    tryRun(`git fetch origin ${MAIN}`, { cwd: REPO });
    const behind = tryRun(`git rev-list --count HEAD..origin/${MAIN}`, { cwd: REPO }).out;
    if (behind !== '0') {
      const rb = tryRun(`git rebase origin/${MAIN}`, { cwd: REPO });
      if (!rb.ok) {
        tryRun('git rebase --abort', { cwd: REPO });
        die(`rebase conflict with main — this should not happen if you stayed in your paths.\n${rb.out}\nRun: node tools/task.mjs block "rebase conflict"`);
      }
      tryRun('pnpm install --frozen-lockfile --prefer-offline', { cwd: REPO });
      if (!runVerify(meta)) die('verify fails after rebasing on the latest main. Fix it, then run finish again.');
    }
    const push = tryRun(`git push origin HEAD:${MAIN}`, { cwd: REPO });
    if (push.ok) return true;
    say(`  main moved while pushing (attempt ${attempt}), retrying…`);
  }
  die('could not push to main after 6 attempts. Run finish again in a minute.');
}

function cmdFinish() {
  const { id, branch, path, meta } = currentCard();
  checkPaths(id, meta);
  if (!runVerify(meta)) die('verify failed. Read the errors above, fix them, run finish again.\nAfter 2 failed attempts at tier C, run: node tools/task.mjs block "verify keeps failing: <short reason>"');

  if (!meta.repeat) {
    const doneDir = join(REPO, 'tasks/done');
    mkdirSync(doneDir, { recursive: true });
    const target = join(doneDir, `${id}.md`);
    renameSync(join(REPO, path), target);
    setStatusLine(target, { status: 'done', done_at: new Date().toISOString() });
  }
  const area = (meta.area || id.split('-')[1] || 'misc').toLowerCase();
  const title = String(meta.title || id).replace(/"/g, "'");
  // squash claim + work into one tidy commit on top of the branch point
  tryRun('git add -A', { cwd: REPO });
  const base = sh(`git merge-base HEAD origin/${MAIN}`, { cwd: REPO });
  tryRun(`git reset --soft ${base}`, { cwd: REPO });
  const commit = tryRun(`git commit -m "feat(${area}): ${title} (${id})"`, { cwd: REPO });
  if (!commit.ok) die(`commit failed (did you change anything?):\n${commit.out}`);

  mergeToMain(meta);
  tryRun(`git push origin --delete "${branch}"`, { cwd: REPO });
  say(`
✔ ${id} merged into main.

  Next:  cd "${MAIN_REPO}"
         node tools/task.mjs cleanup
         node tools/task.mjs next --tier ${meta.tier} --agent <your-name>
`);
}

function cmdBlock() {
  const reason = process.argv.slice(3).join(' ').trim();
  if (!reason) die('usage: node tools/task.mjs block "what is missing / what failed"');
  const { id, branch, path, meta } = currentCard();
  if (meta.repeat) {
    say('Repeatable card: just release it with  node tools/task.mjs release');
    return;
  }
  // Keep the partial work on the card branch for whoever continues; put only the card move on main.
  tryRun('git add -A', { cwd: REPO });
  tryRun(`git commit -m "wip(${id}): partial work before block"`, { cwd: REPO });
  tryRun(`git push origin HEAD:refs/heads/${branch}`, { cwd: REPO });

  const tmp = join(WT_ROOT, `_block-${id}-${Date.now()}`);
  const add = tryRun(`git worktree add --detach "${tmp}" origin/${MAIN}`, { cwd: MAIN_REPO });
  if (!add.ok) die(add.out);
  mkdirSync(join(tmp, 'tasks/blocked'), { recursive: true });
  const from = join(tmp, `tasks/open/${id}.md`);
  const to = join(tmp, `tasks/blocked/${id}.md`);
  renameSync(from, to);
  setStatusLine(to, { status: 'blocked', blocked_at: new Date().toISOString(), partial_work: branch });
  writeFileSync(to, `${readFileSync(to, 'utf8')}\n\n## BLOCKED\n${reason}\n`);
  tryRun(`git add -A && git commit -m "chore(tasks): block ${id}"`, { cwd: tmp });
  let pushed = false;
  for (let i = 0; i < 6 && !pushed; i++) {
    tryRun(`git pull --rebase origin ${MAIN}`, { cwd: tmp });
    pushed = tryRun(`git push origin HEAD:${MAIN}`, { cwd: tmp }).ok;
  }
  tryRun(`git worktree remove --force "${tmp}"`, { cwd: MAIN_REPO });
  if (!pushed) die('could not record the block on main. Try again.');
  say(`\n✔ ${id} marked BLOCKED. Partial work kept on ${branch}. Take another card with "next".\n`);
}

function cmdRelease() {
  const { id, branch } = currentCard();
  tryRun(`git push origin --delete "${branch}"`, { cwd: REPO });
  say(`\n✔ Released ${id}. Now run:  cd "${MAIN_REPO}" && node tools/task.mjs cleanup\n`);
}

/** Removes every local card worktree whose branch is gone from origin (finished/released), then pulls main. */
function cmdCleanup() {
  if (resolve(REPO) !== resolve(MAIN_REPO)) die(`run cleanup from the main clone: cd "${MAIN_REPO}"`);
  tryRun('git fetch origin --prune', { cwd: MAIN_REPO });
  const alive = remoteBranches();
  const list = tryRun('git worktree list --porcelain', { cwd: MAIN_REPO }).out.split(/\r?\n\r?\n/);
  let removed = 0;
  for (const block of list) {
    const wt = /^worktree (.+)$/m.exec(block)?.[1];
    const br = /^branch refs\/heads\/(.+)$/m.exec(block)?.[1];
    if (!wt || !br || !br.startsWith('card/') || alive.has(br)) continue;
    tryRun(`git worktree remove --force "${wt}"`, { cwd: MAIN_REPO });
    if (existsSync(wt)) rmSync(wt, { recursive: true, force: true, maxRetries: 3 });
    tryRun(`git branch -D "${br}"`, { cwd: MAIN_REPO });
    say(`  removed ${wt}`);
    removed++;
  }
  tryRun('git worktree prune', { cwd: MAIN_REPO });
  tryRun(`git pull --ff-only origin ${MAIN}`, { cwd: MAIN_REPO });
  say(`✔ cleanup done (${removed} worktree${removed === 1 ? '' : 's'} removed, main updated)`);
}

// ---------------------------------------------------------------- linters

const REQUIRED = ['id', 'title', 'tier', 'write', 'verify'];
function cmdLintCards() {
  const problems = [];
  const ids = new Set();
  for (const dir of ['open', 'done', 'blocked']) {
    const full = join(REPO, 'tasks', dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full).filter((x) => x.endsWith('.md'))) {
      const rel = `tasks/${dir}/${f}`;
      try {
        const { meta, body } = parseCard(readFileSync(join(full, f), 'utf8'), rel);
        for (const k of REQUIRED) if (meta[k] === undefined || meta[k] === '') problems.push(`${rel}: missing "${k}"`);
        if (meta.id && `${meta.id}.md` !== f) problems.push(`${rel}: id "${meta.id}" must match the file name`);
        if (meta.tier && !TIERS_FOR[meta.tier]) problems.push(`${rel}: tier must be A, B or C`);
        if (meta.write && !Array.isArray(meta.write)) problems.push(`${rel}: write must be a [list]`);
        if (ids.has(meta.id)) problems.push(`${rel}: duplicate id ${meta.id}`);
        ids.add(meta.id);
        for (const section of ['## Goal', '## Read first', '## Steps', '## Done when']) {
          if (dir === 'open' && !body.includes(section)) problems.push(`${rel}: missing section "${section}"`);
        }
      } catch (e) {
        problems.push(String(e.message));
      }
    }
  }
  for (const dir of ['open']) {
    const full = join(REPO, 'tasks', dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full).filter((x) => x.endsWith('.md'))) {
      const { meta } = parseCard(readFileSync(join(full, f), 'utf8'));
      for (const d of meta.depends ?? []) if (!ids.has(d)) problems.push(`tasks/open/${f}: depends on unknown card ${d}`);
    }
  }
  if (problems.length) die(`card problems:\n  ${problems.join('\n  ')}`);
  say(`✔ ${ids.size} cards OK`);
}

function cmdLintLines() {
  const dir = join(REPO, 'packages/i18n/src/lines');
  const problems = [];
  const seen = new Map();
  let count = 0;
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.it.json')) : []) {
    let data;
    try {
      data = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    } catch (e) {
      problems.push(`${f}: invalid JSON (${e.message})`);
      continue;
    }
    if (typeof data !== 'object' || Array.isArray(data)) {
      problems.push(`${f}: must be a JSON object of "key": "line"`);
      continue;
    }
    for (const [k, v] of Object.entries(data)) {
      count++;
      if (!/^line\.(host|blackout|guardiano)\.[a-z0-9-]+\.[a-z0-9-]+$/.test(k)) problems.push(`${f}: bad key "${k}" (line.<host|blackout|guardiano>.<situation>.<slug>)`);
      if (typeof v !== 'string' || !v.trim()) problems.push(`${f}: "${k}" is empty`);
      else if (v.length > 80) problems.push(`${f}: "${k}" is ${v.length} chars (max 80)`);
      if (/dolc|zucchero|caramell|gelat|torta|cioccolat|biscott|merendin/i.test(String(v))) problems.push(`${f}: "${k}" mentions sweets (forbidden)`);
      if (seen.has(k)) problems.push(`${f}: duplicate key "${k}" (also in ${seen.get(k)})`);
      seen.set(k, f);
    }
  }
  if (problems.length) die(`line problems:\n  ${problems.join('\n  ')}`);
  say(`✔ ${count} lines OK`);
}

// ---------------------------------------------------------------- main

const commands = {
  list: cmdList,
  next: cmdNext,
  claim: cmdClaim,
  finish: cmdFinish,
  block: cmdBlock,
  release: cmdRelease,
  cleanup: cmdCleanup,
  'lint-cards': cmdLintCards,
  'lint-lines': cmdLintLines,
};
const cmd = process.argv[2];
if (!commands[cmd]) {
  say(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(2, 17).map((l) => l.replace(/^ \* ?/, '')).join('\n'));
  process.exit(cmd ? 1 : 0);
}
commands[cmd]();
