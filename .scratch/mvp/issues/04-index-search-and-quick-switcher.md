# 04: Local Index, Full-Text Search & Quick Switcher

**What to build:** A disposable SQLite FTS5 **Index** in the **Vault**'s local state, built by incremental scan on **Vault** open, powering instant full-text search, a Quick Switcher, and a Command Palette, with **Protected Notes** never stored in plaintext.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Opening a **Vault** runs an incremental scan (modification time/size/hash) and indexes plain **Notes**
- [ ] Deleting the **Index** and reopening rebuilds it with no loss of **Note** content or metadata
- [ ] Full-text search returns ranked matching **Notes** in the active **Vault**
- [ ] **Protected Note** artifacts are never ingested into the on-disk **Index** (ADR-0001)
- [ ] Quick Switcher (Ctrl/Cmd+K) and Command Palette (Ctrl/Cmd+P) work from the keyboard
- [ ] Core seam tests use real SQLite FTS5; UI seam tests cover the switcher and palette
