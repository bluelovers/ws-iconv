import { FormattingOptions as IJsonHandlerFormattingOptions } from 'jsonc-parser';
import { IJsonHandlerInstanceOptions, IJsonHandlerOptions, IJsonHandlerParseOptions } from '@/types';
import { detectFormat } from '@/util';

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

export function _handleJsonHandlerInstanceOptionsCore(options: IJsonHandlerOptions = {}): IJsonHandlerInstanceOptions
{
	return {
		...options.instanceOptions,
		verbose: options.instanceOptions?.verbose ?? options.verbose ?? true,
	} satisfies IJsonHandlerInstanceOptions;
}
