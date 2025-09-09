"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const search_data = common_vendor.reactive({
      S_height: 0,
      S_top: 0,
      Custom_height: 0,
      pro_hei: 0,
      profit_top: 0,
      plate: [
        {
          image: "/static/detail/hengfu.svg",
          name: "\u6A2A\u5E45\u7BA1\u7406"
        },
        {
          image: "/static/detail/miaosha.svg",
          name: "\u79D2\u6740\u7BA1\u7406"
        },
        {
          image: "/static/detail/shangpin.svg",
          name: "\u5546\u54C1\u7BA1\u7406"
        },
        {
          image: "/static/detail/dingdan.svg",
          name: "\u8BA2\u5355\u7BA1\u7406"
        },
        {
          image: "/static/detail/fenlei.svg",
          name: "\u5206\u7C7B\u7BA1\u7406"
        },
        {
          image: "/static/detail/sight.svg",
          name: "\u5468\u8FB9\u6E38\u73A9"
        }
      ]
    });
    const { S_height, S_top, Custom_height, pro_hei, profit_top, plate } = common_vendor.toRefs(search_data);
    common_vendor.onMounted(() => {
      console.log("onmounted");
      capSule();
      proFit();
      coUnt();
    });
    function capSule() {
      const but_data = wx.getMenuButtonBoundingClientRect();
      search_data.S_top = but_data.top;
      search_data.S_height = but_data.height;
      search_data.Custom_height = but_data.top + but_data.height;
      search_data.pro_hei = but_data.top + but_data.height + 20;
    }
    function proFit() {
      const query = wx.createSelectorQuery();
      query.select(".profit-view").boundingClientRect();
      query.exec((res2) => {
        search_data.profit_top = res2[0].height + search_data.pro_hei + 10;
      });
    }
    function jump(index) {
      switch (index) {
        case 0:
          wx.navigateTo({
            url: "/pages/banner-amdin/banner"
          });
          break;
        case 1:
          wx.navigateTo({
            url: "/pages/seckill-admin/seckill"
          });
          break;
        case 2:
          wx.switchTab({
            url: "/pages/commodity/commodity"
          });
          break;
        case 3:
          wx.switchTab({
            url: "/pages/order/order"
          });
          break;
        case 4:
          wx.navigateTo({
            url: "/pages/sort-admin/sort"
          });
          break;
        case 5:
          wx.navigateTo({
            url: "/pages/nearby-sight/nearby-sight"
          });
          break;
      }
    }
    const res = common_vendor.reactive({ profit: "0.00", sales: "0.00", orders: 0, com_order: 0 });
    const { profit, sales, orders, com_order } = common_vendor.toRefs(res);
    common_vendor.hooks.locale("zh-cn");
    async function coUnt() {
      let DB = await AccConfig_init.inIt();
      const BASE = DB.database();
      const $ = BASE.command.aggregate;
      let query_time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD");
      const profit2 = await BASE.collection("order_data").aggregate().group({ _id: null, totalPrice: $.sum("$total_price") }).end();
      console.log(profit2);
      if (profit2.list.length > 0) {
        res.profit = profit2.list[0].totalPrice === 0 ? "0.00" : profit2.list[0].totalPrice;
      }
      const sales2 = await BASE.collection("order_data").aggregate().match({ query_time }).group({ _id: null, totalPrice: $.sum("$total_price") }).end();
      console.log(sales2);
      if (sales2.list.length > 0) {
        res.sales = sales2.list[0].totalPrice === 0 ? "0.00" : sales2.list[0].totalPrice;
      }
      const orders2 = await BASE.collection("order_data").where({ query_time }).count();
      res.orders = orders2.total;
      const com_order2 = await BASE.collection("order_data").count();
      res.com_order = com_order2.total;
      wx.stopPullDownRefresh();
    }
    common_vendor.onPullDownRefresh(() => {
      coUnt();
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.s("height:" + common_vendor.unref(S_top) + "px;"),
        b: common_vendor.s("height:" + common_vendor.unref(S_height) + "px;"),
        c: common_vendor.s("line-height:" + common_vendor.unref(S_height) + "px;"),
        d: common_vendor.s("padding-left:10px"),
        e: common_vendor.s("height:" + common_vendor.unref(Custom_height) + "px;"),
        f: common_vendor.t(common_vendor.unref(profit)),
        g: common_vendor.t(common_vendor.unref(sales)),
        h: common_vendor.t(common_vendor.unref(orders)),
        i: common_vendor.t(common_vendor.unref(com_order)),
        j: common_vendor.s("top:" + common_vendor.unref(pro_hei) + "px;"),
        k: common_vendor.f(common_vendor.unref(plate), (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.name),
            c: index,
            d: common_vendor.o(($event) => jump(index), index)
          };
        }),
        l: common_vendor.s("top:" + common_vendor.unref(profit_top) + "px;")
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/index/index.vue"]]);
wx.createPage(MiniProgramPage);
