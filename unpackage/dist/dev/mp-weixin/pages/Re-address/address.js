"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const AccConfig_public = require("../../Acc-config/public.js");
const AccConfig_init = require("../../Acc-config/init.js");
require("../../Acc-config/callfunction.js");
if (!Math) {
  Address();
}
const Address = () => "./component/new-address.js";
const _sfc_main = {
  __name: "address",
  setup(__props) {
    common_vendor.onMounted(() => {
      getAdd();
    });
    const data = common_vendor.reactive({ address: [] });
    const { address } = common_vendor.toRefs(data);
    async function getAdd() {
      wx.getStorageSync("user_infor");
      const db = await AccConfig_init.inIt();
      const res = await db.database().collection("return_address").get();
      data.address = res.data;
    }
    function upLoad() {
      getAdd();
    }
    function deleTe(_id, index) {
      wx.showModal({ content: "\u786E\u8BA4\u5220\u9664\u5417" }).then(async (res) => {
        if (res.confirm) {
          try {
            let re_removed = 0;
            const db = await AccConfig_init.inIt();
            do {
              const res2 = await db.database().collection("return_address").doc(_id).remove();
              re_removed = res2.stats.removed;
            } while (re_removed == 0);
            data.address.splice(index, 1);
          } catch (e) {
            new AccConfig_public.Plublic().toast("\u5220\u9664\u5931\u8D25");
          }
        }
      });
    }
    function modIfy(item, id) {
      AccConfig_answer.modify.data = item;
      AccConfig_answer.modify.id = id;
      AccConfig_answer.show.value = true;
      AccConfig_answer.deci.value = "001";
      console.log(AccConfig_answer.modify.data);
    }
    function newAddress() {
      AccConfig_answer.show.value = true;
      AccConfig_answer.deci.value = "002";
    }
    async function setUp(id, index) {
      let sto = [];
      data.address.forEach((item, index_a) => {
        if (item.tacitly) {
          sto.push({ index: index_a, id: item._id });
        }
      });
      try {
        const db = await AccConfig_init.inIt();
        let tac_updated = 0;
        do {
          const res = await db.database().collection("return_address").doc(id).update({ data: { tacitly: true } });
          tac_updated = res.stats.updated;
        } while (tac_updated == 0);
        data.address[index].tacitly = true;
        if (sto.length > 0) {
          const db2 = await AccConfig_init.inIt();
          let false_updated = 0;
          do {
            const res = await db2.database().collection("return_address").doc(sto[0].id).update({ data: { tacitly: false } });
            false_updated = res.stats.updated;
          } while (false_updated == 0);
          data.address[sto[0].index].tacitly = false;
        }
      } catch (e) {
        new AccConfig_public.Plublic().toast("\u8BBE\u7F6E\u5931\u8D25");
      }
    }
    function choIce(value) {
      AccConfig_answer.new_address.data = value;
      wx.navigateBack({
        delta: 1
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(common_vendor.unref(address), (item, index, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.name),
            b: common_vendor.t(item.mobile),
            c: common_vendor.t(item.district),
            d: common_vendor.t(item.address),
            e: common_vendor.o(($event) => choIce(item), index),
            f: item.tacitly
          }, item.tacitly ? {} : {}, {
            g: common_vendor.t(item.tacitly ? "\u5DF2\u8BBE\u4E3A\u9ED8\u8BA4" : "\u8BBE\u4E3A\u9ED8\u8BA4"),
            h: common_vendor.n(item.tacitly ? "Disable" : ""),
            i: common_vendor.o(($event) => setUp(item._id, index), index),
            j: common_vendor.o(($event) => deleTe(item._id, index), index),
            k: common_vendor.o(($event) => modIfy(item, item._id), index),
            l: index
          });
        }),
        b: common_vendor.unref(address).length == 0
      }, common_vendor.unref(address).length == 0 ? {} : {}, {
        c: common_vendor.o(newAddress),
        d: common_vendor.o(upLoad)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/Re-address/address.vue"]]);
wx.createPage(MiniProgramPage);
