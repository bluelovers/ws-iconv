'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

let EnumFileSystemErrorCode = /*#__PURE__*/function (EnumFileSystemErrorCode) {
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
  return EnumFileSystemErrorCode;
}({});
/**
 * 型別守衛 (Type Guard)：判斷未知錯誤的 code 是否等於指定錯誤碼
 *
 * @param error - 未知錯誤物件
 * @param code - 目標錯誤碼
 * @returns 是否具備指定錯誤碼
 */
function _errcodeWith(error, code) {
  return (error === null || error === void 0 ? void 0 : error.code) === code;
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
/**
 * 判斷字串是否為枚舉中已定義的檔案系統錯誤碼 (File System Error Code)
 *
 * @param code - 待檢查的字串
 * @returns 是否為已定義的錯誤碼
 */
function _isFsErrorCode(code) {
  return !!EnumFileSystemErrorCode[code];
}
/**
 * 判斷錯誤是否為檔案不存在 (ENOENT)
 *
 * @param error - 未知錯誤物件
 * @returns 是否為 ENOENT 錯誤
 */
function isNotFoundError(error) {
  return _errcodeWith(error, EnumFileSystemErrorCode.ENOENT);
}

exports.EnumFileSystemErrorCode = EnumFileSystemErrorCode;
exports._errcodeWith = _errcodeWith;
exports._isFsErrorCode = _isFsErrorCode;
exports._setErrorCode = _setErrorCode;
exports._setErrorProps = _setErrorProps;
exports.default = isNotFoundError;
exports.isNotFoundError = isNotFoundError;
//# sourceMappingURL=index.cjs.development.cjs.map
