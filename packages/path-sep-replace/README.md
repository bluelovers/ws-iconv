# path-sep-replace - 路徑分隔符替換工具

這個模組提供了路徑分隔符的替換功能，可以將路徑中的正斜線和反斜線替換為指定的分隔符。

## 功能特色 (Features)

- 路徑分隔符替換
- 網路磁碟機路徑處理
- 跨平台相容性
- 完全相容於 Node.js 路徑處理

## 安裝 (Installation)

```bash
yarn add path-sep-replace
yarn-tool add path-sep-replace
yt add path-sep-replace
```

## 用法 (Usage)

```typescript
import replacePathSep from 'path-sep-replace';

// 預設替換為 posix 分隔符
replacePathSep('foo/bar\\baz'); // 'foo/bar/baz'

// 指定替換成的分隔符
replacePathSep('foo/bar/baz', { sep: '\\' }); // 'foo\\bar\\baz'
```

網路磁碟機路徑 (Network Drive Path) 在非 posix 平台下會自動改用反斜線處理，避免共用路徑被破壞。

## API 文件

### replacePathSep(input: string, who?: { sep?: IPathSep; name?: IPathPlatformOrigin }): string

替換路徑分隔符，並將正斜線與反斜線統一為指定的分隔符。

**參數：**
- `input` (string): 要處理的路徑
- `who.sep` (IPathSep): 目標分隔符，預設為 posix 分隔符 `/`
- `who.name` (IPathPlatformOrigin): 平台類型；當非 posix 平台且輸入為網路磁碟機路徑時，強制以反斜線處理

**返回值：**
- `string`: 替換分隔符後的路徑

**預設導出：**
- `replacePathSep`

