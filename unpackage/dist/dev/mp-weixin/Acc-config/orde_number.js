"use strict";
let coDe = function() {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += Math.floor(Math.random() * 10);
  }
  code = new Date().getTime() + code;
  return code;
};
exports.coDe = coDe;
