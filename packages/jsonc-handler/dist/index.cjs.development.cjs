'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var jsoncParser = require('jsonc-parser');

/**
 * 格式偵測的效能保護上限 (Safety limits) - performance protection for format detection
 *
 * @type {number}
 */
const MAX_CHARS = 2000;
const MAX_LINES = 30;
/**
 * 偵測 JSON 文字的格式化選項 (Detect Formatting Options)
 *
 * 掃描文字開頭的數行，自動判斷縮排 (Indentation) 的類型（Tab 或空格）與寬度（2 或 4 空格），
 * 無法判斷時沿用預設值
 *
 * @param text - JSON 文字
 * @returns 偵測到的格式化選項
 */
function detectFormat(text) {
  const options = {
    insertSpaces: true,
    tabSize: 2,
    keepLines: true
  };
  text = text.slice(0, MAX_CHARS);
  const scanner = jsoncParser.createScanner(text, false);
  let kind = scanner.scan();
  let lineCount = 0;
  let preKind;
  while (kind !== 17 /* SyntaxKind.EOF */ && lineCount < MAX_LINES) {
    const value = scanner.getTokenValue();
    if (kind === 14 /* SyntaxKind.LineBreakTrivia */) {
      lineCount++;
    } else if (kind === 15 /* SyntaxKind.Trivia */ && preKind === 14 /* SyntaxKind.LineBreakTrivia */) {
      var _value$match;
      const indent = (_value$match = value.match(/^\n?( +|\t+)$/)) === null || _value$match === void 0 ? void 0 : _value$match[1];
      if (indent) {
        if (indent[0] === '\t') {
          options.insertSpaces = false;
        } else if (indent.length === 2 || indent.length === 4) {
          options.insertSpaces = true;
          options.tabSize = indent.length;
        }
        break;
      }
    }
    preKind = kind;
    kind = scanner.scan();
  }
  return options;
}

/**
 * 處理解析選項的核心邏輯
 *
 * 將 IJsonHandlerOptions 轉換為 IJsonHandlerParseOptions
 *
 * @param options - JSON 處理器選項
 * @returns 解析選項
 */
function _handleJsonHandlerParseOptionsCore(options = {}) {
  var _options$disallowComm, _options$allowEmptyCo;
  return {
    disallowComments: (_options$disallowComm = options.disallowComments) !== null && _options$disallowComm !== void 0 ? _options$disallowComm : options.allowComments === false,
    allowTrailingComma: options.allowTrailingComma !== false,
    allowEmptyContent: (_options$allowEmptyCo = options.allowEmptyContent) !== null && _options$allowEmptyCo !== void 0 ? _options$allowEmptyCo : false
  };
}
/**
 * 處理格式化選項的核心邏輯
 *
 * 自動偵測 JSON 格式，並與使用者提供的選項合併
 *
 * @param text - JSON 文字
 * @param formattingOptions - 使用者提供的格式化選項
 * @returns 合併後的格式化選項
 */
function _handleJsonHandlerFormattingOptionsCore(text, formattingOptions = {}) {
  const detect = detectFormat(text);
  formattingOptions = {
    ...formattingOptions
  };
  for (const key in detect) {
    if (typeof formattingOptions[key] === 'undefined') {
      // @ts-ignore
      formattingOptions[key] = detect[key];
    }
  }
  return formattingOptions;
}
/**
 * 處理實例選項的核心邏輯
 *
 * 合併 instanceOptions 與頂層同名選項
 *
 * @param options - JSON 處理器選項
 * @returns 實例選項
 */
function _handleJsonHandlerInstanceOptionsCore(options = {}) {
  var _options$instanceOpti, _options$instanceOpti2;
  return {
    ...options.instanceOptions,
    verbose: (_options$instanceOpti = (_options$instanceOpti2 = options.instanceOptions) === null || _options$instanceOpti2 === void 0 ? void 0 : _options$instanceOpti2.verbose) !== null && _options$instanceOpti !== void 0 ? _options$instanceOpti : options.verbose
  };
}

