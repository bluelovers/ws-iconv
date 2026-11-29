/// <reference types="node" />
import { describe, test, it, type TestContext } from 'node:test';
import {
	JsonHandler,
	newJSONC,
	newStagingMap,
	_pathToKey,
	_keyToPath,
	_eachStaging,
	parseJSONC,
} from '@/index';
import { jsoncFixtures } from './fixtures/fixtures';
import { IStagingIterable } from '@/types';
import { _handleJsonHandlerParseOptionsCore } from '@/options';
import { detectFormat } from '@/util';
import { _handleJsonHandlerParseErrorsToLogs, _printLogs } from '@/err';

/*
============================================
Test Utilities
============================================
*/

/**
 * 套用暫存修改後字串化
 *
 * @param changes - 暫存區鍵值對，key 為 _pathToKey(path)
 * @returns handler (可用 valueOf() 取得含暫存修改的完整物件) 與字串化結果
 */
function stringifyStaged(text: string, changes: IStagingIterable)
{
	const handler = newJSONC(text);
	handler.applyStaged(changes);

	return { handler, result: handler.stringify() };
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
		it('should correctly parse and read properties', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.nameValue);
			t.assert.equal(handler.get(['name']), 'test');
			t.assert.equal(handler.get(['value']), 123);
		});

		it('should return undefined for non-existent property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.nameOnly);
			t.assert.equal(handler.get(['nonexistent']), undefined);
		});
	});

	describe('Write and staging functionality', () =>
	{
		it('should store new property in staging area', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.isStagedChanged(), 1);
		});

		it('should override original property and store in staging', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['a'], 100);
			t.assert.equal(handler.get(['a']), 100);
		});

		it('staging should not affect original data', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			t.assert.equal(handler.getSourceText(), jsoncFixtures.a1);

			handler.set(['b'], 2);
			t.assert.equal(handler.getSourceText(), jsoncFixtures.a1);
		});
	});

	describe('Stringify functionality', () =>
	{
		it('should correctly stringify JSON with new property', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.a1, [[_pathToKey(['b']), 2]]);
			t.assert.deepEqual(handler.valueOf(), { a: 1, b: 2 });
			t.assert.ok(result.includes('"b": 2'), 'staged property should be written');
			t.assert.snapshot(result);
		});

		it('should correctly stringify JSON with overridden property', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.a1b2, [[_pathToKey(['a']), 100]]);
			t.assert.deepEqual(handler.valueOf(), { a: 100, b: 2 });
			t.assert.ok(!result.includes('"a": 1,'), 'old value should be replaced');
			t.assert.snapshot(result);
		});

		it('should preserve original formatting settings', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.indent2Space, [[_pathToKey(['b']), 2]]);
			t.assert.deepEqual(handler.valueOf(), { a: 1, b: 2 });
			t.assert.ok(!result.includes('\t'), '2-space indentation should be kept');
			t.assert.ok(result.includes('\n  "b": 2'), 'new property should use 2-space indent');
			t.assert.snapshot(result);
		});

		it('should normalize compact JSON with detected indent', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.indent4Space, [[_pathToKey(['b']), 2]]);
			t.assert.deepEqual(handler.valueOf(), { a: 1, b: 2 });
			t.assert.ok(result.includes('\n    "b": 2'), 'new property should use 4-space indent');
			t.assert.snapshot(result);
		});
	});

	describe('Nested object handling', () =>
	{
		it('should correctly read nested property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.userWithAge);
			t.assert.equal(handler.get(['user', 'name']), 'John');
			t.assert.equal(handler.get(['user', 'age']), 30);
		});

		it('should correctly set nested new property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.userWithName);
			handler.set(['user', 'email'], 'john@example.com');
			t.assert.equal(handler.get(['user', 'email']), 'john@example.com');
		});

		it('stringify should include nested new property', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.userWithName, [[_pathToKey(['user', 'age']), 30]]);
			t.assert.deepEqual(handler.valueOf(), { user: { name: 'John', age: 30 } });
			t.assert.snapshot(result);
		});

		it('has() should reflect staged and parsed values', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.userWithName);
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
			const handler = newJSONC(jsoncFixtures.items);
			t.assert.equal(handler.get(['items', 0]), 1);
			t.assert.equal(handler.get(['items', 1]), 2);
			t.assert.equal(handler.get(['items', 2]), 3);
		});

		it('should correctly modify array element', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.items);
			handler.set(['items', 1], 20);
			t.assert.equal(handler.get(['items', 1]), 20);
		});

		it('stringify should include array modification', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.items, [[_pathToKey(['items', 1]), 20]]);
			t.assert.deepEqual(handler.valueOf(), { items: [1, 20, 3] });
			t.assert.snapshot(result);
		});
	});

	describe('Delete functionality', () =>
	{
		it('should correctly delete property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1b2c3);
			t.assert.equal(handler.has(['b']), true);
			t.assert.equal(handler.delete(['b']), true);
			t.assert.equal(handler.has(['b']), false);
		});

		it('should return false when deleting non-existent property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			t.assert.equal(handler.delete(['nonexistent']), false);
		});

		it('stringify after delete should not contain the property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1b2);
			handler.delete(['b']);

			const result = handler.stringify();
			t.assert.deepEqual(handler.valueOf(), { a: 1 });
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
			const handler = newJSONC(jsoncFixtures.commented);
			t.assert.equal(handler.get(['name']), 'test');
			t.assert.equal(handler.get(['value']), 123);
		});

		it('stringify should preserve comments', (t: test.TestContext) =>
		{
			const { handler, result } = stringifyStaged(jsoncFixtures.commentedOnlyName, [[_pathToKey(['value']), 123]]);
			t.assert.deepEqual(handler.valueOf(), { name: 'test', value: 123 });
			t.assert.ok(result.includes('// This is a comment'), 'comment should be kept');
			t.assert.snapshot(result);
		});
	});

	describe('Error handling', () =>
	{
		it('should record no parse errors for trailing comma', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.trailingComma);
			t.assert.equal(handler.get(['a']), 1);
			t.assert.equal(handler.hasErrors(), false);

			const errors = handler.getErrors();
			t.assert.deepEqual(errors, []);
		});

		it('should record parse errors for broken JSON', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.broken);
			t.assert.equal(handler.hasErrors(), true);
			t.assert.snapshot(handler.getErrors());
		});

		it('should convert parse errors to logs', (t: test.TestContext) =>
		{
			const logs = _handleJsonHandlerParseErrorsToLogs(newJSONC(jsoncFixtures.broken).getErrors());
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
			const handler = newJSONC(jsoncFixtures.a1);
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
			const handler = newJSONC(jsoncFixtures.a1);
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
			const handler = newJSONC(jsoncFixtures.compact);
			handler.setFormattingOptions({ tabSize: 4, insertSpaces: true });

			const options = handler.getFormattingOptions();
			t.assert.equal(options.tabSize, 4);
			t.assert.equal(options.insertSpaces, true);
			t.assert.snapshot(options);
		});

		it('should not mutate caller object on getFormattingOptions', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.compact);
			const options = handler.getFormattingOptions();
			options.tabSize = 99;
			t.assert.notEqual(handler.getFormattingOptions().tabSize, 99);
		});
	});

	describe('Staging area management', () =>
	{
		it('should correctly track staging changes', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);
			handler.set(['c'], 3);

			const staging = handler.getStagedChanges();
			const entries = Array.from(staging.entries());
			t.assert.equal(staging.size, 2);
			t.assert.deepEqual(entries, [[_pathToKey(['b']), 2], [_pathToKey(['c']), 3]]);
			t.assert.snapshot(entries);
		});

		it('should correctly clear staging area', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.getStagedChanges().size, 1);

			handler.clearStaging();

			t.assert.equal(handler.getStagedChanges().size, 0);
			t.assert.equal(handler.get(['b']), undefined);
		});

		it('should overwrite staged changes with overwriteStaged', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			const other = newJSONC(jsoncFixtures.a1);
			other.set(['c'], 3);

			handler.overwriteStaged(other);

			const staging = handler.getStagedChanges();
			const entries = Array.from(staging.entries());
			t.assert.equal(staging.size, 1);
			t.assert.equal(handler.get(['b']), undefined);
			t.assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(entries);
		});

		it('should merge staged changes with applyStaged', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1);
			handler.set(['b'], 2);

			const other = newJSONC(jsoncFixtures.a1);
			other.set(['c'], 3);

			handler.applyStaged(other);

			const staging = handler.getStagedChanges();
			const entries = Array.from(staging.entries());
			t.assert.equal(staging.size, 2);
			t.assert.equal(handler.get(['b']), 2);
			t.assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(entries);
		});

		it('should accept a Map as staging input', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.a1, {
				staging: new Map([[_pathToKey(['b']), 2]]),
			});

			t.assert.equal(handler.get(['b']), 2);
		});
	});

	describe('Complex JSON handling', () =>
	{
		it('should correctly handle deeply nested property', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.vscodeSettings);
			t.assert.equal(
				handler.get(['terminal.integrated.profiles.windows', 'Git Bash', 'path']),
				'G:\\msys64\\bin\\bash.exe',
			);
			t.assert.equal(handler.get(['editor.tabSize']), 2);
			t.assert.equal(handler.get(['editor.formatOnSave']), true);

			const value = handler.valueOf();
			t.assert.deepEqual(value, parseJSONC(jsoncFixtures.vscodeSettings));
			t.assert.snapshot(value);
		});

		it('should correctly stringify complex JSON', (t: test.TestContext) =>
		{
			const handler = newJSONC(jsoncFixtures.vscodeSettingsMini);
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
			const defaults = _handleJsonHandlerParseOptionsCore();
			const empty = _handleJsonHandlerParseOptionsCore({});

			t.assert.deepEqual(defaults, expected);
			t.assert.deepEqual(empty, expected);
			t.assert.snapshot(defaults);
			t.assert.snapshot(empty);
		});

		it('should map allowComments to disallowComments', (t: test.TestContext) =>
		{
			const disallowComments = _handleJsonHandlerParseOptionsCore({ allowComments: false });
			const disallowTrailingComma = _handleJsonHandlerParseOptionsCore({ allowTrailingComma: false });

			t.assert.deepEqual(disallowComments, {
				disallowComments: true,
				allowTrailingComma: true,
				allowEmptyContent: false,
			});
			t.assert.deepEqual(disallowTrailingComma, {
				disallowComments: false,
				allowTrailingComma: false,
				allowEmptyContent: false,
			});
			t.assert.snapshot(disallowComments);
			t.assert.snapshot(disallowTrailingComma);
		});
	});

	describe('_eachStaging', () =>
	{
		it('should yield key, value and parsed path', (t: test.TestContext) =>
		{
			const staging = newStagingMap([
				[_pathToKey(['a', 'b']), 1],
				[_pathToKey(['items', 0]), 'x'],
			]);

			const items = [..._eachStaging(staging)];
			t.assert.deepEqual(items, [
				{ key: _pathToKey(['a', 'b']), value: 1, path: ['a', 'b'] },
				{ key: _pathToKey(['items', 0]), value: 'x', path: ['items', 0] },
			]);
			t.assert.snapshot(items);
		});
	});
});

describe('newJSONC', () =>
{
	it('should create a JsonHandler instance', (t: test.TestContext) =>
	{
		const handler = newJSONC(jsoncFixtures.a1);
		t.assert.ok(handler instanceof JsonHandler);

		handler.set(['b'], 2);

		const result = handler.valueOf();
		t.assert.deepEqual(result, { a: 1, b: 2 });
		t.assert.snapshot(result);
	});
});
