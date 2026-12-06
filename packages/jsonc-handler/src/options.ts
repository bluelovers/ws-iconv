import { FormattingOptions as IJsonHandlerFormattingOptions } from 'jsonc-parser';
import { IJsonHandlerInstanceOptions, IJsonHandlerOptions, IJsonHandlerParseOptions } from './types';
import { detectFormat } from './util';

/**
 * 處理解析選項的核心邏輯
 *
 * 將 IJsonHandlerOptions 轉換為 IJsonHandlerParseOptions
 *
 * @param options - JSON 處理器選項
 * @returns 解析選項
 */
export function _handleJsonHandlerParseOptionsCore(options: IJsonHandlerOptions = {}): IJsonHandlerParseOptions
{
	return {
		/**
		 * allowComments 與 disallowComments 語意相反：
		 * 使用者明確關閉 allowComments 時才禁止註解，其餘情況維持允許
		 */
		disallowComments: options.disallowComments ?? (options.allowComments === false),
		/** 預設允許尾隨逗號，僅明確設為 false 才關閉 */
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
		/** 使用者未指定的欄位才套用偵測結果，明確設定優先於自動偵測 */
		if (typeof formattingOptions[key as keyof IJsonHandlerFormattingOptions] === 'undefined')
		{
			// @ts-ignore
			formattingOptions[key] = detect[key];
		}
	}

	return formattingOptions;
}

/**
 * 處理實例選項的核心邏輯
 *
 * 合併 instanceOptions 與頂層同名選項
 *
 * @param options - JSON 處理器選項
 * @returns 實例選項
 */
export function _handleJsonHandlerInstanceOptionsCore(options: IJsonHandlerOptions = {}): IJsonHandlerInstanceOptions
{
	return {
		...options.instanceOptions,
		verbose: options.instanceOptions?.verbose ?? options.verbose,
	} satisfies IJsonHandlerInstanceOptions;
}
