# iconv-html-sniffer

HTML 編碼嗅探工具，結合 HTML 編碼檢測與字元編碼轉換，將 HTML 緩衝區 (Buffer) 解碼為字串。

## 主要功能

- 以 `html-encoding-sniffer` 嗅探 HTML 緩衝區的編碼 (Encoding)，支援預設編碼 (Default Encoding) 與傳輸層編碼標籤 (Transport Layer Encoding Label)
- 以 `iconv-jschardet` 依嗅探結果將位元組 (Bytes) 解碼 (Decode) 為字串
- 可注入自訂的嗅探函式 (Sniff Function)

## install

```bash
yarn add iconv-html-sniffer
yarn-tool add iconv-html-sniffer
yt add iconv-html-sniffer
```

## 用法

```ts
import createIconvDecode from 'iconv-html-sniffer'

const decode = createIconvDecode('utf-8')

const text = decode(buffer)
```

## API

### `createIconvDecode(defaultEncodingBase?, sniffHTMLEncoding?)`

預設匯出 (Default Export)。建立解碼函式：先以嗅探函式判定 HTML 編碼，再以 `iconv-jschardet` 解碼。

- `defaultEncodingBase`：嗅探失敗時使用的預設編碼。
- `sniffHTMLEncoding`：自訂的嗅探函式，省略時以 `createSniffHTMLEncoding` 建立。

回傳 `(buf, defaultEncoding?, transportLayerEncodingLabel?) => string`。

### `createSniffHTMLEncoding(defaultEncodingBase)`

僅建立編碼嗅探函式 (Encoding Sniff Function)，回傳與 `html-encoding-sniffer` 相同簽章的函式：`(buf, defaultEncoding?, transportLayerEncodingLabel?) => string`。

