import * as stylex from "@stylexjs/stylex";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { type EditorMode, MarkdownEditor } from "../editor/MarkdownEditor";
import type { NoteDocument, RecentVault, VaultSession } from "../ipc";
import type { ThemePreference } from "../state/useThemePreference";
import type { SaveStatus, SessionError } from "../state/useVaultSession";
import { tokens } from "../styles/tokens.stylex";
import { EditorHeader } from "./EditorHeader";
import { EmptyEditorState } from "./EmptyEditorState";
import { ErrorBanner } from "./ErrorBanner";
import { FileTree } from "./FileTree";
import { VaultSwitcher } from "./VaultSwitcher";

interface AppShellProps {
  vault: VaultSession;
  recentVaults: RecentVault[];
  activeNote: NoteDocument | null;
  saveStatus: SaveStatus;
  error: SessionError | null;
  themePreference: ThemePreference;
  onCycleTheme: () => void;
  onSelectNote: (relativePath: string) => void;
  onCreateNote: (name: string) => Promise<boolean>;
  onUpdateNoteContent: (content: string) => void;
  onSaveNow: () => Promise<boolean>;
  onSelectVault: (path: string) => void;
  onOpenVault: () => void;
  onCreateVault: () => void;
  onDismissError: () => void;
}

const styles = stylex.create({
  shell: {
    height: "100%",
    display: "flex",
    backgroundColor: tokens.bgApp,
    color: tokens.textPrimary,
    fontFamily: tokens.fontSans,
    overflow: "hidden",
  },
  sidebar: {
    width: tokens.sidebarWidth,
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    backgroundColor: tokens.bgSidebar,
    borderRightWidth: "1px",
    borderRightStyle: "solid",
    borderRightColor: tokens.borderSubtle,
  },
  sidebarFooter: {
    padding: tokens.space2,
    borderTopWidth: "1px",
    borderTopStyle: "solid",
    borderTopColor: tokens.borderSubtle,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  themeButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: tokens.space2,
    paddingBlock: "5px",
    paddingInline: tokens.space2,
    borderRadius: tokens.radiusSm,
    borderWidth: 0,
    backgroundColor: {
      default: "transparent",
      ":hover": tokens.bgHover,
    },
    color: tokens.textSecondary,
    fontSize: "12.5px",
    cursor: "pointer",
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: tokens.focusRing,
    outlineOffset: "2px",
  },
  main: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
});

const THEME_LABELS: Record<ThemePreference, string> = {
  system: "System",
  light: "Light",
  dark: "Dark",
};

export function AppShell({
  vault,
  recentVaults,
  activeNote,
  saveStatus,
  error,
  themePreference,
  onCycleTheme,
  onSelectNote,
  onCreateNote,
  onUpdateNoteContent,
  onSaveNow,
  onSelectVault,
  onOpenVault,
  onCreateVault,
  onDismissError,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editorMode, setEditorMode] = useState<EditorMode>("livePreview");
  const [isCreatingNote, setIsCreatingNote] = useState(false);

  useEffect(() => {
    setIsCreatingNote(false);
  }, [vault.info.path]);

  const startCreateNote = () => {
    setSidebarOpen(true);
    setIsCreatingNote(true);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        void onSaveNow();
      } else if (key === "\\") {
        event.preventDefault();
        setSidebarOpen((prev) => !prev);
      } else if (key === "e") {
        event.preventDefault();
        setEditorMode((prev) =>
          prev === "livePreview" ? "source" : "livePreview",
        );
      } else if (key === "n") {
        event.preventDefault();
        setSidebarOpen(true);
        setIsCreatingNote(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onSaveNow]);

  return (
    <div {...stylex.props(styles.shell)}>
      {sidebarOpen && (
        <aside aria-label="Vault sidebar" {...stylex.props(styles.sidebar)}>
          <VaultSwitcher
            activeVault={vault.info}
            recentVaults={recentVaults}
            onSelectVault={onSelectVault}
            onOpenVault={onOpenVault}
            onCreateVault={onCreateVault}
          />
          <FileTree
            key={vault.info.path}
            entries={vault.tree}
            activeNotePath={activeNote?.relativePath ?? null}
            onSelectNote={onSelectNote}
            isCreatingNote={isCreatingNote}
            onStartCreateNote={startCreateNote}
            onCancelCreateNote={() => setIsCreatingNote(false)}
            onCreateNote={onCreateNote}
          />
          <div {...stylex.props(styles.sidebarFooter)}>
            <button
              type="button"
              onClick={onCycleTheme}
              aria-label={`Theme: ${THEME_LABELS[themePreference]}`}
              {...stylex.props(styles.themeButton)}
            >
              {themePreference === "dark" ? (
                <Moon size={14} aria-hidden="true" />
              ) : themePreference === "light" ? (
                <Sun size={14} aria-hidden="true" />
              ) : (
                <Monitor size={14} aria-hidden="true" />
              )}
              <span>Theme: {THEME_LABELS[themePreference]}</span>
            </button>
          </div>
        </aside>
      )}

      <main {...stylex.props(styles.main)}>
        <EditorHeader
          activeNote={activeNote}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          saveStatus={saveStatus}
          editorMode={editorMode}
          onChangeMode={setEditorMode}
        />

        {error && (
          <ErrorBanner
            message={error.message}
            onRetry={error.canRetrySave ? () => void onSaveNow() : undefined}
            onDismiss={onDismissError}
          />
        )}

        {activeNote ? (
          <MarkdownEditor
            note={activeNote}
            mode={editorMode}
            onChange={onUpdateNoteContent}
          />
        ) : (
          <EmptyEditorState
            vaultName={vault.info.name}
            onNewNote={startCreateNote}
          />
        )}
      </main>

      {/* Architectural slot reserved for Ticket 05 collapsible right panel (Backlinks & tags). */}
    </div>
  );
}
