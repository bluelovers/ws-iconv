/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import * as upath from 'upath2';
import defaultPath from 'upath2';
import commonPath = require('upath2');

test('namespace imports expose the bound path methods', (t: test.TestContext) =>
{
	const { join, normalize } = upath;

	t.assert.strictEqual(join('C:\\Users\\User\\Documents', 'file.txt'), 'C:/Users/User/Documents/file.txt');
	t.assert.strictEqual(normalize('folder\\file.txt'), 'folder/file.txt');
	t.assert.strictEqual(defaultPath, commonPath);
});

test('native ESM imports expose the CommonJS instance and its methods', () =>
{
	// Run without the TypeScript loader, which can turn import() into require().
	execFileSync(process.execPath, ['--input-type=module', '--eval', String.raw`
		import assert from 'node:assert/strict';
		import { createRequire } from 'node:module';
		import * as upath from 'upath2';
		const common = createRequire(import.meta.url)('upath2');

		assert.equal(upath.default, common);
		assert.equal(upath.join('C:\\Users\\User\\Documents', 'file.txt'), 'C:/Users/User/Documents/file.txt');
		for (const key of Object.keys(common)) assert.equal(upath[key], common[key], key);
	`], { cwd: __dirname });
});
