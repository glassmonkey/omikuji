//! UUID Omikuji WASM Module
//!
//! このモジュールは、UUIDを使った決定論的なおみくじ機能を提供します。
//! WebAssembly経由でJavaScriptから利用できます。

pub mod domain;

use domain::{calculate_fortune as domain_calculate_fortune, UuidInfo};
use uuid::Uuid;
use wasm_bindgen::prelude::*;

// ============================================================================
// Console FFI（インフラストラクチャ）
// ============================================================================

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

// ============================================================================
// WASM Public API（プレゼンテーション層）
// ============================================================================

/// UUIDv4を生成します
#[must_use]
#[wasm_bindgen]
pub fn generate_uuid() -> String {
    let uuid = Uuid::new_v4();
    uuid.to_string()
}

/// UUID文字列をパースします
///
/// # Errors
///
/// UUID文字列が無効な場合、エラーを返します
#[wasm_bindgen]
pub fn parse_uuid(uuid_str: &str) -> Result<String, JsValue> {
    match Uuid::parse_str(uuid_str) {
        Ok(uuid) => Ok(uuid.to_string()),
        Err(e) => Err(JsValue::from_str(&format!("Invalid UUID: {e}"))),
    }
}

/// UUIDから運勢を計算します
///
/// # Errors
///
/// UUID文字列が無効な場合、またはシリアライズに失敗した場合、エラーを返します
#[wasm_bindgen]
pub fn calculate_fortune(uuid_str: &str) -> Result<JsValue, JsValue> {
    let result = domain_calculate_fortune(uuid_str)
        .map_err(|e| JsValue::from_str(&e))?;

    serde_wasm_bindgen::to_value(&result)
        .map_err(|e| JsValue::from_str(&format!("Serialization error: {e}")))
}

/// UUIDの情報を取得します
///
/// # Errors
///
/// UUID文字列が無効な場合、またはシリアライズに失敗した場合、エラーを返します
#[wasm_bindgen]
pub fn get_uuid_info(uuid_str: &str) -> Result<JsValue, JsValue> {
    let uuid =
        Uuid::parse_str(uuid_str).map_err(|e| JsValue::from_str(&format!("Invalid UUID: {e}")))?;

    let version = uuid.get_version_num();
    let variant = format!("{:?}", uuid.get_variant());
    let bytes_hex: Vec<String> = uuid.as_bytes().iter().map(|b| format!("{b:02x}")).collect();

    let info = UuidInfo {
        version: u8::try_from(version).unwrap_or(0),
        variant,
        bytes_hex,
    };

    serde_wasm_bindgen::to_value(&info)
        .map_err(|e| JsValue::from_str(&format!("Serialization error: {e}")))
}

/// WASMモジュールの初期化
#[wasm_bindgen(start)]
pub fn init() {
    log("UUID Omikuji WASM module initialized!");
}

// ============================================================================
// Tests
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_uuid_parsing() {
        let valid_uuid = "550e8400-e29b-41d4-a716-446655440000";
        let result = Uuid::parse_str(valid_uuid);
        assert!(result.is_ok());
    }

    #[test]
    fn test_uuid_parsing_invalid() {
        let invalid_uuid = "invalid-uuid";
        let result = Uuid::parse_str(invalid_uuid);
        assert!(result.is_err());
    }

    #[test]
    fn test_generate_uuid_format() {
        let uuid = generate_uuid();
        let result = (uuid.len(), uuid.chars().filter(|&c| c == '-').count());
        let expected = (36, 4);
        assert_eq!(result, expected);
    }
}

// WASM環境でのみ実行されるテスト
#[cfg(all(test, target_arch = "wasm32"))]
mod wasm_tests {
    use super::*;
    use wasm_bindgen_test::*;

    wasm_bindgen_test_configure!(run_in_browser);

    #[wasm_bindgen_test]
    fn test_generate_uuid() {
        let uuid = generate_uuid();
        let result = (uuid.len(), uuid.chars().filter(|&c| c == '-').count());
        let expected = (36, 4);
        assert_eq!(result, expected);
    }

    #[wasm_bindgen_test]
    fn test_parse_uuid_valid() {
        let valid_uuid = "550e8400-e29b-41d4-a716-446655440000";
        let result = parse_uuid(valid_uuid);
        assert!(result.is_ok());
    }

    #[wasm_bindgen_test]
    fn test_parse_uuid_invalid() {
        let invalid_uuid = "invalid-uuid";
        let result = parse_uuid(invalid_uuid);
        assert!(result.is_err());
    }

    #[wasm_bindgen_test]
    fn test_calculate_fortune() {
        let test_uuid = "550e8400-e29b-41d4-a716-446655440000";
        let result = calculate_fortune(test_uuid);
        assert!(result.is_ok());
    }

    #[wasm_bindgen_test]
    fn test_get_uuid_info() {
        let test_uuid = "550e8400-e29b-41d4-a716-446655440000";
        let result = get_uuid_info(test_uuid);
        assert!(result.is_ok());
    }
}
