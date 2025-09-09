"use strict";
var hasOwn = Object.prototype.hasOwnProperty, toStr = Object.prototype.toString, defineProperty = Object.defineProperty, gOPD = Object.getOwnPropertyDescriptor, isArray = function(t2) {
  return "function" == typeof Array.isArray ? Array.isArray(t2) : "[object Array]" === toStr.call(t2);
}, isPlainObject = function(t2) {
  if (!t2 || "[object Object]" !== toStr.call(t2))
    return false;
  var e, r = hasOwn.call(t2, "constructor"), o = t2.constructor && t2.constructor.prototype && hasOwn.call(t2.constructor.prototype, "isPrototypeOf");
  if (t2.constructor && !r && !o)
    return false;
  for (e in t2)
    ;
  return void 0 === e || hasOwn.call(t2, e);
}, setProperty = function(t2, e) {
  defineProperty && "__proto__" === e.name ? defineProperty(t2, e.name, { enumerable: true, configurable: true, value: e.newValue, writable: true }) : t2[e.name] = e.newValue;
}, getProperty = function(t2, e) {
  if ("__proto__" === e) {
    if (!hasOwn.call(t2, e))
      return;
    if (gOPD)
      return gOPD(t2, e).value;
  }
  return t2[e];
}, extend = function t() {
  var e, r, o, n, i, a, s = arguments[0], u = 1, l = arguments.length, h = false;
  for ("boolean" == typeof s && (h = s, s = arguments[1] || {}, u = 2), (null == s || "object" != typeof s && "function" != typeof s) && (s = {}); u < l; ++u)
    if (null != (e = arguments[u]))
      for (r in e)
        o = getProperty(s, r), s !== (n = getProperty(e, r)) && (h && n && (isPlainObject(n) || (i = isArray(n))) ? (i ? (i = false, a = o && isArray(o) ? o : []) : a = o && isPlainObject(o) ? o : {}, setProperty(s, { name: r, newValue: t(h, a, n) })) : void 0 !== n && setProperty(s, { name: r, newValue: n }));
  return s;
};
function QR8bitByte(t2) {
  this.mode = QRMode.MODE_8BIT_BYTE, this.data = t2;
}
function QRCode(t2, e) {
  this.typeNumber = t2, this.errorCorrectLevel = e, this.modules = null, this.moduleCount = 0, this.dataCache = null, this.dataList = new Array();
}
QR8bitByte.prototype = { getLength: function(t2) {
  return this.data.length;
}, write: function(t2) {
  for (var e = 0; e < this.data.length; e++)
    t2.put(this.data.charCodeAt(e), 8);
} }, QRCode.prototype = { addData: function(t2) {
  var e = new QR8bitByte(t2);
  this.dataList.push(e), this.dataCache = null;
}, isDark: function(t2, e) {
  if (t2 < 0 || this.moduleCount <= t2 || e < 0 || this.moduleCount <= e)
    throw new Error(t2 + "," + e);
  return this.modules[t2][e];
}, getModuleCount: function() {
  return this.moduleCount;
}, make: function() {
  if (this.typeNumber < 1) {
    var t2 = 1;
    for (t2 = 1; t2 < 40; t2++) {
      for (var e = QRRSBlock.getRSBlocks(t2, this.errorCorrectLevel), r = new QRBitBuffer(), o = 0, n = 0; n < e.length; n++)
        o += e[n].dataCount;
      for (n = 0; n < this.dataList.length; n++) {
        var i = this.dataList[n];
        r.put(i.mode, 4), r.put(i.getLength(), QRUtil.getLengthInBits(i.mode, t2)), i.write(r);
      }
      if (r.getLengthInBits() <= 8 * o)
        break;
    }
    this.typeNumber = t2;
  }
  this.makeImpl(false, this.getBestMaskPattern());
}, makeImpl: function(t2, e) {
  this.moduleCount = 4 * this.typeNumber + 17, this.modules = new Array(this.moduleCount);
  for (var r = 0; r < this.moduleCount; r++) {
    this.modules[r] = new Array(this.moduleCount);
    for (var o = 0; o < this.moduleCount; o++)
      this.modules[r][o] = null;
  }
  this.setupPositionProbePattern(0, 0), this.setupPositionProbePattern(this.moduleCount - 7, 0), this.setupPositionProbePattern(0, this.moduleCount - 7), this.setupPositionAdjustPattern(), this.setupTimingPattern(), this.setupTypeInfo(t2, e), this.typeNumber >= 7 && this.setupTypeNumber(t2), null == this.dataCache && (this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList)), this.mapData(this.dataCache, e);
}, setupPositionProbePattern: function(t2, e) {
  for (var r = -1; r <= 7; r++)
    if (!(t2 + r <= -1 || this.moduleCount <= t2 + r))
      for (var o = -1; o <= 7; o++)
        e + o <= -1 || this.moduleCount <= e + o || (this.modules[t2 + r][e + o] = 0 <= r && r <= 6 && (0 == o || 6 == o) || 0 <= o && o <= 6 && (0 == r || 6 == r) || 2 <= r && r <= 4 && 2 <= o && o <= 4);
}, getBestMaskPattern: function() {
  for (var t2 = 0, e = 0, r = 0; r < 8; r++) {
    this.makeImpl(true, r);
    var o = QRUtil.getLostPoint(this);
    (0 == r || t2 > o) && (t2 = o, e = r);
  }
  return e;
}, createMovieClip: function(t2, e, r) {
  var o = t2.createEmptyMovieClip(e, r);
  this.make();
  for (var n = 0; n < this.modules.length; n++)
    for (var i = 1 * n, a = 0; a < this.modules[n].length; a++) {
      var s = 1 * a;
      this.modules[n][a] && (o.beginFill(0, 100), o.moveTo(s, i), o.lineTo(s + 1, i), o.lineTo(s + 1, i + 1), o.lineTo(s, i + 1), o.endFill());
    }
  return o;
}, setupTimingPattern: function() {
  for (var t2 = 8; t2 < this.moduleCount - 8; t2++)
    null == this.modules[t2][6] && (this.modules[t2][6] = t2 % 2 == 0);
  for (var e = 8; e < this.moduleCount - 8; e++)
    null == this.modules[6][e] && (this.modules[6][e] = e % 2 == 0);
}, setupPositionAdjustPattern: function() {
  for (var t2 = QRUtil.getPatternPosition(this.typeNumber), e = 0; e < t2.length; e++)
    for (var r = 0; r < t2.length; r++) {
      var o = t2[e], n = t2[r];
      if (null == this.modules[o][n])
        for (var i = -2; i <= 2; i++)
          for (var a = -2; a <= 2; a++)
            this.modules[o + i][n + a] = -2 == i || 2 == i || -2 == a || 2 == a || 0 == i && 0 == a;
    }
}, setupTypeNumber: function(t2) {
  for (var e = QRUtil.getBCHTypeNumber(this.typeNumber), r = 0; r < 18; r++) {
    var o = !t2 && 1 == (e >> r & 1);
    this.modules[Math.floor(r / 3)][r % 3 + this.moduleCount - 8 - 3] = o;
  }
  for (r = 0; r < 18; r++) {
    o = !t2 && 1 == (e >> r & 1);
    this.modules[r % 3 + this.moduleCount - 8 - 3][Math.floor(r / 3)] = o;
  }
}, setupTypeInfo: function(t2, e) {
  for (var r = this.errorCorrectLevel << 3 | e, o = QRUtil.getBCHTypeInfo(r), n = 0; n < 15; n++) {
    var i = !t2 && 1 == (o >> n & 1);
    n < 6 ? this.modules[n][8] = i : n < 8 ? this.modules[n + 1][8] = i : this.modules[this.moduleCount - 15 + n][8] = i;
  }
  for (n = 0; n < 15; n++) {
    i = !t2 && 1 == (o >> n & 1);
    n < 8 ? this.modules[8][this.moduleCount - n - 1] = i : n < 9 ? this.modules[8][15 - n - 1 + 1] = i : this.modules[8][15 - n - 1] = i;
  }
  this.modules[this.moduleCount - 8][8] = !t2;
}, mapData: function(t2, e) {
  for (var r = -1, o = this.moduleCount - 1, n = 7, i = 0, a = this.moduleCount - 1; a > 0; a -= 2)
    for (6 == a && a--; ; ) {
      for (var s = 0; s < 2; s++)
        if (null == this.modules[o][a - s]) {
          var u = false;
          i < t2.length && (u = 1 == (t2[i] >>> n & 1)), QRUtil.getMask(e, o, a - s) && (u = !u), this.modules[o][a - s] = u, -1 == --n && (i++, n = 7);
        }
      if ((o += r) < 0 || this.moduleCount <= o) {
        o -= r, r = -r;
        break;
      }
    }
} }, QRCode.PAD0 = 236, QRCode.PAD1 = 17, QRCode.createData = function(t2, e, r) {
  for (var o = QRRSBlock.getRSBlocks(t2, e), n = new QRBitBuffer(), i = 0; i < r.length; i++) {
    var a = r[i];
    n.put(a.mode, 4), n.put(a.getLength(), QRUtil.getLengthInBits(a.mode, t2)), a.write(n);
  }
  var s = 0;
  for (i = 0; i < o.length; i++)
    s += o[i].dataCount;
  if (n.getLengthInBits() > 8 * s)
    throw new Error("code length overflow. (" + n.getLengthInBits() + ">" + 8 * s + ")");
  for (n.getLengthInBits() + 4 <= 8 * s && n.put(0, 4); n.getLengthInBits() % 8 != 0; )
    n.putBit(false);
  for (; !(n.getLengthInBits() >= 8 * s || (n.put(QRCode.PAD0, 8), n.getLengthInBits() >= 8 * s)); )
    n.put(QRCode.PAD1, 8);
  return QRCode.createBytes(n, o);
}, QRCode.createBytes = function(t2, e) {
  for (var r = 0, o = 0, n = 0, i = new Array(e.length), a = new Array(e.length), s = 0; s < e.length; s++) {
    var u = e[s].dataCount, l = e[s].totalCount - u;
    o = Math.max(o, u), n = Math.max(n, l), i[s] = new Array(u);
    for (var h = 0; h < i[s].length; h++)
      i[s][h] = 255 & t2.buffer[h + r];
    r += u;
    var f = QRUtil.getErrorCorrectPolynomial(l), g = new QRPolynomial(i[s], f.getLength() - 1).mod(f);
    a[s] = new Array(f.getLength() - 1);
    for (h = 0; h < a[s].length; h++) {
      var c = h + g.getLength() - a[s].length;
      a[s][h] = c >= 0 ? g.get(c) : 0;
    }
  }
  var d = 0;
  for (h = 0; h < e.length; h++)
    d += e[h].totalCount;
  var R = new Array(d), m = 0;
  for (h = 0; h < o; h++)
    for (s = 0; s < e.length; s++)
      h < i[s].length && (R[m++] = i[s][h]);
  for (h = 0; h < n; h++)
    for (s = 0; s < e.length; s++)
      h < a[s].length && (R[m++] = a[s][h]);
  return R;
};
for (var QRMode = { MODE_NUMBER: 1, MODE_ALPHA_NUM: 2, MODE_8BIT_BYTE: 4, MODE_KANJI: 8 }, QRErrorCorrectLevel = { L: 1, M: 0, Q: 3, H: 2 }, QRMaskPattern = { PATTERN000: 0, PATTERN001: 1, PATTERN010: 2, PATTERN011: 3, PATTERN100: 4, PATTERN101: 5, PATTERN110: 6, PATTERN111: 7 }, QRUtil = { PATTERN_POSITION_TABLE: [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118], [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126], [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134], [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142], [6, 34, 62, 90, 118, 146], [6, 30, 54, 78, 102, 126, 150], [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158], [6, 32, 58, 84, 110, 136, 162], [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170]], G15: 1335, G18: 7973, G15_MASK: 21522, getBCHTypeInfo: function(t2) {
  for (var e = t2 << 10; QRUtil.getBCHDigit(e) - QRUtil.getBCHDigit(QRUtil.G15) >= 0; )
    e ^= QRUtil.G15 << QRUtil.getBCHDigit(e) - QRUtil.getBCHDigit(QRUtil.G15);
  return (t2 << 10 | e) ^ QRUtil.G15_MASK;
}, getBCHTypeNumber: function(t2) {
  for (var e = t2 << 12; QRUtil.getBCHDigit(e) - QRUtil.getBCHDigit(QRUtil.G18) >= 0; )
    e ^= QRUtil.G18 << QRUtil.getBCHDigit(e) - QRUtil.getBCHDigit(QRUtil.G18);
  return t2 << 12 | e;
}, getBCHDigit: function(t2) {
  for (var e = 0; 0 != t2; )
    e++, t2 >>>= 1;
  return e;
}, getPatternPosition: function(t2) {
  return QRUtil.PATTERN_POSITION_TABLE[t2 - 1];
}, getMask: function(t2, e, r) {
  switch (t2) {
    case QRMaskPattern.PATTERN000:
      return (e + r) % 2 == 0;
    case QRMaskPattern.PATTERN001:
      return e % 2 == 0;
    case QRMaskPattern.PATTERN010:
      return r % 3 == 0;
    case QRMaskPattern.PATTERN011:
      return (e + r) % 3 == 0;
    case QRMaskPattern.PATTERN100:
      return (Math.floor(e / 2) + Math.floor(r / 3)) % 2 == 0;
    case QRMaskPattern.PATTERN101:
      return e * r % 2 + e * r % 3 == 0;
    case QRMaskPattern.PATTERN110:
      return (e * r % 2 + e * r % 3) % 2 == 0;
    case QRMaskPattern.PATTERN111:
      return (e * r % 3 + (e + r) % 2) % 2 == 0;
    default:
      throw new Error("bad maskPattern:" + t2);
  }
}, getErrorCorrectPolynomial: function(t2) {
  for (var e = new QRPolynomial([1], 0), r = 0; r < t2; r++)
    e = e.multiply(new QRPolynomial([1, QRMath.gexp(r)], 0));
  return e;
}, getLengthInBits: function(t2, e) {
  if (1 <= e && e < 10)
    switch (t2) {
      case QRMode.MODE_NUMBER:
        return 10;
      case QRMode.MODE_ALPHA_NUM:
        return 9;
      case QRMode.MODE_8BIT_BYTE:
      case QRMode.MODE_KANJI:
        return 8;
      default:
        throw new Error("mode:" + t2);
    }
  else if (e < 27)
    switch (t2) {
      case QRMode.MODE_NUMBER:
        return 12;
      case QRMode.MODE_ALPHA_NUM:
        return 11;
      case QRMode.MODE_8BIT_BYTE:
        return 16;
      case QRMode.MODE_KANJI:
        return 10;
      default:
        throw new Error("mode:" + t2);
    }
  else {
    if (!(e < 41))
      throw new Error("type:" + e);
    switch (t2) {
      case QRMode.MODE_NUMBER:
        return 14;
      case QRMode.MODE_ALPHA_NUM:
        return 13;
      case QRMode.MODE_8BIT_BYTE:
        return 16;
      case QRMode.MODE_KANJI:
        return 12;
      default:
        throw new Error("mode:" + t2);
    }
  }
}, getLostPoint: function(t2) {
  for (var e = t2.getModuleCount(), r = 0, o = 0; o < e; o++)
    for (var n = 0; n < e; n++) {
      for (var i2 = 0, a = t2.isDark(o, n), s = -1; s <= 1; s++)
        if (!(o + s < 0 || e <= o + s))
          for (var u = -1; u <= 1; u++)
            n + u < 0 || e <= n + u || 0 == s && 0 == u || a == t2.isDark(o + s, n + u) && i2++;
      i2 > 5 && (r += 3 + i2 - 5);
    }
  for (o = 0; o < e - 1; o++)
    for (n = 0; n < e - 1; n++) {
      var l = 0;
      t2.isDark(o, n) && l++, t2.isDark(o + 1, n) && l++, t2.isDark(o, n + 1) && l++, t2.isDark(o + 1, n + 1) && l++, 0 != l && 4 != l || (r += 3);
    }
  for (o = 0; o < e; o++)
    for (n = 0; n < e - 6; n++)
      t2.isDark(o, n) && !t2.isDark(o, n + 1) && t2.isDark(o, n + 2) && t2.isDark(o, n + 3) && t2.isDark(o, n + 4) && !t2.isDark(o, n + 5) && t2.isDark(o, n + 6) && (r += 40);
  for (n = 0; n < e; n++)
    for (o = 0; o < e - 6; o++)
      t2.isDark(o, n) && !t2.isDark(o + 1, n) && t2.isDark(o + 2, n) && t2.isDark(o + 3, n) && t2.isDark(o + 4, n) && !t2.isDark(o + 5, n) && t2.isDark(o + 6, n) && (r += 40);
  var h = 0;
  for (n = 0; n < e; n++)
    for (o = 0; o < e; o++)
      t2.isDark(o, n) && h++;
  return r += 10 * (Math.abs(100 * h / e / e - 50) / 5);
} }, QRMath = { glog: function(t2) {
  if (t2 < 1)
    throw new Error("glog(" + t2 + ")");
  return QRMath.LOG_TABLE[t2];
}, gexp: function(t2) {
  for (; t2 < 0; )
    t2 += 255;
  for (; t2 >= 256; )
    t2 -= 255;
  return QRMath.EXP_TABLE[t2];
}, EXP_TABLE: new Array(256), LOG_TABLE: new Array(256) }, i = 0; i < 8; i++)
  QRMath.EXP_TABLE[i] = 1 << i;
