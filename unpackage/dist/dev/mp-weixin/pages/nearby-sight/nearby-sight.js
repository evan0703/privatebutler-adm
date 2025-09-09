"use strict";
const common_vendor = require("../../common/vendor.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_public = require("../../Acc-config/public.js");
const utils_qqmapWxJssdk1_2_qqmapWxJssdk = require("../../utils/qqmap-wx-jssdk1.2/qqmap-wx-jssdk.js");
const AccConfig_media = require("../../Acc-config/media.js");
require("../../Acc-config/callfunction.js");
if (!Array) {
  const _component_WxDragImg = common_vendor.resolveComponent("WxDragImg");
  _component_WxDragImg();
}
const _sfc_main = {
  __name: "nearby-sight",
  setup(__props) {
    const search_data = common_vendor.reactive({
      S_height: 0,
      S_top: 0,
      S_left: 0,
      Custom_height: 0
    });
    const { S_height, S_top, S_left, Custom_height } = common_vendor.toRefs(search_data);
    common_vendor.onMounted(() => {
      const but_data = wx.getMenuButtonBoundingClientRect();
      search_data.S_height = but_data.height;
      search_data.S_top = but_data.top;
      search_data.S_left = but_data.left - 30;
      search_data.Custom_height = but_data.height + but_data.top + 5;
    });
    getApp();
    const show = common_vendor.ref(false);
    const data = common_vendor.reactive({
      latitude: 0,
      longitude: 0,
      markers: [],
      polyline: [],
      include_points: [],
      sug: [],
      show_sug: false,
      show_location: false,
      current_marker_index: -1,
      move_marker: false,
      move_src: "../../static/detail/move_unselected.svg",
      sort_src: "../../static/detail/sort_unselected.svg",
      move_color: "#000000",
      sort_color: "#000000",
      content: "",
      sort: "",
      isMainVenue: false,
      banner: [],
      images: [],
      imgList: [],
      bannerUpdate: false,
      imagesUpdate: false,
      map: [],
      cur_marker_lat: 0,
      cur_marker_lng: 0,
      sort_array: [],
      show_sort: false,
      sort_selected: ""
    });
    const {
      latitude,
      longitude,
      markers,
      polyline,
      include_points,
      sug,
      banner,
      show_sug,
      show_location,
      current_marker_index,
      cur_marker_lat,
      cur_marker_lng,
      move_marker,
      move_src,
      sort_src,
      move_color,
      sort_color,
      content,
      sort,
      isMainVenue,
      images,
      map,
      imgList,
      sort_array,
      show_sort,
      sort_selected
    } = common_vendor.toRefs(data);
    var cxtMap;
    var qqmapsdk;
    common_vendor.onReady(() => {
      setTimeout(() => {
        cxtMap = wx.createMapContext("myMap");
      }, 300);
    });
    common_vendor.onLoad(async () => {
      qqmapsdk = new utils_qqmapWxJssdk1_2_qqmapWxJssdk.QQMapWX({
        key: "NAWBZ-KIXL5-F6DIA-QLZGX-J7ZNJ-PKBQW"
      });
      let DB = await AccConfig_init.inIt();
      const res = await DB.database().collection("map").get();
      console.log(res);
      if (res.data.length > 0) {
        data.markers = res.data;
        data.markers.forEach((item, index) => {
          console.log(item.label.content.length);
          console.log(item.label.content.length * 14 / 2);
        });
        let mainVenue = data.markers.find((item) => {
          return item.isMainVenue;
        });
        console.log(mainVenue);
        if (mainVenue != void 0) {
          data.latitude = mainVenue.latitude;
          data.longitude = mainVenue.longitude;
        }
      }
    });
    function goBack() {
      wx.navigateBack({
        delta: 1
      });
    }
    function getLocation() {
      wx.getLocation({
        type: "gcj02",
        success: function(res) {
          console.log(res);
          data.latitude = res.latitude;
          data.longitude = res.longitude;
          data.show_location = true;
        },
        fail: function(res) {
          console.log(res);
        }
      });
    }
    function confirmDesign() {
      switch (true) {
        case data.content == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u5730\u540D").toast();
          break;
        case data.sort == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u6D3B\u52A8\u9879\u76EE").toast();
          break;
        case data.cur_marker_lng == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u7ECF\u5EA6").toast();
          break;
        case data.cur_marker_lat == "":
          new AccConfig_media.Feedback("\u8BF7\u586B\u5199\u7EAC\u5EA6").toast();
          break;
        case data.banner.length == 0:
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20\u4E3B\u56FE").toast();
          break;
        case data.images.length == 0:
          new AccConfig_media.Feedback("\u8BF7\u4E0A\u4F20\u573A\u666F\u56FE").toast();
          break;
        default:
          database();
      }
    }
    async function database() {
      wx.showLoading({ title: "\u4E0A\u4F20\u4E2D", mask: true });
      const DB = await AccConfig_init.inIt();
      const db = DB.database();
      const _ = db.command;
      const res1 = await DB.database().collection("goods_sort").where({ sort_name: data.sort }).get();
      console.log(res1);
      if (res1.data.length === 0) {
        let res2 = await DB.database().collection("goods_sort").add({ data: { sort_name: data.sort, quantity: 0 } });
        console.log(res2);
      }
      if (data.isMainVenue) {
        await DB.database().collection("map").where({ isMainVenue: true }).update({ data: { isMainVenue: false } });
      }
      if (data.markers[data.current_marker_index]._id == void 0) {
        let res_map = await new AccConfig_media.Upload().uploadDIY(data.images, [], 0, 0, 0, "image");
        console.log(res_map);
        let res_banner = await new AccConfig_media.Upload().uploadDIY(data.banner, [], 0, 0, 0, "image");
        data.markers[data.current_marker_index].sort = data.sort;
        data.markers[data.current_marker_index].label.content = data.content;
        data.markers[data.current_marker_index].label.bgColor = "transparent";
        data.markers[data.current_marker_index].isMainVenue = data.isMainVenue;
        data.markers[data.current_marker_index].longitude = data.cur_marker_lng;
        data.markers[data.current_marker_index].latitude = data.cur_marker_lat;
        data.markers[data.current_marker_index].images = res_map;
        data.markers[data.current_marker_index].banner = res_banner;
        try {
          const res4 = await DB.database().collection("map").add({ data: data.markers[data.current_marker_index] });
          console.log("\u589E\u52A0\u6210\u529F", res4);
          data.markers[data.current_marker_index]._id = res4._id;
          wx.hideLoading();
          show.value = false;
          data.markers[data.current_marker_index].label.bgColor = "#fff";
        } catch (e) {
          console.log(e);
          new AccConfig_media.Feedback("\u63D0\u4EA4\u5931\u8D25").toast();
        }
      } else {
        if (data.imagesUpdate == true) {
          data.markers[data.current_marker_index].images.forEach(async (item, index) => {
            let index1 = data.images.findIndex((item1) => {
              return item1.image == item.image;
            });
            console.log(index1);
            if (index1 == -1) {
              const res5 = await DB.database().collection("map").where({ _id: data.markers[data.current_marker_index]._id }).update({ data: { images: _.pull({ image: item.image }) } });
              console.log(res5);
              let index2 = data.markers[data.current_marker_index].images.findIndex((item2) => {
                return item2.image = item.image;
              });
              data.markers[data.current_marker_index].images.splice(index2, 1);
            }
          });
          data.images.forEach(async (item, index) => {
            let index1 = data.markers[data.current_marker_index].images.findIndex((item1) => {
              return item1.image == item.image;
            });
            console.log(index1);
            if (index1 == -1) {
              let img = await new AccConfig_media.Upload().cloud(item.image);
              await DB.database().collection("map").where({ _id: data.markers[data.current_marker_index]._id }).update({ data: { images: _.push({ image: img }) } });
              data.markers[data.current_marker_index].images.push({ image: img });
            }
          });
          data.imagesUpdate = false;
        }
        if (data.bannerUpdate == true) {
          let res_banner = await new AccConfig_media.Upload().uploadDIY(data.banner, [], 0, 0, 0, "image");
          data.markers[data.current_marker_index].banner = res_banner;
          await DB.database().collection("map").where({ _id: data.markers[data.current_marker_index]._id }).update({ data: { banner: res_banner } });
          data.bannerUpdate = false;
        }
        data.markers[data.current_marker_index].sort = data.sort;
        data.markers[data.current_marker_index].label.content = data.content;
        let anchorX = -(14 * data.content.length) / 2;
        data.markers[data.current_marker_index].label.anchorX = anchorX;
        data.markers[data.current_marker_index].isMainVenue = data.isMainVenue;
        data.markers[data.current_marker_index].longitude = data.cur_marker_lng;
        data.markers[data.current_marker_index].latitude = data.cur_marker_lat;
        await DB.database().collection("map").where({ _id: data.markers[data.current_marker_index]._id }).update({ data: { sort: data.sort, label: { content: data.content, anchorX }, isMainVenue: data.isMainVenue, longitude: data.cur_marker_lng, latitude: data.cur_marker_lat } });
        wx.hideLoading();
        show.value = false;
      }
    }
    function move() {
      if (data.current_marker_index == -1) {
        new AccConfig_public.Plublic().toast("\u8BF7\u5148\u9009\u62E9\u6807\u8BB0\u4F4D");
      } else {
        data.move_marker = !data.move_marker;
        if (data.move_marker) {
          data.move_src = "../../static/detail/move_selected.svg";
          data.move_color = "#1296db";
        } else {
          data.move_src = "../../static/detail/move_unselected.svg";
          data.move_color = "#000000";
        }
      }
    }
    async function deleteMarker() {
      if (data.current_marker_index == -1) {
        new AccConfig_public.Plublic().toast("\u8BF7\u5148\u9009\u62E9\u6807\u8BB0\u4F4D");
      } else {
        wx.showModal({
          content: "\u786E\u5B9A\u8981\u5220\u9664\u5417\uFF1F",
          success: async function(sm) {
            if (sm.confirm) {
              try {
                if (data.markers[data.current_marker_index]._id != void 0) {
                  let DB = await AccConfig_init.inIt();
                  const res = await DB.database().collection("map").where({ _id: data.markers[data.current_marker_index]._id }).remove();
                }
                data.markers.splice(data.current_marker_index, 1);
              } catch (e) {
                console.log(e);
                new AccConfig_media.Feedback("\u5220\u9664\u5931\u8D25", "none").toast();
              }
            } else if (sm.cancel) {
              console.log("\u7528\u6237\u70B9\u51FB\u53D6\u6D88");
            }
          }
        });
      }
    }
    function sortShow() {
      data.show_sort = !data.show_sort;
      if (data.show_sort) {
        data.sort_src = "../../static/detail/sort_selected.svg";
        data.sort_color = "#1296db";
      } else {
        data.sort_src = "../../static/detail/sort_unselected.svg";
        data.sort_color = "#000000";
      }
      data.sort_array = data.markers.map((item) => {
        return item.sort;
      });
    }
    function selectSort(e) {
      console.log(e);
      data.sort_selected = data.sort_array[e.detail.value];
      let marker = data.markers.filter((item) => {
        return item.sort == data.sort_selected;
      });
      console.log(marker[0]);
      data.latitude = marker[0].latitude;
      data.longitude = marker[0].longitude;
    }
    function design() {
      if (data.current_marker_index == -1) {
        new AccConfig_public.Plublic().toast("\u8BF7\u5148\u9009\u62E9\u6807\u8BB0\u4F4D");
      } else {
        show.value = true;
        if (show.value) {
          if (data.markers[data.current_marker_index]._id != void 0) {
            data.images = common_vendor.cloneDeep(data.markers[data.current_marker_index].images);
            data.banner = common_vendor.cloneDeep(data.markers[data.current_marker_index].banner);
            data.sort = common_vendor.cloneDeep(data.markers[data.current_marker_index].sort);
            data.isMainVenue = common_vendor.cloneDeep(data.markers[data.current_marker_index].isMainVenue);
          }
          data.content = common_vendor.cloneDeep(data.markers[data.current_marker_index].label.content);
          data.cur_marker_lat = common_vendor.cloneDeep(data.markers[data.current_marker_index].latitude);
          data.cur_marker_lng = common_vendor.cloneDeep(data.markers[data.current_marker_index].longitude);
        }
      }
      console.log(show.value);
    }
    function clickoverlay() {
      show.value = false;
      console.log("clickoverlay");
    }
    function leaveContainer() {
      show.value = false;
      console.log("leave page-container");
    }
    function naviagte() {
      if (data.current_marker_index == -1) {
        new AccConfig_public.Plublic().toast("\u8BF7\u5148\u9009\u62E9\u6807\u8BB0\u4F4D");
      } else {
        wx.openLocation({
          type: "gcj02",
          latitude: data.markers[data.current_marker_index].latitude,
          longitude: data.markers[data.current_marker_index].longitude,
          name: data.markers[data.current_marker_index].label.content,
          scale: 28
        });
      }
    }
    function markerMove() {
      if (data.move_marker) {
        cxtMap.getCenterLocation({
          success: function(res) {
            console.log(res);
            data.markers[data.current_marker_index].latitude = res.latitude;
            data.markers[data.current_marker_index].longitude = res.longitude;
            cxtMap.translateMarker({
              autoRotate: false,
              rotate: 0,
              duration: 200,
              markerId: data.markers[data.current_marker_index].id,
              destination: {
                longitude: res.longitude,
                latitude: res.latitude
              },
              success: function(res2) {
                console.log(res2);
              },
              fail: function(err) {
                console.log(err);
              }
            });
          },
          fail: function(err) {
            console.log(err);
          }
        });
      }
    }
    function addMarkers(longitude2, latitude2, title) {
      let id = data.markers.length + 1;
      let obj = {
        isMainVenue: false,
        banner: [],
        images: [],
        sort: "",
        id,
        latitude: latitude2,
        longitude: longitude2,
        iconPath: "../../static/detail/love.png",
        width: 38,
        height: 38,
        customCallout: {
          anchorY: -2,
          anchorX: 0,
          display: "ALWAYS"
        },
        label: {
          content: title,
          fontSize: 14,
          color: "#1296db",
          padding: 5,
          anchorX: -(14 * title.length) / 2,
          anchorY: 5,
          bgColor: "transparent",
          borderRadius: "50"
        }
      };
      data.markers.push(obj);
    }
    function moveToLocation(longitude2, latitude2, title) {
      data.sug = [];
      data.show_sug = false;
      addMarkers(longitude2, latitude2, title);
      console.log(longitude2);
      console.log(latitude2);
      data.latitude = latitude2;
      data.longitude = longitude2;
      cxtMap.moveToLocation({
        longitude: longitude2,
        latitude: latitude2,
        success: function(res) {
          console.log(res);
        },
        fail: function(err) {
          console.log(err);
        }
      });
    }
    function getSuggest(e) {
      console.log(e);
      qqmapsdk.getSuggestion({
        keyword: e.detail.value,
        success: function(res) {
          console.log("\u5173\u952E\u5B57\u641C\u7D22", res);
          data.sug = [];
          res.data.forEach((item) => {
            const index = data.sug.findIndex((sugItem) => {
              let find = sugItem.province == item.province && sugItem.city == item.city;
              return find;
            });
            if (index != -1) {
              data.sug[index].list.push(item);
            } else {
              let obj = {
                province: item.province,
                city: item.city,
                list: [item]
              };
              data.sug.push(obj);
            }
          });
          console.log(data.sug);
        },
        fail: function(err) {
          console.log(err);
        }
      });
    }
    function inputFocus(e) {
      data.show_sug = true;
    }
    function markerSelect(e) {
      console.log(show.value);
      data.markers.forEach((item) => {
        item.label.bgColor = "transparent";
      });
      if (data.current_marker_index != -1 && data.markers[data.current_marker_index].id == e.detail.markerId) {
        data.current_marker_index = -1;
      } else {
        data.current_marker_index = data.markers.findIndex((item) => {
          return item.id == e.detail.markerId;
        });
      }
      if (data.current_marker_index != -1) {
        data.markers[data.current_marker_index].label.bgColor = "#fff";
      }
    }
    function calloutClick(e) {
      console.log(e);
      let marker = data.markers.find((item) => {
        return item.id == e.detail.markerId;
      });
      let images2 = marker.images;
      let sort2 = marker.sort;
      let value = JSON.stringify({ images: images2, sort: sort2 });
      wx.navigateTo({
        url: "/pages/nearby-sight/marker-detail?value=" + value
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.s("height:" + common_vendor.unref(S_top) + "px;"),
        b: common_vendor.o(goBack),
        c: common_vendor.o(inputFocus),
        d: common_vendor.o(getSuggest),
        e: common_vendor.s("height:" + common_vendor.unref(S_height) + "px;"),
        f: common_vendor.s("height:" + common_vendor.unref(S_height) + "px;"),
        g: common_vendor.s("width:" + common_vendor.unref(S_left) + "px;"),
        h: common_vendor.s("height:" + common_vendor.unref(Custom_height) + "px;"),
        i: common_vendor.unref(show_sug)
      }, common_vendor.unref(show_sug) ? {
        j: common_vendor.f(common_vendor.unref(sug), (item, index, i0) => {
          return {
            a: common_vendor.t(item.city),
            b: common_vendor.f(item.list, (item1, index1, i1) => {
              return {
                a: common_vendor.t(item1.title),
                b: common_vendor.t(item1.address),
                c: common_vendor.o(($event) => moveToLocation(item1.location.lng, item1.location.lat, item1.title), index1),
                d: index1
              };
            }),
            c: index
          };
        }),
        k: common_vendor.s("top:" + common_vendor.unref(Custom_height) + "px;")
      } : {}, {
        l: common_vendor.o(getLocation),
        m: common_vendor.f(common_vendor.unref(markers), (item, index, i0) => {
          return common_vendor.e({
            a: item.banner.length > 0 && common_vendor.unref(markers) && common_vendor.unref(markers).length > 0
          }, item.banner.length > 0 && common_vendor.unref(markers) && common_vendor.unref(markers).length > 0 ? {
            b: item.banner[0].image
          } : {}, {
            c: item.id,
            d: index
          });
        }),
        n: data.show_location,
        o: data.longitude,
        p: data.latitude,
        q: data.markers,
        r: data.polyline,
        s: data.include_points,
        t: common_vendor.o(markerSelect),
        v: common_vendor.o(calloutClick),
        w: common_vendor.o((...args) => _ctx.mapClick && _ctx.mapClick(...args)),
        x: common_vendor.o(markerMove),
        y: data.move_src,
        z: common_vendor.s("color:" + common_vendor.unref(move_color)),
        A: common_vendor.o(move),
        B: common_vendor.o(deleteMarker),
        C: common_vendor.o(sortShow),
        D: data.sort_src,
        E: common_vendor.o(sortShow),
        F: common_vendor.s("color:" + common_vendor.unref(sort_color)),
        G: common_vendor.unref(show_sort)
      }, common_vendor.unref(show_sort) ? {
        H: common_vendor.t(common_vendor.unref(sort_selected))
      } : {}, {
        I: common_vendor.o(selectSort),
        J: common_vendor.unref(sort_array),
        K: common_vendor.o(design),
        L: common_vendor.o(naviagte),
        M: common_vendor.p({
          defaultImgList: "{{imgList}}",
          ["bind:updateImageList"]: "updateImageList"
        }),
        N: common_vendor.o(confirmDesign),
        O: show.value,
        P: common_vendor.o(clickoverlay),
        Q: common_vendor.o(leaveContainer)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/nearby-sight/nearby-sight.vue"]]);
wx.createPage(MiniProgramPage);
