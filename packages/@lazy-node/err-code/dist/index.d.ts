import { ITSLogic_IsAnyOrUnknownOrNever, ITSTypeAndStringLiteral } from 'ts-type';

/**
 * 常見檔案系統錯誤碼集合，對應 POSIX errno 的字串語意
 */
export declare enum EnumFileSystemErrorCode {
	/** 檔案或目錄不存在 / No such file or directory */
	ENOENT = "ENOENT",
	/** 檔案或目錄已存在 / File exists */
	EEXIST = "EEXIST",
	/** 目標為目錄 / Is a directory */
	EISDIR = "EISDIR",
	/** 路徑非目錄 / Not a directory */
	ENOTDIR = "ENOTDIR",
	/** 目錄非空 / Directory not empty */
	ENOTEMPTY = "ENOTEMPTY",
	/** 權限不足 / Permission denied */
	EACCES = "EACCES",
	/** 操作不被允許 / Operation not permitted */
	EPERM = "EPERM",
	/** 唯讀檔案系統 / Read-only file system */
	EROFS = "EROFS",
	/** 資源使用中 / Resource busy */
	EBUSY = "EBUSY",
	/** 程序開啟的檔案描述符過多 / Too many open files */
	EMFILE = "EMFILE",
	/** 系統層級開啟的檔案數量過多 / File table overflow */
	ENFILE = "ENFILE",
	/** 磁碟空間或 inode 不足 / No space left on device */
	ENOSPC = "ENOSPC",
	/** 符號連結層數過多 / Too many levels of symbolic links */
	ELOOP = "ELOOP",
	/** 跨磁碟區操作不支援 / Cross-device link */
	EXDEV = "EXDEV",
	/** 無效參數 / Invalid argument */
	EINVAL = "EINVAL",
	/** 路徑或檔名過長 / File name too long */
	ENAMETOOLONG = "ENAMETOOLONG"
}
/**
 * 錯誤碼輸入型別：除預設的枚舉成員外，亦接受任意字串並保留其字面型別 (Literal Type) 推導
 */
export type IErrorCodeInput<E extends (string & {}) = EnumFileSystemErrorCode> = ITSTypeAndStringLiteral<E> | (string & {});
/**
 * 帶有 code 欄位的錯誤結構型別，用於將未知錯誤 (Unknown Error) 收窄至指定錯誤碼
 */
export type IErrorCodeWith<E extends IErrorCodeInput> = {
	code: ITSTypeAndStringLiteral<E>;
};
/**
 * 型別守衛 (Type Guard)：判斷未知錯誤的 code 是否等於指定錯誤碼
 *
 * @param error - 未知錯誤物件
 * @param code - 目標錯誤碼
 * @returns 是否具備指定錯誤碼
 */
export declare function _isErrorCodeWith<E extends IErrorCodeInput>(error: unknown, code: E): error is IErrorCodeWith<E>;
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
export declare function typePredicatesErrorWithCode<E extends IErrorCodeInput>(error: unknown, code?: E, throwError?: boolean): asserts error is IErrorCodeWith<E>;
/**
 * 為錯誤物件寫入 code 欄位，並回傳掛上該欄位的擴充型別
 *
 * @param err - 目標錯誤物件
 * @param code - 要寫入的錯誤碼
 * @returns 具備 code 欄位的錯誤物件
 */
export declare function _setErrorCode<T extends Error, E extends IErrorCodeInput>(err: T, code: E): T & IErrorCodeWith<E>;
/**
 * 將給定屬性 (Properties) 逐項寫入錯誤物件
 *
 * @param err - 目標錯誤物件
 * @param props - 要附加的屬性集合
 * @returns 寫入後的錯誤物件
 */
export declare function _setErrorProps<T extends Error, const P extends object = {}>(err: T, props: P): ITSLogic_IsAnyOrUnknownOrNever<P, T, T & P>;
/**
 * 依輸入型別決定是否附加錯誤碼結構的條件型別 (Conditional Type)：非錯誤碼時維持空結構，避免誤掛 code 欄位
 */
export type I_ErrorCodeWith<C> = ([
	C
] extends [
	IErrorCodeInput
] ? IErrorCodeWith<C> : {});
/**
 * 為錯誤物件附加錯誤碼與額外屬性的多載入口 (Overload)
 *
 * 支援三種呼叫形式：(err, code)、(err, props)、(err, code, props)；
 * 第二參數為物件時視為僅傳入屬性集合
 *
 * @param err - 目標錯誤物件
 * @param code - 要寫入的錯誤碼
 * @param props - 要附加的屬性集合
 * @returns 具備錯誤碼與屬性的錯誤物件
 *
 * @see https://github.com/IndigoUnited/js-err-code
 * @see https://www.npmjs.com/package/err-code
 */
export declare function errcode<T extends Error, const P extends object = {}>(err: T, props: P): ITSLogic_IsAnyOrUnknownOrNever<P, T, T & P>;
export declare function errcode<T extends Error, E extends IErrorCodeInput>(err: T, code: E): T & I_ErrorCodeWith<E>;
export declare function errcode<T extends Error, E extends IErrorCodeInput, const P extends object = {}>(err: T, code: E, props?: P): ITSLogic_IsAnyOrUnknownOrNever<P, T, T & P> & I_ErrorCodeWith<E>;
export declare function errcode<T extends Error, E extends IErrorCodeInput, const P extends object = {}, C extends E | P = E | P>(err: T, code: C, props?: P): ITSLogic_IsAnyOrUnknownOrNever<P, T, T & P> & I_ErrorCodeWith<C>;
/**
 * 判斷字串是否為枚舉中已定義的檔案系統錯誤碼 (File System Error Code)
 *
 * @param code - 待檢查的字串
 * @returns 是否為已定義的錯誤碼
 */
export declare function _isFsErrorCode<E extends EnumFileSystemErrorCode>(code: IErrorCodeInput<E>): code is ITSTypeAndStringLiteral<E>;
/**
 * 判斷錯誤是否為檔案不存在 (ENOENT)
 *
 * @param error - 未知錯誤物件
 * @returns 是否為 ENOENT 錯誤
 */
export declare function isNotFoundError(error: unknown): error is IErrorCodeWith<EnumFileSystemErrorCode.ENOENT>;

export {
	errcode as default,
};

export {};
