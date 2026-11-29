# jsonc-handler

解析與修改 JSONC（含註解的 JSON，JSON with Comments）的處理器，
以 jsonc-parser 為基礎，採用暫存區 (Staging Area) 模式：
修改先寫入暫存區，直到呼叫 `stringify()` 才套用到原始 JSON 字串。

## 安裝 / Installation

```bash
# Using yarn
yarn add jsonc-handler

# Using yarn-tool
yarn-tool add jsonc-handler
# yt is an alias for yarn-tool
yt add jsonc-handler

# Using pnpm
pnpm add jsonc-handler

# Using npm
npm install jsonc-handler
```

## 使用方式 / Usage

```ts
import { JsonHandler, newJSONC } from 'jsonc-handler';

const handler = newJSONC('{"a": 1}');
// 或: const handler = new JsonHandler('{"a": 1}');

handler.set(['b'], 2);

handler.get(['a']); // 1
handler.get(['b']); // 2

handler.stringify(); // '{"a": 1, "b": 2}'
```

## 特性 / Features

- **註解與尾隨逗號**：預設允許 JSON 註解 (Comments) 與尾隨逗號 (Trailing Comma)，可經選項關閉
- **暫存區 (Staging Area)**：`set` / `delete` 只修改暫存區，`stringify()` 才依序套用修改與格式化
- **格式偵測 (Format Detection)**：自動偵測原文縮排（Tab、2 或 4 空格），使用者明確指定的格式化選項優先
- **解析錯誤回報**：`getErrors()` / `hasErrors()` 取得解析錯誤；`verbose` 預設開啟，有錯誤時輸出警告

## API 摘要 / API Overview

### 建立實例 / Create

| 函式 | 說明 |
| --- | --- |
| `newJSONC(text, options?)` | 建立 `JsonHandler` 實例（亦為預設匯出 default export） |
| `parseJSONC(text, options?, errors?)` | 直接解析 JSON 文字並回傳資料，不建立實例 |

### JsonHandler 方法 / Methods

- 讀寫：`get` / `set` / `delete` / `has` / `reset` / `stringify` / `valueOf`
- 暫存區：`overwriteStaged` / `applyStaged` / `getStagedChanges` / `clearStaging` / `isStagedChanged`
- 選項與錯誤：`getFormattingOptions` / `setFormattingOptions` / `getErrors` / `hasErrors`
- 其他：`getSourceText` / `getParsedData` / `asType`

### 其他匯出 / Other Exports

- `detectFormat(text)` — 偵測 JSON 文字的格式化選項 (Formatting Options)
- `JsonHandlerError` — JSON 解析錯誤型別，攜帶解析錯誤陣列與原始文字

## 授權 / License

ISC

