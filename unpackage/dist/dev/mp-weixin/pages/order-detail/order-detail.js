"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
if (!Math) {
  Loading();
}
const Loading = () => "../public-view/loading.js";
const _sfc_main = {
  __name: "order-detail",
  setup(__props) {
    var order_id = "";
    common_vendor.onLoad(async (event) => {
      order_id = JSON.parse(event.detail_id);
      console.log(order_id);
      getOrder(0, order_id);
    });
    const res_order = common_vendor.reactive({ order: [], address: {}, deliver: "" });
    const { order, address, deliver } = common_vendor.toRefs(res_order);
    async function getOrder(sk, _id) {
      const db = await AccConfig_init.inIt();
      wx.getStorageSync("user_infor");
      const res = await db.database().collection("order_data").where({ _id }).limit(10).skip(sk).orderBy("order_time", "desc").get();
      console.log(res);
      res_order.order = [...res_order.order, ...res.data];
      res_order.address = res_order.order[0].address[0];
    }
    let loading = common_vendor.ref(false);
    common_vendor.ref(0);
    function idClick(value) {
      wx.setClipboardData({
        data: value,
        success: function(res) {
        }
      });
    }
    function refund_history(index1, order_id2, order_number) {
      let refund_info = JSON.stringify({ index1, order_id: order_id2, order_number });
      wx.navigateTo({
        url: "/pages/refund-history/refund-history?value=" + refund_info
      });
    }
    common_vendor.watch(AccConfig_answer.refund_hist_index, (newVal, oldVal) => {
      if (typeof newVal == "number") {
        res_order.order[0].list[newVal].refund.status = AccConfig_answer.refund_status.value;
        console.log(res_order.order[0].list[newVal].refund);
      }
      AccConfig_answer.refund_hist_index.value = "01";
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(common_vendor.unref(order), (item, index, i0) => {
          return {
            a: common_vendor.f(item.list, (item1, index1, i1) => {
              return common_vendor.e({
                a: item1.goods_image,
                b: common_vendor.t(item1.goods_title),
                c: item1.specs.length > 0
              }, item1.specs.length > 0 ? {
                d: common_vendor.f(item1.specs, (item_a, index_a, i2) => {
                  return {
                    a: common_vendor.t(item_a.att_val),
                    b: index_a
                  };
                })
              } : {}, {
                e: common_vendor.t(item1.goods_price),
                f: common_vendor.t(item1.buy_amount),
                g: common_vendor.t(item1.subtotal)
              }, item.status == "\u5F85\u914D\u9001" ? common_vendor.e({
                h: item1.subtotal > 0 && typeof item1.refund != "undefined"
              }, item1.subtotal > 0 && typeof item1.refund != "undefined" ? {
                i: common_vendor.t(item1.refund.status),
                j: common_vendor.o(($event) => refund_history(index1, item._id, item1.order_number), index1)
              } : {}) : {}, item.status == "\u5F85\u63A5\u53D7" ? common_vendor.e({
                k: item1.subtotal > 0 && typeof item1.refund != "undefined"
              }, item1.subtotal > 0 && typeof item1.refund != "undefined" ? {
                l: common_vendor.t(item1.refund.status),
                m: common_vendor.o(($event) => refund_history(index1, item._id, item1.order_number), index1)
              } : {}) : {}, {
                n: index1
              });
            }),
            b: item.status == "\u5F85\u914D\u9001",
            c: item.status == "\u5F85\u63A5\u53D7",
            d: common_vendor.t(item.total_price - item.freight),
            e: common_vendor.t(item.freight),
            f: common_vendor.t(item.total_price),
            g: common_vendor.t(item.order_no),
            h: common_vendor.o(($event) => idClick(item.order_no), index),
            i: common_vendor.t(common_vendor.unref(common_vendor.hooks)(item.order_time).format("YYYY-MM-DD HH:mm:ss")),
            j: common_vendor.t(item.comments),
            k: index
          };
        }),
        b: common_vendor.t(common_vendor.unref(address).type),
        c: common_vendor.t(common_vendor.unref(address).district),
        d: common_vendor.t(common_vendor.unref(address).address),
        e: common_vendor.t(common_vendor.unref(address).name),
        f: common_vendor.t(common_vendor.unref(address).mobile),
        g: common_vendor.unref(loading)
      }, common_vendor.unref(loading) ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/order-detail/order-detail.vue"]]);
wx.createPage(MiniProgramPage);
