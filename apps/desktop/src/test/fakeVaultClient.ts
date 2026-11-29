import type {
  CreateNoteResult,
  NoteDocument,
  RecentVault,
  StartupState,
  TreeEntry,
  VaultClient,
  VaultSession,
  VaultSwitchResult,
} from "../ipc";

export interface FakeVaultData {
  path: string;
  name: string;
  notes: Record<string, string>;
  exists?: boolean;
  lastOpenedMs?: number;
}

function buildTreeFromPaths(paths: string[]): TreeEntry[] {
  interface FolderNode {
    name: string;
    relativePath: string;
    folders: Map<string, FolderNode>;
    notes: Array<{ kind: "note"; name: string; relativePath: string }>;
  }

  const root: FolderNode = {
    name: "",
    relativePath: "",
    folders: new Map(),
    notes: [],
  };

  for (const relPath of paths) {
    const parts = relPath.split("/");
    let current = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const segment = parts[i];
      const nextRel = current.relativePath
        ? `${current.relativePath}/${segment}`
        : segment;
      let folder = current.folders.get(segment);
      if (!folder) {
        folder = {
          name: segment,
          relativePath: nextRel,
          folders: new Map(),
          notes: [],
        };
        current.folders.set(segment, folder);
      }
      current = folder;
    }
    const fileName = parts[parts.length - 1];
    const displayName = fileName.toLowerCase().endsWith(".md")
      ? fileName.slice(0, -3)
      : fileName;
    current.notes.push({
      kind: "note",
      name: displayName,
      relativePath: relPath,
    });
  }

  const toEntries = (node: FolderNode): TreeEntry[] => {
    const folders: TreeEntry[] = Array.from(node.folders.values())
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
      .map((folder) => ({
        kind: "folder",
        name: folder.name,
        relativePath: folder.relativePath,
        children: toEntries(folder),
      }));

    const notes: TreeEntry[] = [...node.notes].sort((a, b) =>
      a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
    );

    return [...folders, ...notes];
  };

  return toEntries(root);
}

export class FakeVaultClient implements VaultClient {
  private vaults = new Map<string, FakeVaultData>();
  private recentOrder: string[] = [];
  private activePath: string | null = null;
  private pickQueue: Array<string | null> = [];
  public failNextWriteError: Error | null = null;
  public writeCalls: Array<{ relativePath: string; content: string }> = [];

  constructor(options?: {
    vaults?: FakeVaultData[];
    recentOrder?: string[];
    activePath?: string | null;
  }) {
    for (const vault of options?.vaults ?? []) {
      this.vaults.set(vault.path, {
        ...vault,
        exists: vault.exists ?? true,
        lastOpenedMs: vault.lastOpenedMs ?? Date.now(),
        notes: { ...vault.notes },
      });
    }
    this.recentOrder = options?.recentOrder
      ? [...options.recentOrder]
      : (options?.vaults ?? []).map((v) => v.path);
    this.activePath = options?.activePath ?? null;
  }

  queueFolderPick(path: string | null) {
    this.pickQueue.push(path);
  }

  getNoteContent(vaultPath: string, relativePath: string): string | undefined {
    return this.vaults.get(vaultPath)?.notes[relativePath];
  }

  private getRecentVaults(): RecentVault[] {
    return this.recentOrder
      .map((path) => this.vaults.get(path))
      .filter((v): v is FakeVaultData => v !== undefined)
      .map((v) => ({
        path: v.path,
        name: v.name,
        lastOpenedMs: v.lastOpenedMs ?? 1,
        exists: v.exists ?? true,
      }));
  }

  private buildSession(vault: FakeVaultData): VaultSession {
    return {
      info: { name: vault.name, path: vault.path },
      tree: buildTreeFromPaths(Object.keys(vault.notes)),
    };
  }

