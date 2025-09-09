"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const _sfc_main = {
  __name: "deliver",
  setup(__props) {
    var order_id = "";
    var index = 0;
    common_vendor.onLoad((event) => {
      let res = JSON.parse(event.query);
      order_id = res.id;
      index = res.index;
      getOrder(0, order_id);
    });
    const res_order = common_vendor.reactive({ order: [], address: {}, list: [], deliver_type: "", comments: "" });
    const { order, list, address, deliver_type, comments } = common_vendor.toRefs(res_order);
    const data = common_vendor.reactive({ shiplist: { waybill_no: "", user: { name: "", gender: "", phone: "" }, goodslist: [], ship_time: "" } });
    const { shiplist } = common_vendor.toRefs(data);
    async function getOrder(sk, _id) {
      const db = await AccConfig_init.inIt();
      const user = wx.getStorageSync("staff");
      data.shiplist.user.name = user.name;
      data.shiplist.user.phone = user.phone;
      data.shiplist.user.gender = user.gender == 0 ? "\u5148\u751F" : "\u5973\u58EB";
      const res = await db.database().collection("order_data").where({ _id }).limit(10).skip(sk).orderBy("order_time", "desc").get();
      res_order.order = [...res_order.order, ...res.data];
      res_order.address = JSON.parse(JSON.stringify(res_order.order[0].address[0]));
      res_order.comments = res_order.order[0].comments;
      res_order.list = res_order.order[0].list.map((x) => {
        let amount = x.buy_amount - x.ship_amount;
        if (amount > 0) {
          return {
            goods_id: x.goods_id,
            goods_title: x.goods_title,
            goods_image: x.goods_image,
            specs: x.specs,
            remain_amount: amount,
            ship_amount: amount,
            select: true
          };
        }
      }).filter((ite) => typeof ite !== "undefined");
    }
    function reDuce(index2, _id) {
      if (res_order.list[index2].ship_amount - 1 >= 0) {
        res_order.list[index2].ship_amount--;
      }
    }
    function plUs(index2, _id) {
      if (res_order.list[index2].ship_amount + 1 <= res_order.list[index2].remain_amount) {
        res_order.list[index2].ship_amount++;
      }
    }
    function seLect(index2, select) {
      if (res_order.list[index2].select) {
        res_order.list[index2].select = false;
      } else {
        res_order.list[index2].select = true;
      }
    }
    const totalPrice = common_vendor.computed$1(() => {
      let sum = 0;
      let all = [];
      res_order.list.forEach((item) => {
        if (item.select) {
          sum += item.ship_amount;
          all.push(item.select);
        }
      });
      return {
        price: parseFloat(sum.toFixed(10)),
        sele: all.length == res_order.list.length ? true : false
      };
    });
    function cancelSelect() {
      res_order.list.forEach((item) => item.select = false);
    }
    function selectAll() {
      res_order.list.forEach((item) => item.select = true);
    }
    function subMit() {
      switch (true) {
        case (res_order.address.type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001" && data.shiplist.waybill_no == ""):
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u5FEB\u9012\u5355\u53F7").toast();
          break;
        case totalPrice.value.price === 0:
          new AccConfig_media.Feedback("\u5B9E\u53D1\u6570\u91CF\u987B\u5927\u4E8E\u96F6").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      data.shiplist.goodslist = res_order.list.map((x) => {
        if (x.select && x.ship_amount > 0) {
          return {
            goods_id: x.goods_id,
            goods_title: x.goods_title,
            goods_image: x.goods_image,
            specs: x.specs,
            ship_amount: x.ship_amount
          };
        }
      }).filter((ite) => typeof ite !== "undefined");
      data.shiplist.ship_time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
      const db = await AccConfig_init.inIt();
      const _ = db.database().command;
      let shiplist_updated = 0;
      do {
        const res = await db.database().collection("order_data").where({ "_id": order_id }).update({ data: { ship: _.push(data.shiplist) } });
        shiplist_updated = res.stats.updated;
      } while (shiplist_updated == 0);
      let arr = data.shiplist.goodslist.filter((item) => {
        let arr1 = item.specs.filter((item1) => {
          return item1.att_val.includes("\u8FD8");
        });
        return arr1.length > 0;
      });
      console.log(arr);
      arr.forEach(async (item) => {
        let return_updated = 0;
        do {
          const res2 = await db.database().collection("order_data").where({
            "_id": order_id,
            "list.goods_id": item.goods_id,
            "list.specs": item.specs
          }).update({
            data: { "list.$.unreturn_amount": _.inc(item.ship_amount) }
          });
          console.log(res2);
          return_updated = res2.stats.updated;
        } while (return_updated == 0);
      });
      data.shiplist.goodslist.forEach(async (item, index2) => {
        let ship_updated = 0;
        do {
          const res1 = await db.database().collection("order_data").where({
            "_id": order_id,
            "list.goods_id": item.goods_id
          }).update({
            data: { "list.$.ship_amount": _.inc(item.ship_amount) }
          });
          ship_updated = res1.stats.updated;
        } while (ship_updated == 0);
      });
      let initial_amount = res_order.list.reduce((prev, curr) => {
        return prev + curr.remain_amount;
      }, 0);
      let remained_amount = initial_amount - totalPrice.value.price;
      if (remained_amount === 0) {
        let status_updated = 0;
        do {
          const res3 = await db.database().collection("order_data").where({ "_id": order_id }).update({ data: { status: "\u5F85\u63A5\u53D7" } });
          status_updated = res3.stats.updated;
        } while (status_updated == 0);
        AccConfig_answer.deliver_index.value = index;
      }
      new AccConfig_media.Feedback("\u5DF2\u53D1\u8D27", "none").toast();
      wx.navigateBack({ delta: 1 });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(list).length > 0
      }, common_vendor.unref(list).length > 0 ? common_vendor.e({
        b: common_vendor.t(common_vendor.unref(address).type),
        c: common_vendor.t(common_vendor.unref(address).district),
        d: common_vendor.t(common_vendor.unref(address).address),
        e: common_vendor.t(common_vendor.unref(address).name),
        f: common_vendor.t(common_vendor.unref(address).mobile),
        g: common_vendor.unref(comments) != ""
      }, common_vendor.unref(comments) != "" ? {
        h: common_vendor.t(common_vendor.unref(comments))
      } : {}, {
        i: common_vendor.f(common_vendor.unref(list), (item, index2, i0) => {
          return common_vendor.e({
            a: item.select
          }, item.select ? {
            b: common_vendor.o(($event) => seLect(index2, item.select), index2)
          } : {
            c: common_vendor.o(($event) => seLect(index2, item.select), index2)
          }, {
            d: item.goods_image,
            e: common_vendor.t(item.goods_title),
            f: item.specs.length > 0
          }, item.specs.length > 0 ? {
            g: common_vendor.f(item.specs, (item_a, index_a, i1) => {
              return {
                a: common_vendor.t(item_a.att_val),
                b: index_a
              };
            })
          } : {}, {
            h: common_vendor.t(item.remain_amount),
            i: common_vendor.o(($event) => reDuce(index2, item._id), index2),
            j: common_vendor.n(item.buy_amount == 1 ? "prevent_style" : ""),
            k: common_vendor.t(item.ship_amount),
            l: common_vendor.o(($event) => plUs(index2, item._id), index2),
            m: index2
          });
        }),
        j: common_vendor.unref(address).type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001"
      }, common_vendor.unref(address).type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001" ? {
        k: common_vendor.unref(shiplist).waybill_no,
        l: common_vendor.o(($event) => common_vendor.unref(shiplist).waybill_no = $event.detail.value)
      } : {}, {
        m: common_vendor.unref(address).type == "\u5E97\u5185\u7BA1\u5BB6\u670D\u52A1"
      }, common_vendor.unref(address).type == "\u5E97\u5185\u7BA1\u5BB6\u670D\u52A1" ? {
        n: common_vendor.t(common_vendor.unref(shiplist).user.name),
        o: common_vendor.t(common_vendor.unref(shiplist).user.gender),
        p: common_vendor.t(common_vendor.unref(shiplist).user.phone)
      } : {}) : {}, {
        q: common_vendor.unref(list).length == 0
      }, common_vendor.unref(list).length == 0 ? {} : {}, {
        r: common_vendor.unref(totalPrice).sele
      }, common_vendor.unref(totalPrice).sele ? {
        s: common_vendor.o(cancelSelect),
        t: common_vendor.o(cancelSelect)
      } : {
        v: common_vendor.o(selectAll),
        w: common_vendor.o(selectAll)
      }, {
        x: common_vendor.t(common_vendor.unref(totalPrice).price),
        y: common_vendor.n(common_vendor.unref(totalPrice).price === 0 ? "prevent_btn" : ""),
        z: common_vendor.o(subMit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/deliver/deliver.vue"]]);
wx.createPage(MiniProgramPage);
