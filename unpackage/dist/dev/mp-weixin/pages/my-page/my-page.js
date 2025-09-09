"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
if (!Math) {
  Login();
}
const Login = () => "../login/login2.js";
const _sfc_main = {
  __name: "my-page",
  setup(__props) {
    var app = getApp();
    common_vendor.onLoad(async () => {
    });
    common_vendor.onShow(() => {
      staTus();
    });
    const user = common_vendor.reactive({ staff: {}, exist: false });
    const { staff, exist } = common_vendor.toRefs(user);
    function staTus() {
      const user_data = wx.getStorageSync("staff");
      if (user_data) {
        user.exist = true;
        user.staff = user_data;
      } else {
        user.exist = false;
      }
    }
    function logout() {
      wx.setStorageSync("staff", null);
      user.staff = null, user.exist = false;
    }
    function goLogin() {
      AccConfig_answer.login_user.show = true;
    }
    common_vendor.watch(() => AccConfig_answer.login_user.response, (newVal, oldVal) => {
      staTus();
    });
    function remind(e) {
      var status = e.detail.value;
      if (status == false) {
        watcher.close();
      } else {
        initWatcher();
        console.log("\u6253\u5F00\u63D0\u9192", e);
      }
    }
    let watcher = null;
    const innerAudioContext = wx.createInnerAudioContext();
    innerAudioContext.autoplay = false;
    innerAudioContext.loop = false;
    innerAudioContext.obeyMuteSwitch = false;
    let isPlaying = false;
    async function initWatcher() {
      let DB = await AccConfig_init.inIt();
      DB.downloadFile({
        fileID: app.globalData.mp3Src,
        success: (res) => {
          innerAudioContext.src = res.tempFilePath;
        },
        fail: console.error
      });
      const db = DB.database();
      watcher = db.collection("order_data").where({ status: "\u5F85\u914D\u9001" }).watch({
        onChange: function(res) {
          console.log("\u66F4\u65B0\u76D1\u542C\u5230\u7684\u6570\u636E", res);
          if (res.docChanges[0].dataType != "init" && res.docChanges.length > 0) {
            let obj = res.docChanges[0].doc;
            console.log(obj);
            if (!isPlaying) {
              console.log("\u6709\u7528\u6237\u65B0\u4E0B\u5355\u4E86");
              setTimeout(function() {
                innerAudioContext.play();
              }, 200);
              innerAudioContext.onPlay(() => {
                console.log("\u5F00\u59CB\u64AD\u653E");
                isPlaying = true;
              });
              wx.showModal({
                title: "\u6709\u65B0\u8BA2\u5355\uFF01",
                content: "\u65B0\u8BA2\u5355\u6765\u5566\uFF0C\u8BF7\u53CA\u65F6\u5236\u4F5C",
                showCancel: false,
                success(res2) {
                  innerAudioContext.stop();
                  isPlaying = false;
                }
              });
            }
          }
        },
        onError: function(err) {
          console.error("the watch closed because of error", err);
        }
      });
    }
    common_vendor.onUnload(() => {
      console.log("onUnload");
      innerAudioContext.destroy();
      if (watcher != null) {
        watcher.close();
      }
    });
    function admin() {
      wx.navigateTo({
        url: "/pages/staff-admin/staff"
      });
    }
    function storeInf() {
      wx.navigateTo({
        url: "/pages/storeInf/storeInf"
      });
    }
    function printerSetup() {
      wx.navigateTo({
        url: "/pages/print/print"
      });
    }
    function returnAddress() {
      wx.navigateTo({
        url: "/pages/Re-address/address"
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(exist)
      }, common_vendor.unref(exist) ? {
        b: common_vendor.unref(staff).avatarUrl,
        c: common_vendor.t(common_vendor.unref(staff).nickName),
        d: common_vendor.o(logout)
      } : {
        f: common_vendor.o(goLogin)
      }, {
        e: !common_vendor.unref(exist),
        g: common_vendor.unref(staff) != null
      }, common_vendor.unref(staff) != null ? common_vendor.e({
        h: common_vendor.unref(staff).group == "admin"
      }, common_vendor.unref(staff).group == "admin" ? {
        i: common_vendor.o(admin)
      } : {}, {
        j: common_vendor.unref(staff).group == "admin"
      }, common_vendor.unref(staff).group == "admin" ? {
        k: common_vendor.o(storeInf)
      } : {}, {
        l: common_vendor.unref(staff).group == "admin"
      }, common_vendor.unref(staff).group == "admin" ? {
        m: common_vendor.o(printerSetup)
      } : {}, {
        n: common_vendor.unref(staff).group == "admin"
      }, common_vendor.unref(staff).group == "admin" ? {
        o: common_vendor.o(returnAddress)
      } : {}, {
        p: common_vendor.o(remind)
      }) : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d9593e3f"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/my-page/my-page.vue"]]);
wx.createPage(MiniProgramPage);
