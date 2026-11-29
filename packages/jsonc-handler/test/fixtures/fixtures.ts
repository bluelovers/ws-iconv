/**
 * 共用 JSONC fixtures — 避免各測試重複宣告相同輸入字串
 *
 * 同一份輸入字串只在此維護一次，測試只引用鍵名。
 */
export const jsoncFixtures = {
	/** 普通物件：字串 + 數字欄位 */
	nameValue: '{"name": "test", "value": 123}',
	/** 僅有字串欄位 */
	nameOnly: '{"name": "test"}',
	/** 單一數字欄位 */
	a1: '{"a": 1}',
	/** 兩個數字欄位 */
	a1b2: '{"a": 1, "b": 2}',
	/** 三個數字欄位 */
	a1b2c3: '{"a": 1, "b": 2, "c": 3}',
	/** 巢狀物件（含字串與數字） */
	userWithAge: '{"user": {"name": "John", "age": 30}}',
	/** 僅含一個巢狀字串欄位 */
	userWithName: '{"user": {"name": "John"}}',
	/** 陣列欄位 */
	items: '{"items": [1, 2, 3]}',
	/** 尾隨逗號（JSONC 允許） */
	trailingComma: '{"a": 1, }',
	/** 缺少右括號的損壞 JSON */
	broken: '{"a": ',
	/** 2 縮排的多行 JSON */
	indent2Space: '{\n  "a": 1\n}',
	/** 4 縮排的多行 JSON */
	indent4Space: '{\n    "a": 1}',
	/** Tab 縮排（格式偵測用） */
	tabIndent: '{\n\t"key": "value"\n}',
	/** 2 縮排（格式偵測用） */
	space2Indent: '{\n  "key": "value"\n}',
	/** 4 縮排（格式偵測用） */
	space4Indent: '{\n    "key": "value"\n}',
	/** 無縮排的單行 JSON（格式偵測應回傳預設值） */
	compact: '{"key":"value"}',
	/** 含行註解與區塊註解 */
	commented: `{
	// This is a comment
	"name": "test", /* Block comment */
	"value": 123
}`,
	/** 僅含行註解（註解保留驗證用） */
	commentedOnlyName: `{
	// This is a comment
	"name": "test"
}`,
	/** 深層巢狀的 VS Code settings JSON */
	vscodeSettings: `{
	"terminal.integrated.profiles.windows": {
		"Git Bash": {
			"path": "G:\\\\msys64\\\\bin\\\\bash.exe"
		}
	},
	"editor.tabSize": 2,
	"editor.formatOnSave": true
}`,
	/** Tab 縮排的 VS Code settings 子集（字串化驗證用） */
	vscodeSettingsMini: `{
	"editor.tabSize": 2,
	"editor.formatOnSave": true
}`,
} as const;

export default jsoncFixtures;
