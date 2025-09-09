"use strict";
const MAX_CHAR_COUNT_EACH_LINE = 32;
function isChinese(str) {
  return /^[\u4e00-\u9fa5]$/.test(str);
}
function getStringWidth(str) {
  let width = 0;
  for (let i = 0, len = str.length; i < len; i++) {
    width += isChinese(str.charAt(i)) ? 2 : 1;
  }
  return width;
}
function inline(str1, str2, fillWith = " ", fontWidth = 1) {
  const lineWidth = MAX_CHAR_COUNT_EACH_LINE / fontWidth;
  let fillCount = lineWidth - (getStringWidth(str1) + getStringWidth(str2)) % lineWidth;
  let fillStr = new Array(fillCount).fill(fillWith.charAt(0)).join("");
  return str1 + fillStr + str2;
}
function fillLine(fillWith = "-", fontWidth = 1) {
  const lineWidth = MAX_CHAR_COUNT_EACH_LINE / fontWidth;
  return new Array(lineWidth).fill(fillWith.charAt(0)).join("");
}
function fillAround(str, fillWith = "-", fontWidth = 1) {
  const lineWidth = MAX_CHAR_COUNT_EACH_LINE / fontWidth;
  let strWidth = getStringWidth(str);
  if (strWidth >= lineWidth) {
    return str;
  }
  let fillCount = lineWidth - strWidth;
  let leftCount = Math.round(fillCount / 2);
  let fillStr = new Array(leftCount).fill(fillWith.charAt(0)).join("");
  return fillStr + str + fillStr.substr(0, fillCount - leftCount);
}
function centerInline(str1, str2, str3, fillWith = " ", fontWidth = 1) {
  const lineWidth = MAX_CHAR_COUNT_EACH_LINE / fontWidth;
  let newStr1 = setString(str1, 14);
  console.log("\u622A\u53D6\u7684\u5B57\u7B26", newStr1);
  console.log("newStr1\u7684\u5B57\u7B26\u957F\u5EA6", getStringWidth(newStr1));
  let fillCount = lineWidth - (getStringWidth(newStr1) + getStringWidth(str2) + getStringWidth(str3)) % lineWidth;
  let leftWidth = Math.round(lineWidth / 5 * 3);
  console.log("fillcount", fillCount);
  console.log("\u5DE6\u4FA7\u7684\u5B57\u7B26\u957F\u5EA6", getStringWidth(str1));
  let leftCount = leftWidth - getStringWidth(newStr1) % lineWidth;
  let rightCount = fillCount - leftCount;
  let lefFillStr = new Array(leftCount).fill(fillWith.charAt(0)).join("");
  let rightFillStr = new Array(rightCount).fill(fillWith.charAt(0)).join("");
  return newStr1 + lefFillStr + str2 + rightFillStr + str3;
}
function setString(str, len) {
  var strlen = 0;
  var s = "";
  for (var i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) > 128) {
      strlen += 2;
    } else {
      strlen++;
    }
    s += str.charAt(i);
    if (strlen >= len) {
      return s + "...";
    }
  }
  return s;
}
function doubleFillLine(fillWith = "=", fontWidth = 1) {
  const lineWidth = MAX_CHAR_COUNT_EACH_LINE / fontWidth;
  return new Array(lineWidth).fill(fillWith.charAt(0)).join("");
}
function ab2hex(buffer) {
  const hexArr = Array.prototype.map.call(
    new Uint8Array(buffer),
    function(bit) {
      return ("00" + bit.toString(16)).slice(-2);
    }
  );
  return hexArr.join(",");
}
const printerUtil = {
  inline,
  fillLine,
  fillAround,
  centerInline,
  setString,
  doubleFillLine,
  ab2hex
};
exports.printerUtil = printerUtil;
