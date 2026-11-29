/// <reference types="node" />
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parse as parseJSONCValue } from 'jsonc-parser';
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

/*
============================================
Test Utilities
============================================
*/

/**
 * Create a JsonHandler instance
 */
function createHandler(json: string): JsonHandler
{
	return new JsonHandler(json);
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
		it('should correctly parse and read string property', () =>
		{
			const handler = createHandler('{"name": "test", "value": 123}');
			assert.equal(handler.get(['name']), 'test');
		});

		it('should correctly parse and read number property', () =>
		{
			const handler = createHandler('{"name": "test", "value": 123}');
			assert.equal(handler.get(['value']), 123);
		});

		it('should return undefined for non-existent property', () =>
		{
			const handler = createHandler('{"name": "test"}');
			assert.equal(handler.get(['nonexistent']), undefined);
		});

		it('should keep source text untouched', () =>
		{
			const handler = createHandler('{"a": 1}');
			assert.equal(handler.getSourceText(), '{"a": 1}');
		});
	});

	describe('Write and staging functionality', () =>
	{
		it('should store new property in staging area', () =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);
			assert.equal(handler.get(['b']), 2);
			assert.equal(handler.isStagedChanged(), 1);
		});

		it('should override original property and store in staging', () =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['a'], 100);
			assert.equal(handler.get(['a']), 100);
		});

		it('staging should not affect original data', () =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);
			assert.equal(handler.getSourceText(), '{"a": 1}');
		});
	});

	describe('Stringify functionality', () =>
	{
		it('should correctly stringify JSON with new property', (t) =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { a: 1, b: 2 });
			assert.ok(result.includes('"b": 2'), 'staged property should be written');

			t.assert.snapshot(result);
		});

		it('should correctly stringify JSON with overridden property', (t) =>
		{
			const handler = createHandler('{"a": 1, "b": 2}');
			handler.set(['a'], 100);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { a: 100, b: 2 });
			assert.ok(!result.includes('"a": 1,'), 'old value should be replaced');

			t.assert.snapshot(result);
		});

		it('should preserve original formatting settings', (t) =>
		{
			const handler = createHandler('{\n  "a": 1\n}');
			handler.set(['b'], 2);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { a: 1, b: 2 });
			assert.ok(!result.includes('\t'), '2-space indentation should be kept');
			assert.ok(result.includes('\n  "b": 2'), 'new property should use 2-space indent');

			t.assert.snapshot(result);
		});

		it('should normalize compact JSON with detected indent', (t) =>
		{
			const handler = createHandler('{\n    "a": 1}');
			handler.set(['b'], 2);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { a: 1, b: 2 });
			assert.ok(result.includes('\n    "b": 2'), 'new property should use 4-space indent');

			t.assert.snapshot(result);
		});
	});

	describe('Nested object handling', () =>
	{
		it('should correctly read nested property', () =>
		{
			const handler = createHandler('{"user": {"name": "John", "age": 30}}');
			assert.equal(handler.get(['user', 'name']), 'John');
			assert.equal(handler.get(['user', 'age']), 30);
		});

		it('should correctly set nested new property', () =>
		{
			const handler = createHandler('{"user": {"name": "John"}}');
			handler.set(['user', 'email'], 'john@example.com');
			assert.equal(handler.get(['user', 'email']), 'john@example.com');
		});

		it('stringify should include nested new property', (t) =>
		{
			const handler = createHandler('{"user": {"name": "John"}}');
			handler.set(['user', 'age'], 30);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { user: { name: 'John', age: 30 } });

			t.assert.snapshot(result);
		});

		it('has() should reflect staged and parsed values', () =>
		{
			const handler = createHandler('{"user": {"name": "John"}}');
			assert.equal(handler.has(['user', 'name']), true);
			assert.equal(handler.has(['user', 'email']), false);

			handler.set(['user', 'email'], 'john@example.com');
			assert.equal(handler.has(['user', 'email']), true);

			handler.set(['user', 'email'], undefined);
			assert.equal(handler.has(['user', 'email']), false);
		});
	});

	describe('Array handling', () =>
	{
		it('should correctly read array elements', () =>
		{
			const handler = createHandler('{"items": [1, 2, 3]}');
			assert.equal(handler.get(['items', 0]), 1);
			assert.equal(handler.get(['items', 1]), 2);
			assert.equal(handler.get(['items', 2]), 3);
		});

		it('should correctly modify array element', () =>
		{
			const handler = createHandler('{"items": [1, 2, 3]}');
			handler.set(['items', 1], 20);
			assert.equal(handler.get(['items', 1]), 20);
		});

		it('stringify should include array modification', (t) =>
		{
			const handler = createHandler('{"items": [1, 2, 3]}');
			handler.set(['items', 1], 20);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { items: [1, 20, 3] });

			t.assert.snapshot(result);
		});
	});

	describe('Delete functionality', () =>
	{
		it('should correctly delete property', () =>
		{
			const handler = createHandler('{"a": 1, "b": 2, "c": 3}');
			assert.equal(handler.has(['b']), true);
			assert.equal(handler.delete(['b']), true);
			assert.equal(handler.has(['b']), false);
		});

		it('should return false when deleting non-existent property', () =>
		{
			const handler = createHandler('{"a": 1}');
			assert.equal(handler.delete(['nonexistent']), false);
		});

		it('stringify after delete should not contain the property', (t) =>
		{
			const handler = createHandler('{"a": 1, "b": 2}');
			handler.delete(['b']);

			const result = handler.stringify();
			assert.deepEqual(JSON.parse(result), { a: 1 });
			assert.ok(!result.includes('"b"'), 'deleted property should be removed');

			t.assert.snapshot(result);
		});
	});

	describe('Format detection', () =>
	{
		it('should detect Tab indentation', (t) =>
		{
			const jsonWithTabs = '{\n\t"key": "value"\n}';
			const options = detectFormat(jsonWithTabs);
			assert.deepEqual(options, { insertSpaces: false, tabSize: 2, keepLines: true });
			t.assert.snapshot(options);
		});

		it('should detect 2-space indentation', (t) =>
		{
			const jsonWith2Spaces = '{\n  "key": "value"\n}';
			const options = detectFormat(jsonWith2Spaces);
			assert.deepEqual(options, { insertSpaces: true, tabSize: 2, keepLines: true });
			t.assert.snapshot(options);
		});

		it('should detect 4-space indentation', (t) =>
		{
			const jsonWith4Spaces = '{\n    "key": "value"\n}';
			const options = detectFormat(jsonWith4Spaces);
			assert.deepEqual(options, { insertSpaces: true, tabSize: 4, keepLines: true });
			t.assert.snapshot(options);
		});

		it('should fallback to default options', (t) =>
		{
			const options = detectFormat('{"key":"value"}');
			assert.deepEqual(options, { insertSpaces: true, tabSize: 2, keepLines: true });
			t.assert.snapshot(options);
		});
	});

	describe('Comment handling', () =>
	{
		it('should correctly parse JSON with comments', () =>
		{
			const jsonWithComments = `{
	// This is a comment
	"name": "test", /* Block comment */
	"value": 123
}`;
			const handler = createHandler(jsonWithComments);
			assert.equal(handler.get(['name']), 'test');
			assert.equal(handler.get(['value']), 123);
		});

		it('stringify should preserve comments', (t) =>
		{
			const jsonWithComments = `{
	// This is a comment
	"name": "test"
}`;
			const handler = createHandler(jsonWithComments);
			handler.set(['value'], 123);

			const result = handler.stringify();
			assert.deepEqual(parseJSONCValue(result), { name: 'test', value: 123 });
			assert.ok(result.includes('// This is a comment'), 'comment should be kept');

			t.assert.snapshot(result);
		});
	});

	describe('Error handling', () =>
	{
		it('should tolerate invalid JSON with trailing comma', () =>
		{
			const invalidJson = '{"a": 1, }';
			const handler = createHandler(invalidJson);
			assert.equal(handler.get(['a']), 1);
		});

		it('should record no parse errors for trailing comma', (t) =>
		{
			const handler = createHandler('{"a": 1, }');
			assert.equal(handler.hasErrors(), false);
			assert.deepEqual(handler.getErrors(), []);

			t.assert.snapshot(handler.getErrors());
		});

		it('should record parse errors for broken JSON', (t) =>
		{
			const handler = createHandler('{"a": ');
			assert.equal(handler.hasErrors(), true);

			const errors = handler.getErrors();
			assert.ok(errors.length > 0, 'should record at least one parse error');
			errors.forEach((err) =>
			{
				assert.equal(typeof err.error, 'number');
				assert.equal(typeof err.offset, 'number');
				assert.equal(typeof err.length, 'number');
			});

			t.assert.snapshot(errors);
		});

		it('should convert parse errors to logs', (t) =>
		{
			const handler = createHandler('{"a": ');
			const logs = _handleJsonHandlerParseErrorsToLogs(handler.getErrors());

			assert.equal(logs.length, 1);
			assert.match(logs[0], /發現 2 個問題/);
			assert.match(logs[0], /ValueExpected/);

			t.assert.snapshot(logs);
		});

		it('should return empty logs when there is no parse error', () =>
		{
			const logs = _handleJsonHandlerParseErrorsToLogs([]);
			assert.deepEqual(logs, []);
		});
	});

	describe('valueOf - get complete object', () =>
	{
		it('should return complete object including staged changes', (t) =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);
			handler.set(['c'], { nested: true });

			const value = handler.valueOf();
			assert.equal(value.a, 1);
			assert.equal(value.b, 2);
			assert.deepEqual(value.c, { nested: true });
			t.assert.snapshot(value);
		});
	});

	describe('Reset functionality', () =>
	{
		it('should clear staging and preserve original data', () =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);
			assert.equal(handler.get(['b']), 2);

			handler.reset();
			assert.equal(handler.get(['b']), undefined);
			assert.equal(handler.get(['a']), 1);
			assert.equal(handler.isStagedChanged(), 0);
		});
	});

	describe('Formatting options', () =>
	{
		it('should correctly set formatting options', (t) =>
		{
			const handler = createHandler('{"a":1}');
			handler.setFormattingOptions({ tabSize: 4, insertSpaces: true });

			const options = handler.getFormattingOptions();
			assert.equal(options.tabSize, 4);
			assert.equal(options.insertSpaces, true);
			t.assert.snapshot(options);
		});

		it('should not mutate caller object on getFormattingOptions', () =>
		{
			const handler = createHandler('{"a":1}');
			const options = handler.getFormattingOptions();
			options.tabSize = 99;
			assert.notEqual(handler.getFormattingOptions().tabSize, 99);
		});
	});

	describe('Staging area management', () =>
	{
		it('should correctly track staging changes', (t) =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);
			handler.set(['c'], 3);

			assert.equal(handler.getStagedChanges().size, 2);
			assert.deepEqual(
				Array.from(handler.getStagedChanges().entries()),
				[['["b"]', 2], ['["c"]', 3]],
			);

			t.assert.snapshot(Array.from(handler.getStagedChanges().entries()));
		});

		it('should correctly clear staging area', () =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);

			assert.equal(handler.get(['b']), 2);
			assert.equal(handler.getStagedChanges().size, 1);

			handler.clearStaging();

			assert.equal(handler.getStagedChanges().size, 0);
			assert.equal(handler.get(['b']), undefined);
		});

		it('should overwrite staged changes with overwriteStaged', (t) =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);

			const other = createHandler('{"a": 1}');
			other.set(['c'], 3);

			handler.overwriteStaged(other);

			assert.equal(handler.getStagedChanges().size, 1);
			assert.equal(handler.get(['b']), undefined);
			assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(Array.from(handler.getStagedChanges().entries()));
		});

		it('should merge staged changes with applyStaged', (t) =>
		{
			const handler = createHandler('{"a": 1}');
			handler.set(['b'], 2);

			const other = createHandler('{"a": 1}');
			other.set(['c'], 3);

			handler.applyStaged(other);

			assert.equal(handler.getStagedChanges().size, 2);
			assert.equal(handler.get(['b']), 2);
			assert.equal(handler.get(['c']), 3);
			t.assert.snapshot(Array.from(handler.getStagedChanges().entries()));
		});

		it('should accept a Map as staging input', () =>
		{
			const handler = new JsonHandler('{"a": 1}', {
				staging: new Map([['["b"]', 2]]),
			});

			assert.equal(handler.get(['b']), 2);
		});
	});

	describe('Complex JSON handling', () =>
	{
		it('should correctly handle deeply nested property', (t) =>
		{
			const complexJson = `{
	"terminal.integrated.profiles.windows": {
		"Git Bash": {
			"path": "G:\\\\msys64\\\\bin\\\\bash.exe"
		}
	},
	"editor.tabSize": 2,
	"editor.formatOnSave": true
}`;
			const handler = createHandler(complexJson);
			assert.equal(
				handler.get(['terminal.integrated.profiles.windows', 'Git Bash', 'path']),
				'G:\\msys64\\bin\\bash.exe',
			);
			assert.equal(handler.get(['editor.tabSize']), 2);
			assert.equal(handler.get(['editor.formatOnSave']), true);

			const value = handler.valueOf();
			assert.equal(value['editor.tabSize'], 2);
			assert.equal(value['editor.formatOnSave'], true);
			assert.equal(
				value['terminal.integrated.profiles.windows']['Git Bash'].path,
				'G:\\msys64\\bin\\bash.exe',
			);

			t.assert.snapshot(value);
		});

		it('should correctly stringify complex JSON', (t) =>
		{
			const complexJson = `{
	"editor.tabSize": 2,
	"editor.formatOnSave": true
}`;
			const handler = createHandler(complexJson);
			handler.set(['editor.fontSize'], 14);
			handler.set(['editor', 'fontSize'], 14);

			const result = handler.stringify();
			assert.ok(result.includes('"editor.fontSize": 14'), 'flat key should be staged');
			assert.ok(result.includes('"fontSize": 14'), 'nested key should be staged');

			t.assert.snapshot(result);

			const value = handler.valueOf();
			assert.equal(value['editor.fontSize'], 14);
			assert.equal(value.editor.fontSize, 14);
			t.assert.snapshot(value);
		});
	});
});

