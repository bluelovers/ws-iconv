/// <reference types="node" />
import { describe, test, it, type TestContext } from 'node:test';
import { parse as parseJSONCValue } from 'jsonc-parser';
import type { JSONPath } from 'jsonc-parser';
import {
	JsonHandler,
	detectFormat,
	parseJSONC,
	_pathToKey,
	_keyToPath,
	_handleJsonHandlerParseOptionsCore,
	_handleJsonHandlerParseErrorsToLogs,
	_eachStaging,
} from '../src/index';
import { jsoncFixtures } from './fixtures/fixtures';

/*
============================================
Test Utilities
============================================
*/

/**
 * 套用暫存修改後字串化
 */
function stringifyStaged(text: string,
	changes: ReadonlyArray<readonly [path: JSONPath, value: unknown]>,
): string
{
	const handler = parseJSONC(text);

	for (const [path, value] of changes)
	{
		handler.set(path, value);
	}

	return handler.stringify();
}

/**
 * 偵測格式並斷言完整結果 + 快照
 */
function assertDetectedFormat(t: TestContext,
	text: string,
	expected: ReturnType<typeof detectFormat>,
): void
{
	const options = detectFormat(text);
	t.assert.deepEqual(options, expected);
	t.assert.snapshot(options);
}

/*
============================================
Test Cases
============================================
*/

