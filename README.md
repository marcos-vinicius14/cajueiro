# Cajueiro

A local-first, modular desktop app for personal notes and study. Your **Notes** are plain Markdown files living in **Vaults** (ordinary folders on your disk). Functionality is extended by optional **Plugins** that run under explicit, user-granted **Capabilities**, and a local MCP bridge (`cajueiro-mcp`) lets AI tools work with your Vault without leaving your machine.

> **Status: pre-alpha.** Nothing is stable yet; expect breaking changes.

## Tech stack

- **Rust** workspace: `cajueiro-core` (UI-agnostic library, no Tauri dependency), `cajueiro-desktop` (Tauri v2 shell), `cajueiro-mcp` (local MCP bridge binary)
- **Tauri v2** desktop shell
- **TypeScript + React** frontend built with Vite
- **pnpm** workspaces

## Repository layout

```
Cargo.toml              Rust workspace
package.json            pnpm workspace root
crates/cajueiro-core/   core library
crates/cajueiro-mcp/    MCP bridge binary
apps/desktop/           React + TS frontend
apps/desktop/src-tauri/ Tauri v2 shell (crate cajueiro-desktop)
```

## Prerequisites

- [Rust](https://rustup.rs) (stable)
- Node.js ≥ 20
- pnpm (version pinned in `package.json`). Easiest via Corepack, bundled with Node:
  `corepack enable` (or without root: `corepack enable --install-directory ~/.local/bin`, with `~/.local/bin` on your `PATH`)
- Tauri system dependencies for your OS — follow the official guide: <https://v2.tauri.app/start/prerequisites/>
  - **Linux** (Debian/Ubuntu): `libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev`
  - **macOS**: Xcode Command Line Tools (`xcode-select --install`)
  - **Windows**: Microsoft C++ Build Tools and WebView2 (preinstalled on Windows 10/11)

## Development

The same commands work on Linux, macOS, and Windows:

```sh
pnpm install                          # install frontend deps & register pre-commit hooks
pnpm tauri dev                        # build and launch the desktop app with hot reload
pnpm tauri build                      # production build + installers
cargo run -p cajueiro-mcp -- --version  # run the MCP bridge
cargo test --workspace                # Rust tests
```

## Verification & Contributing

Run the unified verification command before opening a pull request:

```sh
pnpm verify         # run all web and Rust checks (format, lint, type-check, tests)
pnpm format         # auto-format web (Prettier) and Rust (rustfmt) files
```

You can also run checks per workspace:

```sh
pnpm verify:web     # prettier --check, eslint, tsc --noEmit, vitest
pnpm verify:rust    # cargo fmt --check, cargo clippy -D warnings, cargo test
```

Running `pnpm install` automatically registers a Git pre-commit hook (via Husky and `lint-staged`) that checks formatting and linting on staged files before each commit.

## License

[MIT](LICENSE)