class JsonHandlerError extends Error {
  constructor(message, errors, originalText) {
    super(message);
    this.errors = errors;
    this.originalText = originalText;
    this.name = 'JsonHandlerError';
  }
  /**
   * 取得錯誤的詳細描述
   *
   * @returns 錯誤描述陣列，每個元素包含行號、錯誤碼和位置資訊
   */
  getErrorDetails() {
    return this.errors.map(err => {
      const codeName = jsoncParser.printParseErrorCode(err.error);
      const line = this.originalText.substring(0, err.offset).split('\n').length;
      return `行 ${line}: ${codeName} (位置: ${err.offset}, 長度: ${err.length})`;
    });
  }
}
/**
 * 將解析錯誤轉換為日誌訊息
 *
 * @param parseErrors - 解析錯誤陣列
 * @returns 日誌訊息陣列
 */
function _handleJsonHandlerParseErrorsToLogs(parseErrors) {
  const logs = [];
  if (parseErrors.length > 0) {
    logs.push(`[JsonHandler] 解析 JSON 時發現 ${parseErrors.length} 個問題：\n` + parseErrors.map(err => `  - ${jsoncParser.printParseErrorCode(err.error)} (位置: ${err.offset})`).join('\n'));
  }
  return logs;
}
/**
 * 列印日誌訊息
 *
 * @param logs - 日誌訊息陣列
 * @param fnOrType - 日誌函式或 console 方法名稱 (預設: 'log')
 */
function _printLogs(logs, fnOrType) {
  const fn = typeof fnOrType === 'function' ? fnOrType : log => console[fnOrType](log);
  logs.every((log, i) => {
    fn(log);
    return i < 5;
  });
}

/**
 * 將 JSON 路徑轉換為鍵值字串
 *
 * @param path - JSON 路徑 (例如: ['a', 'b'] 或 ['editor', 'tabSize'])
 * @returns 鍵值字串 (JSON 格式)
 * @throws TypeError 當 path 為空或不是陣列時
 */
function _pathToKey(path) {
  const key = JSON.stringify(path);
  if (!(path !== null && path !== void 0 && path.length) || !Array.isArray(path)) {
    throw new TypeError(`path should be Array. but got ${key}`);
  }
  return key;
}
/**
 * 將鍵值字串轉換為 JSON 路徑
 *
 * @param key - 鍵值字串 (JSON 格式)
 * @returns JSON 路徑陣列
 */
function _keyToPath(key) {
  return JSON.parse(key);
}
/**
 * 驗證暫存區條目格式
 *
 * 通過時以 asserts 收窄 entry 型別
 *
 * @param entry - 待驗證的暫存區條目
 * @throws TypeError 當 key 不是字串、或 path 不是陣列時
 */
function assertStagingEntry(entry) {
  var _entry$key, _entry$path;
  if (typeof entry.key !== 'string' || !((_entry$key = entry.key) !== null && _entry$key !== void 0 && _entry$key.length)) {
    throw new TypeError(`staging entry key should be string. but got ${entry.key}`);
  }
  if (!((_entry$path = entry.path) !== null && _entry$path !== void 0 && _entry$path.length) || !Array.isArray(entry.path)) {
    throw new TypeError(`staging entry path should be Array. but got ${entry.path}`);
  }
}
/**
 * 遍歷暫存區的產生器函式
 *
 * @param staging - 暫存區 Map
 * @param opts - 迭代選項，verfiyEntry 為 true 時逐筆驗證條目格式
 * @yield { key, value, path } - 每次迭代回傳鍵、值和路徑
 */
