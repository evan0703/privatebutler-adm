"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const _sfc_main = {
  __name: "banner",
  setup(__props) {
    const show = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      getBanner();
    });
    const data = common_vendor.reactive({
      banner_data: [],
      banner_cover: "",
      re_goods: {
        sort_id: "",
        sort_name: ""
      }
    });
    const { banner_data, banner_cover, re_goods } = common_vendor.toRefs(data);
    async function getBanner() {
      let DB = await AccConfig_init.inIt();
      let res = await DB.database().collection("banner").get();
      data.banner_data = res.data;
    }
    async function upImage() {
      const local = await new AccConfig_media.Upload().image();
      wx.showLoading({ title: "\u6B63\u5728\u4E0A\u4F20", mask: true });
      const res = await new AccConfig_media.Upload().cloud(local[0].tempFilePath);
      data.banner_cover = res;
      wx.hideLoading();
    }
    function addTo() {
      const rel_id = data.banner_data.map((item) => item.sort_id);
      console.log(rel_id);
      const str_id = JSON.stringify(rel_id);
      console.log(str_id);
      wx.navigateTo({
        url: "/pages/goods-list/list?ref_id=" + str_id
      });
    }
    common_vendor.watch(AccConfig_answer.select_goods, (newVal, oldVal) => {
      data.re_goods.sort_id = newVal.sort_id;
      data.re_goods.sort_name = newVal.sort_name;
    });
    function subMit() {
      switch (true) {
        case data.banner_cover == "":
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20\u5C01\u9762\u56FE").toast();
          break;
        case data.re_goods.sort_name == "":
          new AccConfig_media.Feedback("\u8BF7\u5173\u8054\u4E00\u4E2A\u5546\u54C1").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      wx.showLoading({ title: "\u6B63\u5728\u63D0\u4EA4", mask: true });
      let obj = { banner_cover: data.banner_cover, sort_id: data.re_goods.sort_id };
      try {
        let DB = await AccConfig_init.inIt();
        await DB.database().collection("banner").add({ data: obj });
        show.value = false;
        data.banner_cover = "";
        data.re_goods.sort_name = "";
        wx.hideLoading();
        getBanner();
      } catch (e) {
        new AccConfig_media.Feedback("\u63D0\u4EA4\u5931\u8D25").toast();
      }
    }
    async function deLete(id, index) {
      console.log(id);
      try {
        let DB = await AccConfig_init.inIt();
        await DB.database().collection("banner").doc(id).remove();
        data.banner_data.splice(index, 1);
        new AccConfig_media.Feedback("\u5220\u9664\u6210\u529F", "success").toast();
      } catch (e) {
        console.log(e);
        new AccConfig_media.Feedback("\u5220\u9664\u5931\u8D25").toast();
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(banner_data).length > 0
      }, common_vendor.unref(banner_data).length > 0 ? {} : {}, {
        b: common_vendor.f(common_vendor.unref(banner_data), (item, index, i0) => {
          return {
            a: item.banner_cover,
            b: common_vendor.o(($event) => deLete(item._id, index), index),
            c: index
          };
        }),
        c: common_vendor.unref(banner_data).length === 0
      }, common_vendor.unref(banner_data).length === 0 ? {} : {}, {
        d: common_vendor.o(($event) => show.value = true),
        e: common_vendor.o(($event) => show.value = false),
        f: common_vendor.o(subMit),
        g: common_vendor.unref(banner_cover) == ""
      }, common_vendor.unref(banner_cover) == "" ? {
        h: common_vendor.o(upImage)
      } : {}, {
        i: common_vendor.unref(banner_cover),
        j: common_vendor.unref(banner_cover) != ""
      }, common_vendor.unref(banner_cover) != "" ? {
        k: common_vendor.o(($event) => banner_cover.value = "")
      } : {}, {
        l: common_vendor.t(common_vendor.unref(re_goods).sort_name == "" ? "\u6DFB\u52A0" : common_vendor.unref(re_goods).sort_name),
        m: common_vendor.o(addTo),
        n: show.value
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-16be800f"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/banner-amdin/banner.vue"]]);
wx.createPage(MiniProgramPage);
