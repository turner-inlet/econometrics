# Brevard industrial tracker: notes for Claude

Read `README.md` first. Standing rules:

- **Output preference: no em-dashes**, anywhere (data, outputs, commits, PRs, chat).
- `data/projects.mjs` is the single source of truth. One record per project; every figure is a
  claim list `[{ v, src }]`. Add claims, never overwrite or delete an older source's claim; when a newer
  record replaces one, mark it `superseded: "<reason>"`.
- Never invent SF, acres or dates. Leave blank; estimates need `est: true` and a `basis`.
- Business names only. Drop individuals' names, phones, emails and addresses (the SJRWMD API
  returns owner phone numbers and emails: never store them).
- Merge duplicates into one record (`aliases`, extra `addresses`); mark checked look-alikes with
  `distinctFrom`. Say how a match was made in `notes`.
- CoStar and LBR content is licensed to Inlet: internal only. The artifact stays private to the org.
- Never hand-edit `outputs/`. Run `node scripts/build.mjs`, then `node --test`.
- This repo is separate from the Inlet / McCarley repo. Do not touch that repo from here.
- The artifact: publish `outputs/site/index.html`; update the existing artifact in place by its URL
  (recorded below) rather than creating a new one.

Artifact URL: https://claude.ai/artifact/25kRtynmm8Dxkb42jmHG85
