import { useCallback, useEffect, useRef, useState } from "react";
import {
  formatIpcError,
  type NoteDocument,
  type RecentVault,
  type VaultClient,
  type VaultSession,
} from "../ipc";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

export interface SessionError {
  message: string;
  canRetrySave: boolean;
}

const AUTOSAVE_DEBOUNCE_MS = 500;

export function useVaultSession(client: VaultClient) {
  const [isLoadingStartup, setIsLoadingStartup] = useState(true);
  const [vault, setVault] = useState<VaultSession | null>(null);
  const [recentVaults, setRecentVaults] = useState<RecentVault[]>([]);
  const [activeNote, setActiveNote] = useState<NoteDocument | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<SessionError | null>(null);

  const pendingEditRef = useRef<{
    relativePath: string;
    content: string;
  } | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const inFlightSaveRef = useRef<Promise<boolean> | null>(null);
  const saveStatusRef = useRef<SaveStatus>("saved");
  const activeNoteRef = useRef<NoteDocument | null>(null);
  const selectRequestIdRef = useRef(0);

  activeNoteRef.current = activeNote;

  const updateSaveStatus = useCallback((next: SaveStatus) => {
    if (saveStatusRef.current !== next) {
      saveStatusRef.current = next;
      setSaveStatus(next);
    }
  }, []);

  const clearSaveTimer = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  }, []);

  const flushPendingSave = useCallback(async (): Promise<boolean> => {
    clearSaveTimer();

    if (inFlightSaveRef.current) {
      const priorOk = await inFlightSaveRef.current;
      if (!priorOk) {
        return false;
      }
    }

    if (!pendingEditRef.current) {
      return true;
    }

    const runSave = async (): Promise<boolean> => {
      updateSaveStatus("saving");
      try {
        while (pendingEditRef.current) {
          const snapshot = pendingEditRef.current;
          await client.writeNote(snapshot.relativePath, snapshot.content);
          const latestPending = pendingEditRef.current;
          if (
            !latestPending ||
            (latestPending.relativePath === snapshot.relativePath &&
              latestPending.content === snapshot.content)
          ) {
            pendingEditRef.current = null;
            setActiveNote((current) =>
              current && current.relativePath === snapshot.relativePath
                ? { ...current, content: snapshot.content }
                : current,
            );
            updateSaveStatus("saved");
            setError((current) => (current?.canRetrySave ? null : current));
            return true;
          }
          // Newer edits arrived while the write was in flight; loop and flush them next.
        }
        return true;
      } catch (err) {
        updateSaveStatus("error");
        setError({
          message: formatIpcError(err),
          canRetrySave: true,
        });
        return false;
      } finally {
        inFlightSaveRef.current = null;
      }
    };

    const promise = runSave();
    inFlightSaveRef.current = promise;
    return promise;
  }, [clearSaveTimer, client, updateSaveStatus]);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingStartup(true);

    client
      .getStartupState()
      .then((startup) => {
        if (cancelled) {
          return;
        }
        setVault(startup.activeVault);
        setRecentVaults(startup.recentVaults);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        setError({
          message: formatIpcError(err),
          canRetrySave: false,
        });
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingStartup(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (pendingEditRef.current) {
        event.preventDefault();
        event.returnValue = "";
        void flushPendingSave();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [flushPendingSave]);

  useEffect(() => {
    return () => {
      clearSaveTimer();
      const pending = pendingEditRef.current;
      if (pending) {
        void client
          .writeNote(pending.relativePath, pending.content)
          .catch(() => {});
      }
    };
  }, [clearSaveTimer, client]);

  const updateNoteContent = useCallback(
    (nextContent: string) => {
      const current = activeNoteRef.current;
      if (!current) {
        return;
      }
      pendingEditRef.current = {
        relativePath: current.relativePath,
        content: nextContent,
      };
      updateSaveStatus("unsaved");
      clearSaveTimer();
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void flushPendingSave();
      }, AUTOSAVE_DEBOUNCE_MS);
    },
    [clearSaveTimer, flushPendingSave, updateSaveStatus],
  );

  const selectNote = useCallback(
    async (relativePath: string) => {
      if (activeNoteRef.current?.relativePath === relativePath) {
        return;
      }
      const requestId = ++selectRequestIdRef.current;
      const flushed = await flushPendingSave();
      if (!flushed || requestId !== selectRequestIdRef.current) {
        return;
      }
      try {
        const doc = await client.readNote(relativePath);
        if (requestId !== selectRequestIdRef.current) {
          return;
        }
        setActiveNote(doc);
        updateSaveStatus("saved");
        setError(null);
      } catch (err) {
        if (requestId !== selectRequestIdRef.current) {
          return;
        }
        setError({
          message: formatIpcError(err),
          canRetrySave: false,
        });
      }
    },
    [client, flushPendingSave, updateSaveStatus],
  );

  const openVault = useCallback(
    async (path: string) => {
      const flushed = await flushPendingSave();
      if (!flushed) {
        return;
      }
      try {
        const result = await client.openVault(path);
        setVault(result.vault);
        setRecentVaults(result.recentVaults);
        setActiveNote(null);
        updateSaveStatus("saved");
        setError(null);
      } catch (err) {
        setError({
          message: formatIpcError(err),
          canRetrySave: false,
        });
      }
    },
    [client, flushPendingSave, updateSaveStatus],
  );

  const createVault = useCallback(
    async (path: string) => {
      const flushed = await flushPendingSave();
      if (!flushed) {
        return;
      }
      try {
        const result = await client.createVault(path);
        setVault(result.vault);
        setRecentVaults(result.recentVaults);
        setActiveNote(null);
        updateSaveStatus("saved");
        setError(null);
      } catch (err) {
        setError({
          message: formatIpcError(err),
          canRetrySave: false,
        });
      }
    },
    [client, flushPendingSave, updateSaveStatus],
  );

  const openVaultWithPicker = useCallback(async () => {
    try {
      const picked = await client.pickFolder("Open Vault");
      if (picked) {
        await openVault(picked);
      }
    } catch (err) {
      setError({
        message: formatIpcError(err),
        canRetrySave: false,
      });
    }
  }, [client, openVault]);

  const createVaultWithPicker = useCallback(async () => {
    try {
      const picked = await client.pickFolder("Create Vault");
      if (picked) {
        await createVault(picked);
      }
    } catch (err) {
      setError({
        message: formatIpcError(err),
        canRetrySave: false,
      });
    }
  }, [client, createVault]);

  const removeRecentVault = useCallback(
    async (path: string) => {
      try {
        const updated = await client.removeRecentVault(path);
        setRecentVaults(updated);
      } catch (err) {
        setError({
          message: formatIpcError(err),
          canRetrySave: false,
        });
      }
    },
    [client],
  );

  const createNote = useCallback(
    async (name: string): Promise<boolean> => {
      const flushed = await flushPendingSave();
      if (!flushed) {
        return false;
      }
      const result = await client.createNote(name);
      setVault((current) =>
        current ? { ...current, tree: result.tree } : current,
      );
      setActiveNote(result.note);
      updateSaveStatus("saved");
      setError(null);
      return true;
    },
    [client, flushPendingSave, updateSaveStatus],
  );

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoadingStartup,
    vault,
    recentVaults,
    activeNote,
    saveStatus,
    error,
    saveNow: flushPendingSave,
    updateNoteContent,
    selectNote,
    openVault,
    createVault,
    openVaultWithPicker,
    createVaultWithPicker,
    removeRecentVault,
    createNote,
    dismissError,
  };
}
