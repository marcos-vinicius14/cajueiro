# 07: Plugin Registry, Capability Gate & Protected Note Boundary

**What to build:** The plugin foundation in the Rust core (ADR-0002): a registry of **Plugins** with declared **Capabilities**, per-**Vault** enablement and grants stored in portable config, a gate that rejects any call outside granted **Capabilities**, **Protected Notes** hidden from **Plugins** by default, and a Plugins settings view.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] **Plugins** declare a manifest of required **Capabilities**; all are disabled by default
- [ ] Enablement and granted **Capabilities** persist per **Vault** in portable config
- [ ] Core calls made on behalf of a **Plugin** without the required **Capability** are rejected
- [ ] **Protected Notes** are invisible to **Plugins** unless `notes:read-protected` is declared and explicitly approved by the user
- [ ] Settings view lets the user enable/disable **Plugins** per **Vault** and review granted **Capabilities**
- [ ] Core seam tests cover gating and the protected boundary using a test **Plugin**
