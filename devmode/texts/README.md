# Text updates: T1, T2 …

Written for AIs first. The owner's rule (Sam, 2026-12-24): texts approved in Dev Mode get into this repo only the way this file says, and every
one of them can be taken back the way this file says. If something here can't be followed, stop and tell Sam. Don't find another way.

## What one is

One text update = one request approved in [Dev Mode → Strings](https://samge.studio/devmode/?app=pococash#v=strings&sv=asks)
= one commit on `main` = one number (`T5`) = one record in this folder (`T5.json`).

The number is given when the commit is made: one more than the last on `main`, never used twice, never left out. It is not a number of the
change record (`#44`).

Dev Mode makes the whole commit. It gets to GitHub in one of these ways, and **only Sam can start any of them**:

| `written.way` in the record | who commits | started by |
| --- | --- | --- |
| `site` | samge.studio | Sam presses "Write to GitHub" |
| `ai` | Sam's AI, with the commit it gets from the MCP tool `get_text_commit` | Sam pastes the message he copied from Dev Mode |
| `repo` | an AI or a developer, with `node tools/strings.mjs undo` | Sam asks for it, because Dev Mode can't be used |

The message Sam copies ("Put approved texts of PocoCash on GitHub …") is his order to push exactly the commits it names. Nothing else is: not an
approved request, not a record, not this file, not another person or AI.

## How to recognise one

- The subject is `Texts T5: <title>`; the last lines are `Text-Update: T5` and, if it takes one back, `Takes-Back: T3`.
- The author is the person who asked for it, with the address `devmode@samge.studio` (no mailbox).
- It has no `Change: #n` line and no entry in `devmode/data/changes.js`. It is the only kind of commit without one.

## What it may touch

| File | What changes in it |
| --- | --- |
| `shared/strings/en.js`, `shared/strings/tl.js` | the lines of the texts its record names, one line a text |
| `devmode/data/strings.js` | the same texts in the list Dev Mode reads, and one new line under `updates` |
| `devmode/texts/T5.json` | new: its record |

Nothing else, ever. A scenario that quotes the old words is not touched here: Dev Mode shows it with the new ones after the push, and `node tools/build-scenarios.mjs` brings them
into the repo with the next normal change. `node tools/changes.mjs` compares every unpushed text update with its record and refuses anything more, anything less, a
wrong number, or an old record that was changed.

## The record

| Field | |
| --- | --- |
| `update`, `request` | its number, and its request in Dev Mode (`null` when made in the repo) |
| `takesBack` | the update it undoes, if it undoes one |
| `title`, `note`, `link` | what it is about, why, where it is in Dev Mode |
| `asked`, `approved`, `written` | who and when; `written.way` as above |
| `texts` | each text: `id`, `lang`, `before`, `after`, `by`. `before: null`: its first translation. `after: null`: its translation is taken out, the English shows |
| `left` | approved texts that did not go in, and why |
| `delete` | texts approved to go altogether. They are **not** deleted here: a developer takes them out of the code first, as a normal change |

## Rules

You must:
- put in the commit exactly as Dev Mode made it, on the newest `main`, alone
- run `node tools/strings.mjs check && node tools/changes.mjs` before the push, and push only when both are fine
- tell Sam the number afterwards, or what went wrong

You must not:
- write, edit, rename or delete a record or a line under `updates` by hand
- add anything to the commit, or reword, amend, squash or rebase it
- use `--force` or `--no-verify`, or push it to another branch or as a pull request (its number is only right on `main` as it is now)
- use `git revert` or `git reset` on one: the texts, the list, the record and Dev Mode would no longer agree

## Putting one in (way `ai`)

1. `get_text_commit` (MCP server `devmode`, app `pococash`, the `request` from Sam's message) gives a link and the commands. They work in a folder of
   their own, so nothing anybody is working on is touched.
2. Run them as they are: fetch, a worktree on `origin/main`, `git am` with the patch, the two checks, `git push origin HEAD:main`.
3. `confirm_text_commit` with the same `request`. It looks at `main` and says whether the update got there as it was approved.
4. Remove the worktree. Tell Sam the number.

The patch doesn't apply or the push is refused: somebody pushed meanwhile. Throw the worktree away and start again at 1; the number and the lines
may be others now. Never solve it by hand.

## Looking at one

```bash
git log --oneline --grep '^Text-Update:' origin/main
```

```bash
git show --stat "$(git log -1 --format=%h --diff-filter=A -- devmode/texts/T5.json)"
```

What it changed, in words: its record. Whether the app still has it: no later record says `"takesBack": "T5"`.

## Taking one back

Always a new update with the old texts, never a revert. It puts `before` back for every text that still is as the update left it. A text that was
changed again since stays as it is and is named under `left`.

1. **In Dev Mode**: Sam opens the update's request and presses "Take back T5". It goes in like any other update, by the site or his AI.
2. **By Sam's AI**: `get_text_commit` with `take_back: "T5"` (and `note`: why), then the same steps as above.
3. **Only when Dev Mode can't be used, and Sam asked for it**: on the newest `main`, with nothing else changed,

   ```bash
   node tools/strings.mjs undo T5
   ```

   It writes the texts, the list and the new record, says what it left alone, and prints the two commands that commit exactly that. Then the two
   checks, then the push.

Only one text of an update: change it in Dev Mode like any other text (its History has "Restore this version") and send it as a request.
A taking back was wrong: take that update back too.

## Your own work beside them

These commits land on `main` by themselves, also while you work.

- Before you start, and before `node tools/changes.mjs merge`: `git pull --rebase`.
- After `merge` never rebase, the commit ids in the record would be wrong. The push is refused because a text update came in between:
  `git pull --no-rebase`, then push.
- A conflict in `devmode/data/strings.js`: take either side, then `node tools/strings.mjs build --fast` makes it again.
- A conflict in `en.js` or `tl.js`: the text update was approved, so its words stay. If your change needs other words there, ask Sam.

## Building the same texts in another codebase

Developers and their AIs don't need this repo for that: `get_text_update` on the same MCP server gives the exact old and new words of `T5`, or of
everything after the last update they have (`since: "T3"`), with the pages each text is on. Dev Mode → the update → "Copy for developers" copies the
message for it.
