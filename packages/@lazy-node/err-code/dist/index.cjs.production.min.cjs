"use strict";

var r;

function _isErrorCodeWith(r, o) {
  return (null == r ? void 0 : r.code) === o;
}

function _setErrorCode(r, o) {
  return r.code = o, r;
}

function _setErrorProps(r, o) {
  for (const e in o) r[e] = o[e];
  return r;
}

function errcode(r, o, e) {
  if ("object" != typeof r || null === r) throw new TypeError(`err must be an error object: ${r}`);
  return "object" == typeof o && null !== o && (e = o, o = void 0), e && _setErrorProps(r, e), 
  o && _setErrorCode(r, o), r;
}

Object.defineProperty(exports, "__esModule", {
  value: !0
}), exports.EnumFileSystemErrorCode = void 0, (r = exports.EnumFileSystemErrorCode || (exports.EnumFileSystemErrorCode = {})).ENOENT = "ENOENT", 
r.EEXIST = "EEXIST", r.EISDIR = "EISDIR", r.ENOTDIR = "ENOTDIR", r.ENOTEMPTY = "ENOTEMPTY", 
r.EACCES = "EACCES", r.EPERM = "EPERM", r.EROFS = "EROFS", r.EBUSY = "EBUSY", r.EMFILE = "EMFILE", 
r.ENFILE = "ENFILE", r.ENOSPC = "ENOSPC", r.ELOOP = "ELOOP", r.EXDEV = "EXDEV", 
r.EINVAL = "EINVAL", r.ENAMETOOLONG = "ENAMETOOLONG", exports._isErrorCodeWith = _isErrorCodeWith, 
exports._isFsErrorCode = function _isFsErrorCode(r) {
  return !!exports.EnumFileSystemErrorCode[r];
}, exports._setErrorCode = _setErrorCode, exports._setErrorProps = _setErrorProps, 
exports.default = errcode, exports.errcode = errcode, exports.isNotFoundError = function isNotFoundError(r) {
  return _isErrorCodeWith(r, exports.EnumFileSystemErrorCode.ENOENT);
}, exports.typePredicatesErrorWithCode = function typePredicatesErrorWithCode(r, o, e) {
  if (e && !_isErrorCodeWith(r, o)) throw new TypeError(`Error code should be '${o}', but got '${null == r ? void 0 : r.code}'`);
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
