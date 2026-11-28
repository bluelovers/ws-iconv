# @lazy-node/err-code

File system error code helpers: error code enum, type guards and error augmentation utilities.

## Installation

```bash
# Using yarn
yarn add @lazy-node/err-code

# Using yarn-tool
yarn-tool add @lazy-node/err-code
# yt is an alias for yarn-tool
yt add @lazy-node/err-code

# Using pnpm
pnpm add @lazy-node/err-code

# Using npm
npm install @lazy-node/err-code
```

## Usage

### `errcode`

Attach an error code and/or extra properties to an error object. Supports three call forms:

```ts
import errcode from '@lazy-node/err-code'
import { EnumFileSystemErrorCode } from '@lazy-node/err-code'

// (err, code)
errcode(new Error('missing'), EnumFileSystemErrorCode.ENOENT)

// (err, props)
errcode(new Error('fail'), { path: '/foo/bar' })

// (err, code, props)
errcode(new Error('missing'), EnumFileSystemErrorCode.ENOENT, { path: '/foo/bar' })
```

### `isNotFoundError`

Type guard that checks whether an error carries the `ENOENT` code:

```ts
import { isNotFoundError } from '@lazy-node/err-code'

try
{
	// ...
}
catch (e)
{
	if (isNotFoundError(e))
	{
		// file does not exist
	}
}
```

### `EnumFileSystemErrorCode`

Common POSIX file system error codes, e.g. `ENOENT`, `EEXIST`, `EACCES`, `ENOSPC`, `EINVAL`.

### Other helpers

- `_errcodeWith(error, code)` — type guard for an arbitrary error code
- `_setErrorCode(err, code)` — write `code` onto an error object
- `_setErrorProps(err, props)` — write extra properties onto an error object
- `_isFsErrorCode(code)` — check whether a string is a defined file system error code
