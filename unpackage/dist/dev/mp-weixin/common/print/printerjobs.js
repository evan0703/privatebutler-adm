"use strict";
const common_print_commands = require("./commands.js");
const common_vendor = require("../vendor.js");
const TextEncoder = common_vendor.textEncoding.TextEncoder;
const printerJobs = function() {
  this._queue = Array.from(common_print_commands._.HARDWARE.HW_INIT);
  this._encoder = new TextEncoder("gb2312", { NONSTANDARD_allowLegacyEncoding: true });
  this._enqueue = function(cmd) {
    this._queue.push.apply(this._queue, cmd);
  };
};
printerJobs.prototype.text = function(content) {
  if (content) {
    let uint8Array = this._encoder.encode(content);
    let encoded = Array.from(uint8Array);
    this._enqueue(encoded);
  }
  return this;
};
printerJobs.prototype.print = function(content) {
  this.text(content);
  this._enqueue(common_print_commands._.LF);
  return this;
};
printerJobs.prototype.printQrcode = function(content) {
  if (content) {
    const cmds = [].concat([27, 97, 1], [29, 118, 48, 0, 30, 0, 240, 0], content, [27, 74, 3], [27, 64]);
    this._enqueue(cmds);
    this._enqueue(common_print_commands._.LF);
  }
  return this;
};
printerJobs.prototype.printImg = function(content, image_width) {
  let lines = 100;
  let width = image_width / 8;
  for (let i = 0; i < content.length / width / lines; i++) {
    const subArr = content.slice(i * width * lines, i * width * lines + width * lines);
    if (subArr) {
      let height = subArr.length / width;
      const cmds = [].concat([27, 97, 1], [29, 118, 48, 0, width, 0, height, 0], subArr, [27, 74, 3], [27, 64]);
      this._enqueue(cmds);
    }
  }
  return this;
};
printerJobs.prototype.println = function(content = "") {
  return this.print(content + common_print_commands._.EOL);
};
printerJobs.prototype.setAlign = function(align) {
  this._enqueue(common_print_commands._.TEXT_FORMAT["TXT_ALIGN_" + align.toUpperCase()]);
  return this;
};
printerJobs.prototype.setFont = function(family) {
  this._enqueue(common_print_commands._.TEXT_FORMAT["TXT_FONT_" + family.toUpperCase()]);
  return this;
};
printerJobs.prototype.setSize = function(width, height) {
  if (2 >= width && 2 >= height) {
    this._enqueue(common_print_commands._.TEXT_FORMAT.TXT_NORMAL);
    if (2 === width && 2 === height) {
      this._enqueue(common_print_commands._.TEXT_FORMAT.TXT_4SQUARE);
    } else if (1 === width && 2 === height) {
      this._enqueue(common_print_commands._.TEXT_FORMAT.TXT_2HEIGHT);
    } else if (2 === width && 1 === height) {
      this._enqueue(common_print_commands._.TEXT_FORMAT.TXT_2WIDTH);
    }
  }
  return this;
};
printerJobs.prototype.setBold = function(bold) {
  if (typeof bold !== "boolean") {
    bold = true;
  }
  this._enqueue(bold ? common_print_commands._.TEXT_FORMAT.TXT_BOLD_ON : common_print_commands._.TEXT_FORMAT.TXT_BOLD_OFF);
  return this;
};
printerJobs.prototype.setUnderline = function(underline) {
  if (typeof underline !== "boolean") {
    underline = true;
  }
  this._enqueue(underline ? common_print_commands._.TEXT_FORMAT.TXT_UNDERL_ON : common_print_commands._.TEXT_FORMAT.TXT_UNDERL_OFF);
  return this;
};
printerJobs.prototype.setLineSpacing = function(n) {
  if (n === void 0 || n === null) {
    this._enqueue(common_print_commands._.LINE_SPACING.LS_DEFAULT);
  } else {
    this._enqueue(common_print_commands._.LINE_SPACING.LS_SET);
    this._enqueue([n]);
  }
  return this;
};
printerJobs.prototype.lineFeed = function(n = 1) {
  return this.print(new Array(n).fill(common_print_commands._.EOL).join(""));
};
printerJobs.prototype.setColor = function(color) {
  this._enqueue(common_print_commands._.COLOR[color === 1 ? 1 : 0]);
  return this;
};
printerJobs.prototype.beep = function(n, t) {
  this._enqueue(common_print_commands._.BEEP);
  this._enqueue([n, t]);
  return this;
};
printerJobs.prototype.clear = function() {
  this._queue = Array.from(common_print_commands._.HARDWARE.HW_INIT);
  return this;
};
printerJobs.prototype.buffer = function() {
  return new Uint8Array(this._queue).buffer;
};
exports.printerJobs = printerJobs;
