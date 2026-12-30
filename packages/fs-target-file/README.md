# fs-target-file - 檔案目標處理工具

這個模組提供了檔案目標處理的功能，支援讀取和寫入操作，並可以指定輸入和輸出檔案。

## 主要功能

- 檔案目標處理
- 讀取和寫入操作
- 支援 JSON 檔案
- 輸入和輸出檔案指定
- 異步處理

## 安裝

```bash
yarn add fs-target-file
yarn-tool add fs-target-file
yt add fs-target-file
```

## 快速開始

```ts
import fsTargetFile from 'fs-target-file'

// 直接傳入檔案路徑：輸入與輸出為同一個檔案
const target = fsTargetFile('data.json')

const data = await target.read()
await target.write({ foo: 'bar' })
```

也可以分別指定輸入與輸出檔案：

```ts
const target = fsTargetFile({
	inputFile: 'input.json',
	outputFile: 'output.json',
})
```

## API

### `fsTargetFile(targetOptions, options?)`

建立檔案目標處理器 (File Target Handler)，回傳具有以下成員的物件：

- `inputFile`：輸入檔案路徑 (Input File)。
- `outputFile`：輸出檔案路徑 (Output File)，未指定時預設等同於 `inputFile`。
- `read<T>(options?)`：讀取輸入檔案，回傳 `Promise<T>`。
- `write<T>(data, options?)`：將資料寫入輸出檔案，回傳 `Promise<unknown>`。
- `async()`：回傳處理器本身的 `Promise`。

參數：

- `targetOptions`：檔案路徑字串，或 `ITargetFileOptions` 物件（`inputFile` 必填、`outputFile` 選填）。
- `options`：`IFileMethodAsyncOptions` 物件，用於自訂讀寫行為。

### `fsFileMethodAsync(options?)`

建立預設的非同步讀寫函式 (Async Read/Write)，預設以 `fs-extra` 的 `readJSON` 讀取、`outputJSON` 寫入（`spaces: 2` 縮排），可藉由選項覆寫：

- `read`／`write`：自訂的讀取與寫入函式。
- `readOptions`／`writeOptions`：傳入預設讀寫函式的選項。

### `toTargetFileOptions(targetOptions)`

將檔案路徑字串或 `ITargetFileOptions` 物件標準化為 `{ inputFile, outputFile }`；傳入單一字串時兩者相同。