describe('helpers', () =>
{
	describe('_pathToKey / _keyToPath', () =>
	{
		it('should serialize path to JSON string key', () =>
		{
			assert.equal(_pathToKey(['editor', 'tabSize']), '["editor","tabSize"]');
			assert.equal(_pathToKey(['items', 0]), '["items",0]');
		});

		it('should round-trip path and key', () =>
		{
			const path = ['a', 'b', 1];
			assert.deepEqual(_keyToPath(_pathToKey(path)), path);
		});

		it('should throw TypeError for empty path', () =>
		{
			assert.throws(() => _pathToKey([]), {
				name: 'TypeError',
				message: 'path should be Array. but got []',
			});
		});

		it('should throw TypeError for non-array path', () =>
		{
			// @ts-expect-error - runtime guard
			assert.throws(() => _pathToKey('a'), TypeError);
		});
	});

	describe('_handleJsonHandlerParseOptionsCore', () =>
	{
		it('should default to allow comments and trailing comma', (t) =>
		{
			const expected = { disallowComments: false, allowTrailingComma: true, allowEmptyContent: false };
			assert.deepEqual(_handleJsonHandlerParseOptionsCore(), expected);
			assert.deepEqual(_handleJsonHandlerParseOptionsCore({}), expected);

			t.assert.snapshot(_handleJsonHandlerParseOptionsCore());
			t.assert.snapshot(_handleJsonHandlerParseOptionsCore({}));
		});

		it('should map allowComments to disallowComments', (t) =>
		{
			assert.deepEqual(_handleJsonHandlerParseOptionsCore({ allowComments: false }), {
				disallowComments: true,
				allowTrailingComma: true,
				allowEmptyContent: false,
			});
			assert.deepEqual(_handleJsonHandlerParseOptionsCore({ allowTrailingComma: false }), {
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
		it('should yield key, value and parsed path', (t) =>
		{
			const staging = new Map<string, any>([
				['["a","b"]', 1],
				['["items",0]', 'x'],
			]);

			const items = [..._eachStaging(staging)];
			assert.deepEqual(items, [
				{ key: '["a","b"]', value: 1, path: ['a', 'b'] },
				{ key: '["items",0]', value: 'x', path: ['items', 0] },
			]);

			t.assert.snapshot(items);
		});
	});
});

describe('parseJSONC', () =>
{
	it('should create a JsonHandler instance (default export)', (t) =>
	{
		const handler = parseJSONC('{"a": 1}');
		assert.ok(handler instanceof JsonHandler);

		handler.set(['b'], 2);

		const result = handler.stringify();
		assert.deepEqual(JSON.parse(result), { a: 1, b: 2 });

		t.assert.snapshot(result);
	});
});
