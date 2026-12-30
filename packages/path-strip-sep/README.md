# path-strip-sep - 路徑分隔符移除工具

這個模組提供了移除路徑尾部分隔符的功能。

## 功能特色 (Features)

- 移除路徑尾部分隔符
- 支援正斜線、反斜線和冒號
- 跨平台相容性
- 完全相容於 Node.js 路徑處理

## 安裝 (Installation)

```bash
yarn add path-strip-sep
yarn-tool add path-strip-sep
yt add path-strip-sep
```

## 用法 (Usage)

```ts
import pathStripSep from 'path-strip-sep';

pathStripSep('foo/bar/');   // => 'foo/bar'
pathStripSep('foo\\bar\\'); // => 'foo\bar'
pathStripSep('C:\\foo\\');  // => 'C:\foo'（冒號不屬於尾部分隔符，會保留）
```

## API 文件

### pathStripSep(input: string): string

移除輸入字串 (String) 尾部的分隔符，包括正斜線 (Forward Slash)、反斜線 (Backslash)；開頭的連續雙分隔符也會被縮減為單一分隔符。冒號不視為尾部分隔符，不會被移除。

| 參數 | 型別 (Type) | 說明 |
| --- | --- | --- |
| `input` | `string` | 要處理的路徑字串 |

回傳移除尾部分隔符後的路徑字串。此函式亦為預設匯出 (Default Export)。

