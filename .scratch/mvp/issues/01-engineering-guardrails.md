# 01: Engineering Guardrails (Linters, Formatters & Verification)

**What to build:** Automated quality gates across the whole monorepo so every subsequent ticket lands green: linting, formatting, type-checking, and test runners for Rust and TypeScript, behind one local verification command.

**Blocked by:** 00

**Status:** ready-for-agent

- [ ] Rust: `rustfmt` and `clippy` configured (warnings treated as errors in verification)
- [ ] Frontend: ESLint, Prettier, and strict TypeScript type-checking configured
- [ ] Test runners configured for Rust (core, shell, bridge) and the React UI, each with at least one passing smoke test
- [ ] A single documented command runs format check, lint, type-check, and all tests across both workspaces
- [ ] Pre-commit hooks run fast checks (format + lint) on staged files
- [ ] Contribution notes in the README (or a CONTRIBUTING file) explain how to run the verification command
