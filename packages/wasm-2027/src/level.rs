use serde::{Deserialize, Serialize};

/// 運勢の段。並びは良い順。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Level {
    /// 総合運だけに出る、特別な段。
    #[serde(rename = "超吉")]
    Legendary,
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

/// 総合運の割合。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct Rate {
    pub level: Level,
    pub percent: u32,
}

/// 総合運の割合（良い順、合計100）。1〜100の数からの判定も画面の表示も、この表だけを使う。
pub const RATES: [Rate; 6] = [
    Rate {
        level: Level::Legendary,
        percent: 1,
    },
    Rate {
        level: Level::VeryGood,
        percent: 19,
    },
    Rate {
        level: Level::Good,
        percent: 25,
    },
    Rate {
        level: Level::Fair,
        percent: 35,
    },
    Rate {
        level: Level::Bad,
        percent: 15,
    },
    Rate {
        level: Level::VeryBad,
        percent: 5,
    },
];

impl Level {
    /// 1〜100の数から総合運を決める。
    #[must_use]
    pub fn from_number(number: u32) -> Self {
        let mut upper = 0;
        for rate in RATES {
            upper += rate.percent;
            if number <= upper {
                return rate.level;
            }
        }
        Self::VeryBad
    }

    /// 1段良い段。種類ごとの運勢に使うので、大吉を上限にする。
    #[must_use]
    pub const fn better(self) -> Self {
        match self {
            Self::Legendary | Self::VeryGood | Self::Good => Self::VeryGood,
            Self::Fair => Self::Good,
            Self::Bad => Self::Fair,
            Self::VeryBad => Self::Bad,
        }
    }

    /// 1段悪い段。大凶はそのまま。超吉の1段下は大吉。
    #[must_use]
    pub const fn worse(self) -> Self {
        match self {
            Self::Legendary => Self::VeryGood,
            Self::VeryGood => Self::Good,
            Self::Good => Self::Fair,
            Self::Fair => Self::Bad,
            Self::Bad | Self::VeryBad => Self::VeryBad,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rates_match_how_many_of_100_numbers_hit_each_level() {
        let got = [
            Level::Legendary,
            Level::VeryGood,
            Level::Good,
            Level::Fair,
            Level::Bad,
            Level::VeryBad,
        ]
        .map(|level| {
            (1..=100)
                .filter(|n| Level::from_number(*n) == level)
                .count()
        });

        assert_eq!(got, [1, 19, 25, 35, 15, 5]);
        assert_eq!(RATES.map(|rate| rate.percent), [1, 19, 25, 35, 15, 5]);
    }

    #[test]
    fn shifting_stays_between_very_good_and_very_bad() {
        let levels = RATES.map(|rate| rate.level);

        assert_eq!(
            levels.map(Level::better),
            [
                Level::VeryGood,
                Level::VeryGood,
                Level::VeryGood,
                Level::Good,
                Level::Fair,
                Level::Bad
            ]
        );
        assert_eq!(
            levels.map(Level::worse),
            [
                Level::VeryGood,
                Level::Good,
                Level::Fair,
                Level::Bad,
                Level::VeryBad,
                Level::VeryBad
            ]
        );
    }
}
