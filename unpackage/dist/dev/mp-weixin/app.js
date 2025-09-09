"use strict";
Object.defineProperties(exports, { __esModule: { value: true }, [Symbol.toStringTag]: { value: "Module" } });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/login/login.js";
  "./pages/my-page/my-page.js";
  "./pages/staff-admin/staff.js";
  "./pages/index/index.js";
  "./pages/order/order.js";
  "./pages/seckill-admin/seckill.js";
  "./pages/storeInf/storeInf.js";
  "./pages/print/print.js";
  "./pages/deliver/deliver.js";
  "./pages/Re-address/address.js";
  "./pages/return/return.js";
  "./pages/order-detail/order-detail.js";
  "./pages/nearby-sight/marker-detail.js";
  "./pages/Order-tracking/tracking.js";
  "./pages/refund-history/refund-history.js";
  "./pages/SearchOrder/searchOrder.js";
  "./pages/banner-amdin/banner.js";
  "./pages/goods-list/list.js";
  "./pages/commodity/commodity.js";
  "./pages/goods-admin/goods-update.js";
  "./pages/goods-admin/goods.js";
  "./pages/specs/specs.js";
  "./pages/nearby-sight/nearby-sight.js";
  "./pages/sort-admin/sort.js";
}
const _sfc_main = {
  onLaunch: function() {
    wx.cloud.init({
      env: "privatebutler-user-2dm1h19451d8a",
      traceUser: true
    });
    wx.login({
      success: (res) => {
      }
    });
  },
  globalData: {
    index: 0,
    userInfo: null,
    sort: "",
    mp3Src: "cloud://privatebutler-user-2dm1h19451d8a.7072-privatebutler-user-2dm1h19451d8a-1314055497/MP3/laidanle.wav"
  }
};
const App = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/App.vue"]]);
function createApp() {
  const app = common_vendor.createSSRApp(App);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
