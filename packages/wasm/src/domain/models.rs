use serde::{Deserialize, Serialize};

/// 運勢レベル（5段階）
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum FortuneLevel {
    #[serde(rename = "大吉")]
    VeryGood,
    #[serde(rename = "中吉")]
    Good,
    #[serde(rename = "吉")]
    Fair,
    #[serde(rename = "凶")]
    Bad,
    #[serde(rename = "大凶")]
    VeryBad,
}

impl FortuneLevel {
    /// スコアから運勢レベルを計算
    /// 5段階・吉寄り緩和型：大吉15%, 中吉20%, 吉25%, 凶25%, 大凶15%
    #[must_use]
    pub fn from_score(score: u32) -> Self {
        match score % 100 {
            0..=14 => Self::VeryGood,   // 15%
            15..=34 => Self::Good,       // 20%
            35..=59 => Self::Fair,       // 25%
            60..=84 => Self::Bad,        // 25%
            85..=99 => Self::VeryBad,    // 15%
            _ => unreachable!(),
        }
    }

    /// 運勢レベルの文字列表現
    #[must_use]
    pub const fn as_str(&self) -> &str {
        match self {
            Self::VeryGood => "大吉",
            Self::Good => "中吉",
            Self::Fair => "吉",
            Self::Bad => "凶",
            Self::VeryBad => "大凶",
        }
    }
}

/// カテゴリ別運勢メッセージ
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CategoryMessage {
    pub name: String,
    pub message: String,
    pub icon: String,
}

/// 運勢結果
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FortuneResult {
    pub categories: Vec<CategoryMessage>,
    pub overall_level: String,
    pub overall_score: u32,
}

/// UUIDの詳細情報
#[derive(Debug, Clone, Serialize)]
pub struct UuidInfo {
    pub version: u8,
    pub variant: String,
    pub bytes_hex: Vec<String>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fortune_level_distribution() {
        // スコア分布のテスト
        let levels: Vec<FortuneLevel> = (0..100).map(FortuneLevel::from_score).collect();

        let very_good = levels.iter().filter(|l| matches!(l, FortuneLevel::VeryGood)).count();
        let good = levels.iter().filter(|l| matches!(l, FortuneLevel::Good)).count();
        let fair = levels.iter().filter(|l| matches!(l, FortuneLevel::Fair)).count();
        let bad = levels.iter().filter(|l| matches!(l, FortuneLevel::Bad)).count();
        let very_bad = levels.iter().filter(|l| matches!(l, FortuneLevel::VeryBad)).count();

        let result = (very_good, good, fair, bad, very_bad);
        let expected = (15, 20, 25, 25, 15); // 15%, 20%, 25%, 25%, 15%
        assert_eq!(result, expected);
    }

    #[test]
    fn test_fortune_level_as_str() {
        let result = vec![
            FortuneLevel::VeryGood.as_str(),
            FortuneLevel::Good.as_str(),
            FortuneLevel::Fair.as_str(),
            FortuneLevel::Bad.as_str(),
            FortuneLevel::VeryBad.as_str(),
        ];
        let expected = vec!["大吉", "中吉", "吉", "凶", "大凶"];
        assert_eq!(result, expected);
    }
}

