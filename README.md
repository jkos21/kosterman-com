# kosterman.com — Portfolio Hub

Root landing page and interactive showcase index for **[kosterman.com](https://kosterman.com)** — built with zero runtime JavaScript, zero cookies, zero third-party trackers, zero external assets, and strict `default-src 'self'` CSP compliance. See [`privacy.html`](https://kosterman.com/privacy.html) for the short-lived first-party edge logging disclosure.

## Live Portfolio (`*.kosterman.com`)

- **Clade Explorer** — [clade.kosterman.com](https://clade.kosterman.com) · [`jkos21/clade-explorer`](https://github.com/jkos21/clade-explorer)
- **Cosmos** — [cosmos.kosterman.com](https://cosmos.kosterman.com) · [`jkos21/cosmos`](https://github.com/jkos21/cosmos)
- **Virtual Enigma** — [enigma.kosterman.com](https://enigma.kosterman.com) · [`jkos21/virtual-enigma`](https://github.com/jkos21/virtual-enigma)
- **Paper Airplane Studio** — [airplanes.kosterman.com](https://airplanes.kosterman.com) · [`jkos21/paper-airplane-sim`](https://github.com/jkos21/paper-airplane-sim)
- **Entangle** — [entangle.kosterman.com](https://entangle.kosterman.com) · [`jkos21/entangle`](https://github.com/jkos21/entangle)

## Agentic Development & Verification Note

This portfolio hub and the live simulations linked from it are built using **human-directed agentic software engineering** and deployed on an edge-first cloud architecture. See **[Architecture & Engineering Notes](https://kosterman.com/architecture.html)** for the full systems colophon.

- **Cloud & Security Architecture:** Declarative Terraform IaC with encrypted remote state and CI drift checks, private CDN-fronted origins, keyless GitHub Actions OIDC deploys (zero static cloud keys), workload-tailored edge security headers (`CSP`, `HSTS`, `COOP`/`COEP`, `CAA`), and cookieless serverless edge-log rollups.
- **Planner/Executor Orchestration:** Frontier planning models pair with fast execution agents under human product direction, interactive UX/visual review, and repository-level governance ([`AGENTS.md`](./AGENTS.md) and [`ROADMAP.md`](./ROADMAP.md)).
- **Spec- & Contract-First Isolation:** Architectural invariants, accessibility rules, module boundaries, and strict Content Security Policy contracts are locked upfront so changes and parallel tracks can proceed safely inside isolated Git worktrees without cross-module drift.
- **Automated Verification & Hygiene Gates:** Every change runs through deterministic local and CI checks—here, the zero-dependency `scripts/verify.mjs` suite validating required files, zero-JS/zero-external-asset CSP compliance, semantic HTML/accessibility contracts, portfolio links, CSS balance, and public-repo disclosure hygiene—alongside headless browser verification.

> **Domain Expertise & Verification Note:** I am not an expert in either mathematics or physics, and the formulas, numerical solvers, and algorithms shown or used across these projects have not been independently verified by domain experts. Treat these simulations and equations as interactive educational explorations rather than authoritative scientific or engineering references.

## Local Development & Verification

```bash
npm start   # Serves locally with strict Zero-API security headers at http://127.0.0.1:8120/
npm test    # Runs zero-dependency HTML, CSP, accessibility, link, CSS, and hygiene checks
```

## License

[MIT](./LICENSE) © 2026 James Kosterman. See [`ROADMAP.md`](./ROADMAP.md) for release status.
