"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  __name: "marker-detail",
  setup(__props) {
    const data = common_vendor.reactive({ images: [], sort: "" });
    const { images, sort } = common_vendor.toRefs(data);
    common_vendor.onLoad((event) => {
      let obj = JSON.parse(event.value);
      data.images = obj.images;
      data.sort = obj.sort;
      console.log(data.images);
    });
    var app = getApp();
    function readyToGo() {
      wx.switchTab({
        url: "/pages/commodity/commodity",
        success: function(e) {
          app.globalData.sort = data.sort;
          var page = getCurrentPages().pop();
          if (page == void 0 || page == null)
            return;
          page.onLoad();
        }
      });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(common_vendor.unref(images), (item, index, i0) => {
          return {
            a: item.image,
            b: index
          };
        }),
        b: common_vendor.o(readyToGo)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/nearby-sight/marker-detail.vue"]]);
wx.createPage(MiniProgramPage);
