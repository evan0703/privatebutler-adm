"use strict";
const common_vendor = require("../../../common/vendor.js");
const AccConfig_answer = require("../../../Acc-config/answer.js");
const AccConfig_public = require("../../../Acc-config/public.js");
const AccConfig_init = require("../../../Acc-config/init.js");
require("../../../Acc-config/callfunction.js");
const _sfc_main = {
  __name: "new-address",
  emits: ["upLoad"],
  setup(__props, { emit: emits }) {
    wx.cloud.database();
    const data = common_vendor.reactive({
      result: {
        name: "",
        mobile: "",
        district: "",
        address: "",
        tacitly: false
      },
      store: [],
      _id: ""
    });
    const { result, _id, store } = common_vendor.toRefs(data);
    common_vendor.onMounted(async () => {
      const db = await AccConfig_init.inIt();
      const res = await db.database().collection("store").get();
      console.log(res);
      data.store = res.data;
    });
    let str = "";
    function regionFun(event) {
      console.log(data.result);
      str = "";
      event.detail.value.forEach((item) => str += item);
      data.result.district = str;
    }
    common_vendor.ref(["\u5E97\u5185\u7BA1\u5BB6\u670D\u52A1", "\u5E97\u5916\u5FEB\u9012\u914D\u9001"]);
    function subMit(_id2) {
      let phone = /^[1][3,4,5,7,8,9][0-9]{9}$/;
      switch (true) {
        case data.result.name == "":
          new AccConfig_public.Plublic().toast("\u8BF7\u586B\u5199\u59D3\u540D");
          break;
        case data.result.mobile == "":
          new AccConfig_public.Plublic().toast("\u8BF7\u586B\u5199\u624B\u673A\u53F7\u7801");
          break;
        case !phone.test(data.result.mobile):
          new AccConfig_public.Plublic().toast("\u624B\u673A\u53F7\u683C\u5F0F\u4E0D\u5BF9");
          break;
        case data.result.district == "":
          new AccConfig_public.Plublic().toast("\u8BF7\u9009\u62E9\u5730\u5740");
          break;
        case data.result.address == "":
          new AccConfig_public.Plublic().toast("\u8BF7\u586B\u5199\u8BE6\u7EC6\u5730\u5740");
          break;
        default:
          database(_id2);
      }
    }
    async function database(_id2) {
      const db = await AccConfig_init.inIt();
      try {
        if (_id2 == "") {
          await db.database().collection("return_address").add({ data: data.result });
        } else {
          let add_updated = 0;
          do {
            const res = await db.database().collection("return_address").doc(_id2).update({ data: data.result });
            add_updated = res.stats.updated;
          } while (add_updated == 0);
        }
        AccConfig_answer.show.value = false;
        emits("upLoad");
        emPty();
      } catch (e) {
        new AccConfig_public.Plublic().toast("\u63D0\u4EA4\u5931\u8D25");
      }
    }
    function emPty() {
      data.result.name = "", data.result.mobile = "", data.result.district = "", data.result.address = "", data.result.tacitly = false;
      data._id = "";
    }
    common_vendor.watch(AccConfig_answer.modify, (newVal, oldVal) => {
      let { name, mobile, district, address, type, tacitly, _id: _id2 } = newVal.data;
      data.result.name = name, data.result.mobile = mobile, data.result.district = district, data.result.address = address, data.result.tacitly = tacitly;
      data._id = _id2;
    });
    common_vendor.watch(AccConfig_answer.deci, (newVal, oldVal) => {
      if (newVal == "002") {
        emPty();
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => AccConfig_answer.show.value = false),
        b: common_vendor.unref(result).name,
        c: common_vendor.o(($event) => common_vendor.unref(result).name = $event.detail.value),
        d: common_vendor.unref(result).mobile,
        e: common_vendor.o(($event) => common_vendor.unref(result).mobile = $event.detail.value),
        f: common_vendor.t(common_vendor.unref(result).district),
        g: common_vendor.o(regionFun),
        h: common_vendor.unref(result).address,
        i: common_vendor.o(($event) => common_vendor.unref(result).address = $event.detail.value),
        j: common_vendor.t(common_vendor.unref(_id) == "" ? "\u4FDD\u5B58" : "\u4FEE\u6539"),
        k: common_vendor.o(($event) => subMit(common_vendor.unref(_id))),
        l: common_vendor.unref(AccConfig_answer.show)
      };
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-5ecbd6ac"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/Re-address/component/new-address.vue"]]);
wx.createComponent(Component);
