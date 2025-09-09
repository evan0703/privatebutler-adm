"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_kuaidi = require("../../Acc-config/kuaidi.js");
const AccConfig_init = require("../../Acc-config/init.js");
const _sfc_main = {
  __name: "tracking",
  setup(__props) {
    const re = common_vendor.ref(0);
    var order_id = "";
    const dat = common_vendor.reactive({ shiplist: [], goodslist: [], ship_time: "", user: {}, firstname: "", waybill_no: "", length: 0, total_amount: 0 });
    const { shiplist, goodslist, ship_time, user, firstname, waybill_no, total_amount, length } = common_vendor.toRefs(dat);
    common_vendor.onLoad(async (event) => {
      order_id = JSON.parse(event.value);
      console.log(order_id);
      let DB = await AccConfig_init.inIt();
      const BASE = DB.database();
      const res = await BASE.collection("order_data").where({ _id: order_id }).field({ ship: true }).get();
      dat.shiplist = res.data[0];
      swItch(0);
    });
    function phoneClick(phone) {
      wx.makePhoneCall({
        phoneNumber: phone,
        success() {
        },
        fail() {
        }
      });
    }
    function swItch(index) {
      re.value = index;
      getOrder(index);
    }
    function getOrder(index) {
      dat.waybill_no = dat.shiplist.ship[index].waybill_no;
      dat.goodslist = dat.shiplist.ship[index].goodslist;
      dat.ship_time = dat.shiplist.ship[index].ship_time;
      dat.user = dat.shiplist.ship[index].user;
      dat.firstname = dat.user.name.slice(0, 1);
      dat.length = dat.shiplist.ship.length;
      console.log(dat.length);
      dat.total_amount = dat.goodslist.reduce((prev, curr) => {
        return prev + curr.ship_amount;
      }, 0);
      if (dat.waybill_no != "") {
        data.nu = "";
        data.state = 0;
        data.kuaidi = "";
        data.logo = "";
        data.progress = [];
        data.message = 0;
        post();
      }
    }
    function printShiplist() {
      let index = re.value;
      let print_template = "\u6253\u5370\u9001\u8D27\u5355";
      let print_value = JSON.stringify({ order_id, index, print_template });
      wx.navigateTo({
        url: "/pages/print/print?print_value=" + print_value
      });
    }
    function getParams() {
      let param = { com: "", num: dat.waybill_no };
      let md = common_vendor.md5(JSON.stringify(param) + AccConfig_kuaidi.KEY + AccConfig_kuaidi.CUSTOMER).toUpperCase();
      let obj = { customer: AccConfig_kuaidi.CUSTOMER, sign: md, param: JSON.stringify(param) };
      return obj;
    }
    const data = common_vendor.reactive({ nu: "", state: 0, kuaidi: "", logo: "", progress: [], message: 0 });
    const { nu, state, kuaidi, logo, progress, message } = common_vendor.toRefs(data);
    function post() {
      common_vendor.index.request({
        url: AccConfig_kuaidi.URL,
        method: "POST",
        header: { "Content-Type": "application/x-www-form-urlencoded" },
        data: getParams()
      }).then((res) => {
        console.log(res);
        if (res.data.message == "ok") {
          data.nu = res.data.nu;
          data.state = res.data.state;
          const K_name = AccConfig_kuaidi.KUAIDI.filter((item) => item.com == res.data.com);
          data.kuaidi = K_name[0].name;
          data.logo = K_name[0].logo;
          data.progress = res.data.data;
        } else {
          data.message = 1;
        }
      }).catch((err) => {
        console.log(err);
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(common_vendor.unref(shiplist).ship, (item, index, i0) => {
          return common_vendor.e(common_vendor.unref(length) > 1 ? {
            a: common_vendor.t(index + 1)
          } : {}, common_vendor.unref(length) == 1 ? {} : {}, {
            b: index == re.value ? 1 : "",
            c: index,
            d: common_vendor.o(($event) => swItch(index), index)
          });
        }),
        b: common_vendor.unref(length) > 1,
        c: common_vendor.unref(length) == 1,
        d: common_vendor.unref(waybill_no) == ""
      }, common_vendor.unref(waybill_no) == "" ? {
        e: common_vendor.t(common_vendor.unref(firstname)),
        f: common_vendor.t(common_vendor.unref(user).gender),
        g: common_vendor.t(common_vendor.unref(user).phone),
        h: common_vendor.o(($event) => phoneClick(common_vendor.unref(user).phone))
      } : {}, {
        i: common_vendor.unref(waybill_no) == ""
      }, common_vendor.unref(waybill_no) == "" ? {
        j: common_vendor.t(common_vendor.unref(ship_time))
      } : {}, {
        k: common_vendor.unref(waybill_no) != ""
      }, common_vendor.unref(waybill_no) != "" ? common_vendor.e({
        l: common_vendor.unref(logo),
        m: common_vendor.t(common_vendor.unref(kuaidi)),
        n: common_vendor.t(common_vendor.unref(nu)),
        o: common_vendor.f(common_vendor.unref(progress), (item, index, i0) => {
          return common_vendor.e({
            a: index == 0 && common_vendor.unref(state) == "3"
          }, index == 0 && common_vendor.unref(state) == "3" ? {} : {}, {
            b: common_vendor.t(item.context),
            c: common_vendor.n(index == 0 && common_vendor.unref(state) == "3" ? "active-text" : ""),
            d: common_vendor.t(item.time),
            e: index
          });
        }),
        p: common_vendor.unref(message) == 1
      }, common_vendor.unref(message) == 1 ? {} : {}) : {}, {
        q: common_vendor.f(common_vendor.unref(goodslist), (item1, index1, i0) => {
          return common_vendor.e({
            a: item1.goods_image,
            b: common_vendor.t(item1.goods_title),
            c: item1.specs.length > 0
          }, item1.specs.length > 0 ? {
            d: common_vendor.f(item1.specs, (item_a, index_a, i1) => {
              return {
                a: common_vendor.t(item_a.att_val),
                b: index_a
              };
            })
          } : {}, {
            e: common_vendor.t(item1.ship_amount),
            f: index1,
            g: common_vendor.o(($event) => _ctx.order_detail(_ctx.item._id), index1)
          });
        }),
        r: common_vendor.t(common_vendor.unref(total_amount)),
        s: common_vendor.o(printShiplist)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/Order-tracking/tracking.vue"]]);
wx.createPage(MiniProgramPage);