  private requireActive(): FakeVaultData {
    if (!this.activePath) {
      throw { code: "NO_ACTIVE_VAULT", message: "no vault is currently open" };
    }
    const vault = this.vaults.get(this.activePath);
    if (!vault) {
      throw {
        code: "VAULT_NOT_FOUND",
        message: `vault not found: ${this.activePath}`,
      };
    }
    return vault;
  }

  async getStartupState(): Promise<StartupState> {
    const active =
      this.activePath && this.vaults.get(this.activePath)?.exists !== false
        ? this.buildSession(this.vaults.get(this.activePath)!)
        : null;
    return {
      activeVault: active,
      recentVaults: this.getRecentVaults(),
    };
  }

  async openVault(path: string): Promise<VaultSwitchResult> {
    const vault = this.vaults.get(path);
    if (!vault || vault.exists === false) {
      throw { code: "VAULT_NOT_FOUND", message: `vault not found: ${path}` };
    }
    this.activePath = path;
    this.recentOrder = [path, ...this.recentOrder.filter((p) => p !== path)];
    return {
      vault: this.buildSession(vault),
      recentVaults: this.getRecentVaults(),
    };
  }

  async createVault(path: string): Promise<VaultSwitchResult> {
    let vault = this.vaults.get(path);
    if (!vault) {
      const name = path.split("/").filter(Boolean).pop() ?? "Vault";
      vault = {
        path,
        name,
        notes: {},
        exists: true,
        lastOpenedMs: Date.now(),
      };
      this.vaults.set(path, vault);
    } else {
      vault.exists = true;
    }
    this.activePath = path;
    this.recentOrder = [path, ...this.recentOrder.filter((p) => p !== path)];
    return {
      vault: this.buildSession(vault),
      recentVaults: this.getRecentVaults(),
    };
  }

  async removeRecentVault(path: string): Promise<RecentVault[]> {
    this.recentOrder = this.recentOrder.filter((p) => p !== path);
    return this.getRecentVaults();
  }

  async listVaultTree(): Promise<TreeEntry[]> {
    const vault = this.requireActive();
    return buildTreeFromPaths(Object.keys(vault.notes));
  }

  async readNote(relativePath: string): Promise<NoteDocument> {
    const vault = this.requireActive();
    if (!(relativePath in vault.notes)) {
      throw {
        code: "NOTE_NOT_FOUND",
        message: `note not found: ${relativePath}`,
      };
    }
    const fileName = relativePath.split("/").pop() ?? relativePath;
    const name = fileName.toLowerCase().endsWith(".md")
      ? fileName.slice(0, -3)
      : fileName;
    return {
      relativePath,
      name,
      content: vault.notes[relativePath],
    };
  }

  async writeNote(relativePath: string, content: string): Promise<void> {
    const vault = this.requireActive();
    this.writeCalls.push({ relativePath, content });
    if (this.failNextWriteError) {
      const err = this.failNextWriteError;
      this.failNextWriteError = null;
      throw err;
    }
    vault.notes[relativePath] = content;
  }

  async createNote(rawName: string): Promise<CreateNoteResult> {
    const vault = this.requireActive();
    const trimmed = rawName.trim();
    if (
      !trimmed ||
      trimmed.startsWith(".") ||
      trimmed.includes("/") ||
      trimmed.includes("\\")
    ) {
      throw {
        code: "INVALID_NOTE_NAME",
        message: `invalid note name: ${rawName}`,
      };
    }
    const relativePath = trimmed.toLowerCase().endsWith(".md")
      ? trimmed
      : `${trimmed}.md`;
    if (relativePath in vault.notes) {
      throw {
        code: "NOTE_ALREADY_EXISTS",
        message: `note already exists: ${relativePath}`,
      };
    }
    vault.notes[relativePath] = "";
    const name = relativePath.slice(0, -3);
    return {
      note: { relativePath, name, content: "" },
      tree: buildTreeFromPaths(Object.keys(vault.notes)),
    };
  }

  async pickFolder(): Promise<string | null> {
    return this.pickQueue.shift() ?? null;
  }
}
