import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { App } from "./App";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
}));

const mockedInvoke = vi.mocked(invoke);

describe("App", () => {
  beforeEach(() => {
    mockedInvoke.mockReset();
  });

  it("renders the greeting message and core version from Tauri IPC", async () => {
    mockedInvoke.mockResolvedValueOnce({
      message: "Hello, Cajueiro! from Cajueiro core",
      coreVersion: "0.1.0",
    });

    render(<App />);

    expect(
      await screen.findByText("Hello, Cajueiro! from Cajueiro core"),
    ).toBeInTheDocument();
    expect(screen.getByText("Core version: 0.1.0")).toBeInTheDocument();
    expect(mockedInvoke).toHaveBeenCalledWith("hello", { name: "Cajueiro" });
  });

  it("renders an alert when Tauri IPC rejects", async () => {
    mockedInvoke.mockRejectedValueOnce(new Error("IPC unavailable"));

    render(<App />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("IPC error: Error: IPC unavailable");
  });
});
