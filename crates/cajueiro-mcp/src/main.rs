//! Cajueiro local MCP bridge. Currently only reports its version.

fn main() {
    // `--version` and no-args both print the version for now.
    println!(
        "cajueiro-mcp {} (core {})",
        env!("CARGO_PKG_VERSION"),
        cajueiro_core::VERSION
    );
}
