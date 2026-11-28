"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

let r = /*#__PURE__*/ function(r) {
  return r.ENOENT = "ENOENT", r.EEXIST = "EEXIST", r.EISDIR = "EISDIR", r.ENOTDIR = "ENOTDIR", 
  r.ENOTEMPTY = "ENOTEMPTY", r.EACCES = "EACCES", r.EPERM = "EPERM", r.EROFS = "EROFS", 
  r.EBUSY = "EBUSY", r.EMFILE = "EMFILE", r.ENFILE = "ENFILE", r.ENOSPC = "ENOSPC", 
  r.ELOOP = "ELOOP", r.EXDEV = "EXDEV", r.EINVAL = "EINVAL", r.ENAMETOOLONG = "ENAMETOOLONG", 
  r;
}({});

function _errcodeWith(r, E) {
  return (null == r ? void 0 : r.code) === E;
}

function isNotFoundError(E) {
  return _errcodeWith(E, r.ENOENT);
}

exports.EnumFileSystemErrorCode = r, exports._errcodeWith = _errcodeWith, exports._isFsErrorCode = function _isFsErrorCode(E) {
  return !!r[E];
}, exports._setErrorCode = function _setErrorCode(r, E) {
  return r.code = E, r;
}, exports._setErrorProps = function _setErrorProps(r, E) {
  for (const o in E) r[o] = E[o];
  return r;
}, exports.default = isNotFoundError, exports.isNotFoundError = isNotFoundError;
//# sourceMappingURL=index.cjs.production.min.cjs.map
