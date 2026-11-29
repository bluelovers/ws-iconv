import { parse as t, modify as r, applyEdits as e, format as n } from "jsonc-parser";

import { _handleJsonHandlerParseOptionsCore as s, _handleJsonHandlerFormattingOptionsCore as i, _handleJsonHandlerInstanceOptionsCore as a } from "@/options";

import { _printLogs as o, _handleJsonHandlerParseErrorsToLogs as g } from "@/err";

export * from "@/err";

export * from "@/types";

export * from "@/util";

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
    this.staging = new Map, this.parseErrors = [], this.sourceText = t, this.parseOptions = s(r), 
    this.reset(), r.staging && (this.staging = newStagingMap(r.staging)), this.formattingOptions = i(t, r.formattingOptions), 
    this.instanceOptions = a(r), this.instanceOptions.verbose && this.parseErrors.length > 0 && o(g(this.parseErrors), "warn");
  }
  reset() {
    this.staging.clear(), this.parsedData = this.getParsedData(!0);
  }
  getParsedData(r) {
    return t(this.sourceText, r ? this.parseErrors = [] : [], this.parseOptions);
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
    return this.staging = newStagingMap(t, {
      verfiyEntry: !0
    }), this;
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
    return t(this.stringify());
  }
  stringify() {
    let t = this.sourceText;
    for (const {value: n, path: s} of _eachStaging(this.staging)) {
      const i = r(t, s, n, {
        formattingOptions: this.formattingOptions
      });
      t = e(t, i);
    }
    const s = n(t, void 0, this.formattingOptions);
    return e(t, s);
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

function newJSONC(t, r) {
  return new JsonHandler(t, r);
}

function parseJSONC(r, e, n) {
  const i = s(e);
  return t(r, n, i);
}

export { JsonHandler, _eachStaging, _keyToPath, _pathToKey, assertStagingEntry, newJSONC as default, newJSONC, newStagingMap, parseJSONC };
//# sourceMappingURL=index.esm.mjs.map
