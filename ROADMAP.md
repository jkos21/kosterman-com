# `kosterman.com` Root Portfolio Hub — Roadmap

> **Live Target:** `https://kosterman.com` (with `www.kosterman.com` redirect) via static CDN hosting.
> **Architecture & Rules:** See [`AGENTS.md`](./AGENTS.md) for local commands, Zero-API CSP constraints, card link rules, and disclosure hygiene.

---

## Phase 1: Design & Static Site Implementation

- [x] **1.1 Zero-Bloat Static Stack**
  - Built zero-dependency, zero-JavaScript semantic HTML5 + CSS + inline SVG (`Dark Observatory` + `Ambient SVG`) for instant load and zero supply-chain surface.
  - Zero analytics trackers, cookies, external fonts, or third-party scripts (100% compliant with strict `default-src 'self'` CSP).

- [x] **1.2 Showcase Cards & Live Metadata**
  - Built responsive dark/light showcase cards (flagship-first `2×2` grid + full-width incubation strip) with ambient compositor-only inline SVG micro-visuals and a zero-JS pause toggle (`#pause-motion`):
    1. **Clade Explorer** (`https://clade.kosterman.com` · [`jkos21/clade-explorer`](https://github.com/jkos21/clade-explorer)) — Unified desktop & mobile Tree of Life + deep-time paleogeography PWA.
    2. **Cosmos** (`https://cosmos.kosterman.com` · [`jkos21/cosmos`](https://github.com/jkos21/cosmos)) — Zero-dependency WebGL2 universe evolution from Big Bang to galaxies.
    3. **Virtual Enigma** (`https://enigma.kosterman.com` · [`jkos21/virtual-enigma`](https://github.com/jkos21/virtual-enigma)) — Historically accurate WWII Enigma I, M3, and M4 cipher simulator.
    4. **Paper Airplane Studio** (`https://airplanes.kosterman.com` · [`jkos21/paper-airplane-sim`](https://github.com/jkos21/paper-airplane-sim)) — 3D origami crease editor & 6-DOF indoor aerodynamics simulator.
    5. **Entangle** (`https://entangle.kosterman.com` · [`jkos21/entangle`](https://github.com/jkos21/entangle)) — General Relativity & Quantum Mechanics Rust/WASM and WebGL2 physics laboratory.
  - Omitted the retired native Android companion app as a separate card following its convergence into the unified `clade-explorer` PWA.

- [x] **1.3 Accessibility, SEO & CWV Baseline**
  - Semantic landmarks, skip link, sequential heading outline, disambiguated link labels, keyboard `:focus-visible` outlines, WCAG 2.2.2 motion pause toggle, `prefers-reduced-motion` opt-in, OpenGraph metadata, `robots.txt`, and `favicon.svg`.

---

## Phase 2: Static Edge Hosting, CI/CD & Public Promotion

- [x] **2.1 Provision Static CDN Edge & Redirect**
  - Provision edge distribution (`kosterman.com` + `www.kosterman.com` → `https://kosterman.com` redirect), TLS certificate, DNS aliases, and keyless repo-scoped OIDC deploy credentials (stored exclusively in GitHub Actions secrets).

- [x] **2.2 Add CI & Keyless OIDC Deployment**
  - Added `.github/workflows/ci.yml` (`test-and-syntax` + SHA256-pinned `gitleaks`), `.github/workflows/deploy.yml` (provider-neutral keyless OIDC deploy), `.github/dependabot.yml`, `LICENSE` (`MIT`), and `scripts/verify.mjs`.

- [x] **2.3 History Scrub, Public Readiness Gate & Visibility Flip**
  - Scrub pre-launch git history, verify `gitleaks detect --source . -v` reports 0 leaks across all commits, deploy & verify `https://kosterman.com` + `https://www.kosterman.com`, flip repository to `PUBLIC`, and apply read-only branch/security protections.
