import { FormattingOptions as IJsonHandlerFormattingOptions, JSONPath as IJSONPath, ParseError, ParseError as IParseError, ParseOptions } from 'jsonc-parser';

/**
 * JSON 處理器選項
 *
 * 用於配置 JsonHandler 的行為
 */
export interface IJsonHandlerOptions extends IJsonHandlerParseOptions {
	/**
	 * 是否允許註解
	 * @default true
	 */
	allowComments?: boolean;
	/**
	 * 是否允許尾隨逗號
	 * @default true
	 */
	allowTrailingComma?: boolean;
	/** 自訂格式化選項 */
	formattingOptions?: IJsonHandlerFormattingOptions;
	/** 暫存區 - 存放未提交的修改 */
	staging?: IStagingInput;
}
/**
 * 控制 JSON 解析時的行為
 */
export interface IJsonHandlerParseOptions extends ParseOptions {
	disallowComments?: boolean;
	allowTrailingComma?: boolean;
	allowEmptyContent?: boolean;
}
export type ISegJSONPathString = (string & {});
export type IStagingIterableEntry = readonly [
	ISegJSONPathString,
	any
];
export interface IStagingEntryNormalizedObject {
	key: ISegJSONPathString;
	value: any;
	path: IJSONPath;
}
export type IStagingMap = Map<ISegJSONPathString, any>;
export type IStagingRecord = Record<ISegJSONPathString, any>;
export type IStagingIterable = Iterable<IStagingIterableEntry>;
export type IStagingInput<TJsonData = IJsonData> = IStagingMap | IStagingIterable | JsonHandler<TJsonData>;
export type IJsonData = any;
export interface INewStagingMapOptions {
	throwIfUndefined?: boolean;
	verfiyEntry?: boolean;
}
/**
 * Detect formatting options from JSON text
 *
 * This function scans the first N lines of JSON text to automatically detect
 * the indentation type (spaces or tab) and indentation width (2 or 4 spaces)
 *
 * @param text - JSON 文字
 * @returns 格式化選項
 */
export declare function detectFormat(text: string): IJsonHandlerFormattingOptions;
/**
 * JSON 處理錯誤
 *
 * 當 JSON 解析失敗或發生其他處理錯誤時拋出此異常
 */
export declare class JsonHandlerError extends Error {
	readonly errors: IParseError[];
	readonly originalText: string;
	constructor(message: string, errors: IParseError[], originalText: string);
	/**
	 * 取得錯誤的詳細描述
	 *
	 * @returns 錯誤描述陣列，每個元素包含行號、錯誤碼和位置資訊
	 */
	getErrorDetails(): string[];
}
/**
 * 將解析錯誤轉換為日誌訊息
 *
 * @param parseErrors - 解析錯誤陣列
 * @returns 日誌訊息陣列
 */
export declare function _handleJsonHandlerParseErrorsToLogs(parseErrors: IParseError[]): string[];
/**
 * 列印日誌訊息
 *
 * @param logs - 日誌訊息陣列
 * @param fnOrType - 日誌函式或 console 方法名稱 (預設: 'log')
 */
export declare function _printLogs(logs: any[], fnOrType?: keyof typeof console | typeof console.log): void;
/**
 * 處理解析選項的核心邏輯
 *
 * 將 IJsonHandlerOptions 轉換為 IJsonHandlerParseOptions
 * @param options - JSON 處理器選項
 * @returns 解析選項
 */
export declare function _handleJsonHandlerParseOptionsCore(options?: IJsonHandlerOptions): IJsonHandlerParseOptions;
/**
 * 處理格式化選項的核心邏輯
 *
 * 自動偵測 JSON 格式，並與使用者提供的選項合併
 *
 * @param text - JSON 文字
 * @param formattingOptions - 使用者提供的格式化選項
 * @returns 合併後的格式化選項
 */
