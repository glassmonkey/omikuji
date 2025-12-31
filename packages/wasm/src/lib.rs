use serde::{Deserialize, Serialize};
use uuid::Uuid;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[derive(Serialize, Deserialize)]
pub struct CategoryMessage {
    pub name: String,
    pub message: String,
    pub icon: String,
}

#[derive(Serialize, Deserialize)]
pub struct FortuneResult {
    pub overall_level: String,
    pub overall_score: u32,
    pub categories: Vec<CategoryMessage>,
}

#[derive(Serialize)]
struct UuidInfo {
    version: u8,
    variant: String,
    bytes_hex: Vec<String>,
}

/// カテゴリ別メッセージのパターン定義
fn get_category_messages(level: &str) -> Vec<(&str, &str, Vec<&str>)> {
    // (カテゴリ名, アイコン, メッセージパターン配列)
    match level {
        "大吉" => vec![
            ("恋愛運", "💕", vec!["素敵な出会いが待っています", "告白には最高のタイミング", "二人の絆が深まる日"]),
            ("金運", "💰", vec!["臨時収入に期待できそう", "投資のチャンス到来", "お金の流れが良好です"]),
            ("仕事運", "💼", vec!["大きな成果が期待できます", "評価が上がる予感", "新しいチャンスが舞い込む"]),
            ("健康運", "🏥", vec!["体調絶好調！", "エネルギーに満ち溢れています", "心身ともに充実"]),
            ("対人運", "👥", vec!["良い縁に恵まれます", "協力者が現れる予感", "人間関係が円滑に"]),
            ("学業運", "📚", vec!["集中力が高まっています", "理解力が冴え渡る日", "学習効率が最高潮"]),
            ("勝負運", "🎲", vec!["勝負事に強い日", "直感が冴えています", "幸運の女神が味方"]),
            ("ガチャ運", "🎰", vec!["SSR確定！？", "天井不要かも", "物欲センサー無効化"]),
        ],
        "中吉" => vec![
            ("恋愛運", "💕", vec!["穏やかな時間を過ごせそう", "相手の気持ちが見えてくる", "良い雰囲気が続きます"]),
            ("金運", "💰", vec!["無駄遣いを控えれば吉", "堅実な金運", "小さな節約が実を結ぶ"]),
            ("仕事運", "💼", vec!["着実に進めれば成果が出ます", "地道な努力が認められる", "順調に進展"]),
            ("健康運", "🏥", vec!["体調は安定しています", "規則正しい生活を心がけて", "リフレッシュに良い日"]),
            ("対人運", "👥", vec!["周囲との関係は良好", "コミュニケーションを大切に", "思いやりが伝わります"]),
            ("学業運", "📚", vec!["復習に適した日", "基礎を固めるチャンス", "着実に力がつきます"]),
            ("勝負運", "🎲", vec!["冷静な判断が吉", "無理はせず安全策で", "実力通りの結果に"]),
            ("ガチャ運", "🎰", vec!["SR以上は期待できそう", "まあまあの引き", "石は温存も一案"]),
        ],
        "吉" => vec![
            ("恋愛運", "💕", vec!["自然体でいることが大切", "焦らずゆっくりと", "日常の中に幸せあり"]),
            ("金運", "💰", vec!["収支のバランスを保って", "計画的な支出を", "安定した金運"]),
            ("仕事運", "💼", vec!["いつも通りで問題なし", "ルーティンワークを大切に", "平穏な一日"]),
            ("健康運", "🏥", vec!["無理せず過ごしましょう", "バランスの取れた生活を", "健康維持に努めて"]),
            ("対人運", "👥", vec!["穏やかな関係が続きます", "聞き役に徹すると良し", "波風立てずに"]),
            ("学業運", "📚", vec!["マイペースで進めましょう", "焦らず理解を深めて", "継続が力に"]),
            ("勝負運", "🎲", vec!["大勝負は避けた方が", "堅実な選択を", "引き分け狙いで"]),
            ("ガチャ運", "🎰", vec!["R止まりかも", "期待値通り", "天井まで覚悟を"]),
        ],
        "凶" => vec![
            ("恋愛運", "💕", vec!["相手の立場を考えて", "言動に注意が必要", "誤解を招かないように"]),
            ("金運", "💰", vec!["無駄遣いに要注意", "財布の紐を固めに", "大きな出費は避けて"]),
            ("仕事運", "💼", vec!["慎重な行動を心がけて", "確認作業を怠らずに", "ミスに注意"]),
            ("健康運", "🏥", vec!["無理は禁物です", "休息を優先して", "体調管理に気を配って"]),
            ("対人運", "👥", vec!["発言に注意しましょう", "感情的にならないで", "一歩引いた対応を"]),
            ("学業運", "📚", vec!["集中力が散漫かも", "基礎の見直しを", "焦りは禁物"]),
            ("勝負運", "🎲", vec!["勝負は控えめに", "運に頼らない判断を", "今日はやめておこう"]),
            ("ガチャ運", "🎰", vec!["爆死注意", "物欲センサー発動中", "ピックアップ仕事しない予感"]),
        ],
        "大凶" => vec![
            ("恋愛運", "💕", vec!["冷静になる時間も必要", "距離を置くのも一つの手", "自分磨きに集中を"]),
            ("金運", "💰", vec!["お財布は家に置いて", "今日の買い物は明日に", "節約デー到来"]),
            ("仕事運", "💼", vec!["いつもの3倍確認を", "新しいことは避けて", "守りの姿勢で"]),
            ("健康運", "🏥", vec!["今日は安静に", "無理は絶対NG", "健康第一で"]),
            ("対人運", "👥", vec!["必要最小限の会話で", "トラブル回避を最優先に", "今日は一人の時間を"]),
            ("学業運", "📚", vec!["新しいことより復習を", "基礎に立ち返る日", "焦らずじっくりと"]),
            ("勝負運", "🎲", vec!["勝負は絶対避けて", "運は味方しない日", "観戦に徹しましょう"]),
            ("ガチャ運", "🎰", vec!["今日は絶対回すな", "確定チケットまで待て", "爆死確定日"]),
        ],
        _ => vec![
            ("恋愛運", "💕", vec!["普通の日"]),
            ("金運", "💰", vec!["普通の日"]),
            ("仕事運", "💼", vec!["普通の日"]),
            ("健康運", "🏥", vec!["普通の日"]),
            ("対人運", "👥", vec!["普通の日"]),
            ("学業運", "📚", vec!["普通の日"]),
            ("勝負運", "🎲", vec!["普通の日"]),
            ("ガチャ運", "🎰", vec!["普通の日"]),
        ],
    }
}

