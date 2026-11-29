import {
	applyEdits,
	format,
	parse,
	createScanner,
	SyntaxKind,
	FormattingOptions as IJsonHandlerFormattingOptions,
	modify,
	ParseError as IParseError,
	printParseErrorCode,
	JSONPath as IJSONPath,
	ModificationOptions as IModificationOptions,
	Segment,
	ParseError,
	ParseOptions,
} from 'jsonc-parser';

/**
 * Safety limits - performance protection for format detection
 *
 * @type {number}
 */
const MAX_CHARS = 2000;
const MAX_LINES = 30;

/**
 * Detect formatting options from JSON text
 *
 * This function scans the first N lines of JSON text to automatically detect
 * the indentation type (spaces or tab) and indentation width (2 or 4 spaces)
 *
 * @param text - JSON 文字
 * @returns 格式化選項
 */
export function detectFormat(text: string): IJsonHandlerFormattingOptions
{
	/** 預設值 / Default values */
	const options: IJsonHandlerFormattingOptions = {
		insertSpaces: true,
		tabSize: 2,
		keepLines: true,
	};

	text = text.slice(0, MAX_CHARS);

	/** true means ignore comments */
	const scanner = createScanner(text, false);
	let kind = scanner.scan();
	let lineCount = 0;
	let preKind: SyntaxKind | undefined;

	while (kind !== SyntaxKind.EOF && lineCount < MAX_LINES)
	{
		const value = scanner.getTokenValue();

		if (kind === SyntaxKind.LineBreakTrivia)
		{
			lineCount++;
		}
		else if (kind === SyntaxKind.Trivia && preKind === SyntaxKind.LineBreakTrivia)
		{
			const indent = value.match(/^\n?( +|\t+)$/)?.[1];
			if (indent)
			{
				if (indent[0] === '\t')
				{
					options.insertSpaces = false;
				}
				else if (indent.length === 2 || indent.length === 4)
				{
					options.insertSpaces = true;
					/** tabSize only work for space indent */
					options.tabSize = indent.length;
				}
				break;
			}
		}
		preKind = kind;

		kind = scanner.scan();
	}

	return options;
}

/**
 * JSON 處理錯誤
 *
 * 當 JSON 解析失敗或發生其他處理錯誤時拋出此異常
 */
export class JsonHandlerError extends Error
{
	constructor(
		message: string,
		public readonly errors: IParseError[],
		public readonly originalText: string,
	)
	{
		super(message);
		this.name = 'JsonHandlerError';
	}

	/**
	 * 取得錯誤的詳細描述
	 *
	 * @returns 錯誤描述陣列，每個元素包含行號、錯誤碼和位置資訊
	 */
	getErrorDetails(): string[]
	{
		return this.errors.map(err =>
		{
			const codeName = printParseErrorCode(err.error);
			const line = this.originalText.substring(0, err.offset).split('\n').length;
			return `行 ${line}: ${codeName} (位置: ${err.offset}, 長度: ${err.length})`;
		});
	}
}

/**
 * 將解析錯誤轉換為日誌訊息
 *
 * @param parseErrors - 解析錯誤陣列
 * @returns 日誌訊息陣列
 */
export function _handleJsonHandlerParseErrorsToLogs(parseErrors: IParseError[])
{
	const logs: string[] = [];

	/** 如果有解析錯誤，發出警告 */
	if (parseErrors.length > 0)
	{
		logs.push(
			`[JsonHandler] 解析 JSON 時發現 ${parseErrors.length} 個問題：\n` +
			parseErrors.map(err =>
				`  - ${printParseErrorCode(err.error)} (位置: ${err.offset})`,
			).join('\n'),
		);
	}

	return logs;
}

/**
 * 列印日誌訊息
 *
 * @param logs - 日誌訊息陣列
 * @param fnOrType - 日誌函式或 console 方法名稱 (預設: 'log')
 */
export function _printLogs(logs: any[], fnOrType?: keyof typeof console | typeof console.log)
{
	const fn = typeof fnOrType === 'function' ? fnOrType : (log: any) => console[fnOrType as 'log'](log);

	logs.every((log, i) =>
	{
		fn(log);
		return i < 5
	});
}

