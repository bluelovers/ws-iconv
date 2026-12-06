"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var t = require("jsonc-parser");

function detectFormat(e) {
  const r = {
    insertSpaces: !0,
    tabSize: 2,
    keepLines: !0
  };
  e = e.slice(0, 2e3);
  const n = t.createScanner(e, !1);
  let s, o = n.scan(), a = 0;
  for (;17 !== o && a < 30; ) {
    const t = n.getTokenValue();
    if (14 === o) a++; else if (15 === o && 14 === s) {
      var i;
      const e = null === (i = t.match(/^\n?( +|\t+)$/)) || void 0 === i ? void 0 : i[1];
      if (e) {
        "\t" === e[0] ? r.insertSpaces = !1 : 2 !== e.length && 4 !== e.length || (r.insertSpaces = !0, 
        r.tabSize = e.length);
        break;
      }
    }
    s = o, o = n.scan();
  }
  return r;
}

function _handleJsonHandlerParseOptionsCore(t = {}) {
  var e, r;
  return {
    disallowComments: null !== (e = t.disallowComments) && void 0 !== e ? e : !1 === t.allowComments,
    allowTrailingComma: !1 !== t.allowTrailingComma,
    allowEmptyContent: null !== (r = t.allowEmptyContent) && void 0 !== r && r
  };
}

class JsonHandlerError extends Error {
  constructor(t, e, r) {
    super(t), this.errors = e, this.originalText = r, this.name = "JsonHandlerError";
  }
  getErrorDetails() {
    return this.errors.map(e => {
      const r = t.printParseErrorCode(e.error);
      return `行 ${this.originalText.substring(0, e.offset).split("\n").length}: ${r} (位置: ${e.offset}, 長度: ${e.length})`;
    });
  }
}

function _handleJsonHandlerParseErrorsToLogs(e) {
  const r = [];
  return e.length > 0 && r.push(`[JsonHandler] 解析 JSON 時發現 ${e.length} 個問題：\n` + e.map(e => `  - ${t.printParseErrorCode(e.error)} (位置: ${e.offset})`).join("\n")), 
  r;
}

function _printLogs(t, e) {
  const r = "function" == typeof e ? e : t => console[e](t);
  t.every((t, e) => (r(t), e < 5));
}

function _pathToKey(t) {
  const e = JSON.stringify(t);
  if (null == t || !t.length || !Array.isArray(t)) throw new TypeError(`path should be Array. but got ${e}`);
  return e;
}

function _keyToPath(t) {
  return JSON.parse(t);
}

function assertStagingEntry(t) {
  var e, r;
  if ("string" != typeof t.key || null === (e = t.key) || void 0 === e || !e.length) throw new TypeError(`staging entry key should be string. but got ${t.key}`);
  if (null === (r = t.path) || void 0 === r || !r.length || !Array.isArray(t.path)) throw new TypeError(`staging entry path should be Array. but got ${t.path}`);
}

function* _eachStaging(t, e) {
  var r;
  const n = null !== (r = null == e ? void 0 : e.verfiyEntry) && void 0 !== r && r;
  for (const [e, r] of t) {
    const t = {
      key: e,
      value: r,
      path: _keyToPath(e)
    };
    n && assertStagingEntry(t), yield t;
  }
}

function newStagingMap(t, e) {
  if (null != t) {
    if ("object" != typeof t) throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof t}: ${t}`);
    return t instanceof JsonHandler && (t = t.getStagedChanges()), null != e && e.verfiyEntry && _eachStaging(t, e), 
    new Map(t);
  }
  if (null != e && e.throwIfUndefined) throw new TypeError("staging is undefined");
  return new Map;
}

class JsonHandler {
  constructor(t, e = {}) {
    this.staging = new Map, this.parseErrors = [], this.sourceText = t, this.parseOptions = _handleJsonHandlerParseOptionsCore(e), 
    this.reset(), e.staging && (this.staging = newStagingMap(e.staging)), this.formattingOptions = function _handleJsonHandlerFormattingOptionsCore(t, e = {}) {
      const r = detectFormat(t);
      e = {
        ...e
      };
      for (const t in r) void 0 === e[t] && (e[t] = r[t]);
      return e;
    }(t, e.formattingOptions), this.instanceOptions = function _handleJsonHandlerInstanceOptionsCore(t = {}) {
      var e, r;
      return {
        ...t.instanceOptions,
        verbose: null !== (e = null === (r = t.instanceOptions) || void 0 === r ? void 0 : r.verbose) && void 0 !== e ? e : t.verbose
      };
    }(e), this.instanceOptions.verbose && this.parseErrors.length > 0 && _printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), "warn");
  }
  reset() {
    this.staging.clear(), this.parsedData = this.getParsedData(!0);
  }
  getParsedData(e) {
    return t.parse(this.sourceText, e ? this.parseErrors = [] : [], this.parseOptions);
  }
  getValueFromParsed(t) {
    let e = this.parsedData;
    for (const r of t) {
      if (null == e) return;
      e = e[r];
    }
    return e;
  }
  get(t) {
    const e = _pathToKey(t);
    return this.staging.has(e) ? this.staging.get(e) : this.getValueFromParsed(t);
  }
  set(t, e) {
    const r = _pathToKey(t);
    this.staging.set(r, e);
  }
  delete(t) {
    const e = _pathToKey(t), r = this.staging.delete(e);
    return void 0 !== this.getValueFromParsed(t) ? (this.staging.set(e, void 0), !0) : r;
  }
  has(t) {
    const e = _pathToKey(t);
    return this.staging.has(e) ? void 0 !== this.staging.get(e) : void 0 !== this.getValueFromParsed(t);
  }
  overwriteStaged(t) {
    return this.staging = newStagingMap(t, {
      verfiyEntry: !0
    }), this;
  }
  applyStaged(t) {
    for (const e of _eachStaging(newStagingMap(t), {
      verfiyEntry: !0
    })) this.staging.set(e.key, e.value);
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
    let e = this.sourceText;
    for (const {value: r, path: n} of _eachStaging(this.staging)) {
      const s = t.modify(e, n, r, {
        formattingOptions: this.formattingOptions
      });
      e = t.applyEdits(e, s);
    }
    const r = t.format(e, void 0, this.formattingOptions);
    return t.applyEdits(e, r);
  }
  commit() {
    return this.stringify(), this.reset(), this;
  }
  getSourceText() {
    return this.sourceText;
  }
  asType() {
    return this;
  }
}

function newJSONC(t, e) {
  return new JsonHandler(t, e);
}

exports.JsonHandler = JsonHandler, exports.JsonHandlerError = JsonHandlerError, 
exports._eachStaging = _eachStaging, exports._handleJsonHandlerParseErrorsToLogs = _handleJsonHandlerParseErrorsToLogs, 
exports._keyToPath = _keyToPath, exports._pathToKey = _pathToKey, exports._printLogs = _printLogs, 
exports.assertStagingEntry = assertStagingEntry, exports.default = newJSONC, exports.detectFormat = detectFormat, 
exports.newJSONC = newJSONC, exports.newStagingMap = newStagingMap, exports.parseJSONC = function parseJSONC(e, r, n) {
  const s = _handleJsonHandlerParseOptionsCore(r);
  return t.parse(e, n, s);
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
