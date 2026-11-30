# GitHub playbook (plan-project, Phase 5)

Write plan to GitHub. Projects v2 owned by **user or org**, *linked* to repo.
`gh project` needs **`project`** token scope. Flags vary by `gh` version. Unsure → run `gh <command> --help`, no guessing.

## Mechanism — MCP first, then `gh`

Pick at runtime by what connected:

1. **GitHub MCP connector connected** → prefer it. Probe once for exact tool names/shapes (differ per provider). Use its tools for list/create Project, create issue, add issue to Project, pin. Step sequence below same (find-or-create Project → roadmap issue → issue per task → add to Project). Only calls change.
2. **No GitHub MCP, `gh` installed + authed** → use `gh` playbook below.
3. **Neither** → Phase 5 fallback: show plan + task list in chat. Offer create all once GitHub access (connector or `gh auth login`) set up.

Note: managed connector registry has no GitHub now. MCP path = self-hosted `github-mcp-server` configured in `.mcp.json`. `gh` stays zero-setup default.

## 0. Preconditions (`gh` path)

```bash
gh --version                 # gh installed?
gh auth status               # authed? do the listed scopes include 'project'?
```

- Missing `project` scope → `gh auth refresh -s project` (opens browser; tell user).
- No `gh`, no GitHub MCP → Phase 5 fallback (show plan in chat, offer create later).

Resolve owner + repo from current remote:

```bash
OWNER=$(gh repo view --json owner -q .owner.login)
REPO=$(gh repo view --json name -q .name)
```

## 1. Find or create the Project

```bash
# Existing projects for the owner — match by the repo name / agreed title:
gh project list --owner "$OWNER" --format json -q '.projects[] | {number, title}'
```

- Match → reuse that `number`.
- No match → create, re-read number (robust across gh versions), link to repo:

```bash
gh project create --owner "$OWNER" --title "$REPO"
NUMBER=$(gh project list --owner "$OWNER" --format json \
  -q ".projects[] | select(.title==\"$REPO\") | .number")
gh project link "$NUMBER" --owner "$OWNER" --repo "$OWNER/$REPO"
```

Optional: one-line roadmap as Project description. Skip if flag absent in installed gh. Tracking issue below = canonical place.

```bash
gh project edit "$NUMBER" --owner "$OWNER" --description "<one-line roadmap>" 2>/dev/null || true
```

## 2. Roadmap tracking issue

One issue holds milestones/roadmap as checklist. Pin it. Use `--body-file` (temp file) for multi-line bodies. Safer than `--body` with shell quoting, esp. Windows.

```bash
ROADMAP_URL=$(gh issue create --repo "$OWNER/$REPO" \
  --title "Roadmap: <project>" --body-file /tmp/roadmap.md)
gh issue pin "$ROADMAP_URL" --repo "$OWNER/$REPO"
```

## 3. One issue per task, added to the Project

```bash
# Ensure labels exist (idempotent — ignore "already exists"):
gh label create feat    --repo "$OWNER/$REPO" --color 0e8a16 2>/dev/null || true
gh label create phase-1 --repo "$OWNER/$REPO" --color 5319e7 2>/dev/null || true

# gh issue create prints the new issue URL to stdout — capture it:
URL=$(gh issue create --repo "$OWNER/$REPO" \
  --title "<task title>" --body-file /tmp/task-01.md \
  --label feat --label phase-1)

gh project item-add "$NUMBER" --owner "$OWNER" --url "$URL"
```

- Create issues **sequentially**, collect URLs, then `item-add` each.
- Dependencies: write `Blocked by #NN` in body. Projects v2 has no native blocker field via gh.
- Pure draft items (no issue) →
  `gh project item-create "$NUMBER" --owner "$OWNER" --title "..." --body "..."`.

## 4. Report

Print Project URL + created issue numbers/URLs, grouped by milestone. Include roadmap issue link.

## Notes / gotchas

- `--owner @me` = current user; orgs → pass org login.
- Prefer `--body-file`; inline multi-line `--body` quoting fragile on Windows `cmd`.
- `--format json -q '<expr>'` uses gh built-in jq. No external `jq` needed.
- Create Project + issues only after user confirmed count.