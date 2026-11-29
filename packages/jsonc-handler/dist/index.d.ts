import { FormattingOptions as IJsonHandlerFormattingOptions, JSONPath as IJSONPath, ParseError, ParseError as IParseError, ParseOptions } from 'jsonc-parser';

/**
 * JSON 處理器選項
 *
 * 用於配置 JsonHandler 的行為
 */
export interface IJsonHandlerOptions extends IJsonHandlerParseOptions, IJsonHandlerInstanceOptions {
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
	/** 實例選項 */
	instanceOptions?: IJsonHandlerInstanceOptions;
}
/**
 * JsonHandler 實例行為選項
 */
export interface IJsonHandlerInstanceOptions {
	/** 是否輸出解析錯誤等執行資訊 (Verbose Logging) */
	verbose?: boolean;
}
/**
 * 控制 JSON 解析時的行為
 */
export interface IJsonHandlerParseOptions extends ParseOptions {
	/** 是否禁止 JSON 註解 (Comments) */
	disallowComments?: boolean;
	/** 是否允許尾隨逗號 (Trailing Comma) */
	allowTrailingComma?: boolean;
	/** 是否允許空白內容 */
	allowEmptyContent?: boolean;
}
/**
 * JSON 路徑的單一段名：僅接受字串型別的鍵
 */
export type ISegJSONPathString = (string & {});
/** 暫存區可疊代輸入的鍵值對：[鍵, 值] 元組 */
export type IStagingIterableEntry = readonly [
	ISegJSONPathString,
	any
];
/**
 * 暫存區條目的標準化結構
 */
export interface IStagingEntryNormalizedObject {
	/** 條目鍵值字串 (JSON 格式) */
	key: ISegJSONPathString;
	/** 要寫入的值 */
	value: any;
	/** 條目對應的 JSON 路徑 */
	path: IJSONPath;
}
/** 暫存區 Map：鍵為 JSON 格式字串，值為待寫入資料 */
export type IStagingMap = Map<ISegJSONPathString, any>;
/** 暫存區的 Record 表示形式 */
export type IStagingRecord = Record<ISegJSONPathString, any>;
/** 任何可迭代的暫存區鍵值對來源 */
export type IStagingIterable = Iterable<IStagingIterableEntry>;
/** 暫存區輸入來源：Map、可迭代鍵值對或另一個 JsonHandler 實例 */
export type IStagingInput<TJsonData = IJsonData> = IStagingMap | IStagingIterable | JsonHandler<TJsonData>;
/** JSON 資料的通用型別（不約束具體結構） */
export type IJsonData = any;
/**
 * 建立暫存區 Map 的選項
 */
export interface INewStagingMapOptions {
	/** 輸入為 undefined 時是否拋出 TypeError */
	throwIfUndefined?: boolean;
	/** 是否驗證每個條目的 key / path 格式 */
	verfiyEntry?: boolean;
}
/**
 * 偵測 JSON 文字的格式化選項 (Detect Formatting Options)
 *
 * 掃描文字開頭的數行，自動判斷縮排 (Indentation) 的類型（Tab 或空格）與寬度（2 或 4 空格），
 * 無法判斷時沿用預設值
 *
 * @param text - JSON 文字
 * @returns 偵測到的格式化選項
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
 * 將 JSON 路徑轉換為鍵值字串
 *
 * @param path - JSON 路徑 (例如: ['a', 'b'] 或 ['editor', 'tabSize'])
 * @returns 鍵值字串 (JSON 格式)
 * @throws TypeError 當 path 為空或不是陣列時
 */
export declare function _pathToKey(path: IJSONPath): string;
/**
 * 將鍵值字串轉換為 JSON 路徑
 *
 * @param key - 鍵值字串 (JSON 格式)
 * @returns JSON 路徑陣列
 */
export declare function _keyToPath(key: string): IJSONPath;
/**
 * 驗證暫存區條目格式
 *
 * 通過時以 asserts 收窄 entry 型別
 *
 * @param entry - 待驗證的暫存區條目
 * @throws TypeError 當 key 不是字串、或 path 不是陣列時
 */
export declare function assertStagingEntry(entry: IStagingEntryNormalizedObject): asserts entry is IStagingEntryNormalizedObject;
/**
 * 遍歷暫存區的產生器函式
 *
 * @param staging - 暫存區 Map
 * @param opts - 迭代選項，verfiyEntry 為 true 時逐筆驗證條目格式
 * @yield { key, value, path } - 每次迭代回傳鍵、值和路徑
 */
