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

export interface IJsonHandlerInstanceOptions
{
	verbose?: boolean;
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

export type ISegJSONPathString = (string & {});
export type IStagingIterableEntry = readonly [ISegJSONPathString, any];

export interface IStagingEntryNormalizedObject
{
	key: ISegJSONPathString;
	value: any;
	path: IJSONPath;
}

export type IStagingMap = Map<ISegJSONPathString, any>;
export type IStagingRecord = Record<ISegJSONPathString, any>;
export type IStagingIterable = Iterable<IStagingIterableEntry>;
export type IStagingInput<TJsonData = IJsonData> = IStagingMap | IStagingIterable | JsonHandler<TJsonData>;
export type IJsonData = any;

export interface INewStagingMapOptions
{
	throwIfUndefined?: boolean;
	verfiyEntry?: boolean;
}
