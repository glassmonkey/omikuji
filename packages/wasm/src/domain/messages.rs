use super::models::FortuneLevel;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

/// カテゴリメッセージのパターン定義
pub struct CategoryPattern {
    pub name: String,
    pub icon: String,
    pub messages: Vec<String>,
}

/// YAML用のカテゴリデータ構造
#[derive(Debug, Clone, Serialize, Deserialize)]
struct CategoryData {
    name: String,
    icon: String,
    levels: HashMap<String, Vec<String>>,
}

/// YAML用のルートデータ構造
#[derive(Debug, Clone, Serialize, Deserialize)]
struct MessageData {
    categories: Vec<CategoryData>,
}

/// YAMLファイルからメッセージデータを読み込む
fn load_message_data() -> MessageData {
    // コンパイル時にYAMLファイルをバイナリに埋め込む
    const YAML_DATA: &str = include_str!("../../data/messages.yml");

    serde_yaml::from_str(YAML_DATA).expect("Failed to parse messages.yml")
}

/// 遅延初期化されたメッセージデータ
static MESSAGE_DATA: std::sync::OnceLock<MessageData> = std::sync::OnceLock::new();

/// メッセージデータのシングルトンを取得
fn get_message_data() -> &'static MessageData {
    MESSAGE_DATA.get_or_init(load_message_data)
}

/// 運勢レベルに応じたカテゴリメッセージパターンを取得
#[must_use]
pub fn get_category_patterns(level: &FortuneLevel) -> Vec<CategoryPattern> {
    let data = get_message_data();

    let level_key = match level {
        FortuneLevel::VeryGood => "very_good",
        FortuneLevel::Good => "good",
        FortuneLevel::Fair => "fair",
        FortuneLevel::Bad => "bad",
        FortuneLevel::VeryBad => "very_bad",
    };

    // カテゴリはYAMLの配列順序で処理される
    data.categories
        .iter()
        .filter_map(|cat_data| {
            cat_data.levels.get(level_key).map(|messages| CategoryPattern {
                name: cat_data.name.clone(),
                icon: cat_data.icon.clone(),
                messages: messages.clone(),
            })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_yaml_loading() {
        let data = get_message_data();
        let names: Vec<&str> = data.categories.iter().map(|c| c.name.as_str()).collect();
        
        let result = (data.categories.len(), names);
        let expected = (
            8,
            vec!["恋愛運", "金運", "仕事運", "健康運", "対人運", "学業運", "勝負運", "ガチャ運"]
        );
        assert_eq!(result, expected);
    }

    #[test]
    fn test_all_levels_have_8_categories() {
        let levels = [
            FortuneLevel::VeryGood,
            FortuneLevel::Good,
            FortuneLevel::Fair,
            FortuneLevel::Bad,
            FortuneLevel::VeryBad,
        ];

        let result: Vec<usize> = levels.iter()
            .map(|level| get_category_patterns(level).len())
            .collect();
        let expected = vec![8, 8, 8, 8, 8];
        assert_eq!(result, expected);
    }

    #[test]
    fn test_category_names_consistency() {
        let expected_names = ["恋愛運", "金運", "仕事運", "健康運", "対人運", "学業運", "勝負運", "ガチャ運"];
        let levels = [
            FortuneLevel::VeryGood,
            FortuneLevel::Good,
            FortuneLevel::Fair,
            FortuneLevel::Bad,
            FortuneLevel::VeryBad,
        ];

        let result: Vec<Vec<String>> = levels.iter()
            .map(|level| {
                let patterns = get_category_patterns(level);
                patterns.iter().map(|p| p.name.clone()).collect()
            })
            .collect();
        
        let expected: Vec<Vec<String>> = vec![expected_names.iter().map(|s| s.to_string()).collect(); 5];
        assert_eq!(result, expected);
    }

    #[test]
    fn test_messages_not_empty() {
        let levels = [
            FortuneLevel::VeryGood,
            FortuneLevel::Good,
            FortuneLevel::Fair,
            FortuneLevel::Bad,
            FortuneLevel::VeryBad,
        ];

        // 全てのレベルの全てのカテゴリでメッセージが空でないことを確認
        let result: Vec<bool> = levels.iter()
            .flat_map(|level| {
                let patterns = get_category_patterns(level);
                patterns.iter().map(|p| !p.messages.is_empty()).collect::<Vec<_>>()
            })
            .collect();
        
        let expected = vec![true; levels.len() * 8]; // 5レベル × 8カテゴリ = 40
        assert_eq!(result, expected);
    }

    #[test]
    fn test_all_categories_have_all_levels() {
        let data = get_message_data();
        let expected_levels = ["very_good", "good", "fair", "bad", "very_bad"];

        // 各カテゴリが全てのレベルを持っているか確認
        let result: Vec<bool> = data.categories.iter().map(|category| {
            expected_levels.iter().all(|level_key| category.levels.contains_key(*level_key))
        }).collect();
        
        let expected: Vec<bool> = vec![true; data.categories.len()];
        assert_eq!(result, expected);
    }

    #[test]
    fn test_category_order_matches_yaml() {
        let data = get_message_data();
        let patterns = get_category_patterns(&FortuneLevel::VeryGood);
        
        // YAMLの順序とパターンの順序が一致することを確認
        let result: Vec<String> = patterns.iter().map(|p| p.name.clone()).collect();
        let expected: Vec<String> = data.categories.iter().map(|c| c.name.clone()).collect();
        assert_eq!(result, expected);
    }
}