export declare function _eachStaging(staging: IStagingMap | IStagingIterable, opts?: INewStagingMapOptions): Generator<IStagingEntryNormalizedObject, void, unknown>;
/**
 * 建立暫存區 Map
 *
 * 來源可為 Map、可迭代鍵值對或 JsonHandler 實例（取其暫存修改）；
 * 輸入為 undefined 時依選項決定拋錯或回傳空 Map
 *
 * @param staging - 暫存區輸入來源
 * @param opts - 建立選項
 * @returns 新的暫存區 Map
 * @throws TypeError 當輸入不是物件、或輸入為 null / undefined 且指定 throwIfUndefined 時
 */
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
	/** 原始 JSON 文字解析後的物件（不含暫存區的修改） */
	protected parsedData: any;
	/** 暫存區 - 存放未提交的修改 */
	protected staging: IStagingMap;
	/** 解析錯誤陣列 */
	protected parseErrors: IParseError[];
	/** 格式化選項 */
	protected formattingOptions: IJsonHandlerFormattingOptions;
	/** 解析選項 */
	protected parseOptions: IJsonHandlerParseOptions;
	/** 實例選項 */
	protected instanceOptions: IJsonHandlerInstanceOptions;
	/**
	 * 建立一個 JsonHandler 實例
	 *
	 * 解析錯誤不會中斷建立，可經 getErrors() 取得；
	 * verbose 開啟時輸出警告
	 *
	 * @param text - JSON 文字 (可包含註解或尾隨逗號)
	 * @param options - 選項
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
	 * @param refreshErrors - 若為 true，重新解析前清空既有的解析錯誤並重新收集；預設 false 不更新錯誤清單
	 * @returns 解析後的 JSON 物件
	 */
	getParsedData(refreshErrors?: boolean): TJsonData;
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
	 *
	 * @param path - JSON 路徑
	 * @param value - 要設定的值
	 */
	set<T = any>(path: IJSONPath, value: T): void;
	/**
	 * 刪除指定路徑的值
	 *
	 * 從暫存區刪除，若原始資料中存在則設為 undefined (stringify 時會移除)
	 *
	 * @param path - JSON 路徑
	 * @returns 是否成功刪除
	 */
	delete(path: IJSONPath): boolean;
	/**
	 * 檢查指定路徑是否存在
	 *
	 * 優先檢查暫存區，再檢查解析後的物件
	 *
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
	 * @param staging - 外部暫存區來源：IStagingMap | IStagingIterable | JsonHandler
	 * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
	 * @example
	 * ```ts
	 * handler.applyStaged(new Map([['a', 1]])); // IStagingMap
	 * handler.applyStaged([['a', 1]]); // IStagingIterable（[鍵, 值] 元組）
	 * handler.applyStaged(otherHandler); // JsonHandler 實例（取其暫存修改）
	 * ```
	 */
	applyStaged(staging: IStagingInput): this;
	/**
	 * 取得所有暫存區的修改 (新的 Map 複本，值仍為原始參照)
	 *
	 * @returns 新的 Map 包含所有暫存區的鍵值對
	 */
	getStagedChanges(): IStagingMap;
	/**
	 * 檢查暫存區是否有變更
	 *
	 * @returns 暫存區的大小（0 表示無變更；回傳數字而非布林值）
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
	 *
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
	 * 提交暫存區 — 將 stringify() 的結果存回原始文字並清空暫存區
	 *
	 * 提交後 sourceText 更新為最新文字，暫存修改隨之失效，
	 * 後續 get / stringify 讀寫的是已提交的內容
	 *
	 * @returns 提交後的 JsonHandler 實例
	 */
	commit(): this;
	/**
	 * 取得原始 JSON 文字
	 *
	 * @returns 原始輸入的 JSON 字串 (未經過任何修改)
	 */
	getSourceText(): string;
	/**
	 * 以指定的 JSON 資料型別重新詮釋此實例
	 *
	 * @returns 詮釋為 JsonHandler<T> 的自身（不改變執行期資料）
	 */
	asType<T = TJsonData>(): JsonHandler<T>;
}
/**
 * 建立 JsonHandler 實例的便捷函式
 *
 * @param text - JSON 文字（可包含註解或尾隨逗號）
 * @param options - 處理器選項
 * @returns 新的 JsonHandler 實例
 */
export declare function newJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions): JsonHandler<TJsonData>;
/**
 * 直接解析 JSON 文字並回傳資料（不建立 JsonHandler）
 *
 * @param text - JSON 文字
 * @param options - 處理器選項（僅取解析相關設定）
 * @param errors - 用來收集解析錯誤的陣列
 * @returns 解析後的 JSON 資料
 */
export declare function parseJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions, errors?: ParseError[]): TJsonData;

export {
	newJSONC as default,
};

export {};