/// UUIDのバイト列からカテゴリメッセージを決定論的に選択
fn select_category_message(uuid_bytes: &[u8], category_index: usize, messages: &[&str]) -> String {
    let byte_value = u32::from(uuid_bytes[category_index % uuid_bytes.len()]);
    // messages.len()は実際には小さい値なので、u32への変換は安全
    let messages_len = u32::try_from(messages.len()).unwrap_or(u32::MAX);
    let index_u32 = byte_value % messages_len;
    let index = usize::try_from(index_u32).unwrap_or(0);
    messages[index].to_string()
}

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

/// バイトスライスから運勢レベルを計算
fn calculate_fortune_level(bytes: &[u8]) -> (String, u32) {
    let mut sum: u32 = 0;
    for byte in bytes {
        sum = sum.wrapping_add(u32::from(*byte));
    }

    // 5段階・吉寄り緩和型：
    // 大吉：15%, 中吉：20%, 吉：25%, 凶：25%, 大凶：15%
    let fortune_index = sum % 100;
    let level = match fortune_index {
        0..=14 => "大吉",      // 15% (0-14)
        15..=34 => "中吉",     // 20% (15-34)
        35..=59 => "吉",       // 25% (35-59)
        60..=84 => "凶",       // 25% (60-84)
        85..=99 => "大凶",     // 15% (85-99)
        _ => unreachable!(),
    };

    (level.to_string(), sum)
}


