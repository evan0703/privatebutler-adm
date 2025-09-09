"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
const _sfc_main = {
  __name: "storeInf",
  setup(__props) {
    const data = common_vendor.reactive({ store: { name: "", address: "", contact: "", phone: "", logo: "", slogan: "", qrcode: "", _id: "", website: "" }, image: "", card_image: "" });
    const { store, image, card_image } = common_vendor.toRefs(data);
    common_vendor.onMounted(async () => {
      let DB = await AccConfig_init.inIt();
      const res = await DB.database().collection("store").get();
      if (res.data.length > 0) {
        data.store = res.data[0];
      }
      console.log(res);
      if (data.store.logo != null) {
        wx.downloadFile({
          url: data.store.logo,
          success(res2) {
            if (res2.statusCode === 200) {
              data.image = res2.tempFilePath;
            }
          }
        });
      }
      if (data.store.qrcode != null) {
        wx.downloadFile({
          url: data.store.qrcode,
          success(res2) {
            if (res2.statusCode === 200) {
              data.card_image = res2.tempFilePath;
            }
          }
        });
      }
      console.log(data.image);
      console.log(data.store);
      console.log(data.card_image);
    });
    async function upImage() {
      const local = await new AccConfig_media.Upload().image(9);
      console.log(local);
      data.image = local[0].tempFilePath;
      console.log(data.image);
    }
    function deleteImg() {
      data.image = "";
    }
    function preView() {
      let arr = [data.image];
      new AccConfig_media.Upload().preview(data.image, arr);
    }
    async function upcard_image() {
      const local = await new AccConfig_media.Upload().image(9);
      console.log(local);
      data.card_image = local[0].tempFilePath;
      console.log(data.card_image);
    }
    function deleteImgCard() {
      data.card_image = "";
    }
    function preViewCard() {
      let arr = [data.card_image];
      new AccConfig_media.Upload().preview(data.card_image, arr);
    }
    function subMit() {
      console.log(data.store.address);
      switch (true) {
        case data.store.name == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u5E97\u540D").toast();
          break;
        case data.store.address == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u5730\u5740").toast();
          break;
        case data.store.contact == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u8054\u7CFB\u4EBA").toast();
          break;
        case data.store.phone == "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u8054\u7CFB\u7535\u8BDD").toast();
          break;
        case data.store.slogan == "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u6807\u8BED").toast();
          break;
        case data.image == "":
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20logo").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
      console.log(data.image);
      let logo = await new AccConfig_media.Upload().cloud(data.image);
      console.log(logo);
      var qrcode = "";
      if (data.card_image != "") {
        qrcode = await new AccConfig_media.Upload().cloud(data.card_image);
      }
      let obj = {
        name: data.store.name,
        address: data.store.address,
        contact: data.store.contact,
        phone: data.store.phone,
        slogan: data.store.slogan,
        logo,
        qrcode,
        website: data.store.website
      };
      try {
        let DB = await AccConfig_init.inIt();
        if (data.store._id == "") {
          const res = await DB.database().collection("store").add({ data: obj });
          console.log(res);
        } else {
          let store_updated = 0;
          do {
            const res1 = await DB.database().collection("store").where({ _id: data.store._id }).update({ data: obj });
            store_updated = res1.stats.store_updated;
          } while (store_updated == 0);
        }
        new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
      } catch (e) {
        console.log(e);
        new AccConfig_media.Feedback("\u63D0\u4EA4\u5931\u8D25").toast();
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(store).name,
        b: common_vendor.o(($event) => common_vendor.unref(store).name = $event.detail.value),
        c: common_vendor.unref(store).address,
        d: common_vendor.o(($event) => common_vendor.unref(store).address = $event.detail.value),
        e: common_vendor.unref(store).contact,
        f: common_vendor.o(($event) => common_vendor.unref(store).contact = $event.detail.value),
        g: common_vendor.unref(store).phone,
        h: common_vendor.o(($event) => common_vendor.unref(store).phone = $event.detail.value),
        i: common_vendor.unref(store).slogan,
        j: common_vendor.o(($event) => common_vendor.unref(store).slogan = $event.detail.value),
        k: common_vendor.unref(store).website,
        l: common_vendor.o(($event) => common_vendor.unref(store).website = $event.detail.value),
        m: common_vendor.unref(image) != ""
      }, common_vendor.unref(image) != "" ? {
        n: common_vendor.unref(image),
        o: common_vendor.o(preView),
        p: common_vendor.o(deleteImg)
      } : {}, {
        q: common_vendor.unref(image) == ""
      }, common_vendor.unref(image) == "" ? {
        r: common_vendor.o(upImage)
      } : {}, {
        s: common_vendor.unref(card_image) != ""
      }, common_vendor.unref(card_image) != "" ? {
        t: common_vendor.unref(card_image),
        v: common_vendor.o(preViewCard),
        w: common_vendor.o(deleteImgCard)
      } : {}, {
        x: common_vendor.unref(card_image) == ""
      }, common_vendor.unref(card_image) == "" ? {
        y: common_vendor.o(upcard_image)
      } : {}, {
        z: common_vendor.o(subMit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/storeInf/storeInf.vue"]]);
wx.createPage(MiniProgramPage);
