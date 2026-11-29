"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var t = require("jsonc-parser"), e = require("@/options"), r = require("@/err"), n = require("@/types"), s = require("@/util");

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
  constructor(t, n = {}) {
    this.staging = new Map, this.parseErrors = [], this.sourceText = t, this.parseOptions = e._handleJsonHandlerParseOptionsCore(n), 
    this.reset(), n.staging && (this.staging = newStagingMap(n.staging)), this.formattingOptions = e._handleJsonHandlerFormattingOptionsCore(t, n.formattingOptions), 
    this.instanceOptions = e._handleJsonHandlerInstanceOptionsCore(n), this.instanceOptions.verbose && this.parseErrors.length > 0 && r._printLogs(r._handleJsonHandlerParseErrorsToLogs(this.parseErrors), "warn");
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

exports.JsonHandler = JsonHandler, exports._eachStaging = _eachStaging, exports._keyToPath = _keyToPath, 
exports._pathToKey = _pathToKey, exports.assertStagingEntry = assertStagingEntry, 
exports.default = newJSONC, exports.newJSONC = newJSONC, exports.newStagingMap = newStagingMap, 
exports.parseJSONC = function parseJSONC(r, n, s) {
  const a = e._handleJsonHandlerParseOptionsCore(n);
  return t.parse(r, s, a);
}, Object.keys(r).forEach(function(t) {
  "default" === t || Object.prototype.hasOwnProperty.call(exports, t) || Object.defineProperty(exports, t, {
    enumerable: !0,
    get: function() {
      return r[t];
    }
  });
}), Object.keys(n).forEach(function(t) {
  "default" === t || Object.prototype.hasOwnProperty.call(exports, t) || Object.defineProperty(exports, t, {
    enumerable: !0,
    get: function() {
      return n[t];
    }
  });
}), Object.keys(s).forEach(function(t) {
  "default" === t || Object.prototype.hasOwnProperty.call(exports, t) || Object.defineProperty(exports, t, {
    enumerable: !0,
    get: function() {
      return s[t];
    }
  });
});
//# sourceMappingURL=index.cjs.production.min.cjs.map
