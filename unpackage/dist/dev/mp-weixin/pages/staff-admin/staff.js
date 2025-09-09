"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
if (!Math) {
  Loading();
}
const Loading = () => "../public-view/loading.js";
const _sfc_main = {
  __name: "staff",
  setup(__props) {
    const show = common_vendor.ref(false);
    const data = common_vendor.reactive({ staff: [], openid: "", name: "", phone: "", group: "" });
    const { staff, openid, name, phone, group } = common_vendor.toRefs(data);
    common_vendor.onMounted(() => {
      getstaff();
    });
    async function getstaff() {
      let DB = await AccConfig_init.inIt();
      const res = await DB.database().collection("staff").limit(10).get();
      console.log(res);
      data.staff = res.data;
    }
    async function subMit() {
      if (data.openid == "") {
        new AccConfig_media.Feedback("\u8BF7\u8F93\u5165openid", "none").toast();
        return false;
      }
      if (data.name == "") {
        new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u59D3\u540D", "none").toast();
        return false;
      }
      if (data.phone == "") {
        new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u624B\u673A\u53F7", "none").toast();
        return false;
      }
      if (data.group == "") {
        new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u7EC4\u522B", "none").toast();
        return false;
      }
      let DB = await AccConfig_init.inIt();
      const query_data = await DB.database().collection("staff").where({ openid: data.openid }).get();
      if (query_data.data.length > 0) {
        new AccConfig_media.Feedback("\u8BE5openid\u5DF2\u7ECF\u5B58\u5728", "none").toast();
      } else {
        await DB.database().collection("staff").add({ data: { openid: data.openid, name: data.name, phone: data.phone, group: data.group } });
        data.staff.push({ openid: data.openid, name: data.name, phone: data.phone, group: data.group });
        data.openid = "";
        data.name = "";
        data.phone = "";
        data.group = "";
        show.value = false;
      }
    }
    let page_n = common_vendor.ref(0);
    let loading = common_vendor.ref(false);
    common_vendor.onReachBottom(async () => {
      loading.value = true;
      page_n.value++;
      let sk = page_n.value * 10;
      let DB = await AccConfig_init.inIt();
      const res = await DB.database().collection("staff").limit(10).skip(sk).get();
      let merge = [...data.staff, ...res.data];
      let obj = {};
      let new_data = merge.reduce((prev, item) => {
        if (!obj[item.openid]) {
          prev.push(item);
          obj[item.openid] = true;
        }
        return prev;
      }, []);
      data.staff = new_data;
      loading.value = false;
    });
    async function deLete(openid2, index) {
      try {
        let DB = await AccConfig_init.inIt();
        await DB.database().collection("staff").doc(openid2).remove();
        data.staff.splice(index, 1);
      } catch (e) {
        new AccConfig_media.Feedback("\u5220\u9664\u5931\u8D25").toast();
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(staff).length > 0
      }, common_vendor.unref(staff).length > 0 ? {} : {}, {
        b: common_vendor.f(common_vendor.unref(staff), (item, index, i0) => {
          return {
            a: common_vendor.t(item.name),
            b: common_vendor.t(item.phone),
            c: common_vendor.t(item.group),
            d: common_vendor.o(($event) => deLete(item.openid, index), index),
            e: index
          };
        }),
        c: common_vendor.unref(staff).length === 0
      }, common_vendor.unref(staff).length === 0 ? {} : {}, {
        d: common_vendor.o(($event) => show.value = false),
        e: common_vendor.unref(openid),
        f: common_vendor.o(($event) => common_vendor.isRef(openid) ? openid.value = $event.detail.value : null),
        g: common_vendor.unref(name),
        h: common_vendor.o(($event) => common_vendor.isRef(name) ? name.value = $event.detail.value : null),
        i: common_vendor.unref(phone),
        j: common_vendor.o(($event) => common_vendor.isRef(phone) ? phone.value = $event.detail.value : null),
        k: common_vendor.unref(group),
        l: common_vendor.o(($event) => common_vendor.isRef(group) ? group.value = $event.detail.value : null),
        m: common_vendor.o(subMit),
        n: show.value,
        o: common_vendor.unref(loading)
      }, common_vendor.unref(loading) ? {} : {}, {
        p: common_vendor.o(($event) => show.value = true)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-198855e2"], ["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/staff-admin/staff.vue"]]);
wx.createPage(MiniProgramPage);
