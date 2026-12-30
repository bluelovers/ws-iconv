# ws-iconv

以編碼 (Encoding) 處理為核心的 Node.js monorepo 工作區，收錄字元集偵測 (Charset Detection)、編碼轉換 (Encoding Conversion)、亂碼修復 (Mojibake Repair)，以及檔案系統與路徑處理等相關工具套件。

## 專案特色 (Features)

- **編碼處理**：字元集嗅探 (Charset Sniffing)、BOM 偵測、iconv 轉換與亂碼修復
- **檔案系統工具**：檔案讀寫、符號連結 (Symlink)、同步串流 (Stream) 與擴充 stat
- **路徑處理**：跨平台路徑正規化、目錄判斷與分隔符處理，支援 Windows 與 UNC 網路磁碟
- **單一職責套件**：各功能獨立發佈於 `packages/` 下，可個別引用

## 套件總覽 (Packages)

### 編碼與亂碼修復 (Encoding & Mojibake)

| 套件 | 說明 |
| --- | --- |
| [fs-iconv](./packages/fs-iconv) | 檔案系統編碼轉換讀寫 (saveFile / loadFile) |
| [iconv-jschardet](./packages/iconv-jschardet) | 以 jschardet 偵測字元集並以 iconv-lite 轉換 |
| [iconv-html-sniffer](./packages/iconv-html-sniffer) | HTML 字元集嗅探 (Big5 / GBK / UTF-8) |
| [@lazy-iconv/html-encoding-sniffer](./packages/@lazy-iconv/html-encoding-sniffer) | HTML 編碼嗅探與正規化 |
| [@lazy-iconv/mojibake](./packages/@lazy-iconv/mojibake) | 亂碼修復與跨編碼還原，附信心分數 (Confidence Score) |
| [bom-encoding](./packages/bom-encoding) | BOM (Byte Order Mark) 偵測，涵蓋 UTF-8/16/32 與 GB-18030 |
| [@bluelovers/array-buffer-to-string](./packages/array-buffer-to-string) | ArrayBuffer 依編碼轉為字串 |

### 檔案系統 (Filesystem)

| 套件 | 說明 |
| --- | --- |
| [fs-stat](./packages/fs-stat) | stat 與符號連結 (Symbolic Link) 狀態檢查 |
| [fs-symlink](./packages/fs-symlink) | 符號連結建立，支援覆寫 (Overwrite) |
| [fs-hardlink-win](./packages/fs-hardlink-win) | Windows 硬式連結 (Hardlink) 操作 |
| [fs-realpath](./packages/fs-realpath) | 原生 realpath 路徑解析 |
| [fs-remove](./packages/fs-remove) | 檔案與目錄刪除 |
| [fs-stream-sync](./packages/fs-stream-sync) | 同步串流 (Sync Stream) 讀寫 |
| [fs-target-file](./packages/fs-target-file) | 輸入／輸出檔案的非同步讀寫，預設 JSON |
| [extrastat2](./packages/extrastat2) | 擴充 stat 資訊（含 MIME 類型） |
| [@bluelovers/fs-json](./packages/@bluelovers/fs-json) | JSON 檔案讀寫，保留結尾換行 (Final EOL) |

### 路徑處理 (Path)

| 套件 | 說明 |
| --- | --- |
| [upath2](./packages/upath2) | 跨平台路徑處理，支援 win32 / posix 與命名空間 (Namespace) 路徑 |
| [path-dir-normalize](./packages/path-dir-normalize) | 確保目錄路徑以分隔符結尾 |
| [path-strip-sep](./packages/path-strip-sep) | 移除路徑結尾分隔符 |
| [path-sep-replace](./packages/path-sep-replace) | 路徑分隔符替換 |
| [path-in-dir](./packages/path-in-dir) | 判斷路徑是否位於目錄內 |
| [path-is-same](./packages/path-is-same) | 判斷兩路徑是否相同（含 realpath） |
| [path-parents](./packages/path-parents) | 列舉父目錄層級 |
| [path-is-network-drive](./packages/path-is-network-drive) | 偵測 UNC 網路磁碟路徑 |
| [find-up-paths](./packages/find-up-paths) | 向上查找指定路徑 |

### Node.js 工具 (Utilities)

| 套件 | 說明 |
| --- | --- |
| [@lazy-node/err-code](./packages/@lazy-node/err-code) | 錯誤碼列舉 (Enum) 與錯誤物件增強 |
| [@lazy-node/readlines](./packages/@lazy-node/readlines) | 低記憶體逐行讀取，支援 fd 與 Generator 介面 |
| [@lazy-node/sanitize-filename](./packages/@lazy-node/sanitize-filename) | 檔名清洗 (Sanitize) |
| [@lazy-node/windows-unsafe-filename](./packages/@lazy-node/windows-unsafe-filename) | Windows 不安全檔名檢查 |
| [@lazy-node/is-writeable-path](./packages/@lazy-node/is-writeable-path) | 檢查路徑是否可寫入 |
| [@lazy-node/util-buffer](./packages/@lazy-node/util-buffer) | Buffer 處理工具 |
| [@lazy-node/types-path](./packages/@lazy-node/types-path) | 路徑相關型別 (Types) 定義 |
| [jsonc-handler](./packages/jsonc-handler) | JSONC 讀寫，支援註解與尾隨逗號 (Trailing Comma) |
