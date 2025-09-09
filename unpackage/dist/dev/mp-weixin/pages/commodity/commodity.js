"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
if (!Math) {
  Loading();
}
const Loading = () => "../public-view/loading.js";
const _sfc_main = {
  __name: "commodity",
  setup(__props) {
    var app = getApp();
    common_vendor.onLoad(async (event) => {
      let DB = await AccConfig_init.inIt();
      const _ = DB.database().command;
      let db = DB.database();
      let sort_count = await db.collection("goods_sort").count();
      sort_count = sort_count.total;
      let all_sort = [];
      for (let i = 0; i < sort_count; i += 20) {
        let list = await db.collection("goods_sort").where({ quantity: _.gt(0) }).limit(20).field({ sort_name: true, _id: true }).skip(i).get();
        all_sort = all_sort.concat(list.data);
      }
      const res_sort = all_sort;
      if (res_sort.length > 0) {
        data.sort = res_sort.sort(function(a, b) {
          return b.quantity - a.quantity;
        });
        var sort2 = data.sort[0].sort_name;
        var id = data.sort[0]._id;
        var index = 0;
        let global_sort = common_vendor.cloneDeep(app.globalData.sort);
        if (global_sort != "") {
          sort2 = global_sort;
          console.log(sort2);
          index = data.sort.findIndex((item) => {
            return item.sort_name == sort2;
          });
          const res = data.sort.find((item) => {
            return item.sort_name == sort2;
          });
          console.log(res);
          id = res._id;
          app.globalData.sort = "";
        }
        seLect(index, sort2, id);
      }
    });
    common_vendor.onShow(async () => {
      console.log(app.globalData.sort);
    });
    const data = common_vendor.reactive({
      sort: [],
      goods: [],
      num: 0,
      sort_name: "",
      sort_id: ""
    });
    const { sort, goods, num } = common_vendor.toRefs(data);
    let field_obj = { goods_title: true, goods_cover: true, goods_price: true, stock: true, shelves: true };
    async function gooDs() {
      let DB = await AccConfig_init.inIt();
      const _ = DB.database().command;
      let db = DB.database();
      let sort_count = await db.collection("goods_sort").count();
      sort_count = sort_count.total;
      let all_sort = [];
      for (let i = 0; i < sort_count; i += 20) {
        let list = await db.collection("goods_sort").where({ quantity: _.gt(0) }).limit(20).field({ sort_name: true, _id: true }).skip(i).get();
        all_sort = all_sort.concat(list.data);
      }
      const res_sort = all_sort;
      console.log(res_sort);
      if (res_sort.data.length > 0) {
        const res_goods = await DB.database().collection("goods").where({ category: res_sort.data[0]._id }).limit(10).field(field_obj).get();
        if (res_goods.data.length > 0) {
          console.log(res_goods);
          data.sort = res_sort.data;
          data.goods = res_goods.data;
          data.sort_name = res_sort.data[0].sort_name;
          data.sort_id = res_sort.data[0]._id;
          data.num = 0;
          page_n.value = 0;
        }
      }
    }
    async function seLect(index, sort_name, id) {
      data.num = index;
      data.sort_name = sort_name;
      data.sort_id = id;
      let DB = await AccConfig_init.inIt();
      const res_goods = await DB.database().collection("goods").where({ category: id }).limit(10).field(field_obj).get();
      console.log(res_goods);
      data.goods = res_goods.data;
    }
    async function shelf(id, index, value) {
      let DB = await AccConfig_init.inIt();
      try {
        await DB.database().collection("goods").doc(id).update({ data: { shelves: value } });
        data.goods[index].shelves = value;
        const _ = DB.database().command;
        await DB.database().collection("goods_sort").doc(data.sort_id).update({ data: { quantity: _.inc(value == false ? -1 : 1) } });
      } catch (e) {
        new AccConfig_media.Feedback("\u4E0B\u67B6\u5931\u8D25", "none").toast();
      }
    }
    function goodsDelete(id, index) {
      wx.showModal({
        content: "\u786E\u5B9A\u8981\u5220\u9664\u5417\uFF1F",
        success: async function(sm) {
          if (sm.confirm) {
            let DB = await AccConfig_init.inIt();
            try {
              const _ = DB.database().command;
              await DB.database().collection("goods_sort").doc(data.sort_id).update({ data: { quantity: _.inc(-1) } });
              await DB.database().collection("goods").doc(id).remove();
              data.goods.splice(index, 1);
            } catch (e) {
              console.log(e);
              new AccConfig_media.Feedback("\u5220\u9664\u5931\u8D25", "none").toast();
            }
          } else if (sm.cancel) {
            console.log("\u7528\u6237\u70B9\u51FB\u53D6\u6D88");
          }
        }
      });
    }
    function goodsUpdate(id) {
      const str_id = JSON.stringify(id);
      wx.navigateTo({
        url: "/pages/goods-admin/goods-update?_id=" + str_id
      });
    }
    let loading = common_vendor.ref(false);
    let page_n = common_vendor.ref(0);
    common_vendor.onReachBottom(async () => {
      loading.value = true;
      page_n.value++;
      let sk = page_n.value * 10;
      let DB = await AccConfig_init.inIt();
      const res_goods = await DB.database().collection("goods").where({ category: data.sort_id }).limit(10).skip(sk).field(field_obj).get();
      data.goods = [...data.goods, ...res_goods.data];
      loading.value = false;
    });
    common_vendor.onPullDownRefresh(() => {
      console.log("\u4E0B\u62C9\u5237\u65B0");
      page_n.value = 0;
      data.sort = [];
      data.goods = [];
      loading.value = true;
      gooDs().then(() => {
        loading.value = false;
        wx.stopPullDownRefresh();
      });
    });
    function rootSoRt() {
      wx.navigateTo({
        url: "/pages/sort-admin/sort"
      });
    }
    function rootGoods() {
      wx.navigateTo({
        url: "/pages/goods-admin/goods"
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(common_vendor.unref(sort), (item, index, i0) => {
          return {
            a: common_vendor.t(item.sort_name),
            b: index,
            c: index == common_vendor.unref(num) ? 1 : "",
            d: common_vendor.o(($event) => seLect(index, item.sort_name, item._id), index)
          };
        }),
        b: common_vendor.f(common_vendor.unref(goods), (item, index, i0) => {
          return common_vendor.e({
            a: item.goods_cover,
            b: common_vendor.t(item.goods_title),
            c: common_vendor.t(item.stock),
            d: common_vendor.t(item.goods_price),
            e: item.shelves
          }, item.shelves ? {
            f: common_vendor.o(($event) => shelf(item._id, index, false), index)
          } : {}, {
            g: item.shelves == false
          }, item.shelves == false ? {
            h: common_vendor.o(($event) => shelf(item._id, index, true), index)
          } : {}, {
            i: common_vendor.o(($event) => goodsUpdate(item._id), index),
            j: common_vendor.o(($event) => goodsDelete(item._id), index),
            k: index
          });
        }),
        c: common_vendor.unref(loading)
      }, common_vendor.unref(loading) ? {} : {}, {
        d: common_vendor.o(rootSoRt),
        e: common_vendor.o(rootGoods)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f133ce92"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/commodity/commodity.vue"]]);
wx.createPage(MiniProgramPage);
