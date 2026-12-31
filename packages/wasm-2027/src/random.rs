/// UUID から決まる乱数列。同じ UUID なら、いつも同じ順に同じ値を返す。
pub struct UuidRandom {
    state: u64,
}

impl UuidRandom {
    /// UUID の16バイトを FNV-1a でまとめ、64ビットの種にする。
    #[must_use]
    pub fn new(uuid_bytes: &[u8; 16]) -> Self {
        let state = uuid_bytes
            .iter()
            .fold(0xcbf2_9ce4_8422_2325_u64, |hash, byte| {
                (hash ^ u64::from(*byte)).wrapping_mul(0x0000_0100_0000_01b3)
            });
        Self { state }
    }

    /// 次の値を SplitMix64 で取り出す。
    const fn next(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    /// 0 以上 `bound` 未満の値を取り出す。
    ///
    /// `usize` の幅は WASM（32ビット）と手元（64ビット）で違うので、余りは u64 で取る。
    pub fn below(&mut self, bound: usize) -> usize {
        usize::try_from(self.next() % bound as u64).unwrap_or(0)
    }
}
