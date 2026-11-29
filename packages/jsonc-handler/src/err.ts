import { ParseError as IParseError, printParseErrorCode } from 'jsonc-parser';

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
