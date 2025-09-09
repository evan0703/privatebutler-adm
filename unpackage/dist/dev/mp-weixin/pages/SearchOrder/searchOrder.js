"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
if (!Math) {
  Loading();
}
const Loading = () => "../public-view/loading.js";
const _sfc_main = {
  __name: "searchOrder",
  setup(__props) {
    const keyword = common_vendor.ref("");
    function seArch() {
      if (keyword.value.split(" ").join("").length != 0) {
        let sear_array = wx.getStorageSync("search_order") || [];
        sear_array.unshift(keyword.value);
        wx.setStorageSync("search_order", sear_array);
        card.value = [];
        page_n.value = 0;
        searchQuery();
      }
    }
    const db = wx.cloud.database();
    db.command;
    const card = common_vendor.ref([]);
    const show = common_vendor.ref(true);
    const res_order = common_vendor.reactive({ order_data: [], status: "" });
    const { order_data, status } = common_vendor.toRefs(res_order);
    async function searchQuery(sk = 0) {
      const DB = await AccConfig_init.inIt();
      const db2 = DB.database();
      const _ = db2.command;
      let query = _.or([
        {
          order_no: db2.RegExp({
            regexp: keyword.value,
            options: "i"
          })
        },
        {
          list: _.all([_.elemMatch({
            goods_title: db2.RegExp({
              regexp: keyword.value,
              options: "i"
            })
          })])
        },
        {
          address: _.all([_.elemMatch({
            address: db2.RegExp({
              regexp: keyword.value,
              options: "i"
            })
          })])
        },
        {
          address: _.all([_.elemMatch({
            mobile: db2.RegExp({
              regexp: keyword.value,
              options: "i"
            })
          })])
        }
      ]);
      const user = wx.getStorageSync("user_infor");
      query["_openid"] = user.openid;
      const res = await db2.collection("order_data").where(query).limit(10).skip(sk).orderBy("order_time", "desc").get();
      console.log(res);
      show.value = false;
      res_order.order_data = [...res_order.order_data, ...res.data];
      console.log(res_order.order_data);
    }
    let loading = common_vendor.ref(false);
    let page_n = common_vendor.ref(0);
    common_vendor.onReachBottom(async () => {
      loading.value = true;
      page_n.value++;
      let sk = page_n.value * 10;
      await searchQuery(sk);
      loading.value = false;
    });
    function order_detail(order_id) {
      let detail_id = JSON.stringify(order_id);
      wx.navigateTo({
        url: "/pages/order-detail/order-detail?detail_id=" + detail_id
      });
    }
    common_vendor.ref(false);
    common_vendor.ref("");
    common_vendor.ref(0);
    common_vendor.ref("");
    async function deLiver(id) {
      let deliver_id = JSON.stringify(id);
      wx.navigateTo({
        url: "/pages/deliver/deliver?deliver_id=" + deliver_id
      });
    }
    function loGistics(id) {
      let obj = JSON.stringify(id);
      wx.navigateTo({
        url: "/pages/Order-tracking/tracking?value=" + obj
      });
    }
    const history = common_vendor.ref([]);
    common_vendor.onMounted(() => {
      let key = wx.getStorageSync("search_order");
      let res = Array.from(new Set(key));
      history.value = res;
    });
    function hiSearch(key) {
      keyword.value = key;
      card.value = [];
      page_n.value = 0;
      searchQuery();
    }
    function deLete() {
      wx.removeStorageSync("search_key");
      history.value = [];
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(seArch),
        b: keyword.value,
        c: common_vendor.o(($event) => keyword.value = $event.detail.value),
        d: common_vendor.o(seArch),
        e: history.value.length > 0 && show.value
      }, history.value.length > 0 && show.value ? {
        f: common_vendor.o(deLete),
        g: common_vendor.f(history.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item),
            b: index,
            c: common_vendor.o(($event) => hiSearch(item), index)
          };
        })
      } : {}, {
        h: common_vendor.f(common_vendor.unref(order_data), (item, index, i0) => {
          return common_vendor.e({
            a: common_vendor.t(common_vendor.unref(common_vendor.hooks)(item.order_time).format("YYYY-MM-DD HH:mm:ss")),
            b: common_vendor.t(item.status),
            c: common_vendor.f(item.list, (item1, index1, i1) => {
              return common_vendor.e({
                a: item1.goods_image,
                b: common_vendor.t(item1.goods_title),
                c: item1.specs.length > 0
              }, item1.specs.length > 0 ? {
                d: common_vendor.f(item.specs, (item_a, index_a, i2) => {
                  return {
                    a: common_vendor.t(item_a.att_val),
                    b: index_a
                  };
                })
              } : {}, {
                e: common_vendor.t(item1.goods_price),
                f: common_vendor.t(item1.buy_amount),
                g: index1,
                h: common_vendor.o(($event) => order_detail(item._id), index1)
              });
            }),
            d: common_vendor.t(item.list.length),
            e: common_vendor.t(item.total_price),
            f: item.status == "\u5F85\u914D\u9001"
          }, item.status == "\u5F85\u914D\u9001" ? {
            g: common_vendor.o(($event) => deLiver(item._id), index)
          } : {}, {
            h: item.status == "\u5F85\u63A5\u53D7"
          }, item.status == "\u5F85\u63A5\u53D7" ? {
            i: common_vendor.o(($event) => loGistics(item._id), index)
          } : {}, {
            j: item.status == "\u5F85\u5F52\u8FD8"
          }, item.status == "\u5F85\u5F52\u8FD8" ? {} : {}, {
            k: index
          });
        }),
        i: common_vendor.unref(loading)
      }, common_vendor.unref(loading) ? {} : {}, {
        j: common_vendor.unref(order_data).length == 0 && show.value === false
      }, common_vendor.unref(order_data).length == 0 && show.value === false ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-2da3b3ed"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/SearchOrder/searchOrder.vue"]]);
wx.createPage(MiniProgramPage);
