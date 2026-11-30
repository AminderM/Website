#!/usr/bin/env node
/**
 * Pull-request content check (the "content" job in .github/workflows/pr-checks.yml).
 *
 * Every PR: all articles in content/blog/ must be valid (same rules as the build).
 * PRs opened by the publishing app (PUBLISHER_LOGIN, e.g. "integra-publisher[bot]"):
 *   - may only add or change files matching content/blog/<slug>.md
 *   - every article they touch must have status: published
 * Anything else fails the check, so the app can never auto-merge a non-article change.
 *
 * Env: PR_AUTHOR, PUBLISHER_LOGIN, CHANGED_FILES (one "STATUS<TAB>path" per line,
 *      from `git diff --name-status base...head`).
 */
const fs = require('fs');
const path = require('path');
const { readArticles, parseFrontMatter } = require('./blog-lib');

const ARTICLE_PATH = /^content\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

function main() {
  const failures = [];

  const { errors } = readArticles({ includeDrafts: true });
  failures.push(...errors);

  const author = (process.env.PR_AUTHOR || '').trim();
  const publisher = (process.env.PUBLISHER_LOGIN || '').trim();
  const changes = (process.env.CHANGED_FILES || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .map(l => {
      const [status, ...rest] = l.split(/\t/);
      return { status: status[0], file: rest[rest.length - 1] };
    });

  const isPublisher = publisher && author === publisher;
  console.log(`PR author: ${author || '(unknown)'}; publisher app: ${publisher || '(not configured)'}; changed files: ${changes.length}`);

  if (isPublisher) {
    if (!changes.length) failures.push('Publisher PR changes no files.');
    for (const { status, file } of changes) {
      if (!ARTICLE_PATH.test(file)) {
        failures.push(`Publisher PRs may only change content/blog/<slug>.md; found ${file}`);
        continue;
      }
      if (status === 'D') {
        failures.push(`Publisher PRs may not delete articles (${file}); unpublishing goes through normal review.`);
        continue;
      }
      const raw = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
      const { data } = parseFrontMatter(raw, file);
      if (data.status !== 'published') failures.push(`${file}: publisher PRs must set status: published`);
    }
  }

  if (failures.length) {
    console.error('Content check failed:\n  - ' + failures.join('\n  - '));
    process.exit(1);
  }
  console.log(isPublisher ? 'Content check passed: article-only publisher PR.' : 'Content check passed.');
}

main();
