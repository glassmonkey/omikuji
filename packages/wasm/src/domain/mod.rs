pub mod fortune;
pub mod messages;
pub mod models;

// 主要な型を再エクスポート
pub use fortune::calculate_fortune;
pub use models::{FortuneResult, UuidInfo};