for (i = 8; i < 256; i++)
  QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
for (i = 0; i < 255; i++)
  QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
function QRPolynomial(t2, e) {
  if (void 0 == t2.length)
    throw new Error(t2.length + "/" + e);
  for (var r = 0; r < t2.length && 0 == t2[r]; )
    r++;
  this.num = new Array(t2.length - r + e);
  for (var o = 0; o < t2.length - r; o++)
    this.num[o] = t2[o + r];
}
function QRRSBlock(t2, e) {
  this.totalCount = t2, this.dataCount = e;
}
function QRBitBuffer() {
  this.buffer = new Array(), this.length = 0;
}
function utf16to8(t2) {
  var e, r, o, n;
  for (e = "", o = t2.length, r = 0; r < o; r++)
    (n = t2.charCodeAt(r)) >= 1 && n <= 127 ? e += t2.charAt(r) : n > 2047 ? (e += String.fromCharCode(224 | n >> 12 & 15), e += String.fromCharCode(128 | n >> 6 & 63), e += String.fromCharCode(128 | n >> 0 & 63)) : (e += String.fromCharCode(192 | n >> 6 & 31), e += String.fromCharCode(128 | n >> 0 & 63));
  return e;
}
function drawQrcode(t2) {
  t2 = t2 || {}, (t2 = extend(true, { width: 256, height: 256, x: 0, y: 0, typeNumber: -1, correctLevel: QRErrorCorrectLevel.H, background: "#ffffff", foreground: "#000000", image: { imageResource: "", dx: 0, dy: 0, dWidth: 100, dHeight: 100 } }, t2)).canvasId || t2.ctx ? function() {
    var e, r = new QRCode(t2.typeNumber, t2.correctLevel);
    r.addData(utf16to8(t2.text)), r.make(), e = t2.ctx ? t2.ctx : t2._this ? wx.createCanvasContext && wx.createCanvasContext(t2.canvasId, t2._this) : wx.createCanvasContext && wx.createCanvasContext(t2.canvasId);
    for (var o = t2.width / r.getModuleCount(), n = t2.height / r.getModuleCount(), i = 0; i < r.getModuleCount(); i++)
      for (var a = 0; a < r.getModuleCount(); a++) {
        var s = r.isDark(i, a) ? t2.foreground : t2.background;
        e.setFillStyle(s);
        var u = Math.ceil((a + 1) * o) - Math.floor(a * o), l = Math.ceil((i + 1) * o) - Math.floor(i * o);
        e.fillRect(Math.round(a * o) + t2.x, Math.round(i * n) + t2.y, u, l);
      }
    t2.image.imageResource && e.drawImage(t2.image.imageResource, t2.image.dx, t2.image.dy, t2.image.dWidth, t2.image.dHeight);
    e.draw(false, function(e2) {
      t2.callback && t2.callback(e2);
    });
  }() : console.warn("please set canvasId or ctx!");
}
QRPolynomial.prototype = { get: function(t2) {
  return this.num[t2];
}, getLength: function() {
  return this.num.length;
}, multiply: function(t2) {
  for (var e = new Array(this.getLength() + t2.getLength() - 1), r = 0; r < this.getLength(); r++)
    for (var o = 0; o < t2.getLength(); o++)
      e[r + o] ^= QRMath.gexp(QRMath.glog(this.get(r)) + QRMath.glog(t2.get(o)));
  return new QRPolynomial(e, 0);
}, mod: function(t2) {
  if (this.getLength() - t2.getLength() < 0)
    return this;
  for (var e = QRMath.glog(this.get(0)) - QRMath.glog(t2.get(0)), r = new Array(this.getLength()), o = 0; o < this.getLength(); o++)
    r[o] = this.get(o);
  for (o = 0; o < t2.getLength(); o++)
    r[o] ^= QRMath.gexp(QRMath.glog(t2.get(o)) + e);
  return new QRPolynomial(r, 0).mod(t2);
} }, QRRSBlock.RS_BLOCK_TABLE = [[1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9], [1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16], [1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13], [1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9], [1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12], [2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15], [2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14], [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15], [2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13], [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16], [4, 101, 81], [1, 80, 50, 4, 81, 51], [4, 50, 22, 4, 51, 23], [3, 36, 12, 8, 37, 13], [2, 116, 92, 2, 117, 93], [6, 58, 36, 2, 59, 37], [4, 46, 20, 6, 47, 21], [7, 42, 14, 4, 43, 15], [4, 133, 107], [8, 59, 37, 1, 60, 38], [8, 44, 20, 4, 45, 21], [12, 33, 11, 4, 34, 12], [3, 145, 115, 1, 146, 116], [4, 64, 40, 5, 65, 41], [11, 36, 16, 5, 37, 17], [11, 36, 12, 5, 37, 13], [5, 109, 87, 1, 110, 88], [5, 65, 41, 5, 66, 42], [5, 54, 24, 7, 55, 25], [11, 36, 12], [5, 122, 98, 1, 123, 99], [7, 73, 45, 3, 74, 46], [15, 43, 19, 2, 44, 20], [3, 45, 15, 13, 46, 16], [1, 135, 107, 5, 136, 108], [10, 74, 46, 1, 75, 47], [1, 50, 22, 15, 51, 23], [2, 42, 14, 17, 43, 15], [5, 150, 120, 1, 151, 121], [9, 69, 43, 4, 70, 44], [17, 50, 22, 1, 51, 23], [2, 42, 14, 19, 43, 15], [3, 141, 113, 4, 142, 114], [3, 70, 44, 11, 71, 45], [17, 47, 21, 4, 48, 22], [9, 39, 13, 16, 40, 14], [3, 135, 107, 5, 136, 108], [3, 67, 41, 13, 68, 42], [15, 54, 24, 5, 55, 25], [15, 43, 15, 10, 44, 16], [4, 144, 116, 4, 145, 117], [17, 68, 42], [17, 50, 22, 6, 51, 23], [19, 46, 16, 6, 47, 17], [2, 139, 111, 7, 140, 112], [17, 74, 46], [7, 54, 24, 16, 55, 25], [34, 37, 13], [4, 151, 121, 5, 152, 122], [4, 75, 47, 14, 76, 48], [11, 54, 24, 14, 55, 25], [16, 45, 15, 14, 46, 16], [6, 147, 117, 4, 148, 118], [6, 73, 45, 14, 74, 46], [11, 54, 24, 16, 55, 25], [30, 46, 16, 2, 47, 17], [8, 132, 106, 4, 133, 107], [8, 75, 47, 13, 76, 48], [7, 54, 24, 22, 55, 25], [22, 45, 15, 13, 46, 16], [10, 142, 114, 2, 143, 115], [19, 74, 46, 4, 75, 47], [28, 50, 22, 6, 51, 23], [33, 46, 16, 4, 47, 17], [8, 152, 122, 4, 153, 123], [22, 73, 45, 3, 74, 46], [8, 53, 23, 26, 54, 24], [12, 45, 15, 28, 46, 16], [3, 147, 117, 10, 148, 118], [3, 73, 45, 23, 74, 46], [4, 54, 24, 31, 55, 25], [11, 45, 15, 31, 46, 16], [7, 146, 116, 7, 147, 117], [21, 73, 45, 7, 74, 46], [1, 53, 23, 37, 54, 24], [19, 45, 15, 26, 46, 16], [5, 145, 115, 10, 146, 116], [19, 75, 47, 10, 76, 48], [15, 54, 24, 25, 55, 25], [23, 45, 15, 25, 46, 16], [13, 145, 115, 3, 146, 116], [2, 74, 46, 29, 75, 47], [42, 54, 24, 1, 55, 25], [23, 45, 15, 28, 46, 16], [17, 145, 115], [10, 74, 46, 23, 75, 47], [10, 54, 24, 35, 55, 25], [19, 45, 15, 35, 46, 16], [17, 145, 115, 1, 146, 116], [14, 74, 46, 21, 75, 47], [29, 54, 24, 19, 55, 25], [11, 45, 15, 46, 46, 16], [13, 145, 115, 6, 146, 116], [14, 74, 46, 23, 75, 47], [44, 54, 24, 7, 55, 25], [59, 46, 16, 1, 47, 17], [12, 151, 121, 7, 152, 122], [12, 75, 47, 26, 76, 48], [39, 54, 24, 14, 55, 25], [22, 45, 15, 41, 46, 16], [6, 151, 121, 14, 152, 122], [6, 75, 47, 34, 76, 48], [46, 54, 24, 10, 55, 25], [2, 45, 15, 64, 46, 16], [17, 152, 122, 4, 153, 123], [29, 74, 46, 14, 75, 47], [49, 54, 24, 10, 55, 25], [24, 45, 15, 46, 46, 16], [4, 152, 122, 18, 153, 123], [13, 74, 46, 32, 75, 47], [48, 54, 24, 14, 55, 25], [42, 45, 15, 32, 46, 16], [20, 147, 117, 4, 148, 118], [40, 75, 47, 7, 76, 48], [43, 54, 24, 22, 55, 25], [10, 45, 15, 67, 46, 16], [19, 148, 118, 6, 149, 119], [18, 75, 47, 31, 76, 48], [34, 54, 24, 34, 55, 25], [20, 45, 15, 61, 46, 16]], QRRSBlock.getRSBlocks = function(t2, e) {
  var r = QRRSBlock.getRsBlockTable(t2, e);
  if (void 0 == r)
    throw new Error("bad rs block @ typeNumber:" + t2 + "/errorCorrectLevel:" + e);
  for (var o = r.length / 3, n = new Array(), i = 0; i < o; i++)
    for (var a = r[3 * i + 0], s = r[3 * i + 1], u = r[3 * i + 2], l = 0; l < a; l++)
      n.push(new QRRSBlock(s, u));
  return n;
}, QRRSBlock.getRsBlockTable = function(t2, e) {
  switch (e) {
    case QRErrorCorrectLevel.L:
      return QRRSBlock.RS_BLOCK_TABLE[4 * (t2 - 1) + 0];
    case QRErrorCorrectLevel.M:
      return QRRSBlock.RS_BLOCK_TABLE[4 * (t2 - 1) + 1];
    case QRErrorCorrectLevel.Q:
      return QRRSBlock.RS_BLOCK_TABLE[4 * (t2 - 1) + 2];
    case QRErrorCorrectLevel.H:
      return QRRSBlock.RS_BLOCK_TABLE[4 * (t2 - 1) + 3];
    default:
      return;
  }
}, QRBitBuffer.prototype = { get: function(t2) {
  var e = Math.floor(t2 / 8);
  return 1 == (this.buffer[e] >>> 7 - t2 % 8 & 1);
}, put: function(t2, e) {
  for (var r = 0; r < e; r++)
    this.putBit(1 == (t2 >>> e - r - 1 & 1));
}, getLengthInBits: function() {
  return this.length;
}, putBit: function(t2) {
  var e = Math.floor(this.length / 8);
  this.buffer.length <= e && this.buffer.push(0), t2 && (this.buffer[e] |= 128 >>> this.length % 8), this.length++;
} };
exports.drawQrcode = drawQrcode;
