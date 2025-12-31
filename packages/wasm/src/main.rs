//! UUID Omikuji CLI
//!
//! コマンドラインからUUIDおみくじを実行するためのCLIツール

use clap::{Parser, Subcommand};
use uuid::Uuid;
use uuid_omikuji_wasm::domain::{calculate_fortune, UuidInfo};

#[derive(Parser)]
#[command(name = "omikuji")]
#[command(author = "glassmonkey")]
#[command(version = "0.1.0")]
#[command(about = "UUIDを使った決定論的なおみくじCLI", long_about = None)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// 新しいUUIDを生成しておみくじを引く
    New,
    /// 指定したUUIDでおみくじを引く
    Fortune {
        /// UUID文字列
        uuid: String,
    },
    /// UUIDの詳細情報を表示
    Info {
        /// UUID文字列
        uuid: String,
    },
}

fn main() {
    let cli = Cli::parse();

    match cli.command {
        Commands::New => {
            let uuid = Uuid::new_v4();
            let uuid_str = uuid.to_string();
            println!("🎴 生成されたUUID: {}", uuid_str);
            println!();
            
            match calculate_fortune(&uuid_str) {
                Ok(result) => print_fortune_result(&result),
                Err(e) => eprintln!("❌ エラー: {}", e),
            }
        }
        Commands::Fortune { uuid } => {
            match calculate_fortune(&uuid) {
                Ok(result) => {
                    println!("🎴 UUID: {}", uuid);
                    println!();
                    print_fortune_result(&result);
                }
                Err(e) => eprintln!("❌ エラー: {}", e),
            }
        }
        Commands::Info { uuid } => {
            match Uuid::parse_str(&uuid) {
                Ok(parsed_uuid) => {
                    let version = parsed_uuid.get_version_num();
                    let variant = format!("{:?}", parsed_uuid.get_variant());
                    let bytes_hex: Vec<String> = parsed_uuid
                        .as_bytes()
                        .iter()
                        .map(|b| format!("{:02x}", b))
                        .collect();

                    let info = UuidInfo {
                        version: u8::try_from(version).unwrap_or(0),
                        variant,
                        bytes_hex,
                    };

                    println!("ℹ️  UUID情報: {}", uuid);
                    println!("  バージョン: {}", info.version);
                    println!("  バリアント: {}", info.variant);
                    println!("  バイト列: {}", info.bytes_hex.join(" "));
                }
                Err(e) => eprintln!("❌ 無効なUUID: {}", e),
            }
        }
    }
}

fn print_fortune_result(result: &uuid_omikuji_wasm::domain::models::FortuneResult) {
    println!("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    println!("   🎊 総合運: {} (スコア: {})", result.overall_level, result.overall_score);
    println!("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    println!();
    
    for category in &result.categories {
        println!("{} {}", category.icon, category.name);
        println!("  {}", category.message);
        println!();
    }
}

