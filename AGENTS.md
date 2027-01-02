# kosterman.com — Agent Instructions

## 1. Architecture & Local Commands
Zero-dependency, zero-JavaScript static portfolio hub for **[kosterman.com](https://kosterman.com)** built in the **Dark Observatory** (`S1`) + **Ambient SVG** (`P1`) + **Flagship-First** (`C2`) architecture:
- **`index.html`**: Semantic HTML5 document with inline decorative `<svg>` micro-visuals, WCAG 2.2.2 zero-JS motion pause toggle (`#pause-motion`), SEO/OpenGraph metadata, and zero `<script>` tags.
- **`architecture.html`**: Zero-JS systems & engineering colophon covering edge-first full-stack trade-offs, Terraform IaC / keyless OIDC cloud architecture, multi-API integration design, and spec-driven agentic engineering.
- **`privacy.html`**: Zero-JS plain-language privacy disclosure covering cookieless operation, 7-day first-party edge logs, 48-hour ephemeral daily salt hashing, anonymous top-level feature counters, and DB-IP attribution.
- **`styles.css`**: Adaptive `light-dark()` + `prefers-color-scheme` theme tokens (keeping `.diagram-stage` dark-space observatory surfaces in both modes), responsive `2×2` grid + full-width incubation strip, and compositor-only ambient animations gated behind `@media (prefers-reduced-motion: no-preference)`.
- **`favicon.svg` & `robots.txt`**: Self-hosted SVG app icon and permissive crawler policy.
- **`scripts/dev-server.py`**: Worktree-aware local HTTP preview server (`8120` on root checkout, `8121+` in linked worktrees) sending strict Zero-API static security headers.
- **`scripts/verify.mjs`**: Node 22+ stdlib verification suite checking required files, strict CSP invariants, semantic HTML/a11y contracts, portfolio link rules, CSS balance, and public-repo disclosure hygiene.

Commands:
- `npm start` — Run local preview server at `http://127.0.0.1:8120/`
- `npm test` (or `npm run verify`) — Run `node scripts/verify.mjs`

## 2. Browser Support & Modern Web Guidance
- Run `modern-web-guidance` searches before modifying HTML, CSS, or layout patterns.
- Always keep `color-scheme: light dark` on `:root`, pair `light-dark()` tokens with `@media (prefers-color-scheme: dark)` fallbacks, gate persistent animations inside `@media (prefers-reduced-motion: no-preference)`, and preserve the `#pause-motion` toggle and `:focus-visible` outlines.

## 3. Strict Zero-API CSP & Zero Cookies
- Serve cleanly under:
  `default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:;`
- Zero cookies, zero third-party trackers, zero external fonts/scripts/stylesheets/images, zero `<script>` tags, zero inline event handlers, and zero inline `style="..."` attributes.

## 4. Portfolio Card Link Rules
- Link both **Launch App** and **GitHub** source for all 5 live public portfolio projects (`clade-explorer`, `cosmos`, `virtual-enigma`, `paper-airplane-sim`, `entangle`).
- Do **not** add a separate card for the retired native Android companion app (converged into the unified `clade-explorer` PWA).

## 5. Deployment & Public-Repo Disclosure Hygiene
- Deployment runs via keyless GitHub Actions OIDC in `.github/workflows/deploy.yml` after `npm test` passes.
- Deploy configuration lives strictly in GitHub Actions secrets (`AWS_DEPLOY_ROLE_ARN`, `AWS_S3_BUCKET`, `AWS_S3_PREFIX`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`).
- **Never commit AWS account IDs, role ARNs, bucket names or prefixes, CloudFront distribution IDs, response-header policy names or IDs, Route 53 zone IDs, personal emails, local filesystem paths, or cross-repo parent links** in files, commit messages, PRs, or issues.
- **Do not rename or transfer this repository** — OIDC deploy trust is pinned to the current repository.
