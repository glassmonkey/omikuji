/* tslint:disable */
/* eslint-disable */

/**
 * UUIDから運勢を計算します
 *
 * # Errors
 *
 * UUID文字列が無効な場合、またはシリアライズに失敗した場合、エラーを返します
 */
export function calculate_fortune(uuid_str: string): any;

/**
 * UUIDv4を生成します
 */
export function generate_uuid(): string;

/**
 * UUIDの情報を取得します
 *
 * # Errors
 *
 * UUID文字列が無効な場合、またはシリアライズに失敗した場合、エラーを返します
 */
export function get_uuid_info(uuid_str: string): any;

/**
 * WASMモジュールの初期化
 */
export function init(): void;

/**
 * UUID文字列をパースします
 *
 * # Errors
 *
 * UUID文字列が無効な場合、エラーを返します
 */
export function parse_uuid(uuid_str: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly calculate_fortune: (a: number, b: number) => [number, number, number];
  readonly generate_uuid: () => [number, number];
  readonly get_uuid_info: (a: number, b: number) => [number, number, number];
  readonly init: () => void;
  readonly parse_uuid: (a: number, b: number) => [number, number, number, number];
  readonly __wbindgen_malloc: (a: number, b: number) => number;
  readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
  readonly __wbindgen_exn_store: (a: number) => void;
  readonly __externref_table_alloc: () => number;
  readonly __wbindgen_externrefs: WebAssembly.Table;
  readonly __externref_table_dealloc: (a: number) => void;
  readonly __wbindgen_free: (a: number, b: number, c: number) => void;
  readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
* Instantiates the given `module`, which can either be bytes or
* a precompiled `WebAssembly.Module`.
*
* @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
*
* @returns {InitOutput}
*/
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
* If `module_or_path` is {RequestInfo} or {URL}, makes a request and
* for everything else, calls `WebAssembly.instantiate` directly.
*
* @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
*
* @returns {Promise<InitOutput>}
*/
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
