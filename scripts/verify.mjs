#!/usr/bin/env node
/**
 * Zero-dependency verification script for kosterman.com (Node 22+ stdlib only).
 * Validates required files, strict Zero-API CSP invariants, HTML semantics,
 * accessibility contracts, portfolio link rules, CSS structure, and public-repo
 * disclosure hygiene.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function check(name, fn) {
  try {
    fn();
    console.log(`PASS  ${name}`);
  } catch (err) {
    failures.push({ name, err });
    console.error(`FAIL  ${name}: ${err.message}`);
  }
}

function listAllRepoFiles(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '_site' || entry.name === '.worktrees') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      listAllRepoFiles(full, results);
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function assertBalanced(src, label, openCh, closeCh) {
  let depth = 0;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      assert.ok(depth >= 0, `${label} has unmatched '${closeCh}' at offset ${i}`);
    }
  }
  assert.equal(depth, 0, `${label} has ${depth} unclosed '${openCh}' delimiter(s)`);
}

function getAccessibleLinkText(innerHtml) {
  return innerHtml
    .replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

const REQUIRED_FILES = [
  'index.html',
  'architecture.html',
  'privacy.html',
  'styles.css',
  'favicon.svg',
  'robots.txt',
  'package.json',
  'LICENSE',
  'README.md',
  'ROADMAP.md',
  'AGENTS.md',
  'scripts/dev-server.py',
  'scripts/verify.mjs',
  '.github/workflows/ci.yml',
  '.github/workflows/deploy.yml',
  '.github/dependabot.yml',
];

check('Required repository files exist', () => {
  for (const rel of REQUIRED_FILES) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing required file: ${rel}`);
  }
});

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const architectureHtml = fs.readFileSync(path.join(ROOT, 'architecture.html'), 'utf8');
const privacyHtml = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

check('HTML metadata, SEO, and dark-mode color-scheme declarations', () => {
  assert.match(html, /<html\s+lang="en">/i, 'Missing <html lang="en">');
  assert.match(html, /<meta\s+name="color-scheme"\s+content="light dark">/i, 'Missing color-scheme meta');
  assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/kosterman\.com\/">/i, 'Missing canonical link');
  assert.match(html, /<meta\s+property="og:title"\s+content="/i, 'Missing og:title');
  assert.match(html, /<meta\s+property="og:description"\s+content="/i, 'Missing og:description');
  assert.match(html, /<meta\s+property="og:url"\s+content="https:\/\/kosterman\.com\/">/i, 'Missing og:url');
  assert.match(html, /<link\s+rel="icon"\s+href="\/favicon\.svg"\s+type="image\/svg\+xml">/i, 'Missing favicon.svg link');
  assert.match(html, /<link\s+rel="stylesheet"\s+href="\/styles\.css">/i, 'Missing styles.css link');
});

check('Strict Zero-API CSP compliance (zero scripts, inline styles, handlers, external assets)', () => {
  assert.ok(!/<script\b/i.test(html), 'index.html must not contain <script> tags');
  assert.ok(!/\son[a-z]+\s*=/i.test(html), 'index.html must not contain inline event handlers');
  assert.ok(!/\sstyle\s*=/i.test(html), 'index.html must not contain inline style attributes');

  const srcMatches = [...html.matchAll(/\ssrc\s*=\s*["']([^"']+)["']/gi)];
  for (const m of srcMatches) {
    assert.ok(!/^https?:\/\//i.test(m[1]), `External src URL forbidden: ${m[1]}`);
  }

  const assetLinks = [...html.matchAll(/<link\b[^>]*rel=["'](?:stylesheet|icon|preload|modulepreload)["'][^>]*>/gi)];
  for (const m of assetLinks) {
    const hrefMatch = m[0].match(/href=["']([^"']+)["']/i);
    assert.ok(hrefMatch, `Asset link missing href: ${m[0]}`);
    assert.ok(!/^https?:\/\//i.test(hrefMatch[1]), `External asset link forbidden: ${hrefMatch[1]}`);
  }
});

check('Semantic landmarks, heading hierarchy, skip link, and SVG accessibility', () => {
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  assert.equal(h1Count, 1, `Expected exactly 1 <h1>, found ${h1Count}`);

  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  assert.ok(headings.length >= 6, 'Expected structured h1/h2/h3 heading outline');
  for (let i = 1; i < headings.length; i++) {
    assert.ok(
      headings[i] <= headings[i - 1] + 1,
      `Heading level skipped: h${headings[i - 1]} -> h${headings[i]}`
    );
  }

  assert.match(html, /class="skip-link[^"]*"[^>]*href="#simulations-heading"/i, 'Missing skip link to #simulations-heading');
  assert.match(html, /id="simulations-heading"[^>]*tabindex="-1"/i, 'Skip-link target must have tabindex="-1"');

  const openSvgs = (html.match(/<svg\b/gi) || []).length;
  const closeSvgs = (html.match(/<\/svg>/gi) || []).length;
  assert.equal(openSvgs, closeSvgs, `Unbalanced <svg> tags (${openSvgs} open vs ${closeSvgs} close)`);
  assert.equal(openSvgs, 5, `Expected 5 inline SVG diagrams, found ${openSvgs}`);

  const svgTags = [...html.matchAll(/<svg\b[^>]*>/gi)].map((m) => m[0]);
  for (const tag of svgTags) {
    assert.match(tag, /aria-hidden="true"/i, `Decorative inline SVG missing aria-hidden="true": ${tag}`);
  }
});

check('Portfolio links, Entangle live showcase links, and navigation consistency', () => {
  const requiredUrls = [
    'https://clade.kosterman.com',
    'https://github.com/jkos21/clade-explorer',
    'https://cosmos.kosterman.com',
    'https://github.com/jkos21/cosmos',
    'https://enigma.kosterman.com',
    'https://github.com/jkos21/virtual-enigma',
    'https://airplanes.kosterman.com',
    'https://github.com/jkos21/paper-airplane-sim',
    'https://entangle.kosterman.com',
    'https://github.com/jkos21/entangle',
    'https://github.com/jkos21',
    'https://www.linkedin.com/in/james-kosterman',
    '/architecture.html',
    '/privacy.html',
  ];
  for (const url of requiredUrls) {
    assert.ok(html.includes(`href="${url}"`), `Missing required link: ${url}`);
  }

  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const nameToHref = new Map();
  for (const a of anchors) {
    const hrefMatch = a[1].match(/href="([^"]+)"/i);
    assert.ok(hrefMatch, `Anchor missing href: ${a[0]}`);
    const href = hrefMatch[1];
    const accName = getAccessibleLinkText(a[2]);
    assert.ok(accName.length > 0, `Anchor has empty accessible name: ${a[0]}`);
    if (nameToHref.has(accName)) {
      assert.equal(
        nameToHref.get(accName),
        href,
        `Duplicate accessible link name "${accName}" points to different URLs (${nameToHref.get(accName)} vs ${href})`
      );
    } else {
      nameToHref.set(accName, href);
    }
  }

  const entangleMatch = html.match(/<article[^>]*data-project="entangle"[\s\S]*?<\/article>/i);
  assert.ok(entangleMatch, 'Missing Entangle showcase article');
  assert.ok(!/In Incubation/i.test(entangleMatch[0]), 'Entangle card must not display retired In Incubation badge');
  assert.ok(entangleMatch[0].includes('href="https://entangle.kosterman.com"'), 'Entangle card missing Launch App link');
  assert.ok(entangleMatch[0].includes('href="https://github.com/jkos21/entangle"'), 'Entangle card missing GitHub link');

  const cardCount = (html.match(/<article[^>]*data-project="/gi) || []).length;
  assert.equal(cardCount, 5, `Expected exactly 5 showcase project cards, found ${cardCount}`);
});

check('architecture.html zero-JS CSP compliance, semantics, and cross-links', () => {
  assert.match(architectureHtml, /<html\s+lang="en">/i, 'Missing <html lang="en"> in architecture.html');
  assert.match(architectureHtml, /<meta\s+name="color-scheme"\s+content="light dark">/i, 'Missing color-scheme meta in architecture.html');
  assert.match(architectureHtml, /<link\s+rel="canonical"\s+href="https:\/\/kosterman\.com\/architecture\.html">/i, 'Missing canonical link in architecture.html');
  assert.match(architectureHtml, /<link\s+rel="stylesheet"\s+href="\/styles\.css">/i, 'Missing styles.css link in architecture.html');

  assert.ok(!/<script\b/i.test(architectureHtml), 'architecture.html must not contain <script> tags');
  assert.ok(!/\son[a-z]+\s*=/i.test(architectureHtml), 'architecture.html must not contain inline event handlers');
  assert.ok(!/\sstyle\s*=/i.test(architectureHtml), 'architecture.html must not contain inline style attributes');

  const srcMatches = [...architectureHtml.matchAll(/\ssrc\s*=\s*["']([^"']+)["']/gi)];
  for (const m of srcMatches) {
    assert.ok(!/^https?:\/\//i.test(m[1]), `External src URL forbidden in architecture.html: ${m[1]}`);
  }
  const assetLinks = [...architectureHtml.matchAll(/<link\b[^>]*rel=["'](?:stylesheet|icon|preload|modulepreload)["'][^>]*>/gi)];
  for (const m of assetLinks) {
    const hrefMatch = m[0].match(/href=["']([^"']+)["']/i);
    assert.ok(hrefMatch, `Asset link missing href in architecture.html: ${m[0]}`);
    assert.ok(!/^https?:\/\//i.test(hrefMatch[1]), `External asset link forbidden in architecture.html: ${hrefMatch[1]}`);
  }

  const h1Count = (architectureHtml.match(/<h1\b/gi) || []).length;
  assert.equal(h1Count, 1, `Expected exactly 1 <h1> in architecture.html, found ${h1Count}`);
  assert.match(architectureHtml, /id="architecture-heading"[^>]*tabindex="-1"/i, 'Skip-link target #architecture-heading must have tabindex="-1"');

  const headings = [...architectureHtml.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  assert.ok(headings.length >= 5, 'Expected structured h1/h2 heading outline in architecture.html');
  for (let i = 1; i < headings.length; i++) {
    assert.ok(
      headings[i] <= headings[i - 1] + 1,
      `Heading level skipped in architecture.html: h${headings[i - 1]} -> h${headings[i]}`
    );
  }

  assert.ok(architectureHtml.includes('href="/"'), 'architecture.html missing link back to /');
  assert.ok(architectureHtml.includes('href="/privacy.html"'), 'architecture.html missing link to /privacy.html');
});

check('privacy.html zero-JS CSP compliance, semantics, and DB-IP attribution', () => {
  assert.match(privacyHtml, /<html\s+lang="en">/i, 'Missing <html lang="en"> in privacy.html');
  assert.match(privacyHtml, /<meta\s+name="color-scheme"\s+content="light dark">/i, 'Missing color-scheme meta in privacy.html');
  assert.match(privacyHtml, /<link\s+rel="canonical"\s+href="https:\/\/kosterman\.com\/privacy\.html">/i, 'Missing canonical link in privacy.html');
  assert.match(privacyHtml, /<link\s+rel="stylesheet"\s+href="\/styles\.css">/i, 'Missing styles.css link in privacy.html');

  assert.ok(!/<script\b/i.test(privacyHtml), 'privacy.html must not contain <script> tags');
  assert.ok(!/\son[a-z]+\s*=/i.test(privacyHtml), 'privacy.html must not contain inline event handlers');
  assert.ok(!/\sstyle\s*=/i.test(privacyHtml), 'privacy.html must not contain inline style attributes');

  const srcMatches = [...privacyHtml.matchAll(/\ssrc\s*=\s*["']([^"']+)["']/gi)];
  for (const m of srcMatches) {
    assert.ok(!/^https?:\/\//i.test(m[1]), `External src URL forbidden in privacy.html: ${m[1]}`);
  }
  const assetLinks = [...privacyHtml.matchAll(/<link\b[^>]*rel=["'](?:stylesheet|icon|preload|modulepreload)["'][^>]*>/gi)];
  for (const m of assetLinks) {
    const hrefMatch = m[0].match(/href=["']([^"']+)["']/i);
    assert.ok(hrefMatch, `Asset link missing href in privacy.html: ${m[0]}`);
    assert.ok(!/^https?:\/\//i.test(hrefMatch[1]), `External asset link forbidden in privacy.html: ${hrefMatch[1]}`);
  }

  const h1Count = (privacyHtml.match(/<h1\b/gi) || []).length;
  assert.equal(h1Count, 1, `Expected exactly 1 <h1> in privacy.html, found ${h1Count}`);
  assert.match(privacyHtml, /id="privacy-heading"[^>]*tabindex="-1"/i, 'Skip-link target #privacy-heading must have tabindex="-1"');

  const headings = [...privacyHtml.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  assert.ok(headings.length >= 6, 'Expected structured h1/h2 heading outline in privacy.html');
  for (let i = 1; i < headings.length; i++) {
    assert.ok(
      headings[i] <= headings[i - 1] + 1,
      `Heading level skipped in privacy.html: h${headings[i - 1]} -> h${headings[i]}`
    );
  }

  assert.ok(privacyHtml.includes('href="https://db-ip.com/"'), 'privacy.html missing DB-IP attribution link');
  assert.ok(privacyHtml.includes('href="/"'), 'privacy.html missing link back to /');
});

check('CSS structure, dark mode tokens, motion pause toggle, and focus styles', () => {
  const cleanCss = stripCssComments(css);
  assertBalanced(cleanCss, 'styles.css', '{', '}');
  assertBalanced(cleanCss, 'styles.css', '(', ')');
  assert.match(cleanCss, /color-scheme:\s*light dark/i, 'Missing color-scheme: light dark in styles.css');
  assert.match(cleanCss, /light-dark\(/i, 'Missing light-dark() usage in styles.css');
  assert.match(cleanCss, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/i, 'Missing reduced-motion opt-in block');
  assert.match(cleanCss, /#pause-motion:checked/i, 'Missing pause-motion checked selector');
  assert.match(cleanCss, /:focus-visible/i, 'Missing :focus-visible outline rule');
});

check('Public-repo disclosure hygiene scan across workspace files', () => {
  const forbiddenPatterns = [
    ['AWS ARN', /\barn:aws:[a-z0-9-]*:/i],
    ['Hardcoded S3 bucket URI', /\bs3:\/\/(?!\$\{AWS_S3_BUCKET\})/i],
    ['CloudFront distribution domain', /\.cloudfront\.net\b/i],
    ['CloudFront distribution ID', /\bE[A-Z0-9]{12,13}\b/],
    ['Route 53 hosted zone ID', /\bZ[A-Z0-9]{13}\b/],
    ['Personal Gmail address', /[a-z0-9._%+-]+@gmail\.com\b/i],
    ['Local home filesystem path', /\/(?:Users|home)\/[a-z0-9._-]+\//i],
    ['Disfavored phrasing', /\bmanaged\s+privately\b/i],
    ['Parent-directory markdown link', /\]\(\.\.\//],
  ];

  const files = listAllRepoFiles(ROOT);
  const hits = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    for (const [label, regex] of forbiddenPatterns) {
      if (regex.test(content)) {
        hits.push(`${rel}: contains forbidden ${label}`);
      }
    }
  }
  assert.equal(hits.length, 0, `Disclosure hygiene violations:\n  - ${hits.join('\n  - ')}`);
});

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll checks passed.');
