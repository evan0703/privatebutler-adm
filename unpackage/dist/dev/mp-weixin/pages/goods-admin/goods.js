"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_answer = require("../../Acc-config/answer.js");
const AccConfig_media = require("../../Acc-config/media.js");
const AccConfig_init = require("../../Acc-config/init.js");
const _sfc_main = {
  __name: "goods",
  setup(__props) {
    var app = getApp();
    const priceinv = common_vendor.reactive({ price: "", stock: "" });
    const { price, stock } = common_vendor.toRefs(priceinv);
    function priceInput(event) {
      priceinv.price = event.detail.value;
    }
    function juMp() {
      let arr = JSON.stringify(specs.specs_data);
      wx.navigateTo({
        url: "/pages/specs/specs?sku=" + arr
      });
    }
    const specs = common_vendor.reactive({ specs_data: [] });
    common_vendor.watch(AccConfig_answer.sku_val, (newVal, oldVal) => {
      specs.specs_data = newVal;
      let SORT = newVal;
      let min_price = SORT.sort((A, B) => {
        return A.price - B.price;
      });
      priceinv.price = min_price[0].price;
      console.log(priceinv.price);
      let STOCK = 0;
      newVal.forEach((item) => STOCK += item.stock);
      priceinv.stock = STOCK;
    });
    const cover = common_vendor.reactive({ goods_title: "", sto_image: [] });
    async function upImage() {
      const local = await new AccConfig_media.Upload().image(9);
      local.forEach((item) => {
        cover.sto_image.push({ image: item.tempFilePath });
      });
    }
    function deleteImg(index) {
      cover.sto_image.splice(index, 1);
    }
    function preView(image) {
      let arr = [];
      cover.sto_image.forEach((item) => {
        arr.push(item.image);
      });
      new AccConfig_media.Upload().preview(image, arr);
    }
    const video = common_vendor.reactive({ sto_video: "" });
    async function upVideo() {
      const local = await new AccConfig_media.Upload().image(1, "video");
      video.sto_video = local[0].tempFilePath;
    }
    function getListCount() {
      return new Promise(async (resolve, reject) => {
        let DB = await AccConfig_init.inIt();
        let db = DB.database();
        db.collection("goods_sort").count().then((res) => {
          resolve(res.total);
        }).catch((e) => {
          console.log(e);
          reject("\u67E5\u8BE2\u5931\u8D25");
        });
      });
    }
    function getListIndexSkip(skip) {
      return new Promise(async (resolve, reject) => {
        let DB = await AccConfig_init.inIt();
        let db = DB.database();
        let selectPromise;
        if (skip > 0) {
          selectPromise = db.collection("goods_sort").skip(skip).get();
        } else {
          selectPromise = db.collection("goods_sort").get();
        }
        selectPromise.then((res) => {
          resolve(res.data);
        }).catch((e) => {
          console.error(e);
          reject("\u67E5\u8BE2\u5931\u8D25!");
        });
      });
    }
    function getlist() {
      return new Promise((resolve, reject) => {
        getListCount().then((res) => {
          let count = res;
          let list = [];
          for (let i = 0; i < count; i += 20) {
            getListIndexSkip(i).then((res2) => {
              list = list.concat(res2);
              if (list.length == count) {
                resolve(list);
              }
            }).catch((e) => {
              console.error(e);
              reject("\u67E5\u8BE2\u5931\u8D25");
            });
          }
        });
      });
    }
    common_vendor.onMounted(async () => {
      getlist().then((val) => {
        console.log(val);
        sortdata.sortArray = val;
        console.log(sortdata.sortArray);
      });
    });
    const sortdata = common_vendor.reactive({
      sortArray: [],
      sort_value: "",
      sort_id: ""
    });
    const { sortArray, sort_value } = common_vendor.toRefs(sortdata);
    common_vendor.ref(false);
    common_vendor.ref(0);
    function changeEnd(e) {
      sortdata.sort_value = sortdata.sortArray[e.detail.value].sort_name;
      sortdata.sort_id = sortdata.sortArray[e.detail.value]._id;
    }
    const detail = common_vendor.reactive({ sto_detail: [] });
    async function upDetail() {
      const local = await new AccConfig_media.Upload().image(9);
      local.forEach((item) => {
        detail.sto_detail.push({ image: item.tempFilePath });
      });
    }
    function deleteDeta(index) {
      detail.sto_detail.splice(index, 1);
    }
    function previewDeta(image) {
      let arr = [];
      detail.sto_detail.forEach((item) => {
        arr.push(item.image);
      });
      new AccConfig_media.Upload().preview(image, arr);
    }
    function subMit() {
      console.log(priceinv.price == "");
      switch (true) {
        case cover.goods_title == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u6807\u9898").toast();
          break;
        case cover.sto_image.length == 0:
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20\u56FE\u7247").toast();
          break;
        case sortdata.sort_id == "":
          new AccConfig_media.Feedback("\u8BF7\u9009\u62E9\u5206\u7C7B").toast();
          break;
        case priceinv.price === "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u4EF7\u683C").toast();
          break;
        case priceinv.stock === "":
          new AccConfig_media.Feedback("\u8BF7\u8F93\u5165\u5E93\u5B58").toast();
          break;
        case detail.sto_detail.length == 0:
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20\u8BE6\u60C5\u56FE").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
      let res_banner = await new AccConfig_media.Upload().multi(cover.sto_image, "image");
      let res_detail = await new AccConfig_media.Upload().multi(detail.sto_detail, "image");
      let res_video = video.sto_video == "" ? "" : await new AccConfig_media.Upload().cloud(video.sto_video);
      let obj = {
        goods_title: cover.goods_title,
        goods_banner: res_banner,
        goods_cover: res_banner[0].image,
        video_url: res_video,
        category: sortdata.sort_id,
        goods_price: Number(priceinv.price),
        stock: Number(priceinv.stock),
        sku: specs.specs_data.length == 0 ? false : true,
        goods_details: res_detail,
        sold: 0,
        shelves: true,
        seckill: false
      };
      try {
        let DB = await AccConfig_init.inIt();
        const res = await DB.database().collection("goods").add({ data: obj });
        if (specs.specs_data.length > 0) {
          await DB.database().collection("sku_data").add({ data: { sku_id: res._id, sku: specs.specs_data } });
        }
        const _ = DB.database().command;
        await DB.database().collection("goods_sort").doc(sortdata.sort_id).update({ data: { quantity: _.inc(1) } });
        new AccConfig_media.Feedback("\u4E0A\u4F20\u6210\u529F", "success").toast();
        wx.switchTab({
          url: "/pages/commodity/commodity",
          success: function(e) {
            app.globalData.sort = sortdata.sort_value;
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
        a: cover.goods_title,
        b: common_vendor.o(($event) => cover.goods_title = $event.detail.value),
        c: cover.sto_image.length > 0
      }, cover.sto_image.length > 0 ? {
        d: common_vendor.f(cover.sto_image, (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.o(($event) => preView(item.image), index),
            c: common_vendor.o(($event) => deleteImg(index), index),
            d: index
          };
        })
      } : {}, {
        e: common_vendor.o(upImage),
        f: video.sto_video != ""
      }, video.sto_video != "" ? {
        g: common_vendor.o(($event) => video.sto_video = "")
      } : {}, {
        h: video.sto_video == ""
      }, video.sto_video == "" ? {
        i: common_vendor.o(upVideo)
      } : {}, {
        j: video.sto_video != ""
      }, video.sto_video != "" ? {
        k: video.sto_video
      } : {}, {
        l: common_vendor.t(common_vendor.unref(sort_value)),
        m: common_vendor.unref(sortArray),
        n: common_vendor.o(changeEnd),
        o: common_vendor.o(priceInput),
        p: String(priceinv.price),
        q: specs.specs_data.length > 0 ? true : false,
        r: specs.specs_data.length > 0 ? true : false,
        s: common_vendor.unref(stock),
        t: common_vendor.o(($event) => common_vendor.isRef(stock) ? stock.value = $event.detail.value : null),
        v: specs.specs_data.length == 0
      }, specs.specs_data.length == 0 ? {} : {}, {
        w: specs.specs_data.length > 0
      }, specs.specs_data.length > 0 ? {
        x: common_vendor.f(specs.specs_data, (item, index, i0) => {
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
        y: common_vendor.o(juMp),
        z: detail.sto_detail.length > 0
      }, detail.sto_detail.length > 0 ? {
        A: common_vendor.f(detail.sto_detail, (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.o(($event) => previewDeta(item.image), index),
            c: common_vendor.o(($event) => deleteDeta(index), index),
            d: index
          };
        })
      } : {}, {
        B: common_vendor.o(upDetail),
        C: common_vendor.o(subMit)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/goods-admin/goods.vue"]]);
wx.createPage(MiniProgramPage);
