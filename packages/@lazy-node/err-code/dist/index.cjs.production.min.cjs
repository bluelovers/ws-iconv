"use strict";

var r;

function _errcodeWith(r, e) {
  return (null == r ? void 0 : r.code) === e;
}

function _setErrorCode(r, e) {
  return r.code = e, r;
}

function _setErrorProps(r, e) {
  for (const o in e) r[o] = e[o];
  return r;
}

function errcode(r, e, o) {
  if ("object" != typeof r || null === r) throw new TypeError(`err must be an error object: ${r}`);
  return "object" == typeof e && null !== e && (o = e, e = void 0), o && _setErrorProps(r, o), 
  e && _setErrorCode(r, e), r;
}

Object.defineProperty(exports, "__esModule", {
  value: !0
}), exports.EnumFileSystemErrorCode = void 0, (r = exports.EnumFileSystemErrorCode || (exports.EnumFileSystemErrorCode = {})).ENOENT = "ENOENT", 
r.EEXIST = "EEXIST", r.EISDIR = "EISDIR", r.ENOTDIR = "ENOTDIR", r.ENOTEMPTY = "ENOTEMPTY", 
r.EACCES = "EACCES", r.EPERM = "EPERM", r.EROFS = "EROFS", r.EBUSY = "EBUSY", r.EMFILE = "EMFILE", 
r.ENFILE = "ENFILE", r.ENOSPC = "ENOSPC", r.ELOOP = "ELOOP", r.EXDEV = "EXDEV", 
r.EINVAL = "EINVAL", r.ENAMETOOLONG = "ENAMETOOLONG", exports._errcodeWith = _errcodeWith, 
exports._isFsErrorCode = function _isFsErrorCode(r) {
  return !!exports.EnumFileSystemErrorCode[r];
}, exports._setErrorCode = _setErrorCode, exports._setErrorProps = _setErrorProps, 
exports.default = errcode, exports.errcode = errcode, exports.isNotFoundError = function isNotFoundError(r) {
  return _errcodeWith(r, exports.EnumFileSystemErrorCode.ENOENT);
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
