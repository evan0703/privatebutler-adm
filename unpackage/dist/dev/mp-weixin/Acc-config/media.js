"use strict";
const AccConfig_init = require("./init.js");
class Feedback {
  constructor(title, icon = "error") {
    this.title = title;
    this.icon = icon;
  }
  toast() {
    wx.showToast({
      title: this.title,
      icon: this.icon,
      mask: true,
      duration: 800
    });
  }
}
class Upload {
  constructor() {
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
    let DB = await AccConfig_init.inIt();
    return new Promise((resolve, reject) => {
      DB.uploadFile({
        cloudPath: "media/" + cloudpath,
        filePath: route,
        success: async (res) => {
          DB.getTempFileURL({
            fileList: [res.fileID],
            success: (res1) => {
              resolve(res1.fileList[0].tempFileURL);
            },
            fail: (err1) => {
              console.log(err1);
            }
          });
        },
        fail: (err) => {
          console.log(err);
          reject(err);
        }
      });
    });
  }
  async uploadDIY(filePaths, storage, successUp, failUp, i, key) {
    return new Promise(async (resolve, reject) => {
      let route = filePaths[i].image;
      console.log(route);
      let imgion = route.lastIndexOf(".");
      let eximg = route.slice(imgion);
      let cloudpath = `${Date.now()}-${Math.floor(Math.random(0, 1) * 1e7)}${eximg}`;
      let DB = await AccConfig_init.inIt();
      DB.uploadFile({
        cloudPath: "media/" + cloudpath,
        filePath: route,
        success: (res) => {
          console.log(res);
          DB.getTempFileURL({
            fileList: [res.fileID],
            success: (res1) => {
              successUp++;
              console.log(res1);
              let nm = res1.fileList[0].tempFileURL;
              storage.push({ [key]: nm });
            },
            fail: (res2) => {
              console.log(res2);
              failUp++;
            },
            complete: () => {
              i++;
              console.log(i);
              if (i == filePaths.length) {
                console.log(storage);
                resolve(storage);
                console.log("\u7ED3\u675F\u4E0A\u4F20");
              } else {
                console.log("\u9012\u5F52");
                console.log(filePaths);
                console.log(storage);
                console.log(successUp);
                console.log(failUp);
                console.log(i);
                resolve(this.uploadDIY(filePaths, storage, successUp, failUp, i, key));
              }
            }
          });
        },
        fail: (res) => {
          console.log(res);
        },
        complete: () => {
        }
      });
    });
  }
  multi(uploads, key) {
    let storage = [];
    return new Promise((resolve, reject) => {
      uploads.forEach(async (item, index) => {
        let nm = await this.cloud(item.image, index);
        storage.push({ [key]: nm, ["index"]: index });
        if (storage.length == uploads.length) {
          storage.sort(function(a, b) {
            return a.index - b.index;
          });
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
exports.Feedback = Feedback;
exports.Upload = Upload;
