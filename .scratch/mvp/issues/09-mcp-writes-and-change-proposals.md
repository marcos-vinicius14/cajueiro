# 09: Local MCP Plugin — Controlled Writes & Change Proposals

**What to build:** Agents help record decisions safely: `create_note` and `append_note` work in authorized folders (with optional confirmation), while `propose_edit` and `propose_delete` create **Change Proposals** shown in the UI with a diff and the agent's reason, applied atomically only on approval.

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] `create_note` and `append_note` succeed only in authorized folders, honoring the per-**Vault** confirmation setting
- [ ] `propose_edit` and `propose_delete` create a **Change Proposal** and block until approval, rejection, or configurable timeout
- [ ] The UI shows each **Change Proposal** with a diff preview and reason, with approve/reject actions
- [ ] Approval applies the change atomically and updates the **Index**; rejection or timeout leaves disk untouched
- [ ] Write and proposal tools are refused while the desktop app is closed
- [ ] Core, MCP protocol, and UI seam tests cover the full lifecycle
