var r;

function _isErrorCodeWith(r, E) {
  return (null == r ? void 0 : r.code) === E;
}

function typePredicatesErrorWithCode(r, E, o) {
  if (o && !_isErrorCodeWith(r, E)) throw new TypeError(`Error code should be '${E}', but got '${null == r ? void 0 : r.code}'`);
}

function _setErrorCode(r, E) {
  return r.code = E, r;
}

function _setErrorProps(r, E) {
  for (const o in E) r[o] = E[o];
  return r;
}

function errcode(r, E, o) {
  if ("object" != typeof r || null === r) throw new TypeError(`err must be an error object: ${r}`);
  return "object" == typeof E && null !== E && (o = E, E = void 0), o && _setErrorProps(r, o), 
  E && _setErrorCode(r, E), r;
}

function _isFsErrorCode(E) {
  return !!r[E];
}

function isNotFoundError(E) {
  return _isErrorCodeWith(E, r.ENOENT);
}

!function(r) {
  r.ENOENT = "ENOENT", r.EEXIST = "EEXIST", r.EISDIR = "EISDIR", r.ENOTDIR = "ENOTDIR", 
  r.ENOTEMPTY = "ENOTEMPTY", r.EACCES = "EACCES", r.EPERM = "EPERM", r.EROFS = "EROFS", 
  r.EBUSY = "EBUSY", r.EMFILE = "EMFILE", r.ENFILE = "ENFILE", r.ENOSPC = "ENOSPC", 
  r.ELOOP = "ELOOP", r.EXDEV = "EXDEV", r.EINVAL = "EINVAL", r.ENAMETOOLONG = "ENAMETOOLONG";
}(r || (r = {}));

export { r as EnumFileSystemErrorCode, _isErrorCodeWith, _isFsErrorCode, _setErrorCode, _setErrorProps, errcode as default, errcode, isNotFoundError, typePredicatesErrorWithCode };
//# sourceMappingURL=index.esm.mjs.map
