"use strict";
var _ = {
  LF: [10],
  FS: [28],
  FF: [12],
  GS: [29],
  DLE: [16],
  EOT: [4],
  NUL: [0],
  ESC: [27],
  EOL: "\n"
};
_.FEED_CONTROL_SEQUENCES = {
  CTL_LF: [10],
  CTL_GLF: [74, 0],
  CTL_FF: [12],
  CTL_CR: [13],
  CTL_HT: [9],
  CTL_VT: [11]
};
_.CHARACTER_SPACING = {
  CS_DEFAULT: [27, 32, 0],
  CS_SET: [27, 32]
};
_.LINE_SPACING = {
  LS_DEFAULT: [27, 50],
  LS_SET: [27, 51]
};
_.HARDWARE = {
  HW_INIT: [27, 64],
  HW_SELECT: [27, 61, 1],
  HW_RESET: [27, 63, 10, 0]
};
_.CASH_DRAWER = {
  CD_KICK_2: [27, 112, 0],
  CD_KICK_5: [27, 112, 1]
};
_.MARGINS = {
  BOTTOM: [27, 79],
  LEFT: [27, 108],
  RIGHT: [27, 81]
};
_.PAPER = {
  PAPER_FULL_CUT: [29, 86, 0],
  PAPER_PART_CUT: [29, 86, 1],
  PAPER_CUT_A: [29, 86, 65],
  PAPER_CUT_B: [29, 86, 66]
};
_.TEXT_FORMAT = {
  TXT_NORMAL: [27, 33, 0],
  TXT_2HEIGHT: [27, 33, 16],
  TXT_2WIDTH: [27, 33, 32],
  TXT_4SQUARE: [27, 33, 48],
  TXT_UNDERL_OFF: [27, 45, 0],
  TXT_UNDERL_ON: [27, 45, 1],
  TXT_UNDERL2_ON: [27, 45, 2],
  TXT_BOLD_OFF: [27, 69, 0],
  TXT_BOLD_ON: [27, 69, 1],
  TXT_ITALIC_OFF: [27, 53],
  TXT_ITALIC_ON: [27, 52],
  TXT_FONT_A: [27, 77, 0],
  TXT_FONT_B: [27, 77, 1],
  TXT_FONT_C: [27, 77, 2],
  TXT_ALIGN_LT: [27, 97, 0],
  TXT_ALIGN_CT: [27, 97, 1],
  TXT_ALIGN_RT: [27, 97, 2]
};
_.BARCODE_FORMAT = {
  BARCODE_TXT_OFF: [29, 72, 0],
  BARCODE_TXT_ABV: [29, 72, 1],
  BARCODE_TXT_BLW: [29, 72, 2],
  BARCODE_TXT_BTH: [29, 72, 3],
  BARCODE_FONT_A: [29, 102, 0],
  BARCODE_FONT_B: [29, 102, 1],
  BARCODE_HEIGHT: function(height) {
    return [29, 104, height];
  },
  BARCODE_WIDTH: function(width) {
    return [29, 119, width];
  },
  BARCODE_HEIGHT_DEFAULT: [29, 104, 100],
  BARCODE_WIDTH_DEFAULT: [29, 119, 1],
  BARCODE_UPC_A: [29, 107, 0],
  BARCODE_UPC_E: [29, 107, 1],
  BARCODE_EAN13: [29, 107, 2],
  BARCODE_EAN8: [29, 107, 3],
  BARCODE_CODE39: [29, 107, 4],
  BARCODE_ITF: [29, 107, 5],
  BARCODE_NW7: [29, 107, 6],
  BARCODE_CODE93: [29, 107, 72],
  BARCODE_CODE128: [29, 107, 73]
};
_.IMAGE_FORMAT = {
  S_RASTER_N: [29, 118, 48, 0],
  S_RASTER_2W: [29, 118, 48, 1],
  S_RASTER_2H: [29, 118, 48, 2],
  S_RASTER_Q: [29, 118, 48, 3]
};
_.BITMAP_FORMAT = {
  BITMAP_S8: [27, 42, 0],
  BITMAP_D8: [27, 42, 1],
  BITMAP_S24: [27, 42, 32],
  BITMAP_D24: [27, 42, 33]
};
_.GSV0_FORMAT = {
  GSV0_NORMAL: [29, 118, 48, 0],
  GSV0_DW: [29, 118, 48, 1],
  GSV0_DH: [29, 118, 48, 2],
  GSV0_DWDH: [29, 118, 48, 3]
};
_.BEEP = [27, 66];
_.COLOR = {
  0: [27, 114, 0],
  1: [27, 114, 1]
};
exports._ = _;
