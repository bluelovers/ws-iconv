# jsonc-handler

解析與修改 JSONC（含註解的 JSON，JSON with Comments）的處理器，
以 jsonc-parser 為基礎，採用暫存區 (Staging Area) 模式：
修改先寫入暫存區，直到呼叫 `stringify()` 才套用到原始 JSON 字串。

## 安裝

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

## 使用方式

```ts
import { JsonHandler, newJSONC } from 'jsonc-handler';

const handler = newJSONC('{"a": 1}');
// 或: const handler = new JsonHandler('{"a": 1}');

// 讀寫：set 先寫入暫存區，get 暫存區優先於解析結果
handler.set(['b'], 2);
handler.get(['a']); // 1
handler.get(['b']); // 2
handler.stringify(); // '{"a": 1, "b": 2}' — 只產生字串，不改變實例狀態

// 暫存區狀態：isStagedChanged 回傳暫存區大小（0 表示無變更，並非布林值）
handler.isStagedChanged(); // 1

// commit：將 stringify() 的結果存回原始文字並清空暫存區
handler.commit(); // '{"a": 1, "b": 2}'
handler.isStagedChanged(); // 0 — 暫存區已清空

// applyStaged：將外部暫存區合併進來，保留現有暫存修改
handler.set(['c'], 3);
handler.applyStaged(new Map([['d', 4]]));
handler.stringify(); // '{"a": 1, "b": 2, "c": 3, "d": 4}'

// valueOf：取得套用暫存修改後的完整物件
handler.valueOf(); // { a: 1, b: 2, c: 3, d: 4 }

// 解析錯誤：原文含無法解析的內容時 hasErrors 為 true
handler.hasErrors(); // false
handler.getErrors(); // []
```

## 特性

- **註解與尾隨逗號**：預設允許 JSON 註解 (Comments) 與尾隨逗號 (Trailing Comma)，可經選項關閉
- **暫存區 (Staging Area)**：`set` / `delete` 只修改暫存區，`stringify()` 才依序套用修改與格式化
- **格式偵測 (Format Detection)**：自動偵測原文縮排（Tab、2 或 4 空格），使用者明確指定的格式化選項優先
- **解析錯誤回報**：`getErrors()` / `hasErrors()` 取得解析錯誤

## API 摘要

### 建立實例

| 函式 | 說明 |
| --- | --- |
| `newJSONC(text, options?)` | 建立 `JsonHandler` 實例（亦為預設匯出 default export） |
| `parseJSONC(text, options?, errors?)` | 直接解析 JSON 文字並回傳資料，不建立實例 |

### JsonHandler 方法

- 讀寫：`get` / `set` / `delete` / `has` / `reset` / `stringify` / `commit` / `valueOf`
- 暫存區：`overwriteStaged` / `applyStaged` / `getStagedChanges` / `clearStaging` / `isStagedChanged`
- 選項與錯誤：`getFormattingOptions` / `setFormattingOptions` / `getErrors` / `hasErrors`
- 其他：`getSourceText` / `getParsedData` / `asType`

### 其他匯出

- `detectFormat(text)` — 偵測 JSON 文字的格式化選項 (Formatting Options)
- `JsonHandlerError` — JSON 解析錯誤型別，攜帶解析錯誤陣列與原始文字

## 設定

建立實例時可透過 `newJSONC(text, options)` 或 `new JsonHandler(text, options)` 傳入 `IJsonHandlerOptions`：

| 選項 | 說明 |
| --- | --- |
| `allowComments` / `disallowComments` | 是否允許 JSON 註解 (Comments)；預設允許，明確設為 `false` 才禁止 |
| `allowTrailingComma` | 是否允許尾隨逗號 (Trailing Comma)；預設允許，設為 `false` 關閉 |
| `allowEmptyContent` | 是否允許空白內容；預設 `false` |
| `formattingOptions` | 自訂格式化選項 (Formatting Options)，優先於自動偵測的縮排與換行 |
| `staging` | 初始暫存區 (Staging Area)，可傳入 Map、鍵值對序列或另一個 `JsonHandler` 實例 |
| `instanceOptions.verbose` | 是否輸出解析錯誤等執行資訊 (Verbose Logging)；亦可寫為頂層 `verbose` |