describe('JsonHandler', () =>
{
	describe('Basic parsing and reading', () =>
	{
		it('should correctly parse and read string property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.nameValue);
			t.assert.equal(handler.get(['name']), 'test');
		});

		it('should correctly parse and read number property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.nameValue);
			t.assert.equal(handler.get(['value']), 123);
		});

		it('should return undefined for non-existent property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.nameOnly);
			t.assert.equal(handler.get(['nonexistent']), undefined);
		});

		it('should keep source text untouched', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			t.assert.equal(handler.getSourceText(), jsoncFixtures.a1);
		});
	});

	describe('Write and staging functionality', () =>
	{
		it('should store new property in staging area', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.isStagedChanged(), 1);
		});

		it('should override original property and store in staging', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['a'], 100);
			t.assert.equal(handler.get(['a']), 100);
		});

		it('staging should not affect original data', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			t.assert.equal(handler.getSourceText(), jsoncFixtures.a1);
		});
	});

	describe('Stringify functionality', () =>
	{
		it('should correctly stringify JSON with new property', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.a1, [[['b'], 2]]);
			t.assert.deepEqual(parseJSONCValue(result), { a: 1, b: 2 });
			t.assert.ok(result.includes('"b": 2'), 'staged property should be written');
			t.assert.snapshot(result);
		});

		it('should correctly stringify JSON with overridden property', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.a1b2, [[['a'], 100]]);
			t.assert.deepEqual(parseJSONCValue(result), { a: 100, b: 2 });
			t.assert.ok(!result.includes('"a": 1,'), 'old value should be replaced');
			t.assert.snapshot(result);
		});

		it('should preserve original formatting settings', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.indent2Space, [[['b'], 2]]);
			t.assert.deepEqual(parseJSONCValue(result), { a: 1, b: 2 });
			t.assert.ok(!result.includes('\t'), '2-space indentation should be kept');
			t.assert.ok(result.includes('\n  "b": 2'), 'new property should use 2-space indent');
			t.assert.snapshot(result);
		});

		it('should normalize compact JSON with detected indent', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.indent4Space, [[['b'], 2]]);
			t.assert.deepEqual(parseJSONCValue(result), { a: 1, b: 2 });
			t.assert.ok(result.includes('\n    "b": 2'), 'new property should use 4-space indent');
			t.assert.snapshot(result);
		});
	});

	describe('Nested object handling', () =>
	{
		it('should correctly read nested property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.userWithAge);
			t.assert.equal(handler.get(['user', 'name']), 'John');
			t.assert.equal(handler.get(['user', 'age']), 30);
		});

		it('should correctly set nested new property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.userWithName);
			handler.set(['user', 'email'], 'john@example.com');
			t.assert.equal(handler.get(['user', 'email']), 'john@example.com');
		});

		it('stringify should include nested new property', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.userWithName, [[['user', 'age'], 30]]);
			t.assert.deepEqual(parseJSONCValue(result), { user: { name: 'John', age: 30 } });
			t.assert.snapshot(result);
		});

		it('has() should reflect staged and parsed values', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.userWithName);
			t.assert.equal(handler.has(['user', 'name']), true);
			t.assert.equal(handler.has(['user', 'email']), false);

			handler.set(['user', 'email'], 'john@example.com');
			t.assert.equal(handler.has(['user', 'email']), true);

			handler.set(['user', 'email'], undefined);
			t.assert.equal(handler.has(['user', 'email']), false);
		});
	});

	describe('Array handling', () =>
	{
		it('should correctly read array elements', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.items);
			t.assert.equal(handler.get(['items', 0]), 1);
			t.assert.equal(handler.get(['items', 1]), 2);
			t.assert.equal(handler.get(['items', 2]), 3);
		});

		it('should correctly modify array element', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.items);
			handler.set(['items', 1], 20);
			t.assert.equal(handler.get(['items', 1]), 20);
		});

		it('stringify should include array modification', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.items, [[['items', 1], 20]]);
			t.assert.deepEqual(parseJSONCValue(result), { items: [1, 20, 3] });
			t.assert.snapshot(result);
		});
	});

	describe('Delete functionality', () =>
	{
		it('should correctly delete property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1b2c3);
			t.assert.equal(handler.has(['b']), true);
			t.assert.equal(handler.delete(['b']), true);
			t.assert.equal(handler.has(['b']), false);
		});

		it('should return false when deleting non-existent property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			t.assert.equal(handler.delete(['nonexistent']), false);
		});

		it('stringify after delete should not contain the property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1b2);
			handler.delete(['b']);

			const result = handler.stringify();
			t.assert.deepEqual(parseJSONCValue(result), { a: 1 });
			t.assert.ok(!result.includes('"b"'), 'deleted property should be removed');
			t.assert.snapshot(result);
		});
	});

	describe('Format detection', () =>
	{
		it('should detect Tab indentation', (t: test.TestContext) =>
		{
			assertDetectedFormat(t, jsoncFixtures.tabIndent, { insertSpaces: false, tabSize: 2, keepLines: true });
		});

		it('should detect 2-space indentation', (t: test.TestContext) =>
		{
			assertDetectedFormat(t, jsoncFixtures.space2Indent, { insertSpaces: true, tabSize: 2, keepLines: true });
		});

		it('should detect 4-space indentation', (t: test.TestContext) =>
		{
			assertDetectedFormat(t, jsoncFixtures.space4Indent, { insertSpaces: true, tabSize: 4, keepLines: true });
		});

		it('should fallback to default options', (t: test.TestContext) =>
		{
			assertDetectedFormat(t, jsoncFixtures.compact, { insertSpaces: true, tabSize: 2, keepLines: true });
		});
	});

	describe('Comment handling', () =>
	{
		it('should correctly parse JSON with comments', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.commented);
			t.assert.equal(handler.get(['name']), 'test');
			t.assert.equal(handler.get(['value']), 123);
		});

		it('stringify should preserve comments', (t: test.TestContext) =>
		{
			const result = stringifyStaged(jsoncFixtures.commentedOnlyName, [[['value'], 123]]);
			t.assert.deepEqual(parseJSONCValue(result), { name: 'test', value: 123 });
			t.assert.ok(result.includes('// This is a comment'), 'comment should be kept');
			t.assert.snapshot(result);
		});
	});

	describe('Error handling', () =>
	{
		it('should tolerate invalid JSON with trailing comma', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.trailingComma);
			t.assert.equal(handler.get(['a']), 1);
		});

		it('should record no parse errors for trailing comma', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.trailingComma);
			t.assert.equal(handler.hasErrors(), false);
			t.assert.deepEqual(handler.getErrors(), []);
			t.assert.snapshot(handler.getErrors());
		});

		it('should record parse errors for broken JSON', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.broken);
			t.assert.equal(handler.hasErrors(), true);

			const errors = handler.getErrors();
			t.assert.ok(errors.length > 0, 'should record at least one parse error');
			errors.forEach((err) =>
			{
				t.assert.equal(typeof err.error, 'number');
				t.assert.equal(typeof err.offset, 'number');
				t.assert.equal(typeof err.length, 'number');
			});

			t.assert.snapshot(errors);
		});

		it('should convert parse errors to logs', (t: test.TestContext) =>
		{
			const logs = _handleJsonHandlerParseErrorsToLogs(parseJSONC(jsoncFixtures.broken).getErrors());
			t.assert.equal(logs.length, 1);
			t.assert.match(logs[0], /發現 2 個問題/);
			t.assert.match(logs[0], /ValueExpected/);
			t.assert.snapshot(logs);
		});

		it('should return empty logs when there is no parse error', (t: test.TestContext) =>
		{
			const logs = _handleJsonHandlerParseErrorsToLogs([]);
			t.assert.deepEqual(logs, []);
		});
	});

	describe('valueOf - get complete object', () =>
	{
		it('should return complete object including staged changes', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			handler.set(['c'], { nested: true });

			const value = handler.valueOf();
			t.assert.equal(value.a, 1);
			t.assert.equal(value.b, 2);
			t.assert.deepEqual(value.c, { nested: true });
			t.assert.snapshot(value);
		});
	});

	describe('Reset functionality', () =>
	{
		it('should clear staging and preserve original data', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			t.assert.equal(handler.get(['b']), 2);

			handler.reset();
			t.assert.equal(handler.get(['b']), undefined);
			t.assert.equal(handler.get(['a']), 1);
			t.assert.equal(handler.isStagedChanged(), 0);
		});
	});

	describe('Formatting options', () =>
	{
		it('should correctly set formatting options', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.compact);
			handler.setFormattingOptions({ tabSize: 4, insertSpaces: true });

			const options = handler.getFormattingOptions();
			t.assert.equal(options.tabSize, 4);
			t.assert.equal(options.insertSpaces, true);
			t.assert.snapshot(options);
		});

		it('should not mutate caller object on getFormattingOptions', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.compact);
			const options = handler.getFormattingOptions();
			options.tabSize = 99;
			t.assert.notEqual(handler.getFormattingOptions().tabSize, 99);
		});
	});

	describe('Staging area management', () =>
	{
		it('should correctly track staging changes', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			handler.set(['c'], 3);

			const entries = Array.from(handler.getStagedChanges().entries());
			t.assert.equal(handler.getStagedChanges().size, 2);
			t.assert.deepEqual(entries, [['["b"]', 2], ['["c"]', 3]]);
			t.assert.snapshot(entries);
		});

		it('should correctly clear staging area', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.getStagedChanges().size, 1);

			handler.clearStaging();

			t.assert.equal(handler.getStagedChanges().size, 0);
			t.assert.equal(handler.get(['b']), undefined);
		});

		it('should overwrite staged changes with overwriteStaged', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			const other = parseJSONC(jsoncFixtures.a1);
			other.set(['c'], 3);

			handler.overwriteStaged(other);

			const entries = Array.from(handler.getStagedChanges().entries());
			t.assert.equal(handler.getStagedChanges().size, 1);
			t.assert.equal(handler.get(['b']), undefined);
			t.assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(entries);
		});

		it('should merge staged changes with applyStaged', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			const other = parseJSONC(jsoncFixtures.a1);
			other.set(['c'], 3);

			handler.applyStaged(other);

			const entries = Array.from(handler.getStagedChanges().entries());
			t.assert.equal(handler.getStagedChanges().size, 2);
			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(entries);
		});

		it('should accept a Map as staging input', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.a1, {
				staging: new Map([['["b"]', 2]]),
			});

			t.assert.equal(handler.get(['b']), 2);
		});
	});

	describe('Complex JSON handling', () =>
	{
		it('should correctly handle deeply nested property', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.vscodeSettings);
			t.assert.equal(
				handler.get(['terminal.integrated.profiles.windows', 'Git Bash', 'path']),
				'G:\\msys64\\bin\\bash.exe',
			);
			t.assert.equal(handler.get(['editor.tabSize']), 2);
			t.assert.equal(handler.get(['editor.formatOnSave']), true);

			const value = handler.valueOf();
			t.assert.equal(value['editor.tabSize'], 2);
			t.assert.equal(value['editor.formatOnSave'], true);
			t.assert.equal(
				value['terminal.integrated.profiles.windows']['Git Bash'].path,
				'G:\\msys64\\bin\\bash.exe',
			);

			t.assert.snapshot(value);
		});

		it('should correctly stringify complex JSON', (t: test.TestContext) =>
		{
			const handler = parseJSONC(jsoncFixtures.vscodeSettingsMini);
			handler.set(['editor.fontSize'], 14);
			handler.set(['editor', 'fontSize'], 14);

			const result = handler.stringify();
			t.assert.ok(result.includes('"editor.fontSize": 14'), 'flat key should be staged');
			t.assert.ok(result.includes('"fontSize": 14'), 'nested key should be staged');
			t.assert.snapshot(result);

			const value = handler.valueOf();
			t.assert.equal(value['editor.fontSize'], 14);
			t.assert.equal(value.editor.fontSize, 14);
			t.assert.snapshot(value);
		});
	});
});

