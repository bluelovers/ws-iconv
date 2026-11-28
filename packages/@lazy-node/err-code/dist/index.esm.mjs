let E = /*#__PURE__*/ function(E) {
  return E.ENOENT = "ENOENT", E.EEXIST = "EEXIST", E.EISDIR = "EISDIR", E.ENOTDIR = "ENOTDIR", 
  E.ENOTEMPTY = "ENOTEMPTY", E.EACCES = "EACCES", E.EPERM = "EPERM", E.EROFS = "EROFS", 
  E.EBUSY = "EBUSY", E.EMFILE = "EMFILE", E.ENFILE = "ENFILE", E.ENOSPC = "ENOSPC", 
  E.ELOOP = "ELOOP", E.EXDEV = "EXDEV", E.EINVAL = "EINVAL", E.ENAMETOOLONG = "ENAMETOOLONG", 
  E;
}({});

function _errcodeWith(E, r) {
  return (null == E ? void 0 : E.code) === r;
}

function _setErrorCode(E, r) {
  return E.code = r, E;
}

function _setErrorProps(E, r) {
  for (const o in r) E[o] = r[o];
  return E;
}

function _isFsErrorCode(r) {
  return !!E[r];
}

function isNotFoundError(r) {
  return _errcodeWith(r, E.ENOENT);
}

export { E as EnumFileSystemErrorCode, _errcodeWith, _isFsErrorCode, _setErrorCode, _setErrorProps, isNotFoundError as default, isNotFoundError };
//# sourceMappingURL=index.esm.mjs.map
