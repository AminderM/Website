# Blog publishing: setup, flow and rollback

How an approved article goes from the publishing tool to `https://integratedtech.ca/blog/<slug>`.

## How it fits together

| Piece | Where |
| --- | --- |
| Articles | `content/blog/<slug>.md`, one file each (format: `content/blog/README.md`) |
| Build | `npm run build` = `scripts/build-blog.js` → `react-scripts build` → `scripts/prerender.js` |
| Generated | `/blog`, `/blog/<slug>` (prerendered HTML), `sitemap.xml`, `/version.json` |
| PR checks | `.github/workflows/pr-checks.yml`: jobs `build` and `content` |
| Deploy | push to `main` → production, push to `staging` → staging (existing workflows) |
| Drafts and previews | the publishing tool's private AWS storage, never this repo |

## Publishing flow

1. Owner approves the article by email.
2. Tool creates branch `content/<slug>` from `main`, commits only `content/blog/<slug>.md` with `status: published`, and opens a pull request into `main`.
3. Tool enables auto-merge (squash) on that pull request.
4. `build` and `content` run. The `content` check fails any pull request from the app that touches anything other than `content/blog/<slug>.md`, deletes an article, or isn't `status: published`.
5. When both checks pass, GitHub merges. The push to `main` starts the production deploy (about 4 minutes).
6. Tool polls `https://integratedtech.ca/version.json` until `commit` equals the merge commit SHA.
7. Tool fetches `https://integratedtech.ca/blog/<slug>` and checks:
   - status 200 (unknown slugs return 404)
   - `<title>`, `og:title`, `og:description`, `og:image`, `og:type=article` and `canonical` in the raw HTML
   - the article body (`data-article-body`) is present
8. Only then does it post to social media.

Ordinary website changes don't change: people open pull requests, the same checks run, and the owner merges by hand.

## One-time setup

### GitHub App (owner: Aminder)

The tool's developer creates the GitHub App; Aminder installs it, because the repository belongs to his account.

- **Repository permissions:** Contents: Read and write · Pull requests: Read and write · Metadata: Read. Nothing else.
- **Installation:** only `AminderM/Website`.
- Note the app's bot login, e.g. `integra-publisher[bot]`.

### Repository settings (Aminder)

1. **Settings → General → Pull requests:** turn on **Allow auto-merge** and **Automatically delete head branches**.
2. **Settings → Secrets and variables → Actions → Variables:** add `PUBLISHER_LOGIN` = the app's bot login.
3. **Settings → Rules → Rulesets → New branch ruleset**, name "Protect main":
   - Enforcement: Active. Target: default branch (`main`).
   - Bypass list: empty (add Repository admin only if you want an emergency override).
   - Restrict deletions; Block force pushes.
   - Require a pull request before merging, required approvals **0** (see below).
   - Require status checks to pass: add **`build`** and **`content`** (source: GitHub Actions). Leave "require branches to be up to date" off so each article doesn't need a rebase.
4. Optional: the same ruleset for `staging`.

GitHub only lists a check in the ruleset after it has run once, so open any pull request first.

**Why 0 approvals:** there's one maintainer, and GitHub doesn't let you approve your own pull request, so an approval rule would block every ordinary change. "Usual review" stays as it is: the owner merges by hand. The app can only auto-merge its own article-only pull requests, because the `content` check fails anything else. If a second reviewer joins, add a required approval and give the app a bypass for article PRs.

## Checking what's live

`GET /version.json` (never cached):

```json
{ "commit": "<full SHA>", "branch": "main", "builtAt": "2026-12-01T14:03:11Z", "run": "<Actions run URL>", "articles": 1 }
```

## Rollback

**Normal (about 5 minutes):** open the article's merged pull request on GitHub, click **Revert**, and merge the revert pull request. The deploy runs again. Check that `/version.json` shows the revert commit and `/blog/<slug>` returns 404. The same works for any other change.

**Emergency (server access, about 1 minute):** each deploy saves the previous build in `/var/www/backups/backup-<timestamp>.tar.gz` on the EC2 host. Production app folder `/var/www/web-portal-prod`, staging `/var/www/web-portal`.

```bash
cd /var/www/web-portal-prod
ls -t /var/www/backups | head        # newest first; pick the one before the bad deploy
rm -rf build && tar -xzf /var/www/backups/<backup>.tar.gz
pm2 restart web-portal-prod          # staging: web-portal-staging
```

Then revert the commit on GitHub as well, or the next deploy brings the change back.
