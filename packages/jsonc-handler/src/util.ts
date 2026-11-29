import { createScanner, FormattingOptions as IJsonHandlerFormattingOptions, SyntaxKind } from 'jsonc-parser';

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
