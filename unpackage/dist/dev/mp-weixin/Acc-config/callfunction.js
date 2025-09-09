"use strict";
async function runCloud(runName, data) {
  let c1 = new wx.cloud.Cloud({
    resourceAppid: "wxc25732044398fc7d",
    resourceEnv: "privatebutler-user-2dm1h19451d8a"
  });
  await c1.init();
  return await c1.callFunction({
    name: runName,
    data
  });
}
exports.runCloud = runCloud;
