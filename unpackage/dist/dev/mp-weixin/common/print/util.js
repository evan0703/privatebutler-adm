"use strict";
const formatTime = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  return [year, month, day].map(formatNumber).join("/") + " " + [hour, minute, second].map(formatNumber).join(":");
};
const formatNumber = (n) => {
  n = n.toString();
  return n[1] ? n : "0" + n;
};
function convert4to1(res, threshold) {
  let arr = [];
  for (let i = 0; i < res.length; i++) {
    if (i % 4 == 0) {
      let rule = 0.299 * res[i] + 0.587 * res[i + 1] + 0.114 * res[i + 2];
      if (rule > threshold) {
        res[i] = 0;
      } else {
        res[i] = 1;
      }
      arr.push(res[i]);
    }
  }
  return arr;
}
function convert8to1(arr) {
  let data = [];
  for (let k = 0; k < arr.length; k += 8) {
    let temp = arr[k] * 128 + arr[k + 1] * 64 + arr[k + 2] * 32 + arr[k + 3] * 16 + arr[k + 4] * 8 + arr[k + 5] * 4 + arr[k + 6] * 2 + arr[k + 7] * 1;
    data.push(temp);
  }
  return data;
}
function toArrayBuffer(res) {
  let arr = convert4to1(res.data);
  let data = convert8to1(arr);
  let cmds = [].concat([27, 97, 1], [29, 118, 48, 0, 30, 0, 240, 0], data, [27, 74, 3], [27, 64]);
  return new Uint8Array(cmds).buffer;
}
function zip_image(res, threshold) {
  let arr = convert4to1(res.data, threshold);
  let data = convert8to1(arr);
  return data;
}
const util = {
  formatTime,
  toArrayBuffer,
  zip_image
};
exports.util = util;