function* _eachStaging(staging, opts) {
  var _opts$verfiyEntry;
  const verfiyEntry = (_opts$verfiyEntry = opts === null || opts === void 0 ? void 0 : opts.verfiyEntry) !== null && _opts$verfiyEntry !== void 0 ? _opts$verfiyEntry : false;
  for (const [key, value] of staging) {
    const path = _keyToPath(key);
    const entry = {
      key,
      value,
      path
    };
    if (verfiyEntry) {
      assertStagingEntry(entry);
    }
    yield entry;
  }
}
/**
 * 建立暫存區 Map
 *
 * 來源可為 Map、可迭代鍵值對或 JsonHandler 實例（取其暫存修改）；
 * 輸入為 undefined 時依選項決定拋錯或回傳空 Map
 *
 * @param staging - 暫存區輸入來源
 * @param opts - 建立選項
 * @returns 新的暫存區 Map
 * @throws TypeError 當輸入不是物件、或輸入為 null / undefined 且指定 throwIfUndefined 時
 */
function newStagingMap(staging, opts) {
  if (typeof staging !== 'undefined' && staging !== null) {
    if (typeof staging !== 'object') {
      throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof staging}: ${staging}`);
    } else if (staging instanceof JsonHandler) {
      staging = staging.getStagedChanges();
    }
    if (opts !== null && opts !== void 0 && opts.verfiyEntry) {
      _eachStaging(staging, opts);
    }
    return new Map(staging);
  } else if (opts !== null && opts !== void 0 && opts.throwIfUndefined) {
    throw new TypeError('staging is undefined');
  }
  return new Map();
}
/**
 * JSON 處理器
 *
 * 功能說明:
 * - 分析: parse 與 detectFormat - 解析 JSON 並偵測格式
 * - 寫入: set 將修改存入暫存區 (staging)
 * - 讀取: get 先讀取暫存區，若不存在則讀取解析後的物件
 * - 刪除: delete 從暫存區刪除或標記為 undefined
 * - 字串化: stringify 將暫存修改應用到原始 JSON 字串，然後套用 format + applyEdits
 * - 錯誤處理: 發生錯誤時記錄並提供詳細資訊
 *
 * 設計模式:
 * - 使用 Staging Area 模式: 修改先存入暫存區，直到呼叫 stringify 才實際應用
 * - 支援原地修改: 可在呼叫 stringify 前多次 set/delete
 *
 * @example
 * ```ts
 * const handler = new JsonHandler('{"a": 1}');
 * handler.set(['b'], 2);
 * console.log(handler.get(['a'])); // 1
 * console.log(handler.get(['b'])); // 2
 * console.log(handler.stringify()); // '{"a": 1, "b": 2}'
 * ```
 */
class JsonHandler {
  /**
   * 建立一個 JsonHandler 實例
   *
   * 解析錯誤不會中斷建立，可經 getErrors() 取得；
   * verbose 開啟時輸出警告
   *
   * @param text - JSON 文字 (可包含註解或尾隨逗號)
   * @param options - 選項
   */
  constructor(text, options = {}) {
    this.staging = new Map();
    this.parseErrors = [];
    this.sourceText = text;
    this.parseOptions = _handleJsonHandlerParseOptionsCore(options);
    this.reset();
    if (options.staging) {
      this.staging = newStagingMap(options.staging);
    }
    this.formattingOptions = _handleJsonHandlerFormattingOptionsCore(text, options.formattingOptions);
    this.instanceOptions = _handleJsonHandlerInstanceOptionsCore(options);
    if (this.instanceOptions.verbose && this.parseErrors.length > 0) {
      _printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), 'warn');
    }
  }
  reset() {
    this.staging.clear();
    this.parsedData = this.getParsedData(true);
  }
  /**
   * 取得解析後的資料
   *
   * @param refreshErrors - 若為 true，重新解析前清空既有的解析錯誤並重新收集；預設 false 不更新錯誤清單
   * @returns 解析後的 JSON 物件
   */
  getParsedData(refreshErrors) {
    return jsoncParser.parse(this.sourceText, refreshErrors ? this.parseErrors = [] : [], this.parseOptions);
  }
  /**
   * 從解析後的物件中取得指定路徑的值 (不含暫存區)
   *
   * @param path - JSON 路徑
   * @returns 路徑對應的值，若不存在則返回 undefined
   */
  getValueFromParsed(path) {
    let current = this.parsedData;
    for (const segment of path) {
      if (current === null || current === undefined) {
        return undefined;
      }
      current = current[segment];
    }
    return current;
  }
  /**
   * 讀取指定路徑的值
   *
   * 優先順序 (Priority):
   * 1. 暫存區 (staging) 中的值 - 先檢查此處
   * 2. 解析後物件中的值 - 若暫存區沒有則讀取此處
   *
   * @param path - JSON 路徑 (例如: ['a'] 或 ['user', 'name'])
   * @returns 路徑對應的值，若不存在則返回 undefined
   */
  get(path) {
    const key = _pathToKey(path);
    if (this.staging.has(key)) {
      return this.staging.get(key);
    }
    return this.getValueFromParsed(path);
  }
  /**
   * 設定指定路徑的值 (存入暫存區)
   *
   * 設定的值會存入暫存區，直到呼叫 stringify 才會應用到原始 JSON
   *
   * @param path - JSON 路徑
   * @param value - 要設定的值
   */
  set(path, value) {
    const key = _pathToKey(path);
    this.staging.set(key, value);
  }
  /**
   * 刪除指定路徑的值
   *
   * 從暫存區刪除，若原始資料中存在則設為 undefined (stringify 時會移除)
   *
   * @param path - JSON 路徑
   * @returns 是否成功刪除
   */
  delete(path) {
    const key = _pathToKey(path);
    const deletedFromStaging = this.staging.delete(key);
    if (this.getValueFromParsed(path) !== undefined) {
      this.staging.set(key, undefined);
      return true;
    }
    return deletedFromStaging;
  }
  /**
   * 檢查指定路徑是否存在
   *
   * 優先檢查暫存區，再檢查解析後的物件
   *
   * @param path - JSON 路徑
   * @returns 是否存在 (值為 undefined 也視為不存在)
   */
  has(path) {
    const key = _pathToKey(path);
    if (this.staging.has(key)) {
      return this.staging.get(key) !== undefined;
    }
    return this.getValueFromParsed(path) !== undefined;
  }
  /**
   * 覆蓋暫存區 — 清除現有暫存並替換為新的修改
   *
   * @param staging - 新的暫存區來源 (JsonHandler 或 Map)
   * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
   */
  overwriteStaged(staging) {
    this.staging = newStagingMap(staging, {
      verfiyEntry: true
    });
    return this;
  }
  /**
   * 套用暫存區 — 將外部修改合併至現有暫存區
   *
   * 與 overwriteStaged 不同，此方法保留現有暫存區的修改
   *
   * @param staging - 外部暫存區來源：IStagingMap | IStagingIterable | JsonHandler
   * @returns 當前 JsonHandler 實例（支援鏈式呼叫）
   * @example
   * ```ts
   * handler.applyStaged(new Map([['a', 1]])); // IStagingMap
   * handler.applyStaged([['a', 1]]); // IStagingIterable（[鍵, 值] 元組）
   * handler.applyStaged(otherHandler); // JsonHandler 實例（取其暫存修改）
   * ```
   */
  applyStaged(staging) {
    for (const entry of _eachStaging(newStagingMap(staging), {
      verfiyEntry: true
    })) {
      this.staging.set(entry.key, entry.value);
    }
    return this;
  }
  /**
   * 取得所有暫存區的修改 (新的 Map 複本，值仍為原始參照)
   *
   * @returns 新的 Map 包含所有暫存區的鍵值對
   */
  getStagedChanges() {
    return newStagingMap(this.staging);
  }
  /**
   * 檢查暫存區是否有變更
   *
   * @returns 暫存區的大小（0 表示無變更；回傳數字而非布林值）
   */
  isStagedChanged() {
    return this.staging.size;
  }
  clearStaging() {
    this.staging.clear();
  }
  /**
   * 取得格式化選項 (copy)
   *
   * @returns 格式化選項物件的拷貝
   */
  getFormattingOptions() {
    return {
      ...this.formattingOptions
    };
  }
  /**
   * 設定格式化選項
   *
   * @param options - 部分格式化選項 (會與現有選項合併)
   */
  setFormattingOptions(options) {
    this.formattingOptions = {
      ...this.formattingOptions,
      ...options
    };
  }
  /**
   * 取得解析錯誤
   *
   * @returns 解析錯誤陣列的拷貝
   */
  getErrors() {
    return [...this.parseErrors];
  }
  /**
   * 檢查是否有解析錯誤
   *
   * @returns 是否有錯誤
   */
  hasErrors() {
    return this.parseErrors.length > 0;
  }
  /**
   * 取得解析後的完整物件 (包含暫存修改)
   *
   * 將解析後的資料與暫存區的修改合併後回傳
   *
   * @returns 合併後的完整 JSON 物件
   */
  valueOf() {
    return jsoncParser.parse(this.stringify());
  }
  /**
   * 字串化 - 將暫存修改應用到原始 JSON 字串
   *
   * 流程:
   * 1. 使用 modify 將暫存區的修改應用到原始字串
   * 2. 使用 format 格式化結果
   * 3. 使用 applyEdits 應用所有編輯
   *
   * @returns 修改並格式化後的 JSON 字串
   */
  stringify() {
    let currentText = this.sourceText;
    for (const {
      value,
      path
    } of _eachStaging(this.staging)) {
      const modifyOptions = {
        formattingOptions: this.formattingOptions
      };
      const edits = jsoncParser.modify(currentText, path, value, modifyOptions);
      currentText = jsoncParser.applyEdits(currentText, edits);
    }
    const formatEdits = jsoncParser.format(currentText, undefined, this.formattingOptions);
    return jsoncParser.applyEdits(currentText, formatEdits);
  }
  /**
   * 提交暫存區 — 將 stringify() 的結果存回原始文字並清空暫存區
   *
   * 提交後 sourceText 更新為最新文字，暫存修改隨之失效，
   * 後續 get / stringify 讀寫的是已提交的內容
   *
   * @returns 提交後的 JsonHandler 實例
   */
  commit() {
    this.stringify();
    this.reset();
    return this;
  }
  /**
   * 取得原始 JSON 文字
   *
   * @returns 原始輸入的 JSON 字串 (未經過任何修改)
   */
  getSourceText() {
    return this.sourceText;
  }
  /**
   * 以指定的 JSON 資料型別重新詮釋此實例
   *
   * @returns 詮釋為 JsonHandler<T> 的自身（不改變執行期資料）
   */
  asType() {
    return this;
  }
}
/**
 * 建立 JsonHandler 實例的便捷函式
 *
 * @param text - JSON 文字（可包含註解或尾隨逗號）
 * @param options - 處理器選項
 * @returns 新的 JsonHandler 實例
 */
function newJSONC(text, options) {
  return new JsonHandler(text, options);
}
/**
 * 直接解析 JSON 文字並回傳資料（不建立 JsonHandler）
 *
 * @param text - JSON 文字
 * @param options - 處理器選項（僅取解析相關設定）
 * @param errors - 用來收集解析錯誤的陣列
 * @returns 解析後的 JSON 資料
 */
function parseJSONC(text, options, errors) {
  const parseOptions = _handleJsonHandlerParseOptionsCore(options);
  return jsoncParser.parse(text, errors, parseOptions);
}

exports.JsonHandler = JsonHandler;
exports.JsonHandlerError = JsonHandlerError;
exports._eachStaging = _eachStaging;
exports._handleJsonHandlerParseErrorsToLogs = _handleJsonHandlerParseErrorsToLogs;
exports._keyToPath = _keyToPath;
exports._pathToKey = _pathToKey;
exports._printLogs = _printLogs;
exports.assertStagingEntry = assertStagingEntry;
exports.default = newJSONC;
exports.detectFormat = detectFormat;
exports.newJSONC = newJSONC;
exports.newStagingMap = newStagingMap;
exports.parseJSONC = parseJSONC;
//# sourceMappingURL=index.cjs.development.cjs.map
