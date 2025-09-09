"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const _sfc_main = {
  __name: "goods-update",
  setup(__props) {
    const goodsdata = common_vendor.reactive({
      goods_id: "",
      goodsArray: [],
      goods_title: "",
      sto_image: [],
      sto_video: "",
      sort_value: "",
      sortArray: [],
      sort_id: "",
      goods_price: "",
      stock: "",
      specs_data: [],
      sto_detail: [],
      sold: "",
      shelves: "",
      skeckill: "",
      banner_downloaded: false,
      banner_changed: false,
      video_changed: false,
      video_downloaded: false,
      detail_changed: false,
      detail_downloaded: false
    });
    var {
      goodsArray,
      goods_title,
      goods_id,
      sto_image,
      sto_video,
      sortArray,
      sort_value,
      sort_id,
      goods_price,
      stock,
      sto_detail,
      banner_changed,
      banner_downloaded,
      video_changed,
      video_downloaded,
      detail_changed,
      detail_downloaded
    } = common_vendor.toRefs(goodsdata);
    var app = getApp();
    common_vendor.onLoad(async (event) => {
      goodsdata.goods_id = JSON.parse(event._id);
      let DB = await AccConfig_init.inIt();
      const res = await DB.database().collection("goods").doc(goodsdata.goods_id).get();
      console.log(res);
      if (res.data.sku == true) {
        const res1 = await DB.database().collection("sku_data").where({ sku_id: goodsdata.goods_id }).get();
        goodsdata.specs_data = res1.data[0].sku;
        console.log(res1);
      }
      let db = DB.database();
      let sort_count = await db.collection("goods_sort").count();
      sort_count = sort_count.total;
      let res_sort = [];
      for (let i = 0; i < sort_count; i += 20) {
        let list = await db.collection("goods_sort").limit(20).field({ sort_name: true, _id: true }).skip(i).get();
        res_sort = res_sort.concat(list.data);
      }
      goodsdata.goodsArray = res.data;
      goodsdata.sortArray = res_sort;
      goodsdata.goods_title = goodsdata.goodsArray.goods_title;
      goodsdata.sort_id = goodsdata.goodsArray.category;
      goodsdata.sort_value = goodsdata.sortArray.find((item) => item._id == goodsdata.sort_id).sort_name;
      goodsdata.goods_price = goodsdata.goodsArray.goods_price;
      goodsdata.stock = goodsdata.goodsArray.stock;
      goodsdata.sold = goodsdata.goodsArray.sold;
      goodsdata.shelves = goodsdata.goodsArray.shelves;
      goodsdata.seckill = goodsdata.goodsArray.shelves;
    });
    common_vendor.onMounted(async () => {
    });
    function titleInput(event) {
      goodsdata.goods_title = event.detail.value;
    }
    async function editBanner() {
      let localImage = goodsdata.goodsArray.goods_banner;
      console.log(localImage);
      localImage.forEach((item) => {
        wx.downloadFile({
          url: item.image,
          success(res) {
            if (res.statusCode === 200) {
              console.log(res);
              goodsdata.sto_image.push({ image: res.tempFilePath });
            }
          }
        });
      });
      goodsdata.banner_downloaded = true;
    }
    async function saveBanner() {
      let DB = await AccConfig_init.inIt();
      DB.database().command;
      if (goodsdata.banner_changed) {
        wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
        let res_banner = await new AccConfig_media.Upload().multi(goodsdata.sto_image, "image");
        setTimeout(async () => {
          console.log(res_banner.length);
          await DB.database().collection("goods").doc(goodsdata.goods_id).update({ data: { goods_banner: res_banner, goods_cover: res_banner[0].image } });
        }, 500);
      } else {
        new AccConfig_media.Feedback("\u6570\u636E\u6CA1\u53D8\u52A8", "success").toast();
      }
      new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
    }
    async function editDetail() {
      let localDetails = goodsdata.goodsArray.goods_details;
      localDetails.forEach((item) => {
        wx.downloadFile({
          url: item.image,
          success(res) {
            if (res.statusCode === 200) {
              goodsdata.sto_detail.push({ image: res.tempFilePath });
            }
          }
        });
      });
      goodsdata.detail_downloaded = true;
    }
    async function saveDetail() {
      let DB = await AccConfig_init.inIt();
      DB.database().command;
      if (goodsdata.detail_changed) {
        wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
        let res_detail = await new AccConfig_media.Upload().multi(goodsdata.sto_detail, "image");
        setTimeout(async () => {
          console.log(res_detail.length);
          await DB.database().collection("goods").doc(goodsdata.goods_id).update({ data: { goods_details: res_detail } });
        }, 500);
      } else {
        new AccConfig_media.Feedback("\u6570\u636E\u6CA1\u53D8\u52A8", "success").toast();
      }
      new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
    }
    async function editVideo() {
      let localVideo = goodsdata.goodsArray.video_url;
      if (localVideo != null) {
        await wx.downloadFile({
          url: localVideo,
          success(res) {
            if (res.statusCode === 200) {
              goodsdata.sto_video = res.tempFilePath;
            }
          }
        });
      }
      goodsdata.video_downloaded = true;
    }
    async function saveVideo() {
      let DB = await AccConfig_init.inIt();
      DB.database().command;
      if (goodsdata.banner_changed) {
        wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
        let res_video = goodsdata.sto_video == "" ? "" : await new AccConfig_media.Upload().cloud(goodsdata.sto_video);
        setTimeout(async () => {
          await DB.database().collection("goods").doc(goodsdata.goods_id).update({ data: { video_url: res_video } });
        }, 500);
      } else {
        new AccConfig_media.Feedback("\u6570\u636E\u6CA1\u53D8\u52A8", "success").toast();
      }
      new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
    }
    async function upImage() {
      goodsdata.banner_changed = true;
      const local = await new AccConfig_media.Upload().image(9);
      local.forEach((item) => {
        goodsdata.sto_image.push({ image: item.tempFilePath });
      });
    }
    function deleteImg(index) {
      goodsdata.banner_changed = true;
      goodsdata.sto_image.splice(index, 1);
    }
    function preView(image) {
      let arr = [];
      goodsdata.sto_image.forEach((item) => {
        arr.push(item.image);
      });
      new AccConfig_media.Upload().preview(image, arr);
    }
    function changeEnd(e) {
      goodsdata.sort_value = goodsdata.sortArray[e.detail.value].sort_name;
      goodsdata.sort_id = goodsdata.sortArray[e.detail.value]._id;
    }
    function priceInput(event) {
      goodsdata.goods_price = event.detail.value;
    }
    function stockInput(event) {
      goodsdata.stock = event.detail.value;
    }
    function juMp() {
      let arr = JSON.stringify(goodsdata.specs_data);
      wx.navigateTo({
        url: "/pages/specs/specs?sku=" + arr
      });
    }
    common_vendor.watch(AccConfig_answer.sku_val, (newVal, oldVal) => {
      goodsdata.specs_data = newVal;
      console.log(goodsdata.specs_data);
      let SORT = newVal;
      let min_price = SORT.sort((A, B) => {
        return A.price - B.price;
      });
      goodsdata.goods_price = min_price[0].price;
      let STOCK = 0;
      newVal.forEach((item) => STOCK += item.stock);
      goodsdata.stock = STOCK;
    });
    async function upVideo() {
      goodsdata.video_changed = true;
      const local = await new AccConfig_media.Upload().image(1, "video");
      goodsdata.sto_video = local[0].tempFilePath;
    }
    async function upDetail() {
      goodsdata.detail_changed = true;
      const local = await new AccConfig_media.Upload().image(9);
      local.forEach((item) => {
        goodsdata.sto_detail.push({ image: item.tempFilePath });
      });
    }
    function deleteDeta(index) {
      goodsdata.detail_changed = true;
      goodsdata.sto_detail.splice(index, 1);
    }
    function previewDeta(image) {
      let arr = [];
      goodsdata.sto_detail.forEach((item) => {
        arr.push(item.image);
      });
      new AccConfig_media.Upload().preview(image, arr);
    }
    function subMit() {
      switch (true) {
        case goodsdata.goods_title == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u6807\u9898").toast();
          break;
        case goodsdata.sort_value == "":
          new AccConfig_media.Feedback("\u8BF7\u9009\u62E9\u5206\u7C7B").toast();
          break;
        case goodsdata.price === "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u4EF7\u683C").toast();
          break;
        case goodsdata.stock === "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u5E93\u5B58").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      let DB = await AccConfig_init.inIt();
      wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
      let obj = {
        goods_title: goodsdata.goods_title,
        category: goodsdata.sort_id,
        goods_price: Number(goodsdata.goods_price),
        stock: Number(goodsdata.stock),
        sku: goodsdata.specs_data.length == 0 ? false : true,
        sold: goodsdata.sold,
        shelves: goodsdata.shelves,
        seckill: goodsdata.seckill
      };
      try {
        console.log(obj);
        let goods_updated = 0;
        const res = await DB.database().collection("goods").doc(goodsdata.goods_id).update({ data: obj });
        goods_updated = res.stats.updated;
        console.log(res);
        if (goodsdata.specs_data.length > 0) {
          let specs_updated = 0;
          const res4 = await DB.database().collection("sku_data").where({ sku_id: goodsdata.goods_id }).update({ data: { sku: goodsdata.specs_data } });
          console.log(goodsdata.specs_data);
        }
        new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
        wx.switchTab({
          url: "/pages/commodity/commodity",
          success: function(e) {
            app.globalData.sort = goodsdata.sort_value;
            var page = getCurrentPages().pop();
            if (page == void 0 || page == null)
              return;
            page.onLoad();
          }
        });
      } catch (e) {
        console.log(e);
        new AccConfig_media.Feedback("\u63D0\u4EA4\u5931\u8D25").toast();
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: goodsdata.goods_title,
        b: common_vendor.o(titleInput),
        c: !goodsdata.banner_downloaded
      }, !goodsdata.banner_downloaded ? {
        d: common_vendor.o(editBanner)
      } : {}, {
        e: goodsdata.banner_downloaded
      }, goodsdata.banner_downloaded ? {
        f: common_vendor.o(saveBanner)
      } : {}, {
        g: goodsdata.banner_downloaded
      }, goodsdata.banner_downloaded ? {
        h: common_vendor.f(goodsdata.sto_image, (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.o(($event) => preView(item.image), index),
            c: common_vendor.o(($event) => deleteImg(index), index),
            d: index
          };
        }),
        i: common_vendor.o(upImage)
      } : {}, {
        j: !goodsdata.video_downloaded
      }, !goodsdata.video_downloaded ? {
        k: common_vendor.o(editVideo)
      } : {}, {
        l: goodsdata.video_downloaded
      }, goodsdata.video_downloaded ? {
        m: common_vendor.o(saveVideo)
      } : {}, {
        n: goodsdata.sto_video != ""
      }, goodsdata.sto_video != "" ? {
        o: common_vendor.o(($event) => goodsdata.sto_video = "")
      } : {}, {
        p: goodsdata.video_downloaded
      }, goodsdata.video_downloaded ? common_vendor.e({
        q: goodsdata.sto_video == ""
      }, goodsdata.sto_video == "" ? {
        r: common_vendor.o(upVideo)
      } : {}, {
        s: goodsdata.sto_video != ""
      }, goodsdata.sto_video != "" ? {
        t: goodsdata.sto_video
      } : {}) : {}, {
        v: common_vendor.t(common_vendor.unref(sort_value)),
        w: common_vendor.unref(sortArray),
        x: common_vendor.o(changeEnd),
        y: common_vendor.o(priceInput),
        z: goodsdata.goods_price == 0 ? String(goodsdata.goods_price) : goodsdata.goods_price,
        A: goodsdata.specs_data.length > 0 ? true : false,
        B: common_vendor.o(stockInput),
        C: goodsdata.stock == 0 ? String(goodsdata.stock) : goodsdata.stock,
        D: goodsdata.specs_data.length > 0 ? true : false,
        E: goodsdata.specs_data.length == 0
      }, goodsdata.specs_data.length == 0 ? {} : {}, {
        F: goodsdata.specs_data.length > 0
      }, goodsdata.specs_data.length > 0 ? {
        G: common_vendor.f(goodsdata.specs_data, (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.f(item.att_data, (item_S, index_S, i1) => {
              return {
                a: common_vendor.t(item_S.att_val),
                b: index_S
              };
            }),
            c: common_vendor.t(item.stock),
            d: common_vendor.t(item.price),
            e: index
          };
        })
      } : {}, {
        H: common_vendor.o(juMp),
        I: !goodsdata.detail_downloaded
      }, !goodsdata.detail_downloaded ? {
        J: common_vendor.o(editDetail)
      } : {}, {
        K: goodsdata.detail_downloaded
      }, goodsdata.detail_downloaded ? {
        L: common_vendor.o(saveDetail)
      } : {}, {
        M: goodsdata.detail_downloaded
      }, goodsdata.detail_downloaded ? {
        N: common_vendor.f(goodsdata.sto_detail, (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.o(($event) => previewDeta(item.image), index),
            c: common_vendor.o(($event) => deleteDeta(index), index),
            d: index
          };
        }),
        O: common_vendor.o(upDetail)
      } : {}, {
        P: common_vendor.o(subMit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/goods-admin/goods-update.vue"]]);
wx.createPage(MiniProgramPage);
