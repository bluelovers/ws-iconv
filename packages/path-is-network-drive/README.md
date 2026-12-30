# path-is-network-drive - 網路磁碟機路徑檢查工具

這個模組提供了檢查和解析網路磁碟機路徑的功能。

## 功能特色 (Features)

- 檢查是否為網路磁碟機路徑
- 匹配網路磁碟機根路徑
- 匹配網路磁碟機詳細路徑
- 正則表達式匹配
- 跨平台相容性

## 安裝 (Installation)

```bash
yarn add path-is-network-drive
yarn-tool add path-is-network-drive
yt add path-is-network-drive
```

## 用法 (Usage)

```typescript
import pathIsNetworkDrive, { matchNetworkDriveRoot, matchNetworkDrive02 } from 'path-is-network-drive';

// 檢查是否為網路磁碟機路徑
pathIsNetworkDrive('\\\\server\\share'); // true
pathIsNetworkDrive('/home/user'); // false

// 匹配根路徑並取得伺服器名稱 (Server Name)
matchNetworkDriveRoot('\\\\server'); // [ '\\\\server', 'server', ... ]
matchNetworkDriveRoot('/home/user'); // null

// 匹配詳細路徑並取得伺服器名稱與共用名稱 (Share Name)
matchNetworkDrive02('\\\\server\\share'); // [ '\\\\server\\share', 'server', 'share', ... ]
matchNetworkDrive02('\\\\server'); // null
```

## API 文件

### pathIsNetworkDrive(input: string): boolean

檢查是否為網路磁碟機路徑。

**參數：**
- `input` (string): 要檢查的路徑

**返回值：**
- `boolean`: 為網路磁碟機路徑則返回 `true`，否則返回 `false`

### matchNetworkDriveRoot(input: string): RegExpMatchArray | null

匹配網路磁碟機根路徑並萃取伺服器名稱。

**參數：**
- `input` (string): 要匹配的路徑

**返回值：**
- `RegExpMatchArray | null`: 匹配結果，包含伺服器名稱；未匹配則返回 `null`

### matchNetworkDrive02(input: string): RegExpMatchArray | null

匹配網路磁碟機詳細路徑並萃取伺服器名稱與共用名稱。

**參數：**
- `input` (string): 要匹配的路徑

**返回值：**
- `RegExpMatchArray | null`: 匹配結果，包含伺服器名稱與共用名稱；未匹配則返回 `null`

