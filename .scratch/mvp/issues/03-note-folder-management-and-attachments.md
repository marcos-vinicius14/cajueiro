# 03: Note & Folder Management + Attachments

**What to build:** Create, rename, move, and delete **Notes** and folders from the file tree, and paste images or attach files that are stored in the **Vault**'s configurable attachments folder and linked from the **Note**.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Create, rename, move, and delete **Notes** and folders from the file tree, reflected on disk
- [ ] Deletion asks for confirmation
- [ ] Pasting an image or attaching a file saves it into the attachments folder (default at **Vault** root, configurable) and inserts a Markdown link/embed
- [ ] Core seam tests cover all filesystem operations on real temporary **Vaults**; UI seam tests cover tree actions and paste