describe('helpers', () =>
{
	describe('_pathToKey / _keyToPath', () =>
	{
		it('should serialize path to JSON string key', (t: test.TestContext) =>
		{
			t.assert.equal(_pathToKey(['editor', 'tabSize']), '["editor","tabSize"]');
			t.assert.equal(_pathToKey(['items', 0]), '["items",0]');
		});

		it('should round-trip path and key', (t: test.TestContext) =>
		{
			const path = ['a', 'b', 1];
			t.assert.deepEqual(_keyToPath(_pathToKey(path)), path);
		});

		it('should throw TypeError for empty path', (t: test.TestContext) =>
		{
			t.assert.throws(() => _pathToKey([]), {
				name: 'TypeError',
				message: 'path should be Array. but got []',
			});
		});

		it('should throw TypeError for non-array path', (t: test.TestContext) =>
		{
			// @ts-expect-error - runtime guard
			t.assert.throws(() => _pathToKey('a'), TypeError);
		});
	});

	describe('_handleJsonHandlerParseOptionsCore', () =>
	{
		it('should default to allow comments and trailing comma', (t: test.TestContext) =>
		{
			const expected = { disallowComments: false, allowTrailingComma: true, allowEmptyContent: false };
			t.assert.deepEqual(_handleJsonHandlerParseOptionsCore(), expected);
			t.assert.deepEqual(_handleJsonHandlerParseOptionsCore({}), expected);
			t.assert.snapshot(_handleJsonHandlerParseOptionsCore());
			t.assert.snapshot(_handleJsonHandlerParseOptionsCore({}));
		});

		it('should map allowComments to disallowComments', (t: test.TestContext) =>
		{
			t.assert.deepEqual(_handleJsonHandlerParseOptionsCore({ allowComments: false }), {
				disallowComments: true,
				allowTrailingComma: true,
				allowEmptyContent: false,
			});
			t.assert.deepEqual(_handleJsonHandlerParseOptionsCore({ allowTrailingComma: false }), {
				disallowComments: false,
				allowTrailingComma: false,
				allowEmptyContent: false,
			});
			t.assert.snapshot(_handleJsonHandlerParseOptionsCore({ allowComments: false }));
			t.assert.snapshot(_handleJsonHandlerParseOptionsCore({ allowTrailingComma: false }));
		});
	});

	describe('_eachStaging', () =>
	{
		it('should yield key, value and parsed path', (t: test.TestContext) =>
		{
			const staging = new Map<string, any>([
				['["a","b"]', 1],
				['["items",0]', 'x'],
			]);

			const items = [..._eachStaging(staging)];
			t.assert.deepEqual(items, [
				{ key: '["a","b"]', value: 1, path: ['a', 'b'] },
				{ key: '["items",0]', value: 'x', path: ['items', 0] },
			]);
			t.assert.snapshot(items);
		});
	});
});

describe('parseJSONC', () =>
{
	it('should create a JsonHandler instance (default export)', (t: test.TestContext) =>
	{
		const handler = parseJSONC(jsoncFixtures.a1);
		t.assert.ok(handler instanceof JsonHandler);

		handler.set(['b'], 2);

		const result = handler.stringify();
		t.assert.deepEqual(parseJSONCValue(result), { a: 1, b: 2 });
		t.assert.snapshot(result);
	});
});
