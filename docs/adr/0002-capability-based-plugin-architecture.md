---
status: accepted
---

# Capability-Based Plugin Architecture

Plugins are mediated by the Rust Core through an explicit capability contract declared in each plugin's manifest (`notes:read`, `notes:write`, `notes:read-protected`, `index:query`, `ui:view`, `ui:command`, `storage:plugin`, `network:http`, etc.), with no direct filesystem or database access outside the Core API. The runtime uses two tiers under the same per-Vault enablement and capability model: JS/TS plugins running in the WebView for UI/workflow extensions (e.g. Calendar, Kanban) and optional Rust built-in modules for system/network integrations (e.g. local MCP, Backup).

## Considered Options

- **Unrestricted JS plugins (Obsidian-style)**: Fastest ecosystem velocity, but gives every installed plugin full access to user files and network, conflicting with our privacy and selective-encryption goals.
- **Strict WASM + sandboxed iframe isolation from v0.1**: Maximum isolation upfront, but imposes heavy engineering cost and limits editor/UI extensibility before the plugin API has matured.

## Consequences

- Privacy boundaries and per-Vault plugin permissions are enforced in the API contract from the MVP, allowing stricter sandboxing (WASM/sidecars/iframes) to be introduced later without breaking plugin manifests.
- System-heavy first-party plugins (MCP, Backup) avoid WebView limitations while remaining optional and disabled by default.