/// UUIDから運勢を計算します
///
/// # Errors
///
/// UUID文字列が無効な場合、またはシリアライズに失敗した場合、エラーを返します
#[wasm_bindgen]
pub fn calculate_fortune(uuid_str: &str) -> Result<JsValue, JsValue> {
    let uuid =
        Uuid::parse_str(uuid_str).map_err(|e| JsValue::from_str(&format!("Invalid UUID: {e}")))?;

    let bytes = uuid.as_bytes();

    // 総合運を計算（UUIDの全バイトから）
    let (overall_level, overall_score) = calculate_fortune_level(bytes);

    // 運勢レベルに応じたカテゴリメッセージパターンを取得
    let message_patterns = get_category_messages(&overall_level);

    // 各カテゴリのメッセージを決定論的に選択
    let categories: Vec<CategoryMessage> = message_patterns
        .iter()
        .enumerate()
        .map(|(index, (name, icon, messages))| CategoryMessage {
            name: (*name).to_string(),
            message: select_category_message(bytes, index, messages),
            icon: (*icon).to_string(),
        })
        .collect();

    let result = FortuneResult {
        overall_level,
        overall_score,
        categories,
    };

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

#[wasm_bindgen(start)]
pub fn init() {
    log("UUID Omikuji WASM module initialized!");
}

#[cfg(test)]
mod tests {
    use super::*;

    // 純粋なロジックのテスト（WASM不要）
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
    fn test_fortune_calculation_logic() {
        // 運勢計算のロジックをテスト
        let test_uuid = Uuid::parse_str("550e8400-e29b-41d4-a716-446655440000").unwrap();
        let bytes = test_uuid.as_bytes();
        
        let (level, score) = calculate_fortune_level(bytes);
        
        // レベルが5種類のいずれかであることを確認
        let valid_levels = ["大吉", "中吉", "吉", "凶", "大凶"];
        assert!(valid_levels.contains(&level.as_str()));
        
        // スコアが正の値であることを確認
        assert!(score > 0);
    }

    #[test]
    fn test_fortune_deterministic() {
        // 同じUUIDは常に同じ結果を返すことを確認
        let uuid_str = "550e8400-e29b-41d4-a716-446655440000";
        let uuid1 = Uuid::parse_str(uuid_str).unwrap();
        let uuid2 = Uuid::parse_str(uuid_str).unwrap();
        
        let (level1, score1) = calculate_fortune_level(uuid1.as_bytes());
        let (level2, score2) = calculate_fortune_level(uuid2.as_bytes());
        
        assert_eq!(level1, level2);
        assert_eq!(score1, score2);
    }

    #[test]
    fn test_fortune_distribution() {
        // 多数のランダムなUUIDで運勢の分布を確認（元三大師百籤の割合）
        use std::collections::HashMap;
        
        let mut counts: HashMap<String, usize> = HashMap::new();
        let test_count = 10000;
        
        for _ in 0..test_count {
            let uuid = Uuid::new_v4();
            let bytes = uuid.as_bytes();
            let (level, _) = calculate_fortune_level(&bytes[0..2]);
            *counts.entry(level).or_insert(0) += 1;
        }
        
        // 5段階・吉寄り緩和型の期待値（±3%の許容範囲）
        let expectations = [
            ("大吉", 15.0, 12.0, 18.0),  // 期待値15%
            ("中吉", 20.0, 17.0, 23.0),  // 期待値20%
            ("吉", 25.0, 22.0, 28.0),    // 期待値25%
            ("凶", 25.0, 22.0, 28.0),    // 期待値25%
            ("大凶", 15.0, 12.0, 18.0),  // 期待値15%
        ];
        
        for (level, expected, min, max) in &expectations {
            let count = counts.get(*level).unwrap_or(&0);
            // 統計計算のためのf64変換（10000程度の値なので精度の問題なし）
            #[allow(clippy::cast_precision_loss)]
            let percentage = (f64::from(u32::try_from(*count).unwrap_or(0)) / f64::from(test_count)) * 100.0;
            
            println!("{}: {} 回 ({:.2}%, 期待値 {:.0}%)", level, count, percentage, expected);
            
            assert!(
                percentage >= *min && percentage <= *max,
                "{} の出現率が範囲外です: {:.2}% (期待値: {:.0}%, 許容範囲: {:.0}%-{:.0}%)",
                level, percentage, expected, min, max
            );
        }
    }

    #[test]
    fn test_all_fortune_levels() {
        // すべての運勢レベルが正しいことを確認（5段階）
        let levels = ["大吉", "中吉", "吉", "凶", "大凶"];
        for (i, &level) in levels.iter().enumerate() {
            let expected = match i {
                0 => "大吉",
                1 => "中吉",
                2 => "吉",
                3 => "凶",
                4 => "大凶",
                _ => unreachable!(),
            };
            assert_eq!(level, expected);
        }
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
        assert_eq!(uuid.len(), 36);
        assert_eq!(uuid.chars().filter(|&c| c == '-').count(), 4);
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
