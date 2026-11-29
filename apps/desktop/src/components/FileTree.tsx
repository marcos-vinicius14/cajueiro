import * as stylex from "@stylexjs/stylex";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  Plus,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatIpcError, type TreeEntry } from "../ipc";
import { tokens } from "../styles/tokens.stylex";

interface FileTreeProps {
  entries: TreeEntry[];
  activeNotePath: string | null;
  onSelectNote: (relativePath: string) => void;
  isCreatingNote: boolean;
  onStartCreateNote: () => void;
  onCancelCreateNote: () => void;
  onCreateNote: (name: string) => Promise<boolean>;
}

interface VisibleNode {
  entry: TreeEntry;
  depth: number;
  parentPath: string | null;
}

const styles = stylex.create({
  container: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: tokens.space3,
    paddingBottom: tokens.space1,
    paddingInline: tokens.space3,
  },
  sectionTitle: {
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: tokens.textMuted,
  },
  newNoteButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "24px",
    height: "24px",
    borderRadius: tokens.radiusSm,
    borderWidth: 0,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.bgHover,
    },
    color: tokens.textSecondary,
    cursor: "pointer",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "2px",
  },
  createForm: {
    paddingInline: tokens.space2,
    paddingBottom: tokens.space2,
    display: "flex",
    flexDirection: "column",
    gap: tokens.space1,
  },
  createInput: {
    width: "100%",
    paddingBlock: "5px",
    paddingInline: tokens.space2,
    borderRadius: tokens.radiusSm,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tokens.borderStrong,
    backgroundColor: tokens.bgSurface,
    color: tokens.textPrimary,
    fontSize: "13px",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "1px",
  },
  createError: {
    fontSize: "12px",
    color: tokens.textError,
    paddingInline: "2px",
  },
  treeList: {
    flex: 1,
    overflowY: "auto",
    paddingInline: tokens.space2,
    paddingBottom: tokens.space3,
  },
  emptyText: {
    paddingInline: tokens.space2,
    paddingBlock: tokens.space2,
    fontSize: "13px",
    color: tokens.textMuted,
  },
  row: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    width: "100%",
    paddingBlock: "5px",
    paddingRight: tokens.space2,
    borderRadius: tokens.radiusSm,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.bgHover,
    },
    color: tokens.textSecondary,
    fontSize: "13.5px",
    lineHeight: 1.4,
    cursor: "pointer",
    userSelect: "none",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "-2px",
  },
  rowIndent: (depth: number) => ({
    paddingLeft: `${10 + depth * 14}px`,
  }),
  rowNested: {
    boxShadow: `inset 1px 0 0 ${tokens.borderSubtle}`,
  },
  rowSelected: {
    backgroundColor: tokens.bgActive,
    color: tokens.textPrimary,
    fontWeight: 500,
    boxShadow: `inset 2px 0 0 ${tokens.accent}`,
  },
  iconSlot: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "16px",
    flexShrink: 0,
    color: tokens.textMuted,
  },
  iconSlotSelected: {
    color: tokens.accent,
  },
  label: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    flex: 1,
  },
});

function flattenVisible(
  entries: TreeEntry[],
  expanded: Set<string>,
  depth = 0,
  parentPath: string | null = null,
): VisibleNode[] {
  const result: VisibleNode[] = [];
  for (const entry of entries) {
    result.push({ entry, depth, parentPath });
    if (entry.kind === "folder" && expanded.has(entry.relativePath)) {
      result.push(
        ...flattenVisible(
          entry.children,
          expanded,
          depth + 1,
          entry.relativePath,
        ),
      );
    }
  }
  return result;
}