export declare function _handleJsonHandlerFormattingOptionsCore(text: string, formattingOptions?: IJsonHandlerFormattingOptions): IJsonHandlerFormattingOptions;
/**
 * 將 JSON 路徑轉換為鍵值字串
 *
 * @param path - JSON 路徑 (例如: ['a', 'b'] 或 ['editor', 'tabSize'])
 * @returns 鍵值字串 (JSON 格式)
 * @throws TypeError 如果 path 不是陣列
 */
export declare function _pathToKey(path: IJSONPath): string;
/**
 * 將鍵值字串轉換為 JSON 路徑
 *
 * @param key - 鍵值字串 (JSON 格式)
 * @returns JSON 路徑陣列
 */
export declare function _keyToPath(key: string): IJSONPath;
export declare function assertStagingEntry(entry: IStagingEntryNormalizedObject): asserts entry is IStagingEntryNormalizedObject;
/**
 * 遍歷暫存區的產生器函式
 *
 * @param staging - 暫存區 Map
 * @yield { key, value, path } - 每次迭代回傳鍵、值和路徑
 */
export declare function _eachStaging(staging: IStagingMap | IStagingIterable, opts?: INewStagingMapOptions): Generator<IStagingEntryNormalizedObject, void, unknown>;
export declare function newStagingMap(staging: IStagingInput, opts?: INewStagingMapOptions): IStagingMap;
/**
 * JSON 處理器
 *
 * 功能說明:
 * - 分析: parse 與 detectFormat - 解析 JSON 並偵測格式
 * - 寫入: set 將修改存入暫存區 (staging)
 * - 讀取: get 先讀取暫存區，若不存在則讀取解析後的物件
 * - 刪除: delete 從暫存區刪除或標記為 undefined
 * - 字串化: stringify 將暫存修改應用到原始 JSON 字串，然後套用 format + applyEdits
 * - 錯誤處理: 發生錯誤時記錄並提供詳細資訊
 *
 * 設計模式:
 * - 使用 Staging Area 模式: 修改先存入暫存區，直到呼叫 stringify 才實際應用
 * - 支援原地修改: 可在呼叫 stringify 前多次 set/delete
 *
 * @example
 * ```ts
 * const handler = new JsonHandler('{"a": 1}');
 * handler.set(['b'], 2);
 * console.log(handler.get(['a'])); // 1
 * console.log(handler.get(['b'])); // 2
 * console.log(handler.stringify()); // '{"a": 1, "b": 2}'
 * ```
 */
