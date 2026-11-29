import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { NoteDocument } from "../ipc";
import { MarkdownEditor } from "./MarkdownEditor";

function makeNote(
  content: string,
  relativePath = "Welcome.md",
  name = "Welcome",
): NoteDocument {
  return { relativePath, name, content };
}

describe("MarkdownEditor", () => {
  it("hides formatting markers on inactive lines in Live Preview and reveals them in Source mode", () => {
    const note = makeNote("# Heading\n\nSome **bold** text\n\nCursor line");
    const { container, rerender } = render(
      <MarkdownEditor note={note} mode="livePreview" onChange={vi.fn()} />,
    );

    // Cursor defaults to line 1 (pos 0), so line 3 (**bold**) is inactive and markers are hidden.
    const contentEl = container.querySelector(".cm-content");
    expect(contentEl).not.toBeNull();
    expect(contentEl?.textContent).toContain("bold");
    expect(contentEl?.textContent).not.toContain("**bold**");

    // Switching to Source mode reveals raw Markdown markers.
    rerender(<MarkdownEditor note={note} mode="source" onChange={vi.fn()} />);
    expect(contentEl?.textContent).toContain("**bold**");
  });

  it("renders interactive checkboxes for task list items in Live Preview and toggles [ ] to [x]", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const note = makeNote("Top line\n\n- [ ] Write docs\n");

    render(
      <MarkdownEditor note={note} mode="livePreview" onChange={onChange} />,
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(onChange).toHaveBeenCalledWith("Top line\n\n- [x] Write docs\n");
  });

  it("preserves CRLF (\\r\\n) line endings when editing a CRLF Note", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const note = makeNote(
      "First line\r\nSecond line\r\n",
      "Windows.md",
      "Windows",
    );

    render(<MarkdownEditor note={note} mode="source" onChange={onChange} />);

    const textbox = screen.getByRole("textbox");
    await user.click(textbox);
    await user.keyboard("{End}!");

    expect(onChange).toHaveBeenCalled();
    const latestContent = onChange.mock.calls[
      onChange.mock.calls.length - 1
    ]?.[0] as string;
    expect(latestContent).toContain("\r\n");
    expect(latestContent.replace(/\r\n/g, "")).not.toContain("\n");
  });
});
