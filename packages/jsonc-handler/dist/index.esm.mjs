import { createScanner as t, printParseErrorCode as n, parse as e, modify as r, applyEdits as s, format as o } from "jsonc-parser";

function detectFormat(n) {
  const e = {
    insertSpaces: !0,
    tabSize: 2,
    keepLines: !0
  };
  n = n.slice(0, 2e3);
  const r = t(n, !1);
  let s, o = r.scan(), i = 0;
  for (;17 !== o && i < 30; ) {
    const t = r.getTokenValue();
    if (14 === o) i++; else if (15 === o && 14 === s) {
      var a;
      const n = null === (a = t.match(/^\n?( +|\t+)$/)) || void 0 === a ? void 0 : a[1];
      if (n) {
        "\t" === n[0] ? e.insertSpaces = !1 : 2 !== n.length && 4 !== n.length || (e.insertSpaces = !0, 
        e.tabSize = n.length);
        break;
      }
    }
    s = o, o = r.scan();
  }
  return e;
}

function _handleJsonHandlerParseOptionsCore(t = {}) {
  var n, e;
  return {
    disallowComments: null !== (n = t.disallowComments) && void 0 !== n ? n : !1 === t.allowComments,
    allowTrailingComma: !1 !== t.allowTrailingComma,
    allowEmptyContent: null !== (e = t.allowEmptyContent) && void 0 !== e && e
  };
}

class JsonHandlerError extends Error {
  constructor(t, n, e) {
    super(t), this.errors = n, this.originalText = e, this.name = "JsonHandlerError";
  }
  getErrorDetails() {
    return this.errors.map(t => {
      const e = n(t.error);
      return `行 ${this.originalText.substring(0, t.offset).split("\n").length}: ${e} (位置: ${t.offset}, 長度: ${t.length})`;
    });
  }
}

function _handleJsonHandlerParseErrorsToLogs(t) {
  const e = [];
  return t.length > 0 && e.push(`[JsonHandler] 解析 JSON 時發現 ${t.length} 個問題：\n` + t.map(t => `  - ${n(t.error)} (位置: ${t.offset})`).join("\n")), 
  e;
}

function _printLogs(t, n) {
  const e = "function" == typeof n ? n : t => console[n](t);
  t.every((t, n) => (e(t), n < 5));
}

function _pathToKey(t) {
  const n = JSON.stringify(t);
  if (null == t || !t.length || !Array.isArray(t)) throw new TypeError(`path should be Array. but got ${n}`);
  return n;
}

function _keyToPath(t) {
  return JSON.parse(t);
}

function assertStagingEntry(t) {
  var n, e;
  if ("string" != typeof t.key || null === (n = t.key) || void 0 === n || !n.length) throw new TypeError(`staging entry key should be string. but got ${t.key}`);
  if (null === (e = t.path) || void 0 === e || !e.length || !Array.isArray(t.path)) throw new TypeError(`staging entry path should be Array. but got ${t.path}`);
}

function* _eachStaging(t, n) {
  var e;
  const r = null !== (e = null == n ? void 0 : n.verfiyEntry) && void 0 !== e && e;
  for (const [n, e] of t) {
    const t = {
      key: n,
      value: e,
      path: _keyToPath(n)
    };
    r && assertStagingEntry(t), yield t;
  }
}

function newStagingMap(t, n) {
  if (null != t) {
    if ("object" != typeof t) throw new TypeError(`input staging should be iterable or JsonHandler. but got ${typeof t}: ${t}`);
    return t instanceof JsonHandler && (t = t.getStagedChanges()), null != n && n.verfiyEntry && _eachStaging(t, n), 
    new Map(t);
  }
  if (null != n && n.throwIfUndefined) throw new TypeError("staging is undefined");
  return new Map;
}

class JsonHandler {
  constructor(t, n = {}) {
    this.staging = new Map, this.parseErrors = [], this.sourceText = t, this.parseOptions = _handleJsonHandlerParseOptionsCore(n), 
    this.reset(), n.staging && (this.staging = newStagingMap(n.staging)), this.formattingOptions = function _handleJsonHandlerFormattingOptionsCore(t, n = {}) {
      const e = detectFormat(t);
      n = {
        ...n
      };
      for (const t in e) void 0 === n[t] && (n[t] = e[t]);
      return n;
    }(t, n.formattingOptions), this.instanceOptions = function _handleJsonHandlerInstanceOptionsCore(t = {}) {
      var n, e;
      return {
        ...t.instanceOptions,
        verbose: null !== (n = null === (e = t.instanceOptions) || void 0 === e ? void 0 : e.verbose) && void 0 !== n ? n : t.verbose
      };
    }(n), this.instanceOptions.verbose && this.parseErrors.length > 0 && _printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), "warn");
  }
  reset() {
    this.staging.clear(), this.parsedData = this.getParsedData(!0);
  }
  getParsedData(t) {
    return e(this.sourceText, t ? this.parseErrors = [] : [], this.parseOptions);
  }
  getValueFromParsed(t) {
    let n = this.parsedData;
    for (const e of t) {
      if (null == n) return;
      n = n[e];
    }
    return n;
  }
  get(t) {
    const n = _pathToKey(t);
    return this.staging.has(n) ? this.staging.get(n) : this.getValueFromParsed(t);
  }
  set(t, n) {
    const e = _pathToKey(t);
    this.staging.set(e, n);
  }
  delete(t) {
    const n = _pathToKey(t), e = this.staging.delete(n);
    return void 0 !== this.getValueFromParsed(t) ? (this.staging.set(n, void 0), !0) : e;
  }
  has(t) {
    const n = _pathToKey(t);
    return this.staging.has(n) ? void 0 !== this.staging.get(n) : void 0 !== this.getValueFromParsed(t);
  }
  overwriteStaged(t) {
    return this.staging = newStagingMap(t, {
      verfiyEntry: !0
    }), this;
  }
  applyStaged(t) {
    for (const n of _eachStaging(newStagingMap(t), {
      verfiyEntry: !0
    })) this.staging.set(n.key, n.value);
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
    return e(this.stringify());
  }
  stringify() {
    let t = this.sourceText;
    for (const {value: n, path: e} of _eachStaging(this.staging)) {
      const o = r(t, e, n, {
        formattingOptions: this.formattingOptions
      });
      t = s(t, o);
    }
    const n = o(t, void 0, this.formattingOptions);
    return s(t, n);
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

function newJSONC(t, n) {
  return new JsonHandler(t, n);
}

function parseJSONC(t, n, r) {
  const s = _handleJsonHandlerParseOptionsCore(n);
  return e(t, r, s);
}

export { JsonHandler, JsonHandlerError, _eachStaging, _handleJsonHandlerParseErrorsToLogs, _keyToPath, _pathToKey, _printLogs, assertStagingEntry, newJSONC as default, detectFormat, newJSONC, newStagingMap, parseJSONC };
//# sourceMappingURL=index.esm.mjs.map
