# path-dir-normalize - 目錄路徑規範化工具

這個模組提供了目錄路徑的規範化功能，確保目錄路徑以正確的分隔符結尾。

## 主要功能

- 目錄路徑規範化
- 自動添加分隔符
- 支援自定義路徑庫
- 跨平台相容性
- 完全相容於 Node.js 路徑處理

## 安裝

```bash
yarn add path-dir-normalize
yarn-tool add path-dir-normalize
yt add path-dir-normalize
```

## 快速開始

```ts
import pathDirNormalize from 'path-dir-normalize'

pathDirNormalize('foo/bar') // 'foo/bar/'
pathDirNormalize('foo/bar/') // 'foo/bar/'
```

## API

### `pathDirNormalize(dir, pathLib?)`

預設匯出 (Default Export)。規範化目錄路徑 (Directory Path)：先以 `upath2` 規範化並移除尾部分隔符 (Trailing Separator)，再補上正確的分隔符 (Path Separator)。

- `dir`：要規範化的目錄路徑。
- `pathLib`：選填的路徑庫 (Path Lib) `IPathLibLike`，可指定 `normalize(path)` 與 `sep`；省略時使用 `upath2` 的 `normalize` 與 `sep`（`/`）。

回傳以分隔符結尾的字串。

### `createPathDirNormalize(defaultPathLib)`

建立自訂路徑庫的規範化函式：先補上預設分隔符，再交由 `defaultPathLib.normalize` 規範化。

- `defaultPathLib.normalize`：規範化函式，非函式時拋出 `TypeError`。
- `defaultPathLib.sep`：分隔符，空字串時拋出 `TypeError`。

回傳 `(dir, pathLib?) => string`。

