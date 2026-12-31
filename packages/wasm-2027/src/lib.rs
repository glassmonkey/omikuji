//! UUID おみくじの2027年年始の版。
//!
//! 1つ前の版（`packages/wasm`）とは判定が違う。シェア済みの URL の結果を変えないため、
//! パッケージを分けている。

pub mod fortune;
pub mod level;
pub mod messages;
pub mod random;

use wasm_bindgen::prelude::*;

/// UUID からおみくじの結果を決める。
///
/// # Errors
///
/// UUID の形が正しくないとき。
#[wasm_bindgen]
pub fn draw_fortune(uuid: &str) -> Result<JsValue, JsValue> {
    let fortune =
        fortune::draw(uuid).map_err(|e| JsValue::from_str(&format!("Invalid UUID: {e}")))?;

    serde_wasm_bindgen::to_value(&fortune).map_err(JsValue::from)
}
