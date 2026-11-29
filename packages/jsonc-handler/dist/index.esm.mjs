import { createScanner as t, printParseErrorCode as n, parse as r, modify as e, applyEdits as s, format as o } from "jsonc-parser";

function detectFormat(n) {
  const r = {
    insertSpaces: !0,
    tabSize: 2,
    keepLines: !0
  };
  n = n.slice(0, 2e3);
  const e = t(n, !1);
  let s, o = e.scan(), a = 0;
  for (;17 !== o && a < 30; ) {
    const t = e.getTokenValue();
    if (14 === o) a++; else if (15 === o && 14 === s) {
      var i;
      const n = null === (i = t.match(/^\n?( +|\t+)$/)) || void 0 === i ? void 0 : i[1];
      if (n) {
        "\t" === n[0] ? r.insertSpaces = !1 : 2 !== n.length && 4 !== n.length || (r.insertSpaces = !0, 
        r.tabSize = n.length);
        break;
      }
    }
    s = o, o = e.scan();
  }
  return r;
}

class JsonHandlerError extends Error {
  constructor(t, n, r) {
    super(t), this.errors = n, this.originalText = r, this.name = "JsonHandlerError";
  }
  getErrorDetails() {
    return this.errors.map(t => {
      const r = n(t.error);
      return `行 ${this.originalText.substring(0, t.offset).split("\n").length}: ${r} (位置: ${t.offset}, 長度: ${t.length})`;
    });
  }
}

function _handleJsonHandlerParseErrorsToLogs(t) {
  const r = [];
  return t.length > 0 && r.push(`[JsonHandler] 解析 JSON 時發現 ${t.length} 個問題：\n` + t.map(t => `  - ${n(t.error)} (位置: ${t.offset})`).join("\n")), 
  r;
}

function _printLogs(t, n) {
  const r = "function" == typeof n ? n : t => console[n](t);
  t.every((t, n) => (r(t), n < 5));
}

function _handleJsonHandlerParseOptionsCore(t = {}) {
  var n, r;
  return {
    disallowComments: null !== (n = t.disallowComments) && void 0 !== n ? n : !1 === t.allowComments,
    allowTrailingComma: !1 !== t.allowTrailingComma,
    allowEmptyContent: null !== (r = t.allowEmptyContent) && void 0 !== r && r
  };
}

function _handleJsonHandlerFormattingOptionsCore(t, n = {}) {
  const r = detectFormat(t);
  n = {
    ...n
  };
  for (const t in r) void 0 === n[t] && (n[t] = r[t]);
  return n;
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
  var n, r;
  if ("string" != typeof t.key || null === (n = t.key) || void 0 === n || !n.length) throw new TypeError(`staging entry key should be string. but got ${t.key}`);
  if (null === (r = t.path) || void 0 === r || !r.length || !Array.isArray(t.path)) throw new TypeError(`staging entry path should be Array. but got ${t.path}`);
}

function* _eachStaging(t, n) {
  var r;
  const e = null !== (r = null == n ? void 0 : n.verfiyEntry) && void 0 !== r && r;
  for (const [n, r] of t) {
    const t = {
      key: n,
      value: r,
      path: _keyToPath(n)
    };
    e && assertStagingEntry(t), yield t;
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
    this.reset(), n.staging && (this.staging = newStagingMap(n.staging)), this.formattingOptions = _handleJsonHandlerFormattingOptionsCore(t, n.formattingOptions), 
    this.parseErrors.length > 0 && _printLogs(_handleJsonHandlerParseErrorsToLogs(this.parseErrors), "warn");
  }
  reset() {
    this.staging.clear(), this.parsedData = this.getParsedData(!0);
  }
  getParsedData(t) {
    return r(this.sourceText, t ? this.parseErrors = [] : [], this.parseOptions);
  }
  getValueFromParsed(t) {
    let n = this.parsedData;
    for (const r of t) {
      if (null == n) return;
      n = n[r];
    }
    return n;
  }
  get(t) {
    const n = _pathToKey(t);
    return this.staging.has(n) ? this.staging.get(n) : this.getValueFromParsed(t);
  }
  set(t, n) {
    const r = _pathToKey(t);
    this.staging.set(r, n);
  }
  delete(t) {
    const n = _pathToKey(t), r = this.staging.delete(n);
    return void 0 !== this.getValueFromParsed(t) ? (this.staging.set(n, void 0), !0) : r;
  }
  has(t) {
    const n = _pathToKey(t);
    return this.staging.has(n) ? void 0 !== this.staging.get(n) : void 0 !== this.getValueFromParsed(t);
  }
  overwriteStaged(t) {
    return this.staging = newStagingMap(t), this;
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
    return r(this.stringify());
  }
  stringify() {
    let t = this.sourceText;
    for (const {value: n, path: r} of _eachStaging(this.staging)) {
      const o = e(t, r, n, {
        formattingOptions: this.formattingOptions
      });
      t = s(t, o);
    }
    const n = o(t, void 0, this.formattingOptions);
    return s(t, n);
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

function parseJSONC(t, n, e) {
  const s = _handleJsonHandlerParseOptionsCore(n);
  return r(t, e, s);
}

export { JsonHandler, JsonHandlerError, _eachStaging, _handleJsonHandlerFormattingOptionsCore, _handleJsonHandlerParseErrorsToLogs, _handleJsonHandlerParseOptionsCore, _keyToPath, _pathToKey, _printLogs, assertStagingEntry, newJSONC as default, detectFormat, newJSONC, newStagingMap, parseJSONC };
//# sourceMappingURL=index.esm.mjs.map
