/**
 * Reads and validates the blog articles in content/blog/*.md.
 * Used by the build (scripts/build-blog.js) and the pull-request content check
 * (scripts/check-content.js), so both apply exactly the same rules.
 *
 * Article file: content/blog/<slug>.md
 *
 *   ---
 *   title: How IFTA is calculated
 *   description: One or two sentences for search results and social previews.
 *   date: 2026-12-01
 *   status: published          # or draft (drafts are skipped by the build)
 *   author: Integra AI          # optional
 *   image: https://...          # optional social preview image (absolute https URL)
 *   imageAlt: ...               # required when image is set
 *   tags: [IFTA, Fuel tax]      # optional
 *   ---
 *   Markdown body...
 */
const fs = require('fs');
const path = require('path');
const { Marked } = require('marked');

const BLOG_DIR = path.join(__dirname, '..', 'content', 'blog');
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KNOWN_KEYS = ['title', 'description', 'date', 'status', 'author', 'image', 'imageAlt', 'tags', 'updated'];

const escapeHtml = s =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Markdown renderer: raw HTML in articles is shown as text, never executed.
const marked = new Marked({
  gfm: true,
  renderer: {
    html(token) { return escapeHtml(token.text || token.raw || ''); },
    link(token) {
      const href = String(token.href || '');
      if (!/^(https?:|mailto:|\/|#)/i.test(href)) return escapeHtml(token.text);
      const external = /^https?:/i.test(href) && !/^https:\/\/integratedtech\.ca/i.test(href);
      const text = this.parser.parseInline(token.tokens);
      return `<a href="${escapeHtml(href)}"${external ? ' rel="noopener noreferrer" target="_blank"' : ''}>${text}</a>`;
    },
    image(token) {
      const src = String(token.href || '');
      if (!/^https:\/\//i.test(src)) return '';
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text || '')}" loading="lazy" />`;
    },
  },
});

/** Minimal front-matter parser: `key: value` lines and `[a, b]` lists. */
function parseFrontMatter(raw, file) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter (--- block at the top)`);
  const data = {};
  m[1].split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    const kv = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!kv) throw new Error(`${file}: front matter line ${i + 2} is not "key: value"`);
    let value = kv[2].replace(/\s+#.*$/, '').trim();
    if (/^\[.*\]$/.test(value)) {
      value = value.slice(1, -1).split(',').map(v => v.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, '');
    }
    data[kv[1]] = value;
  });
  return { data, body: m[2] };
}

/** Returns { articles, errors }. Each article is validated; problems are collected, not thrown. */
function readArticles({ includeDrafts = false } = {}) {
  const errors = [];
  const articles = [];
  if (!fs.existsSync(BLOG_DIR)) return { articles, errors };

  for (const name of fs.readdirSync(BLOG_DIR).sort()) {
    if (!name.endsWith('.md')) continue;
    if (name.toLowerCase() === 'readme.md') continue;
    const file = `content/blog/${name}`;
    const slug = name.replace(/\.md$/, '');
    let parsed;
    try {
      parsed = parseFrontMatter(fs.readFileSync(path.join(BLOG_DIR, name), 'utf8'), file);
    } catch (e) {
      errors.push(e.message);
      continue;
    }
    const { data, body } = parsed;
    const problems = [];
    if (!SLUG_RE.test(slug)) problems.push('file name must be lower-case words separated by hyphens (it becomes the URL)');
    if (!data.title || data.title.length > 110) problems.push('title is required (110 characters max)');
    if (!data.description || data.description.length < 50 || data.description.length > 200) problems.push('description is required (50 to 200 characters)');
    if (!DATE_RE.test(data.date || '') || isNaN(Date.parse(data.date))) problems.push('date must be YYYY-MM-DD');
    if (data.updated && !DATE_RE.test(data.updated)) problems.push('updated must be YYYY-MM-DD');
    if (!['published', 'draft'].includes(data.status)) problems.push('status must be published or draft');
    if (data.image && !/^https:\/\/\S+$/.test(data.image)) problems.push('image must be an absolute https URL');
    if (data.image && !data.imageAlt) problems.push('imageAlt is required when image is set');
    if (data.tags && !Array.isArray(data.tags)) problems.push('tags must be a list like [IFTA, Fuel tax]');
    const unknown = Object.keys(data).filter(k => !KNOWN_KEYS.includes(k));
    if (unknown.length) problems.push(`unknown front matter: ${unknown.join(', ')}`);
    if (body.trim().length < 200) problems.push('article body is too short (200 characters minimum)');
    if (/^#\s/m.test(body)) problems.push('do not use a level-1 heading (#) in the body; the title is the page heading');
    if (problems.length) {
      errors.push(`${file}: ${problems.join('; ')}`);
      continue;
    }
    if (data.status !== 'published' && !includeDrafts) continue;

    const words = body.split(/\s+/).filter(Boolean).length;
    articles.push({
      slug,
      title: data.title,
      description: data.description,
      date: data.date,
      updated: data.updated || null,
      status: data.status,
      author: data.author || 'Integra AI',
      image: data.image || null,
      imageAlt: data.imageAlt || null,
      tags: data.tags || [],
      readingMinutes: Math.max(1, Math.round(words / 220)),
      html: marked.parse(body),
    });
  }
  articles.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
  return { articles, errors };
}

module.exports = { BLOG_DIR, readArticles, parseFrontMatter };
