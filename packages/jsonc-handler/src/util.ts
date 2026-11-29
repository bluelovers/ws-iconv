import { createScanner, FormattingOptions as IJsonHandlerFormattingOptions, SyntaxKind } from 'jsonc-parser';

/**
 * 格式偵測的效能保護上限 (Safety limits) - performance protection for format detection
 *
 * @type {number}
 */
const MAX_CHARS = 2000;
/** 掃描行數上限：只需檢查文字開頭的行數，避免長文件拖慢偵測 */
const MAX_LINES = 30;

/**
 * 偵測 JSON 文字的格式化選項 (Detect Formatting Options)
 *
 * 掃描文字開頭的數行，自動判斷縮排 (Indentation) 的類型（Tab 或空格）與寬度（2 或 4 空格），
 * 無法判斷時沿用預設值
 *
 * @param text - JSON 文字
 * @returns 偵測到的格式化選項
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

	/** 逐 Token 掃描至檔案或行數上限結束，尋找能代表縮排的行首空白 */
	while (kind !== SyntaxKind.EOF && lineCount < MAX_LINES)
	{
		const value = scanner.getTokenValue();

		if (kind === SyntaxKind.LineBreakTrivia)
		{
			lineCount++;
		}
		/** 僅取換行符號後緊接的空白字元（Trivia），過濾其他位置的空白與註解 */
		else if (kind === SyntaxKind.Trivia && preKind === SyntaxKind.LineBreakTrivia)
		{
			/** 只接受全為空格或全為 Tab 的縮排，混合形式不作為判斷依據 */
			const indent = value.match(/^\n?( +|\t+)$/)?.[1];
			if (indent)
			{
				if (indent[0] === '\t')
				{
					/** Tab 縮排：停用 insertSpaces */
					options.insertSpaces = false;
				}
				/** 縮排寬度僅接受 2 或 4 空格，其餘寬度維持預設 */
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