export declare class JsonHandler<TJsonData = IJsonData> {
	/** 原始 JSON 文字 */
	protected sourceText: string;
	/** 解析後的 JSON 物件 (包含暫存區的修改) */
	protected parsedData: any;
	/** 暫存區 - 存放未提交的修改 */
	protected staging: IStagingMap;
	/** 解析錯誤陣列 */
	protected parseErrors: IParseError[];
	/** 格式化選項 */
	protected formattingOptions: IJsonHandlerFormattingOptions;
	/** 解析選項 */
	protected parseOptions: IJsonHandlerParseOptions;
	/**
	 * 建立一個 JsonHandler 實例
	 *
	 * @param text - JSON 文字 (可包含註解或尾隨逗號)
	 * @param options - 選項
	 * @throws JsonHandlerError 如果解析失敗且有嚴重錯誤
	 */
	constructor(text: string, options?: IJsonHandlerOptions);
	/**
	 * 重置為原始狀態
	 *
	 * 清空暫存區，並重新解析原始 JSON 文字
	 */
	reset(): void;
	/**
	 * 取得解析後的資料
	 *
	 * @param raw - 若為 true，清除錯誤並重新解析
	 * @returns 解析後的 JSON 物件
	 */
	getParsedData(raw?: boolean): TJsonData;
	/**
	 * 從解析後的物件中取得指定路徑的值 (不含暫存區)
	 *
	 * @param path - JSON 路徑
	 * @returns 路徑對應的值，若不存在則返回 undefined
	 */
	protected getValueFromParsed(path: IJSONPath): any;
	/**
	 * 讀取指定路徑的值
	 *
	 * 優先順序 (Priority):
	 * 1. 暫存區 (staging) 中的值 - 先檢查此處
	 * 2. 解析後物件中的值 - 若暫存區沒有則讀取此處
	 *
	 * @param path - JSON 路徑 (例如: ['a'] 或 ['user', 'name'])
	 * @returns 路徑對應的值，若不存在則返回 undefined
	 */
	get<T = any>(path: IJSONPath): T;
	/**
	 * 設定指定路徑的值 (存入暫存區)
	 *
	 * 設定的值會存入暫存區，直到呼叫 stringify 才會應用到原始 JSON
	 * @param path - JSON 路徑
	 * @param value - 要設定的值
	 */
	set<T = any>(path: IJSONPath, value: T): void;
	/**
	 * 刪除指定路徑的值
	 *
	 * 從暫存區刪除，若原始資料中存在則設為 undefined (stringify 時會移除)
	 * @param path - JSON 路徑
	 * @returns 是否成功刪除
	 */
	delete(path: IJSONPath): boolean;
	/**
	 * 檢查指定路徑是否存在
	 *
	 * 優先檢查暫存區，再檢查解析後的物件
	 * @param path - JSON 路徑
	 * @returns 是否存在 (值為 undefined 也視為不存在)
	 */
	has(path: IJSONPath): boolean;
	/**
	 * 覆蓋暫存區 — 清除現有暫存並替換為新的修改
	 *
	 * @param staging - 新的暫存區來源 (JsonHandler 或 Map)
	 * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
	 */
	overwriteStaged(staging: IStagingInput): this;
	/**
	 * 套用暫存區 — 將外部修改合併至現有暫存區
	 *
	 * 與 overwriteStaged 不同，此方法保留現有暫存區的修改
	 *
	 * @param staging - 外部暫存區來源 (JsonHandler 或 Map)
	 * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
	 */
	applyStaged(staging: IStagingInput): this;
	/**
	 * 取得所有暫存區的修改 (deep copy)
	 *
	 * @returns 新的 Map 包含所有暫存區的鍵值對
	 */
	getStagedChanges(): IStagingMap;
	/**
	 * 檢查暫存區是否有變更
	 *
	 * @returns 暫存區的大小（0 表示無變更）
	 */
	isStagedChanged(): number;
	/**
	 * 清空暫存區
	 *
	 * 清空後，get 將只回傳解析後物件中的值
	 */
	clearStaging(): void;
	/**
	 * 取得格式化選項 (copy)
	 *
	 * @returns 格式化選項物件的拷貝
	 */
	getFormattingOptions(): IJsonHandlerFormattingOptions;
	/**
	 * 設定格式化選項
	 *
	 * @param options - 部分格式化選項 (會與現有選項合併)
	 */
	setFormattingOptions(options: Partial<IJsonHandlerFormattingOptions>): void;
	/**
	 * 取得解析錯誤
	 *
	 * @returns 解析錯誤陣列的拷貝
	 */
	getErrors(): IParseError[];
	/**
	 * 檢查是否有解析錯誤
	 *
	 * @returns 是否有錯誤
	 */
	hasErrors(): boolean;
	/**
	 * 取得解析後的完整物件 (包含暫存修改)
	 *
	 * 將解析後的資料與暫存區的修改合併後回傳
	 * @returns 合併後的完整 JSON 物件
	 */
	valueOf(): TJsonData;
	/**
	 * 字串化 - 將暫存修改應用到原始 JSON 字串
	 *
	 * 流程:
	 * 1. 使用 modify 將暫存區的修改應用到原始字串
	 * 2. 使用 format 格式化結果
	 * 3. 使用 applyEdits 應用所有編輯
	 *
	 * @returns 修改並格式化後的 JSON 字串
	 */
	stringify(): string;
	/**
	 * 取得原始 JSON 文字
	 *
	 * @returns 原始輸入的 JSON 字串 (未經過任何修改)
	 */
	getSourceText(): string;
	asType<T = TJsonData>(): JsonHandler<T>;
}
export declare function newJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions): JsonHandler<TJsonData>;
export declare function parseJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions, errors?: ParseError[]): TJsonData;

export {
	newJSONC as default,
};

export {};
