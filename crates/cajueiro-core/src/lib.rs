//! Cajueiro core library. Must stay free of any Tauri/UI dependency.

use serde::Serialize;

/// Version of the core library.
pub const VERSION: &str = env!("CARGO_PKG_VERSION");

/// Greeting returned by [`greet`]; serialized in camelCase for the UI.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Greeting {
    pub message: String,
    pub core_version: String,
}

/// Builds a greeting for `name`.
pub fn greet(name: &str) -> Greeting {
    Greeting {
        message: format!("Hello, {name}! from Cajueiro core"),
        core_version: VERSION.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn greet_serializes_message_and_core_version_in_camel_case() {
        let json = serde_json::to_value(greet("Cajueiro")).unwrap();
        assert_eq!(json["message"], "Hello, Cajueiro! from Cajueiro core");
        assert_eq!(json["coreVersion"], VERSION);
    }
}
