use crate::level::Level;
use serde::Deserialize;
use std::collections::HashMap;
use std::sync::OnceLock;

/// 運勢の種類と、段ごとの文言。
#[derive(Debug, Deserialize)]
pub struct Category {
    pub name: String,
    pub icon: String,
    pub levels: HashMap<Level, Vec<String>>,
}

/// `data/messages.yml` の中身。
#[derive(Debug, Deserialize)]
pub struct Messages {
    pub overall: HashMap<Level, Vec<String>>,
    pub categories: Vec<Category>,
}

static MESSAGES: OnceLock<Messages> = OnceLock::new();

/// ビルド時に埋め込んだ文言を返す。
///
/// # Panics
///
/// `data/messages.yml` の形が崩れているとき。テストで読み込みを確かめている。
pub fn messages() -> &'static Messages {
    MESSAGES.get_or_init(|| {
        serde_yaml::from_str(include_str!("../data/messages.yml"))
            .expect("data/messages.yml should be valid")
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::level::RATES;
    use std::collections::HashSet;

    #[test]
    fn has_17_categories_with_distinct_names() {
        let names: HashSet<&str> = messages()
            .categories
            .iter()
            .map(|c| c.name.as_str())
            .collect();

        assert_eq!((messages().categories.len(), names.len()), (17, 17));
    }

    /// 段ごとの文言の数（重複を除く、良い順）。文言のない段は0。
    fn distinct_counts(table: &HashMap<Level, Vec<String>>) -> [usize; 6] {
        RATES.map(|rate| {
            table
                .get(&rate.level)
                .map_or(0, |messages| messages.iter().collect::<HashSet<_>>().len())
        })
    }

    #[test]
    fn every_overall_level_has_4_distinct_messages() {
        assert_eq!(distinct_counts(&messages().overall), [4; 6]);
    }

    #[test]
    fn every_category_level_except_legendary_has_10_distinct_messages() {
        for category in &messages().categories {
            assert_eq!(
                distinct_counts(&category.levels),
                [0, 10, 10, 10, 10, 10],
                "{}",
                category.name
            );
        }
    }

    #[test]
    fn category_messages_fit_in_one_line_of_the_share_image() {
        let too_long: Vec<&String> = messages()
            .categories
            .iter()
            .flat_map(|category| category.levels.values().flatten())
            .filter(|message| message.chars().count() > 12)
            .collect();

        assert_eq!(too_long, Vec::<&String>::new());
    }
}
