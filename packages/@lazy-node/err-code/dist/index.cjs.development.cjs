'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

exports.EnumFileSystemErrorCode = void 0;
(function (EnumFileSystemErrorCode) {
  EnumFileSystemErrorCode["ENOENT"] = "ENOENT";
  EnumFileSystemErrorCode["EEXIST"] = "EEXIST";
  EnumFileSystemErrorCode["EISDIR"] = "EISDIR";
  EnumFileSystemErrorCode["ENOTDIR"] = "ENOTDIR";
  EnumFileSystemErrorCode["ENOTEMPTY"] = "ENOTEMPTY";
  EnumFileSystemErrorCode["EACCES"] = "EACCES";
  EnumFileSystemErrorCode["EPERM"] = "EPERM";
  EnumFileSystemErrorCode["EROFS"] = "EROFS";
  EnumFileSystemErrorCode["EBUSY"] = "EBUSY";
  EnumFileSystemErrorCode["EMFILE"] = "EMFILE";
  EnumFileSystemErrorCode["ENFILE"] = "ENFILE";
  EnumFileSystemErrorCode["ENOSPC"] = "ENOSPC";
  EnumFileSystemErrorCode["ELOOP"] = "ELOOP";
  EnumFileSystemErrorCode["EXDEV"] = "EXDEV";
  EnumFileSystemErrorCode["EINVAL"] = "EINVAL";
  EnumFileSystemErrorCode["ENAMETOOLONG"] = "ENAMETOOLONG";
})(exports.EnumFileSystemErrorCode || (exports.EnumFileSystemErrorCode = {}));
/**
 * 型別守衛 (Type Guard)：判斷未知錯誤的 code 是否等於指定錯誤碼
 *
 * @param error - 未知錯誤物件
 * @param code - 目標錯誤碼
 * @returns 是否具備指定錯誤碼
 */
function _isErrorCodeWith(error, code) {
  return (error === null || error === void 0 ? void 0 : error.code) === code;
}
/**
 * 斷言未知錯誤具備指定錯誤碼的斷言函式 (Assertion Function)
 *
 * 預設僅用於型別收窄、不做驗證；傳入 throwError 為 true 時，
 * 錯誤碼不符即丟出 TypeError 以暴露呼叫端的錯誤假設
 *
 * @param error - 未知錯誤物件
 * @param code - 目標錯誤碼
 * @param throwError - 是否在錯誤碼不符時丟出 TypeError
 * @returns 無回傳值，透過斷言收窄 error 型別
 */
function typePredicatesErrorWithCode(error, code, throwError) {
  if (throwError && !_isErrorCodeWith(error, code)) {
    throw new TypeError(`Error code should be '${code}', but got '${error === null || error === void 0 ? void 0 : error.code}'`);
  }
}
/**
 * 為錯誤物件寫入 code 欄位，並回傳掛上該欄位的擴充型別
 *
 * @param err - 目標錯誤物件
 * @param code - 要寫入的錯誤碼
 * @returns 具備 code 欄位的錯誤物件
 */
function _setErrorCode(err, code) {
  err.code = code;
  return err;
}
/**
 * 將給定屬性 (Properties) 逐項寫入錯誤物件
 *
 * @param err - 目標錯誤物件
 * @param props - 要附加的屬性集合
 * @returns 寫入後的錯誤物件
 */
function _setErrorProps(err, props) {
  for (const key in props) {
    err[key] = props[key];
  }
  return err;
}
function errcode(err, code, props) {
  if (typeof err !== 'object' || err === null) {
    throw new TypeError(`err must be an error object: ${err}`);
  }
  if (typeof code === 'object' && code !== null) {
    props = code;
    code = void 0;
  }
  if (props) {
    _setErrorProps(err, props);
  }
  if (code) {
    _setErrorCode(err, code);
  }
  return err;
}
/**
 * 判斷字串是否為枚舉中已定義的檔案系統錯誤碼 (File System Error Code)
 *
 * @param code - 待檢查的字串
 * @returns 是否為已定義的錯誤碼
 */
function _isFsErrorCode(code) {
  return !!exports.EnumFileSystemErrorCode[code];
}
/**
 * 判斷錯誤是否為檔案不存在 (ENOENT)
 *
 * @param error - 未知錯誤物件
 * @returns 是否為 ENOENT 錯誤
 */
function isNotFoundError(error) {
  return _isErrorCodeWith(error, exports.EnumFileSystemErrorCode.ENOENT);
}

exports._isErrorCodeWith = _isErrorCodeWith;
exports._isFsErrorCode = _isFsErrorCode;
exports._setErrorCode = _setErrorCode;
exports._setErrorProps = _setErrorProps;
exports.default = errcode;
exports.errcode = errcode;
exports.isNotFoundError = isNotFoundError;
exports.typePredicatesErrorWithCode = typePredicatesErrorWithCode;
//# sourceMappingURL=index.cjs.development.cjs.map
