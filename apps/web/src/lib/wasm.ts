// WASM モジュールのラッパー
let wasmModule: any = null;

export async function initWasm() {
  if (wasmModule) {
    return wasmModule;
  }

  try {
    // Dynamic import for WASM module
    const wasm = await import("uuid-omikuji-wasm/pkg");
    wasmModule = wasm;
    return wasm;
  } catch (error) {
    console.error("Failed to load WASM module:", error);
    throw error;
  }
}

export async function generateUuid(): Promise<string> {
  const wasm = await initWasm();
  return wasm.generate_uuid();
}

export async function parseUuid(uuidStr: string): Promise<string> {
  const wasm = await initWasm();
  return wasm.parse_uuid(uuidStr);
}

export interface FortuneResult {
  level: string;
  score: number;
}

export async function calculateFortune(uuidStr: string): Promise<FortuneResult> {
  const wasm = await initWasm();
  return wasm.calculate_fortune(uuidStr);
}

export interface UuidInfo {
  version: number;
  variant: string;
  bytes_hex: string[];
}

export async function getUuidInfo(uuidStr: string): Promise<UuidInfo> {
  const wasm = await initWasm();
  return wasm.get_uuid_info(uuidStr);
}


