"use strict";
let inIt = function() {
  return new Promise(async (resolve, reject) => {
    var res = new wx.cloud.Cloud({
      resourceAppid: "wxc25732044398fc7d",
      resourceEnv: "privatebutler-user-2dm1h19451d8a"
    });
    await res.init();
    await res.callFunction({
      name: "cloudbase_auth",
      data: {}
    });
    resolve(res);
  });
};
exports.inIt = inIt;
