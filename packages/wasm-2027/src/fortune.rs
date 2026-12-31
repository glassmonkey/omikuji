use crate::level::{Level, RATES, Rate};
use crate::messages::messages;
use crate::random::UuidRandom;
use serde::Serialize;
use uuid::Uuid;

/// 1枚のおみくじに載せる運勢の数。
const CATEGORIES_PER_SLIP: usize = 8;

/// 種類ごとの運勢。
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct CategoryFortune {
    pub name: String,
    pub icon: String,
    pub level: Level,
    pub message: String,
}

/// おみくじの結果。
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Fortune {
    pub overall_level: Level,
    pub overall_message: String,
    pub categories: Vec<CategoryFortune>,
    /// 総合運の割合（良い順）
    pub rates: [Rate; 6],
}

/// UUID からおみくじの結果を決める。
///
/// 乱数を取り出す順を変えると、シェア済みの URL の結果も変わる。
///
/// # Errors
///
/// UUID の形が正しくないとき。
pub fn draw(uuid: &str) -> Result<Fortune, uuid::Error> {
    let uuid = Uuid::parse_str(uuid)?;
    let mut random = UuidRandom::new(uuid.as_bytes());
    let messages = messages();

    let number = u32::try_from(random.below(100)).unwrap_or(0) + 1;
    let overall_level = Level::from_number(number);
    let overall_message = pick(&mut random, &messages.overall[&overall_level]);

    let categories = choose_categories(&mut random, messages.categories.len())
        .into_iter()
        .map(|index| {
            let category = &messages.categories[index];
            let level = match random.below(4) {
                0 => overall_level.better(),
                1 => overall_level.worse(),
                // 超吉は総合運だけの段なので、種類ごとの運勢はすべて大吉になる
                _ if overall_level == Level::Legendary => Level::VeryGood,
                _ => overall_level,
            };
            CategoryFortune {
                name: category.name.clone(),
                icon: category.icon.clone(),
                level,
                message: pick(&mut random, &category.levels[&level]),
            }
        })
        .collect();

    Ok(Fortune {
        overall_level,
        overall_message,
        categories,
        rates: RATES,
    })
}

fn pick(random: &mut UuidRandom, candidates: &[String]) -> String {
    candidates[random.below(candidates.len())].clone()
}

/// 載せる運勢を重複なく選び、`data/messages.yml` の並び順で返す。
fn choose_categories(random: &mut UuidRandom, total: usize) -> Vec<usize> {
    let mut indexes: Vec<usize> = (0..total).collect();
    for position in 0..CATEGORIES_PER_SLIP {
        let other = position + random.below(total - position);
        indexes.swap(position, other);
    }
    indexes.truncate(CATEGORIES_PER_SLIP);
    indexes.sort_unstable();
    indexes
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashMap, HashSet};

    /// 連番から作る、検証用の UUID。
    fn uuids(count: u128) -> impl Iterator<Item = String> {
        (0..count).map(|n| Uuid::from_u128(n).to_string())
    }

    #[test]
    fn same_uuid_always_gives_the_same_fortune() {
        let uuid = "550e8400-e29b-41d4-a716-446655440000";

        assert_eq!(draw(uuid), draw(uuid));
        assert_eq!(draw(uuid), draw(&uuid.to_uppercase()));
    }

    #[test]
    fn invalid_uuid_is_an_error() {
        for uuid in ["", "hoge", "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"] {
            assert!(draw(uuid).is_err(), "{uuid}");
        }
    }

    #[test]
    fn overall_levels_appear_at_the_published_rates() {
        let mut counts: HashMap<Level, u32> = HashMap::new();
        for uuid in uuids(100_000) {
            *counts
                .entry(draw(&uuid).unwrap().overall_level)
                .or_default() += 1;
        }

        for rate in RATES {
            let expected = rate.percent * 1_000;
            let got = counts[&rate.level];
            // 10万回での標準偏差は最大で約151回なので、±800回なら偶然では外れない
            assert!(
                got.abs_diff(expected) < 800,
                "{:?}: {got} / {expected}",
                rate.level
            );
        }
    }

    #[test]
    fn every_slip_has_8_distinct_categories_within_one_step_of_overall() {
        for uuid in uuids(2_000) {
            let fortune = draw(&uuid).unwrap();
            let names: HashSet<&str> = fortune.categories.iter().map(|c| c.name.as_str()).collect();
            let overall = fortune.overall_level;
            let near = [overall.better(), overall, overall.worse()];

            assert_eq!(names.len(), 8, "{uuid}");
            assert!(
                fortune.categories.iter().all(|c| near.contains(&c.level)),
                "{uuid}"
            );
        }
    }

    #[test]
    fn legendary_slip_has_only_very_good_categories() {
        let legendary: Vec<Fortune> = uuids(2_000)
            .map(|uuid| draw(&uuid).unwrap())
            .filter(|fortune| fortune.overall_level == Level::Legendary)
            .collect();

        assert!(!legendary.is_empty());
        assert!(
            legendary
                .iter()
                .flat_map(|fortune| &fortune.categories)
                .all(|category| category.level == Level::VeryGood)
        );
    }

    #[test]
    fn different_uuids_give_different_slips() {
        let slips: HashSet<String> = uuids(10_000)
            .map(|uuid| format!("{:?}", draw(&uuid).unwrap()))
            .collect();

        assert_eq!(slips.len(), 10_000);
    }
}
