"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const _sfc_main = {
  __name: "return",
  setup(__props) {
    var order_id = "";
    var index = 0;
    common_vendor.onLoad((event) => {
      const res = JSON.parse(event.return_id);
      order_id = res.id;
      index = res.index;
      getOrder(0, order_id);
    });
    const res_order = common_vendor.reactive({ order: [], address: {}, list: [], deliver_type: "", comments: "" });
    const { order, list, address, deliver_type, comments } = common_vendor.toRefs(res_order);
    const data = common_vendor.reactive({ returnlist: { user: { name: "", gender: "", phone: "" }, goodslist: [], return_time: "" } });
    const { returnlist } = common_vendor.toRefs(data);
    async function getOrder(sk, _id) {
      const db = await AccConfig_init.inIt();
      const user = wx.getStorageSync("staff");
      data.returnlist.user.name = user.name;
      data.returnlist.user.phone = user.phone;
      data.returnlist.user.gender = user.gender == 0 ? "\u5148\u751F" : "\u5973\u58EB";
      const res = await db.database().collection("order_data").where({ _id }).limit(10).skip(sk).orderBy("order_time", "desc").get();
      res_order.order = [...res_order.order, ...res.data];
      res_order.address = JSON.parse(JSON.stringify(res_order.order[0].address[0]));
      res_order.comments = res_order.order[0].comments;
      console.log(res_order.order[0].list);
      res_order.list = res_order.order[0].list.map((x) => {
        let amount = x.unreturn_amount;
        console.log(amount);
        if (amount > 0) {
          return {
            goods_id: x.goods_id,
            goods_title: x.goods_title,
            goods_image: x.goods_image,
            specs: x.specs,
            return_amount: amount,
            unreturn_amount: amount,
            select: true
          };
        }
      }).filter((ite) => typeof ite !== "undefined");
      console.log(res_order.list);
    }
    let loading = common_vendor.ref(false);
    let page_n = common_vendor.ref(0);
    common_vendor.onReachBottom(async () => {
      loading.value = true;
      page_n.value++;
      let sk = page_n.value * 10;
      await getOrder(sk, order_id);
      loading.value = false;
    });
    function reDuce(index2, _id) {
      if (res_order.list[index2].return_amount - 1 >= 0) {
        res_order.list[index2].return_amount--;
      }
    }
    function plUs(index2, _id) {
      if (res_order.list[index2].return_amount + 1 <= res_order.list[index2].unreturn_amount) {
        res_order.list[index2].return_amount++;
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
          sum += item.return_amount;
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
        case (res_order.address.type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001" && data.returnlist.waybill_no == ""):
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u5FEB\u9012\u5355\u53F7").toast();
          break;
        case totalPrice.value.price === 0:
          new AccConfig_media.Feedback("\u5B9E\u6536\u6570\u91CF\u987B\u5927\u4E8E\u96F6").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      data.returnlist.goodslist = res_order.list.map((x) => {
        if (x.select && x.return_amount > 0) {
          return {
            goods_id: x.goods_id,
            goods_title: x.goods_title,
            goods_image: x.goods_image,
            specs: x.specs,
            return_amount: x.return_amount
          };
        }
      }).filter((ite) => typeof ite !== "undefined");
      data.returnlist.return_time = common_vendor.hooks().utcOffset(8).format("YYYY-MM-DD HH:mm:ss");
      console.log(data.returnlist);
      const db = await AccConfig_init.inIt();
      const _ = db.database().command;
      let return_updated = 0;
      do {
        const res = await db.database().collection("order_data").where({ "_id": order_id }).update({ data: { return: _.push(data.returnlist) } });
        return_updated = res.stats.updated;
      } while (return_updated === 0);
      console.log(data.returnlist.goodslist);
      data.returnlist.goodslist.forEach(async (item, index2) => {
        let unreturn_updated = 0;
        do {
          const res1 = await db.database().collection("order_data").where({
            "_id": order_id,
            "list.goods_id": item.goods_id
          }).update({
            data: { "list.$.unreturn_amount": _.inc(-item.return_amount) }
          });
          unreturn_updated = res1.stats.updated;
          console.log(unreturn_updated);
          console.log(res1);
        } while (unreturn_updated == 0);
        let stock_updated = 0;
        do {
          const res2 = await db.database().collection("goods").doc(item.goods_id).update({ data: { stock: _.inc(item.return_amount) } });
          stock_updated = res2.stats.updated;
          console.log(stock_updated);
        } while (stock_updated == 0);
        if (item.specs.length > 0) {
          let sku_updated = 0;
          do {
            const res3 = await db.database().collection("sku_data").where({ sku_id: item.goods_id, "sku.att_data": _.eq(item.specs) }).update({ data: { "sku.$.stock": _.inc(item.return_amount) } });
            sku_updated = res3.stats.updated;
            console.log(sku_updated);
          } while (sku_updated == 0);
        }
      });
      let initial_amount = res_order.list.reduce((prev, curr) => {
        return prev + curr.unreturn_amount;
      }, 0);
      let remained_amount = initial_amount - totalPrice.value.price;
      if (remained_amount == 0) {
        AccConfig_answer.return_index.value = index;
      }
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
            h: common_vendor.t(item.unreturn_amount),
            i: common_vendor.o(($event) => reDuce(index2, item._id), index2),
            j: common_vendor.n(item.buy_amount == 1 ? "prevent_style" : ""),
            k: common_vendor.t(item.return_amount),
            l: common_vendor.o(($event) => plUs(index2, item._id), index2),
            m: index2
          });
        }),
        j: common_vendor.unref(address).type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001"
      }, common_vendor.unref(address).type == "\u5E97\u5916\u5FEB\u9012\u914D\u9001" ? {
        k: common_vendor.unref(returnlist).waybill_no,
        l: common_vendor.o(($event) => common_vendor.unref(returnlist).waybill_no = $event.detail.value)
      } : {}, {
        m: common_vendor.unref(address).type == "\u5E97\u5185\u7BA1\u5BB6\u670D\u52A1"
      }, common_vendor.unref(address).type == "\u5E97\u5185\u7BA1\u5BB6\u670D\u52A1" ? {
        n: common_vendor.t(common_vendor.unref(returnlist).user.name),
        o: common_vendor.t(common_vendor.unref(returnlist).user.gender),
        p: common_vendor.t(common_vendor.unref(returnlist).user.phone)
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
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/return/return.vue"]]);
wx.createPage(MiniProgramPage);