/**
 * JSON 處理器選項
 *
 * 用於配置 JsonHandler 的行為
 */
export interface IJsonHandlerOptions extends IJsonHandlerParseOptions
{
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
export interface IJsonHandlerParseOptions extends ParseOptions
{
	disallowComments?: boolean;
	allowTrailingComma?: boolean;
	allowEmptyContent?: boolean;
}

/**
 * 處理解析選項的核心邏輯
 *
 * 將 IJsonHandlerOptions 轉換為 IJsonHandlerParseOptions
 * @param options - JSON 處理器選項
 * @returns 解析選項
 */
export function _handleJsonHandlerParseOptionsCore(options: IJsonHandlerOptions = {}): IJsonHandlerParseOptions
{
	return {
		disallowComments: options.disallowComments ?? (options.allowComments === false),
		allowTrailingComma: options.allowTrailingComma !== false,
		allowEmptyContent: options.allowEmptyContent ?? false,
	} satisfies IJsonHandlerParseOptions;
}

/**
 * 處理格式化選項的核心邏輯
 *
 * 自動偵測 JSON 格式，並與使用者提供的選項合併
 *
 * @param text - JSON 文字
 * @param formattingOptions - 使用者提供的格式化選項
 * @returns 合併後的格式化選項
 */
export function _handleJsonHandlerFormattingOptionsCore(text: string,
	formattingOptions: IJsonHandlerFormattingOptions = {},
)
{
	const detect = detectFormat(text);

	formattingOptions = {
		...formattingOptions,
	};

	for (const key in detect)
	{
		if (typeof formattingOptions[key as keyof IJsonHandlerFormattingOptions] === 'undefined')
		{
			// @ts-ignore
			formattingOptions[key] = detect[key];
		}
	}

	return formattingOptions;
}

/**
 * 將 JSON 路徑轉換為鍵值字串
 *
 * @param path - JSON 路徑 (例如: ['a', 'b'] 或 ['editor', 'tabSize'])
 * @returns 鍵值字串 (JSON 格式)
 * @throws TypeError 如果 path 不是陣列
 */
export function _pathToKey(path: IJSONPath): string
{
	const key = JSON.stringify(path);
	if (!path?.length || !Array.isArray(path))
	{
		throw new TypeError(`path should be Array. but got ${key}`);
	}

	return key;
	//return path.join('.');
}

/**
 * 將鍵值字串轉換為 JSON 路徑
 *
 * @param key - 鍵值字串 (JSON 格式)
 * @returns JSON 路徑陣列
 */
export function _keyToPath(key: string): IJSONPath
{
	return JSON.parse(key);
	// return key.split('.').map(segment =>
	// {
	// 	const num = Number(segment);
	// 	return Number.isNaN(num) ? segment : num;
	// });
}

/**
 * 遍歷暫存區的產生器函式
 *
 * @param staging - 暫存區 Map
 * @yield { key, value, path } - 每次迭代回傳鍵、值和路徑
 */
export function* _eachStaging(staging: IStagingMap | IStagingIterable)
{
	for (const [key, value] of staging)
	{
		const path = _keyToPath(key);

		yield { key, value, path };
	}
}

export type ISegJSONPathString = (string & {});

export type IStagingMap = Map<ISegJSONPathString, any>;
export type IStagingRecord = Record<ISegJSONPathString, any>;
export type IStagingIterable = Iterable<readonly [ISegJSONPathString, any]>;

export type IStagingInput<TJsonData = IJsonData> = IStagingMap | IStagingIterable | JsonHandler<TJsonData>;

export type IJsonData = any;

export interface INewStagingMapOptions
{
	throwIfUndefined?: boolean;
}

export function newStagingMap(staging: IStagingInput, opts?: INewStagingMapOptions): IStagingMap
{
	if (typeof staging !== 'undefined' && staging !== null)
	{
		if (typeof staging !== 'object')
		{
			throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof staging}: ${staging}`);
		}
		else if (staging instanceof JsonHandler)
		{
			staging = staging.getStagedChanges();
		}

		return new Map(staging);
	}
	else if (opts?.throwIfUndefined)
	{
		throw new TypeError('staging is undefined');
	}

	return new Map();
}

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
export class JsonHandler<TJsonData = IJsonData>
{
	/** 原始 JSON 文字 */
	protected sourceText: string;

	/** 解析後的 JSON 物件 (包含暫存區的修改) */
	protected parsedData: any;

	/** 暫存區 - 存放未提交的修改 */
	protected staging: IStagingMap = new Map();

	/** 解析錯誤陣列 */
	protected parseErrors: IParseError[] = [];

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
	constructor(text: string, options: IJsonHandlerOptions = {})
	{
		this.sourceText = text;

		/** 設定解析選項 */
		this.parseOptions = _handleJsonHandlerParseOptionsCore(options);

		this.reset();

		if (options.staging)
		{
			this.staging = newStagingMap(options.staging);
		}

		/** 偵測格式 */
		this.formattingOptions = _handleJsonHandlerFormattingOptionsCore(text, options.formattingOptions);

		/** 如果有解析錯誤，發出警告 */
		if (this.parseErrors.length > 0)
		{
			_printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), 'warn');
		}
	}

	/**
	 * 重置為原始狀態
	 *
	 * 清空暫存區，並重新解析原始 JSON 文字
	 */
	reset(): void
	{
		this.staging.clear();
		/** 解析 JSON */
		this.parsedData = this.getParsedData(true);
	}

	/**
	 * 取得解析後的資料
	 *
	 * @param raw - 若為 true，清除錯誤並重新解析
	 * @returns 解析後的 JSON 物件
	 */
	getParsedData(raw?: boolean): TJsonData
	{
		/** 解析 JSON */
		return parse(this.sourceText, raw ? (this.parseErrors = []) : [], this.parseOptions);
	}

	/**
	 * 從解析後的物件中取得指定路徑的值 (不含暫存區)
	 *
	 * @param path - JSON 路徑
	 * @returns 路徑對應的值，若不存在則返回 undefined
	 */
	protected getValueFromParsed(path: IJSONPath): any
	{
		let current = this.parsedData;
		for (const segment of path)
		{
			if (current === null || current === undefined)
			{
				return undefined;
			}
			current = current[segment];
		}
		return current;
	}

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
	get<T = any>(path: IJSONPath): T
	{
		const key = _pathToKey(path);

		/** 先檢查暫存區 */
		if (this.staging.has(key))
		{
			return this.staging.get(key);
		}

		/** 再從解析後的物件讀取 */
		return this.getValueFromParsed(path);
	}

	/**
	 * 設定指定路徑的值 (存入暫存區)
	 *
	 * 設定的值會存入暫存區，直到呼叫 stringify 才會應用到原始 JSON
	 * @param path - JSON 路徑
	 * @param value - 要設定的值
	 */
	set<T = any>(path: IJSONPath, value: T)
	{
		const key = _pathToKey(path);
		this.staging.set(key, value);
	}

	/**
	 * 刪除指定路徑的值
	 *
	 * 從暫存區刪除，若原始資料中存在則設為 undefined (stringify 時會移除)
	 * @param path - JSON 路徑
	 * @returns 是否成功刪除
	 */
	delete(path: IJSONPath): boolean
	{
		const key = _pathToKey(path);

		/** 從暫存區刪除 */
		const deletedFromStaging = this.staging.delete(key);

		/** 如果原始資料中存在，則設為 undefined（在 stringify 時會被移除） */
		if (this.getValueFromParsed(path) !== undefined)
		{
			this.staging.set(key, undefined);
			return true;
		}

		return deletedFromStaging;
	}

	/**
	 * 檢查指定路徑是否存在
	 *
	 * 優先檢查暫存區，再檢查解析後的物件
	 * @param path - JSON 路徑
	 * @returns 是否存在 (值為 undefined 也視為不存在)
	 */
	has(path: IJSONPath): boolean
	{
		const key = _pathToKey(path);

		/** 檢查暫存區 */
		if (this.staging.has(key))
		{
			return this.staging.get(key) !== undefined;
		}

		/** 檢查解析後的物件 */
		return this.getValueFromParsed(path) !== undefined;
	}

	/**
	 * 覆蓋暫存區 — 清除現有暫存並替換為新的修改
	 *
	 * @param staging - 新的暫存區來源 (JsonHandler 或 Map)
	 * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
	 */
	overwriteStaged(staging: IStagingInput)
	{
		this.staging = newStagingMap(staging);

		return this;
	}

	/**
	 * 套用暫存區 — 將外部修改合併至現有暫存區
	 *
	 * 與 overwriteStaged 不同，此方法保留現有暫存區的修改
	 *
	 * @param staging - 外部暫存區來源 (JsonHandler 或 Map)
	 * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
	 */
	applyStaged(staging: IStagingInput)
	{
		newStagingMap(staging).forEach((v, k) =>
		{
			this.staging.set(k, v);
		});

		return this;
	}

	/**
	 * 取得所有暫存區的修改 (deep copy)
	 *
	 * @returns 新的 Map 包含所有暫存區的鍵值對
	 */
	getStagedChanges(): IStagingMap
	{
		return newStagingMap(this.staging);
	}

	/**
	 * 檢查暫存區是否有變更
	 *
	 * @returns 暫存區的大小（0 表示無變更）
	 */
	isStagedChanged()
	{
		return this.staging.size
	}

	/**
	 * 清空暫存區
	 *
	 * 清空後，get 將只回傳解析後物件中的值
	 */
	clearStaging(): void
	{
		this.staging.clear();
	}

	/**
	 * 取得格式化選項 (copy)
	 *
	 * @returns 格式化選項物件的拷貝
	 */
	getFormattingOptions(): IJsonHandlerFormattingOptions
	{
		return { ...this.formattingOptions };
	}

	/**
	 * 設定格式化選項
	 *
	 * @param options - 部分格式化選項 (會與現有選項合併)
	 */
	setFormattingOptions(options: Partial<IJsonHandlerFormattingOptions>): void
	{
		this.formattingOptions = { ...this.formattingOptions, ...options };
	}

	/**
	 * 取得解析錯誤
	 *
	 * @returns 解析錯誤陣列的拷貝
	 */
	getErrors(): IParseError[]
	{
		return [...this.parseErrors];
	}

	/**
	 * 檢查是否有解析錯誤
	 *
	 * @returns 是否有錯誤
	 */
	hasErrors(): boolean
	{
		return this.parseErrors.length > 0;
	}

	/**
	 * 取得解析後的完整物件 (包含暫存修改)
	 *
	 * 將解析後的資料與暫存區的修改合併後回傳
	 * @returns 合併後的完整 JSON 物件
	 */
	valueOf(): TJsonData
	{
		return parse(this.stringify());
	}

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
	stringify(): string
	{
		let currentText = this.sourceText;

		/** 依序應用暫存區的修改 */
		for (const { key, value, path } of _eachStaging(this.staging))
		{
			const modifyOptions: IModificationOptions = {
				formattingOptions: this.formattingOptions,
			};

			const edits = modify(currentText, path, value, modifyOptions);
			currentText = applyEdits(currentText, edits);
		}

		/** 格式化最終結果 */
		const formatEdits = format(currentText, undefined, this.formattingOptions);
		return applyEdits(currentText, formatEdits);
	}

	/**
	 * 取得原始 JSON 文字
	 *
	 * @returns 原始輸入的 JSON 字串 (未經過任何修改)
	 */
	getSourceText(): string
	{
		return this.sourceText;
	}

	asType<T = TJsonData>(): JsonHandler<T>
	{
		return this as any;
	}
}

export function newJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions)
{
	return new JsonHandler<TJsonData>(text, options);
}

export function parseJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions, errors?: ParseError[]): TJsonData
{
	/** 設定解析選項 */
	const parseOptions = _handleJsonHandlerParseOptionsCore(options);
	return parse(text, errors, parseOptions);
}

export default newJSONC;
