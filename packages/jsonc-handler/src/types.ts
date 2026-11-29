import { FormattingOptions as IJsonHandlerFormattingOptions, JSONPath as IJSONPath, ParseOptions } from 'jsonc-parser';
import { JsonHandler } from './index';

/**
 * JSON 處理器選項
 *
 * 用於配置 JsonHandler 的行為
 */
export interface IJsonHandlerOptions extends IJsonHandlerParseOptions, IJsonHandlerInstanceOptions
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

	/** 實例選項 */
	instanceOptions?: IJsonHandlerInstanceOptions;
}

/**
 * JsonHandler 實例行為選項
 */
export interface IJsonHandlerInstanceOptions
{
	/** 是否輸出解析錯誤等執行資訊 (Verbose Logging) */
	verbose?: boolean;
}

/**
 * 控制 JSON 解析時的行為
 */
export interface IJsonHandlerParseOptions extends ParseOptions
{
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
export type IStagingIterableEntry = readonly [ISegJSONPathString, any];

/**
 * 暫存區條目的標準化結構
 */
export interface IStagingEntryNormalizedObject
{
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
export interface INewStagingMapOptions
{
	/** 輸入為 undefined 時是否拋出 TypeError */
	throwIfUndefined?: boolean;
	/** 是否驗證每個條目的 key / path 格式 */
	verfiyEntry?: boolean;
}
