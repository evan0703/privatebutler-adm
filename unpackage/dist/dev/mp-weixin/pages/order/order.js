"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
if (!Math) {
  Loading();
}
const Loading = () => "../public-view/loading.js";
const _sfc_main = {
  __name: "order",
  setup(__props) {
    const search_data = common_vendor.reactive({
      S_height: 0,
      S_top: 0,
      S_left: 0,
      Custom_height: 0
    });
    const { S_height, S_top, S_left, Custom_height } = common_vendor.toRefs(search_data);
    common_vendor.onMounted(() => {
      const but_data = wx.getMenuButtonBoundingClientRect();
      search_data.S_height = but_data.height;
      search_data.S_top = but_data.top;
      search_data.S_left = but_data.left - 30;
      search_data.Custom_height = but_data.height + but_data.top + 40;
    });
    function searchOrder() {
      wx.navigateTo({
        url: "/pages/SearchOrder/searchOrder"
      });
    }
    const data = common_vendor.reactive({
      tab: [
        {
          name: "\u5F85\u914D\u9001",
          query: { status: "\u5F85\u914D\u9001" }
        },
        {
          name: "\u5F85\u63A5\u53D7",
          query: {}
        },
        {
          name: "\u5F85\u5F52\u8FD8",
          query: {}
        },
        {
          name: "\u9000\u6B3E/\u552E\u540E",
          query: {}
        }
      ]
    });
    const { tab } = common_vendor.toRefs(data);
    const re = common_vendor.ref(0);
    function swItch(index) {
      re.value = index;
      app.globalData.index = re.value;
      page_n.value = 0;
      res_order.order_data = [];
      setTimeout(() => {
        getOrder(0, data.tab[re.value].query);
      }, 200);
    }
    var app = getApp();
    common_vendor.onLoad(async () => {
      let index = app.globalData.index;
      console.log(index);
      let DB = await AccConfig_init.inIt();
      const _ = DB.database().command;
      data.tab[1].query = { ship: _.elemMatch({ waybill_no: _.exists(true) }) };
      data.tab[2].query = { "list.unreturn_amount": _.gt(0) };
      data.tab[3].query = { list: _.elemMatch({ refund: _.and(_.exists(true), { status: _.and(_.neq("\u9000\u6B3E\u5B8C\u6210"), _.neq("\u62D2\u7EDD\u7533\u8BF7")) }) }) };
      swItch(index);
    });
    common_vendor.onShow(async () => {
      console.log(app.globalData.index);
      if (app.globalData.index != re.value) {
        swItch(app.globalData.index);
      }
    });
    const res_order = common_vendor.reactive({ order_data: [] });
    const { order_data } = common_vendor.toRefs(res_order);
    async function getOrder(sk = 0, query) {
      loading.value = true;
      let DB = await AccConfig_init.inIt();
      const BASE = DB.database();
      const res = await BASE.collection("order_data").where(query).limit(10).skip(sk).orderBy("order_time", "desc").get();
      console.log(res);
      res_order.order_data = [...res_order.order_data, ...res.data];
      console.log(res_order.order_data);
      loading.value = false;
    }
    let loading = common_vendor.ref(false);
    let page_n = common_vendor.ref(0);
    common_vendor.onReachBottom(async () => {
      console.log("\u4E0A\u62C9\u52A0\u8F7D");
      loading.value = true;
      page_n.value++;
      let sk = page_n.value * 10;
      await getOrder(sk, data.tab[re.value].query);
      loading.value = false;
    });
    common_vendor.onPullDownRefresh(() => {
      console.log("\u4E0B\u62C9\u5237\u65B0");
      page_n.value = 0;
      res_order.order_data = [];
      loading.value = true;
      getOrder(0, data.tab[re.value].query).then(() => {
        loading.value = false;
        wx.stopPullDownRefresh();
      });
    });
    async function deLiver(id, index) {
      console.log(res_order.order_data);
      let query = JSON.stringify({ id, index });
      wx.navigateTo({
        url: "/pages/deliver/deliver?query=" + query
      });
    }
    common_vendor.watch(
      AccConfig_answer.deliver_index,
      (newVal, oldVal) => {
        if (typeof newVal == "number") {
          res_order.order_data.splice(newVal, 1);
          console.log(res_order.order_data);
        }
        AccConfig_answer.deliver_index.value = "01";
      }
    );
    function printSO(order_id, index, print_template) {
      let print_value = JSON.stringify({ order_id, index, print_template });
      wx.navigateTo({
        url: "/pages/print/print?print_value=" + print_value
      });
    }
    function order_detail(order_id) {
      let detail_id = JSON.stringify(order_id);
      wx.navigateTo({
        url: "/pages/order-detail/order-detail?detail_id=" + detail_id
      });
    }
    function Return(id, index) {
      console.log(res_order.order_data);
      let return_id = JSON.stringify({ id, index });
      wx.navigateTo({
        url: "/pages/return/return?return_id=" + return_id
      });
    }
    common_vendor.watch(AccConfig_answer.return_index, (newVal, oldVal) => {
      if (typeof newVal == "number") {
        res_order.order_data.splice(newVal, 1);
        console.log(res_order.order_data);
      }
      AccConfig_answer.return_index.value = "01";
    });
    function loGistics(id) {
      let obj = JSON.stringify(id);
      wx.navigateTo({
        url: "/pages/Order-tracking/tracking?value=" + obj
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.s("height:" + common_vendor.unref(S_top) + "px;"),
        b: common_vendor.s("height:" + common_vendor.unref(S_height) + "px;"),
        c: common_vendor.o(searchOrder),
        d: common_vendor.s("height:" + common_vendor.unref(S_height) + "px;"),
        e: common_vendor.s("width:" + common_vendor.unref(S_left) + "px;"),
        f: common_vendor.f(common_vendor.unref(tab), (item, index, i0) => {
          return {
            a: common_vendor.t(item.name),
            b: index == re.value ? 1 : "",
            c: index,
            d: common_vendor.o(($event) => swItch(index, item.query), index)
          };
        }),
        g: common_vendor.s("height:" + common_vendor.unref(Custom_height) + "px;"),
        h: common_vendor.s("height:" + common_vendor.unref(Custom_height) + "px;"),
        i: common_vendor.f(common_vendor.unref(order_data), (item, index, i0) => {
          return common_vendor.e({
            a: common_vendor.t(common_vendor.unref(common_vendor.hooks)(item.order_time).format("YYYY-MM-DD HH:mm:ss")),
            b: common_vendor.t(item.address[0].address),
            c: common_vendor.f(item.list, (item1, index1, i1) => {
              return {
                a: item1.goods_image,
                b: index1
              };
            }),
            d: common_vendor.o(($event) => order_detail(item._id), index),
            e: common_vendor.t(item.list.length),
            f: common_vendor.t(item.total_price)
          }, re.value == 0 ? common_vendor.e({
            g: common_vendor.o(($event) => deLiver(item._id, index), index),
            h: item.print_time != void 0
          }, item.print_time != void 0 ? {
            i: common_vendor.o(($event) => printSO(item._id, index), index)
          } : {
            j: common_vendor.o(($event) => printSO(item._id, index, "\u6253\u5370\u9500\u552E\u5355"), index)
          }) : {}, re.value == 1 ? {
            k: common_vendor.o(($event) => loGistics(item._id), index)
          } : {}, re.value == 2 ? {
            l: common_vendor.o(($event) => Return(item._id, index), index),
            m: common_vendor.o(($event) => loGistics(item._id), index)
          } : {}, {
            n: index
          });
        }),
        j: re.value == 0,
        k: re.value == 1,
        l: re.value == 2,
        m: common_vendor.unref(order_data).length == 0 && common_vendor.unref(loading) == false
      }, common_vendor.unref(order_data).length == 0 && common_vendor.unref(loading) == false ? {} : {}, {
        n: common_vendor.unref(loading)
      }, common_vendor.unref(loading) ? {} : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/order/order.vue"]]);
wx.createPage(MiniProgramPage);
