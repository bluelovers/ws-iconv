"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var t = require("jsonc-parser");

function detectFormat(r) {
  const e = {
    insertSpaces: !0,
    tabSize: 2,
    keepLines: !0
  };
  r = r.slice(0, 2e3);
  const n = t.createScanner(r, !1);
  let s, o = n.scan(), a = 0;
  for (;17 !== o && a < 30; ) {
    const t = n.getTokenValue();
    if (14 === o) a++; else if (15 === o && 14 === s) {
      var i;
      const r = null === (i = t.match(/^\n?( +|\t+)$/)) || void 0 === i ? void 0 : i[1];
      if (r) {
        "\t" === r[0] ? e.insertSpaces = !1 : 2 !== r.length && 4 !== r.length || (e.insertSpaces = !0, 
        e.tabSize = r.length);
        break;
      }
    }
    s = o, o = n.scan();
  }
  return e;
}

class JsonHandlerError extends Error {
  constructor(t, r, e) {
    super(t), this.errors = r, this.originalText = e, this.name = "JsonHandlerError";
  }
  getErrorDetails() {
    return this.errors.map(r => {
      const e = t.printParseErrorCode(r.error);
      return `行 ${this.originalText.substring(0, r.offset).split("\n").length}: ${e} (位置: ${r.offset}, 長度: ${r.length})`;
    });
  }
}

function _handleJsonHandlerParseErrorsToLogs(r) {
  const e = [];
  return r.length > 0 && e.push(`[JsonHandler] 解析 JSON 時發現 ${r.length} 個問題：\n` + r.map(r => `  - ${t.printParseErrorCode(r.error)} (位置: ${r.offset})`).join("\n")), 
  e;
}

function _printLogs(t, r) {
  const e = "function" == typeof r ? r : t => console[r](t);
  t.every((t, r) => (e(t), r < 5));
}

function _handleJsonHandlerParseOptionsCore(t = {}) {
  var r, e;
  return {
    disallowComments: null !== (r = t.disallowComments) && void 0 !== r ? r : !1 === t.allowComments,
    allowTrailingComma: !1 !== t.allowTrailingComma,
    allowEmptyContent: null !== (e = t.allowEmptyContent) && void 0 !== e && e
  };
}

function _handleJsonHandlerFormattingOptionsCore(t, r = {}) {
  const e = detectFormat(t);
  r = {
    ...r
  };
  for (const t in e) void 0 === r[t] && (r[t] = e[t]);
  return r;
}

function _pathToKey(t) {
  const r = JSON.stringify(t);
  if (null == t || !t.length || !Array.isArray(t)) throw new TypeError(`path should be Array. but got ${r}`);
  return r;
}

function _keyToPath(t) {
  return JSON.parse(t);
}

function assertStagingEntry(t) {
  var r, e;
  if ("string" != typeof t.key || null === (r = t.key) || void 0 === r || !r.length) throw new TypeError(`staging entry key should be string. but got ${t.key}`);
  if (null === (e = t.path) || void 0 === e || !e.length || !Array.isArray(t.path)) throw new TypeError(`staging entry path should be Array. but got ${t.path}`);
}

function* _eachStaging(t, r) {
  var e;
  const n = null !== (e = null == r ? void 0 : r.verfiyEntry) && void 0 !== e && e;
  for (const [r, e] of t) {
    const t = {
      key: r,
      value: e,
      path: _keyToPath(r)
    };
    n && assertStagingEntry(t), yield t;
  }
}

