# upath2 - 跨平台路徑處理工具

![](https://david-dm.org/bluelovers/node-upath2.svg)

> 一個 `path` 的代理，將所有結果中的反斜線 (`\`) 替換為正斜線 (`/`)，從而實現跨平台的路徑處理。

## 功能特色 (Features)

- 跨平台路徑處理
- 自動替換反斜線為正斜線
- 完全相容於 Node.js path 模組
- 支援 Windows 和 POSIX 平台
- 內建網路磁碟機路徑處理

## 安裝 (Installation)

```bash
npm install upath2
```

## 快速開始

```ts
import * as upath from 'upath2';

upath.join('C:\\Users\\User\\Documents', 'file.txt');
// => 'C:/Users/User/Documents/file.txt'

upath.normalize('foo\\bar\\..\\baz');
// => 'foo/baz'
```

## 用法 (Usage)

### 匯入模組

```ts
import * as upath from 'upath2';
```

### 基本使用

```ts
// 原來使用 path
import * as path from 'path';

// 改用 upath2
import * as upath from 'upath2';
```

upath2 完全相容於 Node.js path 模組的 API，可以無縫替換。

### 跨平台路徑處理

```ts
// Windows 路徑
const winPath = upath.join('C:\\Users\\User\\Documents', 'file.txt');
console.log(winPath); // 'C:/Users/User/Documents/file.txt'

// POSIX 路徑
const posixPath = upath.join('/home/user', 'documents', 'file.txt');
console.log(posixPath); // '/home/user/documents/file.txt'
```

## API 文件

`upath2` 是 Node.js `path` 模組的代理 (Proxy)：所有方法沿用 `path` 的簽章 (Signature)，回傳值中的路徑分隔符 (Path Separator) 一律替換為正斜線 (`/`)。

### 主要方法

| 方法 | 說明 |
| --- | --- |
| `upath.normalize(path)` | 正規化 (Normalize) 路徑，統一為正斜線 |
| `upath.join(...paths)` | 串接路徑片段 |
| `upath.resolve(...paths)` | 解析為絕對路徑 (Absolute Path) |
| `upath.relative(from, to)` | 計算兩路徑間的相對路徑 |
| `upath.parse(path)` | 拆解路徑為 `ParsedPath` 物件 |
| `upath.basename(path, ext?)` | 取得檔案名稱 |
| `upath.dirname(path)` | 取得目錄名稱 |
| `upath.extname(path)` | 取得副檔名 (Extension) |
| `upath.isAbsolute(path)` | 判斷是否為絕對路徑 |

### 其他成員

- `upath.sep` — 固定為 `'/'`，跨平台一致。
- `upath.win32` — Windows 平台變體 (Variant)。
- `upath.posix` — POSIX 平台變體。
- `upath.PathWrap` — 可自行包裝其他 `path` 實例的類別 (Class)。

