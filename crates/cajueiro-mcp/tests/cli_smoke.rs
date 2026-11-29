use std::process::Command;

#[test]
fn version_flag_exits_zero_and_prints_binary_and_core_version() {
    let output = Command::new(env!("CARGO_BIN_EXE_cajueiro-mcp"))
        .arg("--version")
        .output()
        .expect("failed to execute cajueiro-mcp");

    assert!(
        output.status.success(),
        "expected exit code 0, got {:?}",
        output.status.code()
    );

    let stdout = String::from_utf8(output.stdout).expect("stdout must be valid UTF-8");
    assert!(
        stdout.contains("cajueiro-mcp"),
        "expected stdout to contain 'cajueiro-mcp', got: {stdout:?}"
    );
    assert!(
        stdout.contains(cajueiro_core::VERSION),
        "expected stdout to contain core version '{}', got: {stdout:?}",
        cajueiro_core::VERSION
    );
}
