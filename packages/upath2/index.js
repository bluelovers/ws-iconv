"use strict";
/**
 * Created by user on 2017/12/10/010.
 */
const core_1 = require("./core");
require("./lib/fs");
// PathWrap binds its methods as own properties, which namespace imports need.
const upath = core_1.upath;
// Node detects CommonJS named exports statically, then reads their values
// from the original instance exported below.
module.exports.join = upath.join;
module.exports.normalize = upath.normalize;
module.exports.relative = upath.relative;
module.exports.resolve = upath.resolve;
module.exports.parse = upath.parse;
module.exports.format = upath.format;
module.exports.basename = upath.basename;
module.exports.dirname = upath.dirname;
module.exports.extname = upath.extname;
module.exports.isAbsolute = upath.isAbsolute;
module.exports.toNamespacedPath = upath.toNamespacedPath;
module.exports.sep = upath.sep;
module.exports.delimiter = upath.delimiter;
module.exports.name = upath.name;
module.exports.win32 = upath.win32;
module.exports.posix = upath.posix;
module.exports.node = upath.node;
module.exports.fn = upath.fn;
module.exports.PathWrap = upath.PathWrap;
module.exports.upath = upath.upath;
module.exports = upath;
//# sourceMappingURL=index.js.map