/// Typed IPC command: core greeting exposed to the UI (see `src/ipc.ts`).
#[tauri::command]
fn hello(name: String) -> cajueiro_core::Greeting {
    cajueiro_core::greet(&name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![hello])
        .run(tauri::generate_context!())
        .expect("error while running Cajueiro");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hello_command_returns_core_greeting() {
        let greeting = hello("Cajueiro".to_string());
        assert_eq!(greeting.message, "Hello, Cajueiro! from Cajueiro core");
        assert_eq!(greeting.core_version, cajueiro_core::VERSION);
    }
}