export function FileTree({
  entries,
  activeNotePath,
  onSelectNote,
  isCreatingNote,
  onStartCreateNote,
  onCancelCreateNote,
  onCreateNote,
}: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    () => new Set(),
  );
  const [focusedPath, setFocusedPath] = useState<string | null>(null);
  const [newNoteName, setNewNoteName] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const inputRef = useRef<HTMLInputElement | null>(null);

  const visibleNodes = useMemo(
    () => flattenVisible(entries, expandedFolders),
    [entries, expandedFolders],
  );

  useEffect(() => {
    if (isCreatingNote) {
      setNewNoteName("");
      setCreateError(null);
      inputRef.current?.focus();
    }
  }, [isCreatingNote]);

  const effectiveFocusedPath =
    focusedPath &&
    visibleNodes.some((n) => n.entry.relativePath === focusedPath)
      ? focusedPath
      : (activeNotePath ?? visibleNodes[0]?.entry.relativePath ?? null);

  const focusNode = (relativePath: string) => {
    setFocusedPath(relativePath);
    itemRefs.current.get(relativePath)?.focus();
  };

  const toggleFolder = (relativePath: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(relativePath)) {
        next.delete(relativePath);
      } else {
        next.add(relativePath);
      }
      return next;
    });
  };

  const handleTreeKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    index: number,
  ) => {
    const node = visibleNodes[index];
    if (!node) {
      return;
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = visibleNodes[index + 1];
        if (next) {
          focusNode(next.entry.relativePath);
        }
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = visibleNodes[index - 1];
        if (prev) {
          focusNode(prev.entry.relativePath);
        }
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        if (node.entry.kind === "folder") {
          if (!expandedFolders.has(node.entry.relativePath)) {
            toggleFolder(node.entry.relativePath);
          } else if (node.entry.children.length > 0) {
            focusNode(node.entry.children[0].relativePath);
          }
        }
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        if (
          node.entry.kind === "folder" &&
          expandedFolders.has(node.entry.relativePath)
        ) {
          toggleFolder(node.entry.relativePath);
        } else if (node.parentPath) {
          focusNode(node.parentPath);
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        if (node.entry.kind === "folder") {
          toggleFolder(node.entry.relativePath);
        } else {
          onSelectNote(node.entry.relativePath);
        }
        break;
      }
      default:
        break;
    }
  };

  const handleCreateSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    const trimmed = newNoteName.trim();
    if (!trimmed) {
      setCreateError("Please enter a Note name.");
      return;
    }
    setIsSubmitting(true);
    setCreateError(null);
    try {
      const created = await onCreateNote(trimmed);
      if (created) {
        setNewNoteName("");
        onCancelCreateNote();
      }
    } catch (err) {
      setCreateError(formatIpcError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div {...stylex.props(styles.container)}>
      <div {...stylex.props(styles.sectionHeader)}>
        <span {...stylex.props(styles.sectionTitle)}>Notes</span>
        <button
          type="button"
          onClick={onStartCreateNote}
          aria-label="New Note"
          title="New Note (Ctrl+N)"
          {...stylex.props(styles.newNoteButton)}
        >
          <Plus size={15} aria-hidden="true" />
        </button>
      </div>

      {isCreatingNote && (
        <form
          onSubmit={handleCreateSubmit}
          {...stylex.props(styles.createForm)}
        >
          <input
            ref={inputRef}
            type="text"
            name="noteName"
            autoComplete="off"
            value={newNoteName}
            onChange={(event) => {
              setNewNoteName(event.target.value);
              if (createError) {
                setCreateError(null);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                onCancelCreateNote();
              }
            }}
            placeholder="Note name…"
            aria-label="New Note name"
            disabled={isSubmitting}
            {...stylex.props(styles.createInput)}
          />
          {createError && (
            <div role="alert" {...stylex.props(styles.createError)}>
              {createError}
            </div>
          )}
        </form>
      )}

      <div
        role="tree"
        aria-label="Vault Notes"
        {...stylex.props(styles.treeList)}
      >
        {visibleNodes.length === 0 ? (
          <div {...stylex.props(styles.emptyText)}>No Notes yet.</div>
        ) : (
          visibleNodes.map((node, index) => {
            const { entry, depth } = node;
            const isFolder = entry.kind === "folder";
            const isExpanded =
              isFolder && expandedFolders.has(entry.relativePath);
            const isSelected =
              !isFolder && activeNotePath === entry.relativePath;
            const isFocusable = effectiveFocusedPath === entry.relativePath;

            return (
              <div
                key={entry.relativePath}
                ref={(el) => {
                  if (el) {
                    itemRefs.current.set(entry.relativePath, el);
                  } else {
                    itemRefs.current.delete(entry.relativePath);
                  }
                }}
                role="treeitem"
                aria-level={depth + 1}
                aria-expanded={isFolder ? isExpanded : undefined}
                aria-selected={isSelected}
                tabIndex={isFocusable ? 0 : -1}
                onFocus={() => setFocusedPath(entry.relativePath)}
                onClick={() => {
                  setFocusedPath(entry.relativePath);
                  if (isFolder) {
                    toggleFolder(entry.relativePath);
                  } else {
                    onSelectNote(entry.relativePath);
                  }
                }}
                onKeyDown={(event) => handleTreeKeyDown(event, index)}
                {...stylex.props(
                  styles.row,
                  styles.rowIndent(depth),
                  depth > 0 && !isSelected && styles.rowNested,
                  isSelected && styles.rowSelected,
                )}
              >
                <span
                  {...stylex.props(
                    styles.iconSlot,
                    isSelected && styles.iconSlotSelected,
                  )}
                  aria-hidden="true"
                >
                  {isFolder ? (
                    isExpanded ? (
                      <ChevronDown size={14} />
                    ) : (
                      <ChevronRight size={14} />
                    )
                  ) : (
                    <FileText size={14} />
                  )}
                </span>
                {isFolder && (
                  <span {...stylex.props(styles.iconSlot)} aria-hidden="true">
                    <Folder size={14} />
                  </span>
                )}
                <span {...stylex.props(styles.label)}>{entry.name}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
