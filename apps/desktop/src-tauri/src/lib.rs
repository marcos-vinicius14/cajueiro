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
