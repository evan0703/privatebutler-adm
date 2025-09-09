"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_kuaidi = require("../../Acc-config/kuaidi.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_callfunction = require("../../Acc-config/callfunction.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const _sfc_main = {
  __name: "refund-history",
  setup(__props) {
    common_vendor.onMounted(async () => {
      const db = await AccConfig_init.inIt();
      const res = await db.database().collection("return_address").where({ tacitly: true }).get();
      data.return_address = res.data;
      console.log(data.return_address);
    });
    common_vendor.ref(0);
    var index = 0;
    var order_id = "";
    var order_number = "";
    const data = common_vendor.reactive({ refund: {}, return_waybill: "", out_trade_no: "", total_price: 0, progress: [], goodslist: [], return_address: [], reject_context: "" });
    const { refund, return_waybill, out_trade_no, total_price, progress, goodslist, return_address, reject_context } = common_vendor.toRefs(data);
    common_vendor.onLoad(async (event) => {
      const res = JSON.parse(event.value);
      console.log(res);
      order_id = res.order_id;
      order_number = res.order_number;
      index = res.index1;
      const db = await AccConfig_init.inIt();
      db.database().command;
      const res1 = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).get();
      console.log(res1);
      data.out_trade_no = res1.data[0].out_trade_no;
      data.total_price = res1.data[0].total_price;
      data.goodslist = res1.data[0].list.filter((item) => {
        return item.order_number == order_number;
      });
      data.refund = data.goodslist[0].refund;
      data.refund.log.forEach((item) => {
        if (typeof item.apply_time != "undefined") {
          data.progress.push({ type: "\u63D0\u4EA4\u7533\u8BF7", time: item.apply_time, context: "\u60A8\u7684\u9000\u6B3E\u5DF2\u63D0\u4EA4\uFF0C\u5F85\u5BA2\u670D\u5BA1\u6838" });
        }
        if (typeof item.reject_time != "undefined") {
          data.progress.push({ type: "\u4E0D\u540C\u610F\u9000\u6B3E\u7533\u8BF7", time: item.reject_time, context: item.reject_context });
        }
        if (typeof item.agreeReturn_time != "undefined") {
          data.progress.push({ type: "\u540C\u610F\u9000\u8D27", time: item.agreeReturn_time, context: "\u60A8\u7684\u9000\u8D27\u7533\u8BF7\u5DF2\u901A\u8FC7\uFF0C\u8D27\u6536\u5230\u540E\u518D\u786E\u8BA4\u9000\u6B3E" });
        }
        if (typeof item.return_time != "undefined") {
          data.progress.push({ type: "\u9000\u8D27\u4E2D", time: item.return_time, context: "\u5DF2\u9000\u8D27\uFF0C\u5F85\u5356\u5BB6\u6536\u8D27" });
        }
        if (typeof item.confirmReceive_time != "undefined") {
          data.progress.push({ type: "\u786E\u8BA4\u6536\u5230\u9000\u8D27", time: item.receive_time, context: "\u5356\u5BB6\u5DF2\u786E\u8BA4\u6536\u8D27\u65E0\u8BEF\uFF0C\u5F85\u8D22\u52A1\u9000\u6B3E" });
        }
        if (typeof item.agreeRefund_time != "undefined") {
          data.progress.push({ type: "\u9000\u6B3E\u4E2D", time: item.agreeRefund_time, context: "\u60A8\u7684\u9000\u6B3E\u7533\u8BF7\u5DF2\u901A\u8FC7\uFF0C\u5F85\u8D22\u52A1\u9000\u6B3E" });
        }
        if (typeof item.confirmRefund_time != "undefined") {
          data.progress.push({ type: "\u9000\u6B3E\u6210\u529F", time: item.confirmRefund_time, context: "\u60A8\u7684\u9000\u6B3E\u7533\u8BF7\u5DF2\u901A\u8FC7\uFF0C\u5F85\u8D22\u52A1\u9000\u6B3E" });
        }
      });
      data.progress.sort(function(a, b) {
        return common_vendor.hooks(a.time).isBefore(b.time) ? 1 : -1;
      });
    });
    function choIce() {
      wx.navigateTo({
        url: "/pages/Re-address/address"
      });
    }
    common_vendor.watch(AccConfig_answer.new_address, (newVal, oldVal) => {
      data.return_address = [newVal.data];
      console.log(data.return_address);
    });
    async function agreeRefund() {
      let time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
      let agree_updated = 0;
      const db = await AccConfig_init.inIt();
      const _ = db.database().command;
      do {
        const res = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).update({ data: { "list.$.refund.log": _.push([{ agreeRefund_time: time }]), "list.$.refund.status": "\u5F85\u9000\u6B3E" } });
        console.log(res);
        agree_updated = res.stats.updated;
      } while (agree_updated == 0);
      AccConfig_answer.refund_hist_index.value = index;
      AccConfig_answer.refund_status.value = "\u5F85\u9000\u6B3E";
      wx.navigateBack({ delta: 1 });
    }
    async function confirmReceive() {
      let time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
      let receive_updated = 0;
      const db = await AccConfig_init.inIt();
      const _ = db.database().command;
      do {
        const res = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).update({ data: { "list.$.refund.log": _.push([{ confirmReceive_time: time }]), "list.$.refund.status": "\u5F85\u9000\u6B3E" } });
        console.log(res);
        receive_updated = res.stats.updated;
      } while (receive_updated == 0);
      AccConfig_answer.refund_hist_index.value = index;
      AccConfig_answer.refund_status.value = "\u5F85\u9000\u6B3E";
      wx.navigateBack({ delta: 1 });
    }
    async function confirmRefund() {
      let time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
      const db = await AccConfig_init.inIt();
      const _ = db.database().command;
      wx.showLoading({ title: "\u9000\u6B3E\u7533\u8BF7\u4E2D", mask: true });
      const res = await AccConfig_callfunction.runCloud("refund", {
        out_trade_no: data.out_trade_no,
        total_fee: data.total_price,
        refund_fee: data.refund.amount
      });
      console.log(res);
      if (res.result.code == 200) {
        do {
          const res1 = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).update({ data: { "list.$.refund.out_refund_no": res.result.out_refund_no, "list.$.refund.log": _.push([{ confirmRefund_time: time }]), "list.$.refund.status": "\u9000\u6B3E\u5B8C\u6210" } });
          refund.updated = res1.stats.updated;
        } while (refund.updated == 0);
        new AccConfig_media.Feedback("\u9000\u6B3E\u7533\u8BF7\u6210\u529F", "none").toast();
        AccConfig_answer.refund_hist_index.value = index;
        AccConfig_answer.refund_status.value = "\u9000\u6B3E\u5B8C\u6210";
        wx.navigateBack({ delta: 1 });
      } else {
        console.log(res);
        new AccConfig_media.Feedback("\u9000\u6B3E\u7533\u8BF7\u5931\u8D25", "none").toast();
      }
    }
    async function queryRefund() {
      let out_refund_no = data.refund.out_refund_no;
      console.log(out_refund_no);
      wx.showLoading({ title: "\u67E5\u8BE2\u4E2D", mask: true });
      const res = await AccConfig_callfunction.runCloud("queryRefund", { out_refund_no: data.refund.out_refund_no });
      console.log(res);
      new AccConfig_media.Feedback(res.result.msg, "none").toast();
    }
    async function submitReject() {
      if (data.reject_context != "") {
        let time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
        let reject_updated = 0;
        const db = await AccConfig_init.inIt();
        const _ = db.database().command;
        do {
          const res = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).update({ data: { "list.$.refund.return_address": data.return_address, "list.$.refund.log": _.push([{ reject_time: time, reject_context: data.reject_context }]), "list.$.refund.status": "\u62D2\u7EDD\u7533\u8BF7" } });
          console.log(res);
          reject_updated = res.stats.updated;
        } while (reject_updated == 0);
        AccConfig_answer.refund_hist_index.value = index;
        AccConfig_answer.refund_status.value = "\u62D2\u7EDD\u7533\u8BF7";
        wx.navigateBack({ delta: 1 });
      } else {
        new AccConfig_media.Feedback("\u539F\u56E0\u4E0D\u80FD\u4E3A\u7A7A").toast();
      }
    }
    function phoneClick(phone) {
      wx.makePhoneCall({
        phoneNumber: phone,
        success() {
        },
        fail() {
        }
      });
    }
    async function submitAddress() {
      if (data.return_address.length != 0) {
        const db = await AccConfig_init.inIt();
        const _ = db.database().command;
        let time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
        let address_updated = 0;
        do {
          const res = await db.database().collection("order_data").where({ _id: order_id, "list.order_number": order_number }).update({ data: { "list.$.refund.return_address": data.return_address[0], "list.$.refund.log": _.push([{ agreeReturn_time: time }]), "list.$.refund.status": "\u5F85\u9000\u8D27" } });
          address_updated = res.stats.updated;
        } while (address_updated == 0);
        AccConfig_answer.refund_hist_index.value = index;
        AccConfig_answer.refund_status.value = "\u5F85\u9000\u8D27";
        wx.navigateBack({ delta: 1 });
      } else {
        new AccConfig_media.Feedback("\u5730\u5740\u4E0D\u80FD\u4E3A\u7A7A").toast();
      }
    }
    function previewDeta(image) {
      let arr = [];
      data.refund.images.forEach((item) => {
        arr.push(item.image);
      });
      new AccConfig_media.Upload().preview(image, arr);
    }
    function getParams() {
      let param = { com: "", num: data.refund.return_waybill };
      let md = common_vendor.md5(JSON.stringify(param) + AccConfig_kuaidi.KEY + AccConfig_kuaidi.CUSTOMER).toUpperCase();
      let obj = { customer: AccConfig_kuaidi.CUSTOMER, sign: md, param: JSON.stringify(param) };
      return obj;
    }
    const RTdata = common_vendor.reactive({ nu: "", state: 0, kuaidi: "", logo: "", RTprogress: [], message: 0, showWaybill: false });
    const { nu, state, kuaidi, logo, RTprogress, message, showWaybill } = common_vendor.toRefs(RTdata);
    function post() {
      common_vendor.index.request({
        url: AccConfig_kuaidi.URL,
        method: "POST",
        header: { "Content-Type": "application/x-www-form-urlencoded" },
        RTdata: getParams()
      }).then((res) => {
        console.log(res);
        if (res.data.message == "ok") {
          RTdata.nu = res.data.nu;
          RTdata.state = res.data.state;
          const K_name = AccConfig_kuaidi.KUAIDI.filter((item) => item.com == res.data.com);
          RTdata.kuaidi = K_name[0].name;
          RTdata.logo = K_name[0].logo;
          RTdata.RTprogress = res.data.data;
        } else {
          RTdata.message = 1;
        }
      }).catch((err) => {
        console.log(err);
      });
      RTdata.showWaybill = true;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(refund).status == "\u5F85\u5BA1\u6838" && common_vendor.unref(refund).type == "\u9000\u8D27\u9000\u6B3E"
      }, common_vendor.unref(refund).status == "\u5F85\u5BA1\u6838" && common_vendor.unref(refund).type == "\u9000\u8D27\u9000\u6B3E" ? common_vendor.e({
        b: common_vendor.unref(return_address).length > 0
      }, common_vendor.unref(return_address).length > 0 ? {
        c: common_vendor.f(common_vendor.unref(return_address), (item, index2, i0) => {
          return {
            a: common_vendor.t(item.name),
            b: common_vendor.t(item.mobile),
            c: common_vendor.t(item.district + item.address),
            d: index2,
            e: common_vendor.o(choIce, index2)
          };
        })
      } : {
        d: common_vendor.o(choIce)
      }, {
        e: common_vendor.o(submitAddress)
      }) : {}, {
        f: common_vendor.unref(refund).status != "\u62D2\u7EDD\u7533\u8BF7"
      }, common_vendor.unref(refund).status != "\u62D2\u7EDD\u7533\u8BF7" ? {
        g: common_vendor.unref(reject_context),
        h: common_vendor.o(($event) => common_vendor.isRef(reject_context) ? reject_context.value = $event.detail.value : null),
        i: common_vendor.o(submitReject)
      } : {}, {
        j: common_vendor.f(common_vendor.unref(progress), (item, index2, i0) => {
          return common_vendor.e({
            a: item.type == "\u9000\u6B3E\u6210\u529F"
          }, item.type == "\u9000\u6B3E\u6210\u529F" ? {} : {}, {
            b: common_vendor.t(item.type),
            c: common_vendor.t(item.context),
            d: common_vendor.n(item.type == "\u9000\u6B3E\u6210\u529F" ? "active-text" : ""),
            e: common_vendor.t(item.time),
            f: index2
          });
        }),
        k: common_vendor.f(common_vendor.unref(goodslist), (item1, index1, i0) => {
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
            e: common_vendor.t(item1.goods_price),
            f: common_vendor.t(item1.buy_amount),
            g: common_vendor.t(item1.subtotal),
            h: index1,
            i: common_vendor.o(($event) => _ctx.order_detail(_ctx.item._id), index1)
          });
        }),
        l: common_vendor.t(common_vendor.unref(refund).type),
        m: common_vendor.t(common_vendor.unref(refund).reason),
        n: common_vendor.t(common_vendor.unref(refund).amount),
        o: common_vendor.t(common_vendor.unref(refund).description),
        p: common_vendor.t(common_vendor.unref(refund).phone),
        q: common_vendor.o(phoneClick),
        r: common_vendor.f(common_vendor.unref(refund).images, (item, index2, i0) => {
          return {
            a: item.image,
            b: common_vendor.o(($event) => previewDeta(item.image), index2),
            c: index2
          };
        }),
        s: common_vendor.unref(showWaybill) == true
      }, common_vendor.unref(showWaybill) == true ? common_vendor.e({
        t: common_vendor.unref(logo),
        v: common_vendor.t(common_vendor.unref(kuaidi)),
        w: common_vendor.t(common_vendor.unref(nu)),
        x: common_vendor.f(common_vendor.unref(RTprogress), (item, index2, i0) => {
          return common_vendor.e({
            a: index2 == 0 && common_vendor.unref(state) == "3"
          }, index2 == 0 && common_vendor.unref(state) == "3" ? {} : {}, {
            b: common_vendor.t(item.context),
            c: common_vendor.n(index2 == 0 && common_vendor.unref(state) == "3" ? "active-text" : ""),
            d: common_vendor.t(item.time),
            e: index2
          });
        }),
        y: common_vendor.unref(message) == 1
      }, common_vendor.unref(message) == 1 ? {} : {}) : {}, {
        z: common_vendor.unref(refund).status == "\u5F85\u9000\u6B3E"
      }, common_vendor.unref(refund).status == "\u5F85\u9000\u6B3E" ? {
        A: common_vendor.o(confirmRefund)
      } : {}, {
        B: common_vendor.unref(refund).status == "\u9000\u6B3E\u5B8C\u6210"
      }, common_vendor.unref(refund).status == "\u9000\u6B3E\u5B8C\u6210" ? {
        C: common_vendor.o(queryRefund)
      } : {}, {
        D: common_vendor.unref(refund).status == "\u5F85\u6536\u8D27"
      }, common_vendor.unref(refund).status == "\u5F85\u6536\u8D27" ? {
        E: common_vendor.o(confirmReceive)
      } : {}, {
        F: common_vendor.unref(refund).status == "\u5F85\u5BA1\u6838" && common_vendor.unref(refund).type == "\u4EC5\u9000\u6B3E"
      }, common_vendor.unref(refund).status == "\u5F85\u5BA1\u6838" && common_vendor.unref(refund).type == "\u4EC5\u9000\u6B3E" ? {
        G: common_vendor.o(agreeRefund)
      } : {}, {
        H: typeof common_vendor.unref(refund).return_waybill != "undefined"
      }, typeof common_vendor.unref(refund).return_waybill != "undefined" ? {
        I: common_vendor.o(post)
      } : {});
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/refund-history/refund-history.vue"]]);
wx.createPage(MiniProgramPage);
