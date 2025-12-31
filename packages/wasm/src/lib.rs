use wasm_bindgen::prelude::*;
use uuid::Uuid;
use serde::{Deserialize, Serialize};

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[derive(Serialize, Deserialize)]
pub struct FortuneResult {
    pub level: String,
    pub score: u32,
}

#[wasm_bindgen]
pub fn generate_uuid() -> String {
    let uuid = Uuid::new_v4();
    uuid.to_string()
}

#[wasm_bindgen]
pub fn parse_uuid(uuid_str: &str) -> Result<String, JsValue> {
    match Uuid::parse_str(uuid_str) {
        Ok(uuid) => Ok(uuid.to_string()),
        Err(e) => Err(JsValue::from_str(&format!("Invalid UUID: {}", e))),
    }
}

#[wasm_bindgen]
pub fn calculate_fortune(uuid_str: &str) -> Result<JsValue, JsValue> {
    let uuid = Uuid::parse_str(uuid_str)
        .map_err(|e| JsValue::from_str(&format!("Invalid UUID: {}", e)))?;
    
    // UUIDのバイトから運勢を計算
    let bytes = uuid.as_bytes();
    let mut sum: u32 = 0;
    
    for byte in bytes {
        sum = sum.wrapping_add(*byte as u32);
    }
    
    // 0-6の範囲に正規化（7種類の運勢）
    let fortune_index = sum % 7;
    
    let level = match fortune_index {
        0 => "大吉",
        1 => "中吉",
        2 => "小吉",
        3 => "吉",
        4 => "末吉",
        5 => "凶",
        6 => "大凶",
        _ => unreachable!(),
    };
    
    let result = FortuneResult {
        level: level.to_string(),
        score: sum,
    };
    
    serde_wasm_bindgen::to_value(&result)
        .map_err(|e| JsValue::from_str(&format!("Serialization error: {}", e)))
}

#[wasm_bindgen]
pub fn get_uuid_info(uuid_str: &str) -> Result<JsValue, JsValue> {
    let uuid = Uuid::parse_str(uuid_str)
        .map_err(|e| JsValue::from_str(&format!("Invalid UUID: {}", e)))?;
    
    #[derive(Serialize)]
    struct UuidInfo {
        version: u8,
        variant: String,
        bytes_hex: Vec<String>,
    }
    
    let version = uuid.get_version_num();
    let variant = format!("{:?}", uuid.get_variant());
    let bytes_hex: Vec<String> = uuid.as_bytes()
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect();
    
    let info = UuidInfo {
        version,
        variant,
        bytes_hex,
    };
    
    serde_wasm_bindgen::to_value(&info)
        .map_err(|e| JsValue::from_str(&format!("Serialization error: {}", e)))
}

#[wasm_bindgen(start)]
pub fn init() {
    log("UUID Omikuji WASM module initialized!");
}


