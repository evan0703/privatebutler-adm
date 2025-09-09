"use strict";
const AccConfig_init = require("./init.js");
const AccConfig_callfunction = require("./callfunction.js");
class Plublic {
  constructor() {
  }
  login() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: "\u83B7\u53D6\u7528\u6237\u4FE1\u606F",
        success: async (res) => {
          console.log(res);
          let DB = await AccConfig_init.inIt();
          let db = DB.database();
          new Date().getTime();
          const request = await AccConfig_callfunction.runCloud("login");
          console.log(request);
          const openid = request.result.event.userInfo.openId;
          const staffInfo = await db.collection("staff").where({ openid }).get();
          console.log(staffInfo);
          if (staffInfo.data.length > 0) {
            console.log(staffInfo);
            const staff = staffInfo.data[0];
            wx.setStorageSync("staff", {
              avatarUrl: res.userInfo.avatarUrl,
              nickName: res.userInfo.nickName,
              gender: res.userInfo.gender,
              openid,
              group: staff.group,
              phone: staff.phone,
              name: staff.name
            });
            wx.switchTab({
              url: "/pages/index/index"
            });
          } else {
            wx.setClipboardData({
              data: openid,
              success: (res2) => {
                {
                  wx.hideToast();
                }
              }
            });
            setTimeout(() => {
              wx.showToast({
                title: "ID\u5DF2\u590D\u5236\uFF0C\u8054\u7CFB\u7BA1\u7406\u5458\u6DFB\u52A0\u6743\u9650",
                icon: "none",
                mask: true,
                success: function() {
                  setTimeout(() => {
                    wx.hideToast();
                  }, 2e3);
                }
              });
            }, 1e3);
          }
          resolve("success");
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  }
  toast(title, icon = "none") {
    wx.showToast({
      title,
      icon,
      mask: true,
      duration: 800
    });
  }
  image(count = 1, type = "image") {
    return new Promise((resolve, reject) => {
      wx.chooseMedia({
        count,
        mediaType: [type],
        sourceType: ["album"]
      }).then((res) => {
        resolve(res.tempFiles);
      }).catch((err) => {
        reject(err);
      });
    });
  }
  async cloud(route) {
    let imgion = route.lastIndexOf(".");
    let eximg = route.slice(imgion);
    let cloudpath = `${Date.now()}-${Math.floor(Math.random(0, 1) * 1e7)}${eximg}`;
    return new Promise((resolve, reject) => {
      wx.cloud.uploadFile({
        cloudPath: "media/" + cloudpath,
        filePath: route,
        success: async (res) => {
          const res_url = await wx.cloud.getTempFileURL({ fileList: [res.fileID] });
          resolve(res_url.fileList[0].tempFileURL);
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  }
  multi(uploads, key) {
    let storage = [];
    return new Promise((resolve, reject) => {
      uploads.forEach(async (item) => {
        let nm = await this.cloud(item.image);
        storage.push({ [key]: nm });
        if (storage.length == uploads.length) {
          resolve(storage);
        }
      });
    });
  }
  preview(image, arr) {
    wx.previewImage({
      current: image,
      urls: arr
    });
  }
}
exports.Plublic = Plublic;
