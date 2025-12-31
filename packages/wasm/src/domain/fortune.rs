use super::messages::{get_category_patterns, CategoryPattern};
use super::models::{CategoryMessage, FortuneLevel, FortuneResult};
use uuid::Uuid;

/// UUIDのバイト列から運勢スコアを計算
#[must_use]
pub fn calculate_fortune_score(bytes: &[u8]) -> u32 {
    let mut sum: u32 = 0;
    for byte in bytes {
        sum = sum.wrapping_add(u32::from(*byte));
    }
    sum
}

/// UUIDのバイト列からカテゴリメッセージを決定論的に選択
#[must_use]
pub fn select_message(uuid_bytes: &[u8], category_index: usize, pattern: &CategoryPattern) -> String {
    let byte_value = u32::from(uuid_bytes[category_index % uuid_bytes.len()]);
    let messages_len = u32::try_from(pattern.messages.len()).unwrap_or(u32::MAX);
    let index_u32 = byte_value % messages_len;
    let index = usize::try_from(index_u32).unwrap_or(0);
    pattern.messages[index].clone()
}

/// UUIDから運勢結果を計算
///
/// # Errors
///
/// UUID文字列が無効な場合、エラーを返します
pub fn calculate_fortune(uuid_str: &str) -> Result<FortuneResult, String> {
    let uuid = Uuid::parse_str(uuid_str).map_err(|e| format!("Invalid UUID: {e}"))?;

    let bytes = uuid.as_bytes();

    // 総合スコアと運勢レベルを計算
    let overall_score = calculate_fortune_score(bytes);
    let level = FortuneLevel::from_score(overall_score);

    // カテゴリメッセージパターンを取得
    let patterns = get_category_patterns(&level);

    // 各カテゴリのメッセージを決定論的に選択
    let categories: Vec<CategoryMessage> = patterns
        .iter()
        .enumerate()
        .map(|(index, pattern)| CategoryMessage {
            name: pattern.name.clone(),
            message: select_message(bytes, index, pattern),
            icon: pattern.icon.clone(),
        })
        .collect();

    Ok(FortuneResult {
        categories,
        overall_level: level.as_str().to_string(),
        overall_score,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fortune_score_calculation() {
        let bytes = &[1, 2, 3, 4, 5];
        let score = calculate_fortune_score(bytes);
        assert_eq!(score, 15);
    }

    #[test]
    fn test_fortune_score_wrapping() {
        // オーバーフローのテスト
        let bytes = &[255; 20]; // 大きな値
        let score = calculate_fortune_score(bytes);
        assert!(score > 0); // wrapping_addにより正常に計算される
    }

    #[test]
    fn test_calculate_fortune_valid_uuid() {
        let uuid_str = "550e8400-e29b-41d4-a716-446655440000";
        let result = calculate_fortune(uuid_str);
        assert!(result.is_ok());

        let fortune = result.unwrap();
        let result_tuple = (
            fortune.overall_level.is_empty(),
            fortune.overall_score > 0,
            fortune.categories.len()
        );
        let expected = (false, true, 8);
        assert_eq!(result_tuple, expected);
    }

    #[test]
    fn test_calculate_fortune_invalid_uuid() {
        let invalid_uuid = "invalid-uuid";
        let result = calculate_fortune(invalid_uuid);
        assert!(result.is_err());
    }

    #[test]
    fn test_calculate_fortune_deterministic() {
        // 同じUUIDは常に同じ結果を返す
        let uuid_str = "550e8400-e29b-41d4-a716-446655440000";
        let result1 = calculate_fortune(uuid_str).unwrap();
        let result2 = calculate_fortune(uuid_str).unwrap();

        assert_eq!(result1, result2);
    }

    #[test]
    fn test_calculate_fortune_specific_result() {
        // 特定のUUIDに対する期待される結果をテスト
        let uuid_str = "550e8400-e29b-41d4-a716-446655440000";
        let result = calculate_fortune(uuid_str).unwrap();

        // 期待される結果を構築
        let expected = FortuneResult {
            categories: vec![
                CategoryMessage {
                    name: "恋愛運".to_string(),
                    message: "告白には最高のタイミング".to_string(),
                    icon: "💕".to_string(),
                },
                CategoryMessage {
                    name: "金運".to_string(),
                    message: "お金の流れが良好です".to_string(),
                    icon: "💰".to_string(),
                },
                CategoryMessage {
                    name: "仕事運".to_string(),
                    message: "大きな成果が期待できます".to_string(),
                    icon: "💼".to_string(),
                },
                CategoryMessage {
                    name: "健康運".to_string(),
                    message: "体調絶好調！".to_string(),
                    icon: "🏥".to_string(),
                },
                CategoryMessage {
                    name: "対人運".to_string(),
                    message: "協力者が現れる予感".to_string(),
                    icon: "👥".to_string(),
                },
                CategoryMessage {
                    name: "学業運".to_string(),
                    message: "学習効率が最高潮".to_string(),
                    icon: "📚".to_string(),
                },
                CategoryMessage {
                    name: "勝負運".to_string(),
                    message: "幸運の女神が味方".to_string(),
                    icon: "🎲".to_string(),
                },
                CategoryMessage {
                    name: "ガチャ運".to_string(),
                    message: "物欲センサー無効化".to_string(),
                    icon: "🎰".to_string(),
                },
            ],
            overall_level: "大吉".to_string(),
            overall_score: 1401,
        };

        assert_eq!(result, expected);
    }

    #[test]
    fn test_calculate_fortune_specific_result_good() {
        // 中吉のテストケース
        let uuid_str = "abcdef01-2345-6789-abcd-ef0123456789";
        let result = calculate_fortune(uuid_str).unwrap();

        let expected = FortuneResult {
            categories: vec![
                CategoryMessage {
                    name: "恋愛運".to_string(),
                    message: "穏やかな時間を過ごせそう".to_string(),
                    icon: "💕".to_string(),
                },
                CategoryMessage {
                    name: "金運".to_string(),
                    message: "堅実な金運".to_string(),
                    icon: "💰".to_string(),
                },
                CategoryMessage {
                    name: "仕事運".to_string(),
                    message: "順調に進展".to_string(),
                    icon: "💼".to_string(),
                },
                CategoryMessage {
                    name: "健康運".to_string(),
                    message: "規則正しい生活を心がけて".to_string(),
                    icon: "🏥".to_string(),
                },
                CategoryMessage {
                    name: "対人運".to_string(),
                    message: "思いやりが伝わります".to_string(),
                    icon: "👥".to_string(),
                },
                CategoryMessage {
                    name: "学業運".to_string(),
                    message: "復習に適した日".to_string(),
                    icon: "📚".to_string(),
                },
                CategoryMessage {
                    name: "勝負運".to_string(),
                    message: "無理はせず安全策で".to_string(),
                    icon: "🎲".to_string(),
                },
                CategoryMessage {
                    name: "ガチャ運".to_string(),
                    message: "石は温存も一案".to_string(),
                    icon: "🎰".to_string(),
                },
            ],
            overall_level: "中吉".to_string(),
            overall_score: 1920,
        };

        assert_eq!(result, expected);
    }

    #[test]
    fn test_calculate_fortune_specific_result_fair() {
        // 吉のテストケース
        let uuid_str = "22222222-2222-2222-2222-222222222222";
        let result = calculate_fortune(uuid_str).unwrap();

        let expected = FortuneResult {
            categories: vec![
                CategoryMessage {
                    name: "恋愛運".to_string(),
                    message: "焦らずゆっくりと".to_string(),
                    icon: "💕".to_string(),
                },
                CategoryMessage {
                    name: "金運".to_string(),
                    message: "計画的な支出を".to_string(),
                    icon: "💰".to_string(),
                },
                CategoryMessage {
                    name: "仕事運".to_string(),
                    message: "ルーティンワークを大切に".to_string(),
                    icon: "💼".to_string(),
                },
                CategoryMessage {
                    name: "健康運".to_string(),
                    message: "バランスの取れた生活を".to_string(),
                    icon: "🏥".to_string(),
                },
                CategoryMessage {
                    name: "対人運".to_string(),
                    message: "聞き役に徹すると良し".to_string(),
                    icon: "👥".to_string(),
                },
                CategoryMessage {
                    name: "学業運".to_string(),
                    message: "焦らず理解を深めて".to_string(),
                    icon: "📚".to_string(),
                },
                CategoryMessage {
                    name: "勝負運".to_string(),
                    message: "堅実な選択を".to_string(),
                    icon: "🎲".to_string(),
                },
                CategoryMessage {
                    name: "ガチャ運".to_string(),
                    message: "期待値通り".to_string(),
                    icon: "🎰".to_string(),
                },
            ],
            overall_level: "吉".to_string(),
            overall_score: 544,
        };

        assert_eq!(result, expected);
    }

    #[test]
    fn test_calculate_fortune_specific_result_bad() {
        // 凶のテストケース
        let uuid_str = "ffffffff-ffff-ffff-ffff-ffffffffffff";
        let result = calculate_fortune(uuid_str).unwrap();

        let expected = FortuneResult {
            categories: vec![
                CategoryMessage {
                    name: "恋愛運".to_string(),
                    message: "相手の立場を考えて".to_string(),
                    icon: "💕".to_string(),
                },
                CategoryMessage {
                    name: "金運".to_string(),
                    message: "無駄遣いに要注意".to_string(),
                    icon: "💰".to_string(),
                },
                CategoryMessage {
                    name: "仕事運".to_string(),
                    message: "慎重な行動を心がけて".to_string(),
                    icon: "💼".to_string(),
                },
                CategoryMessage {
                    name: "健康運".to_string(),
                    message: "無理は禁物です".to_string(),
                    icon: "🏥".to_string(),
                },
                CategoryMessage {
                    name: "対人運".to_string(),
                    message: "発言に注意しましょう".to_string(),
                    icon: "👥".to_string(),
                },
                CategoryMessage {
                    name: "学業運".to_string(),
                    message: "集中力が散漫かも".to_string(),
                    icon: "📚".to_string(),
                },
                CategoryMessage {
                    name: "勝負運".to_string(),
                    message: "勝負は控えめに".to_string(),
                    icon: "🎲".to_string(),
                },
                CategoryMessage {
                    name: "ガチャ運".to_string(),
                    message: "爆死注意".to_string(),
                    icon: "🎰".to_string(),
                },
            ],
            overall_level: "凶".to_string(),
            overall_score: 4080,
        };

        assert_eq!(result, expected);
    }

    #[test]
    fn test_calculate_fortune_specific_result_very_bad() {
        // 大凶のテストケース
        let uuid_str = "deadbeef-dead-beef-dead-beefdeadbeef";
        let result = calculate_fortune(uuid_str).unwrap();

        let expected = FortuneResult {
            categories: vec![
                CategoryMessage {
                    name: "恋愛運".to_string(),
                    message: "冷静になる時間も必要".to_string(),
                    icon: "💕".to_string(),
                },
                CategoryMessage {
                    name: "金運".to_string(),
                    message: "節約デー到来".to_string(),
                    icon: "💰".to_string(),
                },
                CategoryMessage {
                    name: "仕事運".to_string(),
                    message: "新しいことは避けて".to_string(),
                    icon: "💼".to_string(),
                },
                CategoryMessage {
                    name: "健康運".to_string(),
                    message: "健康第一で".to_string(),
                    icon: "🏥".to_string(),
                },
                CategoryMessage {
                    name: "対人運".to_string(),
                    message: "必要最小限の会話で".to_string(),
                    icon: "👥".to_string(),
                },
                CategoryMessage {
                    name: "学業運".to_string(),
                    message: "焦らずじっくりと".to_string(),
                    icon: "📚".to_string(),
                },
                CategoryMessage {
                    name: "勝負運".to_string(),
                    message: "運は味方しない日".to_string(),
                    icon: "🎲".to_string(),
                },
                CategoryMessage {
                    name: "ガチャ運".to_string(),
                    message: "爆死確定日".to_string(),
                    icon: "🎰".to_string(),
                },
            ],
            overall_level: "大凶".to_string(),
            overall_score: 3296,
        };

        assert_eq!(result, expected);
    }

    #[test]
    fn test_fortune_distribution() {
        // 多数のランダムなUUIDで運勢の分布を確認
        use std::collections::HashMap;

        let mut counts: HashMap<String, usize> = HashMap::new();
        let test_count = 10000;

        for _ in 0..test_count {
            let uuid = Uuid::new_v4();
            let fortune = calculate_fortune(&uuid.to_string()).unwrap();
            *counts.entry(fortune.overall_level).or_insert(0) += 1;
        }

        // 期待値（±3%の許容範囲）
        let expectations = [
            ("大吉", 15.0, 12.0, 18.0),
            ("中吉", 20.0, 17.0, 23.0),
            ("吉", 25.0, 22.0, 28.0),
            ("凶", 25.0, 22.0, 28.0),
            ("大凶", 15.0, 12.0, 18.0),
        ];

        for (level, expected, min, max) in &expectations {
            let count = counts.get(*level).unwrap_or(&0);
            
            // 統計計算のためのf64変換
            // usizeからf64への変換は理論的に精度損失の可能性があるが、
            // テストカウント（10000程度）では実用上問題なし
            // f64の仮数部は52ビットなので、2^52 (約4.5e15) まで正確に表現可能
            #[allow(clippy::cast_precision_loss)]
            let count_f64 = *count as f64;
            let percentage = (count_f64 / f64::from(test_count)) * 100.0;

            println!(
                "{level}: {count} 回 ({percentage:.2}%, 期待値 {expected:.0}%)"
            );

            assert!(
                percentage >= *min && percentage <= *max,
                "{level} の出現率が範囲外です: {percentage:.2}% (期待値: {expected:.0}%, 許容範囲: {min:.0}%-{max:.0}%)"
            );
        }
    }
}

