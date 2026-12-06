import {
	applyEdits,
	format,
	FormattingOptions as IJsonHandlerFormattingOptions,
	JSONPath as IJSONPath,
	ModificationOptions as IModificationOptions,
	modify,
	parse,
	ParseError as IParseError,
	ParseError,
} from 'jsonc-parser';
import {
	IJsonData,
	IJsonHandlerInstanceOptions,
	IJsonHandlerOptions,
	IJsonHandlerParseOptions,
	INewStagingMapOptions,
	IStagingEntryNormalizedObject,
	IStagingInput,
	IStagingIterable,
	IStagingMap,
} from './types';
import {
	_handleJsonHandlerFormattingOptionsCore,
	_handleJsonHandlerInstanceOptionsCore,
	_handleJsonHandlerParseOptionsCore,
} from '@/options';
import { _handleJsonHandlerParseErrorsToLogs, _printLogs } from './err';

export * from './types';
export * from './util';
export * from './err';

/**
 * 將 JSON 路徑轉換為鍵值字串
 *
 * @param path - JSON 路徑 (例如: ['a', 'b'] 或 ['editor', 'tabSize'])
 * @returns 鍵值字串 (JSON 格式)
 * @throws TypeError 當 path 為空或不是陣列時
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
 * 驗證暫存區條目格式
 *
 * 通過時以 asserts 收窄 entry 型別
 *
 * @param entry - 待驗證的暫存區條目
 * @throws TypeError 當 key 不是字串、或 path 不是陣列時
 */
export function assertStagingEntry(entry: IStagingEntryNormalizedObject): asserts entry is IStagingEntryNormalizedObject
{
	if (typeof entry.key !== 'string' || !entry.key?.length)
	{
		throw new TypeError(`staging entry key should be string. but got ${entry.key}`);
	}

	if (!entry.path?.length || !Array.isArray(entry.path))
	{
		throw new TypeError(`staging entry path should be Array. but got ${entry.path}`);
	}
}

/**
 * 遍歷暫存區的產生器函式
 *
 * @param staging - 暫存區 Map
 * @param opts - 迭代選項，verfiyEntry 為 true 時逐筆驗證條目格式
 * @yield { key, value, path } - 每次迭代回傳鍵、值和路徑
 */
export function* _eachStaging(staging: IStagingMap | IStagingIterable, opts?: INewStagingMapOptions)
{
	const verfiyEntry = opts?.verfiyEntry ?? false;

	for (const [key, value] of staging)
	{
		const path = _keyToPath(key);

		const entry: IStagingEntryNormalizedObject = { key, value, path };

		if (verfiyEntry)
		{
			assertStagingEntry(entry);
		}

		yield entry;
	}
}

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
export function newStagingMap(staging: IStagingInput, opts?: INewStagingMapOptions): IStagingMap
{
	if (typeof staging !== 'undefined' && staging !== null)
	{
		if (typeof staging !== 'object')
		{
			throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof staging}: ${staging}`);
		}
		/** JsonHandler 實例以自身的暫存修改作為來源 */
		else if (staging instanceof JsonHandler)
		{
			staging = staging.getStagedChanges();
		}

		/** 依選項驗證條目格式後，再轉為 Map */
		if (opts?.verfiyEntry)
		{
			_eachStaging(staging, opts);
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

	/** 原始 JSON 文字解析後的物件（不含暫存區的修改） */
	protected parsedData: any;

	/** 暫存區 - 存放未提交的修改 */
	protected staging: IStagingMap = new Map();

	/** 解析錯誤陣列 */
	protected parseErrors: IParseError[] = [];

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

		/** 設定實例選項 */
		this.instanceOptions = _handleJsonHandlerInstanceOptionsCore(options);

		/** 如果有解析錯誤，發出警告 */
		if (this.instanceOptions.verbose && this.parseErrors.length > 0)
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
		this.parsedData = this.getParsedData(true);
	}

	/**
	 * 取得解析後的資料
	 *
	 * @param refreshErrors - 若為 true，重新解析前清空既有的解析錯誤並重新收集；預設 false 不更新錯誤清單
	 * @returns 解析後的 JSON 物件
	 */
	getParsedData(refreshErrors?: boolean): TJsonData
	{
		return parse(this.sourceText, refreshErrors ? (this.parseErrors = []) : [], this.parseOptions);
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
	 *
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
	 *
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
	 *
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
		this.staging = newStagingMap(staging, { verfiyEntry: true });

		return this;
	}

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
	applyStaged(staging: IStagingInput)
	{
		for (const entry of _eachStaging(newStagingMap(staging), { verfiyEntry: true }))
		{
			this.staging.set(entry.key, entry.value);
		}

		return this;
	}

	/**
	 * 取得所有暫存區的修改 (新的 Map 複本，值仍為原始參照)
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
	 * @returns 暫存區的大小（0 表示無變更；回傳數字而非布林值）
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
	 *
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
		for (const { value, path } of _eachStaging(this.staging))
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
	 * 提交暫存區 — 將 stringify() 的結果存回原始文字並清空暫存區
	 *
	 * 提交後 sourceText 更新為最新文字，暫存修改隨之失效，
	 * 後續 get / stringify 讀寫的是已提交的內容
	 *
	 * @returns 提交後的 JsonHandler 實例
	 */
	commit()
	{
		this.stringify();

		/** reset 會清空暫存區並依新文字重新解析，否則 get 仍會讀取過期的 parsedData */
		this.reset();

		return this;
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

	/**
	 * 以指定的 JSON 資料型別重新詮釋此實例
	 *
	 * @returns 詮釋為 JsonHandler<T> 的自身（不改變執行期資料）
	 */
	asType<T = TJsonData>(): JsonHandler<T>
	{
		return this as any;
	}
}

/**
 * 建立 JsonHandler 實例的便捷函式
 *
 * @param text - JSON 文字（可包含註解或尾隨逗號）
 * @param options - 處理器選項
 * @returns 新的 JsonHandler 實例
 */
export function newJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions)
{
	return new JsonHandler<TJsonData>(text, options);
}

/**
 * 直接解析 JSON 文字並回傳資料（不建立 JsonHandler）
 *
 * @param text - JSON 文字
 * @param options - 處理器選項（僅取解析相關設定）
 * @param errors - 用來收集解析錯誤的陣列
 * @returns 解析後的 JSON 資料
 */
export function parseJSONC<TJsonData = IJsonData>(text: string, options?: IJsonHandlerOptions, errors?: ParseError[]): TJsonData
{
	/** 設定解析選項 */
	const parseOptions = _handleJsonHandlerParseOptionsCore(options);
	return parse(text, errors, parseOptions);
}

export default newJSONC;
