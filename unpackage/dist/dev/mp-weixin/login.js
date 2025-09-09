"use strict";
const common_vendor = require("./common/vendor.js");
const AccConfig_answer = require("./Acc-config/answer.js");
const AccConfig_public = require("./Acc-config/public.js");
const _sfc_main = {
  __name: "login",
  setup(__props) {
    common_vendor.onLoad((event) => {
      const staff = wx.getStorageSync("staff");
      if (!staff) {
        AccConfig_answer.login_user.show = true;
      } else {
        AccConfig_answer.login_user.show = false;
        let pages = getCurrentPages();
        console.log(pages);
        if (pages.length > 0) {
          let prevPage = pages[pages.length - 1];
          if (prevPage.route != "pages/my-page/my-page") {
            wx.switchTab({
              url: "/pages/index/index"
            });
          }
        }
      }
    });
    async function login() {
      try {
        await new AccConfig_public.Plublic().login();
        AccConfig_answer.login_user.show = false;
        AccConfig_answer.login_user.response = "success";
      } catch (e) {
        new AccConfig_public.Plublic().toast("\u767B\u5F55\u5931\u8D25,\u91CD\u8BD5");
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(AccConfig_answer.login_user).show
      }, common_vendor.unref(AccConfig_answer.login_user).show ? {
        b: common_vendor.o(login)
      } : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-e4e4508d"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/login/login.vue"]]);
exports.Component = Component;
