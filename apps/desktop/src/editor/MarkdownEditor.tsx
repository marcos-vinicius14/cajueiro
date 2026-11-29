import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { GFM } from "@lezer/markdown";
import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef } from "react";
import type { NoteDocument } from "../ipc";
import { createBaseEditorTheme, createModeTheme } from "./editorTheme";
import { livePreviewPlugin } from "./livePreview";

export type EditorMode = "livePreview" | "source";

interface MarkdownEditorProps {
  note: NoteDocument;
  mode: EditorMode;
  onChange: (content: string) => void;
}

const styles = stylex.create({
  host: {
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
});

function buildModeExtension(mode: EditorMode): Extension {
  return mode === "livePreview"
    ? [createModeTheme("livePreview"), livePreviewPlugin]
    : [createModeTheme("source")];
}

function buildEditorState(
  note: NoteDocument,
  mode: EditorMode,
  modeCompartment: Compartment,
  onChangeRef: React.MutableRefObject<(content: string) => void>,
): EditorState {
  const extensions: Extension[] = [
    history(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    markdown({ base: markdownLanguage, extensions: [GFM] }),
    EditorView.lineWrapping,
    EditorView.contentAttributes.of({
      "aria-label": `Note editor: ${note.name}`,
    }),
    createBaseEditorTheme(),
    modeCompartment.of(buildModeExtension(mode)),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const serialized = update.state.doc
          .toJSON()
          .join(update.state.lineBreak);
        onChangeRef.current(serialized);
      }
    }),
  ];

  // Preserve exact CRLF line endings for byte-identical round-trip on disk.
  if (note.content.includes("\r\n")) {
    extensions.push(EditorState.lineSeparator.of("\r\n"));
  }

  return EditorState.create({
    doc: note.content,
    extensions,
  });
}

export function MarkdownEditor({ note, mode, onChange }: MarkdownEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const modeCompartmentRef = useRef<Compartment>(new Compartment());
  const onChangeRef = useRef(onChange);
  const initialNoteRef = useRef(note);
  const initialModeRef = useRef(mode);
  const activePathRef = useRef(note.relativePath);

  onChangeRef.current = onChange;

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) {
      return;
    }

    const state = buildEditorState(
      initialNoteRef.current,
      initialModeRef.current,
      modeCompartmentRef.current,
      onChangeRef,
    );
    const view = new EditorView({ state, parent });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  // Reset EditorState only when switching to a different Note so undo history is preserved.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || activePathRef.current === note.relativePath) {
      return;
    }
    activePathRef.current = note.relativePath;
    const nextState = buildEditorState(
      note,
      mode,
      modeCompartmentRef.current,
      onChangeRef,
    );
    view.setState(nextState);
  }, [note, mode]);

  // Toggle Live Preview / Source mode via Compartment to preserve cursor, scroll, and undo history.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) {
      return;
    }
    view.dispatch({
      effects: modeCompartmentRef.current.reconfigure(buildModeExtension(mode)),
    });
  }, [mode]);

  return (
    <div ref={hostRef} {...stylex.props(styles.host)} data-editor-mode={mode} />
  );
}