function newStagingMap(t, r) {
  if (null != t) {
    if ("object" != typeof t) throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof t}: ${t}`);
    return t instanceof JsonHandler && (t = t.getStagedChanges()), null != r && r.verfiyEntry && _eachStaging(t, r), 
    new Map(t);
  }
  if (null != r && r.throwIfUndefined) throw new TypeError("staging is undefined");
  return new Map;
}

class JsonHandler {
  constructor(t, r = {}) {
    this.staging = new Map, this.parseErrors = [], this.sourceText = t, this.parseOptions = _handleJsonHandlerParseOptionsCore(r), 
    this.reset(), r.staging && (this.staging = newStagingMap(r.staging)), this.formattingOptions = _handleJsonHandlerFormattingOptionsCore(t, r.formattingOptions), 
    this.parseErrors.length > 0 && _printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), "warn");
  }
  reset() {
    this.staging.clear(), this.parsedData = this.getParsedData(!0);
  }
  getParsedData(r) {
    return t.parse(this.sourceText, r ? this.parseErrors = [] : [], this.parseOptions);
  }
  getValueFromParsed(t) {
    let r = this.parsedData;
    for (const e of t) {
      if (null == r) return;
      r = r[e];
    }
    return r;
  }
  get(t) {
    const r = _pathToKey(t);
    return this.staging.has(r) ? this.staging.get(r) : this.getValueFromParsed(t);
  }
  set(t, r) {
    const e = _pathToKey(t);
    this.staging.set(e, r);
  }
  delete(t) {
    const r = _pathToKey(t), e = this.staging.delete(r);
    return void 0 !== this.getValueFromParsed(t) ? (this.staging.set(r, void 0), !0) : e;
  }
  has(t) {
    const r = _pathToKey(t);
    return this.staging.has(r) ? void 0 !== this.staging.get(r) : void 0 !== this.getValueFromParsed(t);
  }
  overwriteStaged(t) {
    return this.staging = newStagingMap(t), this;
  }
  applyStaged(t) {
    for (const r of _eachStaging(newStagingMap(t), {
      verfiyEntry: !0
    })) this.staging.set(r.key, r.value);
    return this;
  }
  getStagedChanges() {
    return newStagingMap(this.staging);
  }
  isStagedChanged() {
    return this.staging.size;
  }
  clearStaging() {
    this.staging.clear();
  }
  getFormattingOptions() {
    return {
      ...this.formattingOptions
    };
  }
  setFormattingOptions(t) {
    this.formattingOptions = {
      ...this.formattingOptions,
      ...t
    };
  }
  getErrors() {
    return [ ...this.parseErrors ];
  }
  hasErrors() {
    return this.parseErrors.length > 0;
  }
  valueOf() {
    return t.parse(this.stringify());
  }
  stringify() {
    let r = this.sourceText;
    for (const {value: e, path: n} of _eachStaging(this.staging)) {
      const s = t.modify(r, n, e, {
        formattingOptions: this.formattingOptions
      });
      r = t.applyEdits(r, s);
    }
    const e = t.format(r, void 0, this.formattingOptions);
    return t.applyEdits(r, e);
  }
  getSourceText() {
    return this.sourceText;
  }
  asType() {
    return this;
  }
}

function newJSONC(t, r) {
  return new JsonHandler(t, r);
}

exports.JsonHandler = JsonHandler, exports.JsonHandlerError = JsonHandlerError, 
exports._eachStaging = _eachStaging, exports._handleJsonHandlerFormattingOptionsCore = _handleJsonHandlerFormattingOptionsCore, 
exports._handleJsonHandlerParseErrorsToLogs = _handleJsonHandlerParseErrorsToLogs, 
exports._handleJsonHandlerParseOptionsCore = _handleJsonHandlerParseOptionsCore, 
exports._keyToPath = _keyToPath, exports._pathToKey = _pathToKey, exports._printLogs = _printLogs, 
exports.assertStagingEntry = assertStagingEntry, exports.default = newJSONC, exports.detectFormat = detectFormat, 
exports.newJSONC = newJSONC, exports.newStagingMap = newStagingMap, exports.parseJSONC = function parseJSONC(r, e, n) {
  const s = _handleJsonHandlerParseOptionsCore(e);
  return t.parse(r, n, s);
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
