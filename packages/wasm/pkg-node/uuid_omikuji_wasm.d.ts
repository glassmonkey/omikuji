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
