"use strict";
const common_vendor = require("../../common/vendor.js");
const common_print_printerjobs = require("../../common/print/printerjobs.js");
const common_print_printerutil = require("../../common/print/printerutil.js");
const common_print_util = require("../../common/print/util.js");
const common_print_weapp_qrcode_esm = require("../../common/print/weapp.qrcode.esm.js");
const AccConfig_init = require("../../Acc-config/init.js");
const AccConfig_orde_number = require("../../Acc-config/orde_number.js");
const AccConfig_media = require("../../Acc-config/media.js");
require("../../common/print/commands.js");
const _sfc_main = {
  __name: "print",
  setup(__props) {
    const data = common_vendor.reactive({
      isOpenBle: false,
      devicesList: [],
      serviceList: [],
      deviceId: "",
      name: "",
      index: 0,
      lastDevice: "",
      connected: false,
      discoveryStarted: false,
      canWrite: false,
      _deviceId: "",
      _serviceId: "",
      _characteristicIdWrite: "",
      _characteristicIdNotify: "",
      qrcodeWidth: 240,
      qrcodeHeight: 240,
      print_template: "\u81EA\u5B9A\u4E49",
      templateList: ["\u6253\u5370\u9500\u552E\u5355", "\u6253\u5370\u9001\u8D27\u5355", "\u81EA\u5B9A\u4E49"],
      template_index: 0,
      commandsList: [],
      commands_name_list: [],
      current_commands_name: "\u9009\u62E9\u5DF2\u4FDD\u5B58\u6A21\u7248",
      commands_index: 0,
      classname: "",
      showRotate: false,
      lastFound: 0,
      noUpdate: 0,
      logo: "",
      paperWidth: 384,
      maxWidth: 384,
      maxHeight: 384,
      imageWidth: 384,
      imageHeight: 1,
      threshold: 230,
      printStatus: "\u7ACB\u5373\u6253\u5370",
      isOpenBleCharacValChg: false,
      SO_data: {},
      multi_text_value: "1",
      print_logo: true,
      isDataReady: false,
      print_qr: true,
      qrcode_image: "",
      qrcode_text: "",
      current_canvasId: "",
      canvas_arr: [],
      custom_print: [],
      current_command: "",
      commands_name: "",
      commands: [
        "\u5927\u5B57\u53F7",
        "\u5C0F\u5B57\u53F7",
        "\u5DE6\u5BF9\u9F50",
        "\u53F3\u5BF9\u9F50",
        "\u5C45\u4E2D\u5BF9\u9F50",
        "\u4E00\u6BB5\u6587\u672C",
        "\u591A\u6BB5\u6587\u672C",
        "\u5355\u7EBF",
        "\u53CC\u7EBF",
        "\u7A7A\u884C",
        "\u56DE\u8F66",
        "\u56FE\u7247",
        "\u4E8C\u7EF4\u7801"
      ]
    });
    const {
      isOpenBle,
      devicesList,
      serviceList,
      deviceId,
      name,
      lastDevice,
      showRotate,
      connected,
      discoveryStarted,
      canWrite,
      qrcodeWidth,
      qrcodeHeight,
      print_template,
      multi_text_value,
      templateList,
      template_index,
      commands_name_list,
      current_commands_name,
      _deviceId,
      _serviceId,
      _characteristicIdWrite,
      _characteristicIdNotify,
      classname,
      imageWidth,
      imageHeight,
      threshold,
      printStatus,
      print_logo,
      isDataReady,
      print_qr,
      qrcode_text,
      logo,
      SO_data,
      canvas_arr,
      current_canvasId,
      custom_print,
      commands,
      commands_name,
      current_command
    } = common_vendor.toRefs(data);
    const scanTime = 500;
    const noUpdateMax = 10;
    common_vendor.onUnload(() => {
    });
    common_vendor.onShow(async (event) => {
      data.logo = wx.getStorageSync("logo");
      data.qrcode_text = wx.getStorageSync("qrcode");
      if (data.logo == "" || data.qrcode_text == "") {
        let DB = await AccConfig_init.inIt();
        const res = await DB.database().collection("store").get();
        if (res.data.length > 0 && res.data[0].qrcode != null) {
          wx.downloadFile({
            url: res.data[0].qrcode,
            success(res2) {
              if (res2.statusCode === 200) {
                wx.setStorageSync("logo", res2.tempFilePath);
                data.qrcode_image = res2.tempFilePath;
              }
            }
          });
        }
        if (res.data.length > 0 && res.data[0].logo != null) {
          wx.downloadFile({
            url: res.data[0].logo,
            success(res2) {
              if (res2.statusCode === 200) {
                wx.setStorageSync("logo", res2.tempFilePath);
                data.logo = res2.tempFilePath;
              }
            }
          });
        }
      }
      console.log(data.logo);
      initConnect();
    });
    common_vendor.onLoad(async (event) => {
      console.log(event);
      let DB3 = await AccConfig_init.inIt();
      const res3 = await DB3.database().collection("print_commands").get();
      data.commandsList = res3.data;
      data.commands_name_list = data.commandsList.map((item) => {
        return item.name;
      });
      console.log(data.commands_name_list);
      if (event.print_value != void 0) {
        let res = JSON.parse(event.print_value);
        console.log(res);
        data.index = res.index;
        data.print_template = res.print_template;
        switch (data.print_template) {
          case "\u6253\u5370\u9500\u552E\u5355":
            let DB1 = await AccConfig_init.inIt();
            let res1 = await DB1.database().collection("order_data").where({ _id: res.order_id }).get();
            data.SO_data = res1.data[0];
            data.isDataReady = true;
            console.log(data.SO_data);
            break;
          case "\u6253\u5370\u9001\u8D27\u5355":
            let DB2 = await AccConfig_init.inIt();
            let res2 = await DB2.database().collection("order_data").where({ _id: res.order_id }).get();
            data.SO_data = res2.data[0];
            data.isDataReady = true;
            console.log(data.SO_data);
            break;
        }
      }
    });
    function connectBlue(event) {
      var status = event.detail.value;
      if (status == true) {
        initConnect();
      } else {
        closeBluetoothAdapter();
        closeBLEConnection();
        closeBleCharacValchg();
      }
    }
    function initConnect() {
      if (!common_vendor.index.openBluetoothAdapter) {
        common_vendor.index.showModal({
          title: "\u63D0\u793A",
          content: "\u5F53\u524D\u5FAE\u4FE1\u7248\u672C\u8FC7\u4F4E\uFF0C\u65E0\u6CD5\u4F7F\u7528\u8BE5\u529F\u80FD\uFF0C\u8BF7\u5347\u7EA7\u5230\u6700\u65B0\u5FAE\u4FE1\u7248\u672C\u540E\u91CD\u8BD5\u3002"
        });
        return;
      }
      common_vendor.index.openBluetoothAdapter({
        success: (res) => {
          data.isOpenBle = true;
          console.log("openBluetoothAdapter success", res);
          searchBlue();
          let obj = wx.getStorageSync("LAST_CONNECTED_DEVICE");
          if (obj.deviceId != "" && obj.deviceId != void 0) {
            createBLEConnection(obj);
          }
        },
        fail: (res) => {
          if (res.errMsg = "openBluetoothAdapter:fail already opened") {
            data.isOpenBle = true;
            console.log(data.discoveryStarted);
            searchBlue();
            let obj = wx.getStorageSync("LAST_CONNECTED_DEVICE");
            if (obj.deviceId != "" && obj.deviceId != void 0) {
              createBLEConnection(obj);
            }
          } else {
            console.log("openBluetoothAdapter fail", res);
          }
          if (res.errCode === 10001) {
            common_vendor.index.showModal({
              title: "\u9519\u8BEF",
              content: "\u672A\u627E\u5230\u84DD\u7259\u8BBE\u5907, \u8BF7\u6253\u5F00\u84DD\u7259\u540E\u91CD\u8BD5\u3002",
              showCancel: false
            });
            common_vendor.index.onBluetoothAdapterdataChange((res2) => {
              console.log("onBluetoothAdapterdataChange", res2);
              if (res2.available) {
                data.isOpenBle = true;
                common_vendor.index.onBluetoothAdapterdataChange(() => {
                });
                searchBlue();
                let obj = wx.getStorageSync("LAST_CONNECTED_DEVICE");
                if (obj.deviceId != "" && obj.deviceId != void 0) {
                  createBLEConnection(obj);
                }
              }
            });
          }
        }
      });
      common_vendor.index.onBLEConnectionStateChange((res) => {
        console.log(res);
        data.connected = res.connected;
      });
    }
    function startRotate() {
      data.classname = "";
      let timeout1 = setTimeout(() => {
        clearTimeout(timeout1);
        data.classname = "rotate";
      }, 0);
    }
    function stopRotate() {
      data.showRotate = false;
    }
    function startBluetoothDevicesDiscovery() {
      if (data.discoveryStarted) {
        return;
      }
      common_vendor.index.startBluetoothDevicesDiscovery({
        success: (res) => {
          data.discoveryStarted = true;
          console.log(res);
          getBluetoothDevices();
        },
        fail: (res) => {
          console.log("startBluetoothDevicesDiscovery fail", res);
        }
      });
    }
    var timerScan;
    function getBluetoothDevices() {
      clearInterval(timerScan);
      timerScan = setInterval(() => {
        startRotate();
        wx.getBluetoothDevices({
          success: (res) => {
            data.devicesList = res.devices.filter((item) => {
              return item.name.indexOf("\u672A\u77E5") < 0;
            });
            if (data.devicesList.length <= data.lastFound) {
              data.noUpdate++;
              if (data.noUpdate == noUpdateMax) {
                stopBluetoothDevicesDiscovery();
                data.noUpdate = 0;
                data.lastFound = 0;
                clearInterval(timerScan);
              }
            } else {
              data.noUpdate = 0;
              data.lastFound = data.devicesList.length;
            }
            setTimeout(() => {
            });
          }
        });
        setTimeout(() => {
        });
      }, scanTime);
    }
    function stopBluetoothDevicesDiscovery() {
      if (!data.discoveryStarted) {
        return;
      }
      common_vendor.index.stopBluetoothDevicesDiscovery({
        complete: () => {
          console.log("complete\uFF0CstopBluetoothDevicesDiscovery");
          data.discoveryStarted = false;
        }
      });
    }
    function createBLEConnection(item) {
      if (data.deviceId != "" && data.deviceId != item.deviceId) {
        wx.showModal({
          content: "\u786E\u5B9A\u8981\u5207\u6362\u5417\uFF1F",
          success: function(sm) {
            if (sm.confirm) {
              closeBLEConnection();
              setTimeout(() => {
                blueConnect(item);
              }, 200);
            } else if (sm.cancel) {
              return;
            }
          }
        });
      } else {
        blueConnect(item);
      }
    }
    function blueConnect(item) {
      common_vendor.index.createBLEConnection({
        deviceId: item.deviceId,
        success: () => {
          console.log("createBLEConnection success");
          data.name = item.name;
          data.connected = true;
          data.deviceId = item.deviceId;
          getBLEDeviceServices(item.deviceId, "");
        },
        complete() {
        },
        fail: (res) => {
          if (res.errMsg == "createBLEConnection:fail:already connect") {
            data.connected = true;
            data.canWrite = true;
            let obj = wx.getStorageSync("LAST_CONNECTED_DEVICE");
            data._characteristicIdWrite = obj.charId;
            data._deviceId = obj.deviceId;
            data._serviceId = obj.serviceId;
            data.name = obj.name;
          } else {
            console.log("createBLEConnection fail", res);
          }
        }
      });
    }
    function closeBLEConnection() {
      common_vendor.index.closeBLEConnection({
        deviceId: data.deviceId
      });
      data.name = "";
      data.connected = false;
      data.canWrite = false;
      data.deviceId = "";
      data._deviceId = "";
      data._serviceId = "";
      data._characteristicIdWrite = "";
    }
    function getBLEDeviceServices(deviceId2, lastService) {
      common_vendor.index.getBLEDeviceServices({
        deviceId: deviceId2,
        success: (res) => {
          console.log("getBLEDeviceServices", res);
          const primaryServices = res.services.filter((item) => item.isPrimary && item.uuid != lastService);
          var randomService = primaryServices[Math.floor(Math.random() * primaryServices.length)].uuid;
          getBLEDeviceCharacteristics(deviceId2, randomService);
        }
      });
    }
    function getBLEDeviceCharacteristics(deviceId2, serviceId) {
      common_vendor.index.getBLEDeviceCharacteristics({
        deviceId: deviceId2,
        serviceId,
        success: (res) => {
          console.log("getBLEDeviceCharacteristics success", res.characteristics);
          const characteristicsWrite = res.characteristics.filter((item) => item.properties.write && item.properties.notify);
          if (characteristicsWrite.length > 0) {
            data._characteristicIdWrite = characteristicsWrite[Math.floor(Math.random() * characteristicsWrite.length)].uuid;
            data.canWrite = true;
            data._deviceId = deviceId2;
            data._serviceId = serviceId;
            common_vendor.index.setStorageSync("LAST_CONNECTED_DEVICE", { name: data.name, deviceId: deviceId2, serviceId, charId: data._characteristicIdWrite });
          } else {
            getBLEDeviceServices(deviceId2, serviceId);
          }
          setTimeout(() => {
            wx.notifyBLECharacteristicValueChange({
              characteristicId: data._characteristicIdWrite,
              deviceId: data._deviceId,
              serviceId: data._serviceId,
              state: true,
              success: function(res2) {
                data.isOpenBleCharacValChg = true;
                wx.onBLECharacteristicValueChange(function(res3) {
                  console.log("\u7279\u5F81\u503C\u53D8\u5316", res3);
                });
              },
              fail: function(res2) {
                console.log("notify\u5F00\u542F\u5931\u8D25", res2);
              }
            });
          }, 1e3);
        },
        fail(res) {
          console.error("getBLEDeviceCharacteristics", res);
        }
      });
    }
    function closeBluetoothAdapter() {
      if (!data.isOpenBle) {
        return;
      }
      common_vendor.index.closeBluetoothAdapter();
      data.discoveryStarted = false;
      data.isOpenBle = false;
    }
    function closeBleCharacValchg() {
      if (data.isOpenBleCharacValChg) {
        wx.offBLECharacteristicValueChange();
        data.isOpenBleCharacValChg = false;
      }
    }
    function searchBlue() {
      stopBluetoothDevicesDiscovery();
      data.devicesList = [];
      startBluetoothDevicesDiscovery();
    }
    async function selectTemplate(e) {
      console.log(e.detail.value);
      data.canvas_arr = [];
      data.print_template = data.templateList[e.detail.value];
      if (data.print_template == "\u81EA\u5B9A\u4E49") {
        let DB = await AccConfig_init.inIt();
        const res = await DB.database().collection("print_commands").get();
        data.commandsList = res.data;
        data.commands_name_list = data.commandsList.map((item) => {
          return item.name;
        });
        console.log(data.commands_name_list);
      }
      data.SO_data = {};
      data.isDataReady = false;
      console.log(data.print_template);
    }
    var app = getApp();
    function redoData() {
      console.log(data.print_template);
      switch (data.print_template) {
        case "\u6253\u5370\u9500\u552E\u5355":
          app.globalData.index = 0;
          console.log(app.globalData.index);
          wx.switchTab({
            url: "/pages/order/order"
          });
          break;
        case "\u6253\u5370\u9001\u8D27\u5355":
          app.globalData.index = 1;
          console.log(app.globalData.index);
          wx.switchTab({
            url: "/pages/order/order"
          });
          break;
      }
    }
    function showLogo(e) {
      console.log(e.detail.value);
      data.print_logo = e.detail.value;
    }
    function showQrcode(e) {
      console.log(e.detail.value);
      data.print_qr = e.detail.value;
    }
    function getImage(src) {
      return new Promise((resolve, reject) => {
        data.current_canvasId = AccConfig_orde_number.coDe();
        console.log(data.current_canvasId);
        const ctx = wx.createCanvasContext(data.current_canvasId);
        wx.getSystemInfo({
          success: (res) => {
            data.maxWidth = Math.min(data.maxWidth, res.windowWidth);
          }
        });
        wx.getImageInfo({
          src,
          success: (res) => {
            data.imageWidth = res.width < data.maxWidth ? res.width : data.maxWidth;
            const mw = data.imageWidth % 8;
            data.imageWidth = mw === 0 ? data.imageWidth : data.imageWidth - mw;
            data.imageHeight = Math.floor(res.height * data.imageWidth / res.width);
            data.canvas_arr.push({ value: src, canvasId: data.current_canvasId, height: data.imageHeight, width: data.imageWidth });
            setTimeout(() => {
              ctx.fillStyle = "rgba(255,255,255,1)";
              ctx.clearRect(0, 0, data.imageWidth, data.imageHeight);
              ctx.fillRect(0, 0, data.imageWidth, data.imageHeight);
              ctx.drawImage(src, 0, 0, data.imageWidth, data.imageHeight);
              ctx.draw();
            }, 0);
          },
          fail: (res) => {
            console.log("get info fail", res);
          }
        });
        setTimeout(() => {
          wx.canvasGetImageData({
            canvasId: data.current_canvasId,
            x: 0,
            y: 0,
            width: data.imageWidth,
            height: data.imageHeight,
            success(res) {
              console.log(res);
              resolve(common_print_util.util.zip_image(res, data.threshold));
            }
          });
        }, 1e3);
      });
    }
    function get_Qrcode(text) {
      return new Promise((resolve, reject) => {
        data.current_canvasId = AccConfig_orde_number.coDe();
        const ctx = common_vendor.index.createCanvasContext(data.current_canvasId);
        data.canvas_arr.push({ value: text, canvasId: data.current_canvasId, height: data.qrcodeHeight, width: data.qrcodeWidth });
        ctx.clearRect(0, 0, data.qrcodeWidth, data.qrcodeHeight);
        common_print_weapp_qrcode_esm.drawQrcode({
          canvasId: data.current_canvasId,
          text,
          width: data.qrcodeWidth,
          height: data.qrcodeHeight,
          callback(e) {
            setTimeout(() => {
              common_vendor.index.canvasGetImageData({
                canvasId: data.current_canvasId,
                x: 0,
                y: 0,
                width: data.qrcodeWidth,
                height: data.qrcodeHeight,
                success(res) {
                  console.log(res);
                  resolve(common_print_util.util.zip_image(res, data.threshold));
                }
              });
            }, 1e3);
          }
        });
      });
    }
    function pickUpOnce() {
      data.printStatus = "\u6B63\u5728\u6253\u5370";
      switch (data.print_template) {
        case "\u6253\u5370\u9500\u552E\u5355":
          salesOrder();
          break;
        case "\u6253\u5370\u9001\u8D27\u5355":
          shipOrder();
          break;
        case "\u81EA\u5B9A\u4E49":
          let err = 0;
          data.custom_print.forEach((item) => {
            if (item.command == "") {
              new AccConfig_media.Feedback("\u547D\u4EE4\u884C\u4E0D\u80FD\u4E3A\u7A7A").toast();
              ++err;
            }
          });
          if (err == 0) {
            customToPrint();
          }
          break;
      }
    }
    function customPrint(e) {
      console.log(e.detail.value);
      let command = data.commands[e.detail.value];
      switch (command) {
        case "\u5C0F\u5B57\u53F7":
          data.custom_print.push({ name: "\u5C0F\u5B57\u53F7" });
          break;
        case "\u5927\u5B57\u53F7":
          data.custom_print.push({ name: "\u5927\u5B57\u53F7" });
          break;
        case "\u5DE6\u5BF9\u9F50":
          data.custom_print.push({ name: "\u5DE6\u5BF9\u9F50" });
          break;
        case "\u53F3\u5BF9\u9F50":
          data.custom_print.push({ name: "\u53F3\u5BF9\u9F50" });
          break;
        case "\u5C45\u4E2D\u5BF9\u9F50":
          data.custom_print.push({ name: "\u5C45\u4E2D\u5BF9\u9F50" });
          break;
        case "\u5355\u7EBF":
          data.custom_print.push({ name: "\u5355\u7EBF" });
          break;
        case "\u53CC\u7EBF":
          data.custom_print.push({ name: "\u53CC\u7EBF" });
          break;
        case "\u7A7A\u884C":
          data.custom_print.push({ name: "\u7A7A\u884C" });
          break;
        case "\u56DE\u8F66":
          data.custom_print.push({ name: "\u56DE\u8F66" });
          break;
        case "\u4E00\u6BB5\u6587\u672C":
          data.custom_print.push({ name: "\u4E00\u6BB5\u6587\u672C" });
          break;
        case "\u591A\u6BB5\u6587\u672C":
          data.custom_print.push({ name: "\u591A\u6BB5\u6587\u672C" });
          break;
        case "\u56FE\u7247":
          data.custom_print.push({ name: "\u56FE\u7247" });
          break;
        case "\u4E8C\u7EF4\u7801":
          data.custom_print.push({ name: "\u4E8C\u7EF4\u7801" });
          break;
      }
      console.log(data.custom_print);
    }
    function textInput(event) {
      console.log(event);
      let index = event.target.id;
      let text = event.target.value;
      data.custom_print[index].value = text;
    }
    function nameInput(event) {
      console.log(event);
      data.commands_name = event.detail.value;
    }
    async function saveConfirm() {
      if (data.commands_name_list.indexOf(data.commands_name) == -1) {
        let DB = await AccConfig_init.inIt();
        let obj = { name: data.commands_name, commands: data.custom_print };
        await DB.database().collection("print_commands").add({ data: obj });
        new AccConfig_media.Feedback("\u4FDD\u5B58\u6210\u529F").toast();
        data.commandsList.push(obj);
        console.log(data.commandsList);
        data.commands_name_list.push(data.commands_name);
        console.log(data.commands_name_list);
      } else {
        new AccConfig_media.Feedback("\u540D\u5B57\u5DF2\u5B58\u5728").toast();
      }
    }
    async function getCommands() {
    }
    function loadCommands(e) {
      console.log(e.detail.value);
      data.custom_print = data.commandsList[e.detail.value].commands;
      data.current_commands_name = data.commandsList[e.detail.value].name;
    }
    async function removeCommands() {
      if (data.current_commands_name != "\u9009\u62E9\u5DF2\u4FDD\u5B58\u6A21\u7248") {
        console.log(data.current_commands_name);
        let cur_commands_index = data.commands_name_list.indexOf(data.current_commands_name);
        console.log(cur_commands_index);
        wx.showModal({
          content: "\u786E\u5B9A\u8981\u5220\u9664\u5417\uFF1F",
          success: async function(sm) {
            if (sm.confirm) {
              let DB = await AccConfig_init.inIt();
              const res = await DB.database().collection("print_commands").where({ name: data.current_commands_name }).remove();
              console.log(res);
              data.commandsList.splice(cur_commands_index, 1);
              data.commands_name_list.splice(cur_commands_index, 1);
              data.current_commands_name = "\u9009\u62E9\u5DF2\u4FDD\u5B58\u6A21\u677F";
              console.log(data.commandsList);
              console.log(data.commands_name_list);
              console.log(data.current_commands_name);
            } else if (sm.cancel) {
              console.log("\u7528\u6237\u70B9\u51FB\u53D6\u6D88");
            }
          }
        });
      } else {
        new AccConfig_media.Feedback("\u5C1A\u672A\u9009\u62E9\u6A21\u7248").toast();
      }
    }
    function textConfirm(event) {
      console.log(event);
      let index = event.target.id;
      let text = event.target.value;
      if (data.custom_print[index].value == void 0) {
        data.custom_print[index].value = "'" + text + "'";
      } else {
        data.custom_print[index].value = data.custom_print[index].value + ",'" + text + "'";
      }
      data.multi_text_value = "";
    }
    async function upImage(index) {
      const local = await new AccConfig_media.Upload().image(9);
      console.log(local);
      data.custom_print[index].value = local[0].tempFilePath;
      console.log(data.custom_print[index].value);
      data.custom_print[index].image = await getImage(data.custom_print[index].value);
      data.custom_print[index].width = data.imageWidth;
      data.custom_print[index].height = data.imageHeight;
      data.custom_print[index].canvasId = data.current_canvasId;
    }
    function preView(image, index) {
      let arr = [];
      arr.push(data.custom_print[index].value);
      new AccConfig_media.Upload().preview(image, arr);
    }
    async function qrcodeInput(event) {
      console.log(event);
      let index = event.target.id;
      data.custom_print[index].value = event.target.value;
      data.custom_print[index].qrcode = await get_Qrcode(data.custom_print[index].value);
      data.custom_print[index].command = ".printQrcode(data.custom_print[index].qrcode)";
      data.custom_print[index].canvasId = data.current_canvasId;
      console.log(data.custom_print[index].command);
    }
    function removeCommand(index) {
      console.log(index);
      wx.showModal({
        content: "\u786E\u5B9A\u8981\u5220\u9664\u5417\uFF1F",
        success: async function(sm) {
          if (sm.confirm) {
            if (data.custom_print[index].canvasId != void 0) {
              let canvas_index = data.canvas_arr.findIndex((item) => {
                return item.canvasId == data.custom_print[index].canvasId;
              });
              data.canvas_arr.splice(canvas_index, 1);
            }
            data.custom_print.splice(index, 1);
          } else if (sm.cancel) {
            console.log("\u7528\u6237\u70B9\u51FB\u53D6\u6D88");
          }
        }
      });
    }
    async function customToPrint() {
      let printerJobs = new common_print_printerjobs.printerJobs();
      printerJobs.clear();
      data.custom_print.forEach(function(item, index) {
        if (item.name == "\u5DE6\u5BF9\u9F50") {
          printerJobs.setAlign("lt");
        }
        if (item.name == "\u53F3\u5BF9\u9F50") {
          printerJobs.setAlign("rt");
        }
        if (item.name == "\u5C45\u4E2D\u5BF9\u9F50") {
          printerJobs.setAlign("ct");
        }
        if (item.name == "\u5C0F\u5B57\u53F7") {
          printerJobs.setSize(1, 1);
        }
        if (item.name == "\u5927\u5B57\u53F7") {
          printerJobs.setSize(2, 2);
        }
        if (item.name == "\u5355\u7EBF") {
          printerJobs.print(common_print_printerutil.printerUtil.fillLine());
        }
        if (item.name == "\u53CC\u7EBF") {
          printerJobs.print(common_print_printerutil.printerUtil.doubleFillLine());
        }
        if (item.name == "\u7A7A\u884C") {
          printerJobs.lineFeed();
        }
        if (item.name == "\u56DE\u8F66") {
          printerJobs.println();
        }
        if (item.name == "\u4E00\u6BB5\u6587\u672C") {
          printerJobs.print(item.value);
        }
        if (item.name == "\u591A\u6BB5\u6587\u672C") {
          printerJobs.print(common_print_printerutil.printerUtil.inline(item.value));
        }
        if (item.name == "\u56FE\u7247") {
          printerJobs.printImg(item.image, item.width);
        }
        if (item.name == "\u4E8C\u7EF4\u7801") {
          printerJobs.printQrcode(item.qrcode);
        }
      });
      let buffer = printerJobs.buffer();
      console.log(buffer);
      printbuffs(buffer);
    }
    async function shipOrder() {
      let printerJobs = new common_print_printerjobs.printerJobs();
      printerJobs.clear();
      if (data.print_logo) {
        let logo_res = await getImage(data.logo);
        console.log(logo_res);
        printerJobs.printImg(logo_res, data.imageWidth);
      }
      printerJobs.setAlign("ct").setSize(2, 2).print(data.SO_data.address[0].type).setSize(1, 1).print(common_print_printerutil.printerUtil.doubleFillLine()).setAlign("LT").setSize(2, 2).print(data.SO_data.address[0].district).print(data.SO_data.address[0].address).print(data.SO_data.address[0].name).print(data.SO_data.address[0].mobile).setSize(1, 1).print(common_print_printerutil.printerUtil.fillLine()).print(common_print_printerutil.printerUtil.inline("\u8BA2\u5355\u7F16\u53F7:", data.SO_data.order_no)).print(common_print_printerutil.printerUtil.inline("\u4E0B\u5355\u65F6\u95F4:", data.SO_data.order_time)).print(common_print_printerutil.printerUtil.fillLine()).print(common_print_printerutil.printerUtil.inline("\u5546\u54C1", "\u6570\u91CF")).print(common_print_printerutil.printerUtil.fillLine());
      var total_amount = 0;
      data.SO_data.ship[data.index].goodslist.forEach((item) => {
        printerJobs.print(common_print_printerutil.printerUtil.inline(item.goods_title, `${item.ship_amount}`));
        total_amount = total_amount + item.ship_amount;
        if (item.specs.length > 0) {
          printerJobs.print(`  (${item.specs.map((item2) => {
            return item2.att_val;
          }).join(",")})`);
        }
      });
      printerJobs.setSize(2, 2).setAlign("ct").print(`\u53D1\u8D27\u603B\u6570: ${total_amount}`).setAlign("lt").setSize(1, 1).print(common_print_printerutil.printerUtil.fillLine()).print("\u5907\u6CE8:").print(data.SO_data.comments).print(common_print_printerutil.printerUtil.doubleFillLine());
      if (data.print_qr) {
        let qrcode_res = await getImage(data.qrcode_image);
        console.log(qrcode_res);
        printerJobs.printImg(qrcode_res, data.imageWidth);
      }
      printerJobs.lineFeed();
      console.log(printerJobs);
      let buffer = printerJobs.buffer();
      printbuffs(buffer);
      data.canvas_arr = [];
    }
    async function salesOrder() {
      let printerJobs = new common_print_printerjobs.printerJobs();
      printerJobs.clear();
      if (data.print_logo) {
        let logo_res = await getImage(data.logo);
        console.log(logo_res);
        printerJobs.printImg(logo_res, data.imageWidth);
      }
      printerJobs.setAlign("ct").setSize(2, 2).print(data.SO_data.address[0].type).setSize(1, 1).print(common_print_printerutil.printerUtil.doubleFillLine()).setAlign("LT").setSize(2, 2).print(data.SO_data.address[0].district).print(data.SO_data.address[0].address).print(data.SO_data.address[0].name).print(data.SO_data.address[0].mobile).setSize(1, 1).print(common_print_printerutil.printerUtil.fillLine()).print(common_print_printerutil.printerUtil.inline("\u8BA2\u5355\u7F16\u53F7:", data.SO_data.order_no)).print(common_print_printerutil.printerUtil.inline("\u4E0B\u5355\u65F6\u95F4:", data.SO_data.order_time)).print(common_print_printerutil.printerUtil.fillLine()).print(common_print_printerutil.printerUtil.inline("\u5546\u54C1", "\u6570\u91CF")).print(common_print_printerutil.printerUtil.fillLine());
      var total_amount = 0;
      data.SO_data.list.forEach((item) => {
        let ship_amount_remaind = item.buy_amount - item.ship_amount;
        if (ship_amount_remaind > 0) {
          printerJobs.print(common_print_printerutil.printerUtil.inline(item.goods_title, `${ship_amount_remaind}`));
          if (item.specs.length > 0) {
            printerJobs.print(`  (${item.specs.map((item2) => {
              return item2.att_val;
            }).join(",")})`);
          }
        }
        total_amount = total_amount + ship_amount_remaind;
      });
      printerJobs.setSize(2, 2).setAlign("ct").print(`\u5546\u54C1\u603B\u6570: ${total_amount}`).setAlign("lt").setSize(1, 1).print(common_print_printerutil.printerUtil.fillLine()).print("\u5907\u6CE8:").print(data.SO_data.comments).print(common_print_printerutil.printerUtil.doubleFillLine());
      if (data.print_qr) {
        let qrcode_res = await getImage(data.qrcode_image);
        console.log(qrcode_res);
        printerJobs.printImg(qrcode_res, data.imageWidth);
      }
      printerJobs.lineFeed();
      console.log(printerJobs);
      let buffer = printerJobs.buffer();
      console.log(buffer);
      printbuffs(buffer);
      data.canvas_arr = [];
    }
    function printbuffs(buffer) {
      const maxChunk = 20;
      const delay = 20;
      for (let i = 0, j = 0, length = buffer.byteLength; i < length; i += maxChunk, j++) {
        let subPackage = buffer.slice(i, i + maxChunk <= length ? i + maxChunk : length);
        setTimeout(printbuff, j * delay, subPackage);
      }
      data.printStatus = "\u7ACB\u5373\u6253\u5370";
    }
    function printbuff(buffer) {
      return new Promise((resolve, reject) => {
        common_vendor.index.writeBLECharacteristicValue({
          deviceId: data._deviceId,
          serviceId: data._serviceId,
          characteristicId: data._characteristicIdWrite,
          value: buffer,
          success(res) {
            console.log("message\u53D1\u9001\u6210\u529F", JSON.stringify(res));
            resolve(res);
          },
          fail(err) {
            console.log("message\u53D1\u9001\u5931\u8D25", JSON.stringify(err));
            reject(err);
          }
        });
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(connectBlue),
        b: common_vendor.unref(isOpenBle)
      }, common_vendor.unref(isOpenBle) ? common_vendor.e({
        c: common_vendor.unref(canWrite)
      }, common_vendor.unref(canWrite) ? {
        d: common_vendor.t(common_vendor.unref(name)),
        e: common_vendor.o(closeBLEConnection)
      } : {}, {
        f: common_vendor.n(common_vendor.unref(classname)),
        g: common_vendor.o(searchBlue),
        h: common_vendor.o(stopRotate),
        i: common_vendor.unref(devicesList).length > 0
      }, common_vendor.unref(devicesList).length > 0 ? {
        j: common_vendor.f(common_vendor.unref(devicesList), (item, index, i0) => {
          return {
            a: common_vendor.t(item.name),
            b: common_vendor.o(($event) => createBLEConnection(item), index),
            c: index
          };
        })
      } : {}, {
        k: common_vendor.t(common_vendor.unref(print_template)),
        l: common_vendor.o(selectTemplate),
        m: common_vendor.unref(templateList),
        n: common_vendor.unref(print_template) != "\u81EA\u5B9A\u4E49"
      }, common_vendor.unref(print_template) != "\u81EA\u5B9A\u4E49" ? common_vendor.e({
        o: common_vendor.unref(isDataReady)
      }, common_vendor.unref(isDataReady) ? {
        p: common_vendor.t(common_vendor.unref(SO_data).order_no)
      } : {}, {
        q: common_vendor.o(redoData),
        r: common_vendor.o(showLogo),
        s: common_vendor.unref(qrcode_text),
        t: common_vendor.o(($event) => common_vendor.isRef(qrcode_text) ? qrcode_text.value = $event.detail.value : null),
        v: common_vendor.o(showQrcode)
      }) : {}, {
        w: common_vendor.unref(print_template) == "\u81EA\u5B9A\u4E49"
      }, common_vendor.unref(print_template) == "\u81EA\u5B9A\u4E49" ? {
        x: common_vendor.f(common_vendor.unref(custom_print), (item, index, i0) => {
          return common_vendor.e({
            a: common_vendor.t(item.name),
            b: common_vendor.o(($event) => removeCommand(index), index),
            c: item.name == "\u4E00\u6BB5\u6587\u672C"
          }, item.name == "\u4E00\u6BB5\u6587\u672C" ? {
            d: common_vendor.o(textInput, index)
          } : {}, {
            e: item.name == "\u591A\u6BB5\u6587\u672C"
          }, item.name == "\u591A\u6BB5\u6587\u672C" ? {
            f: common_vendor.t(item.value),
            g: common_vendor.o((...args) => _ctx.multiText && _ctx.multiText(...args), index),
            h: common_vendor.o(textConfirm, index),
            i: common_vendor.unref(multi_text_value)
          } : {}, {
            j: item.name == "\u56FE\u7247"
          }, item.name == "\u56FE\u7247" ? common_vendor.e({
            k: item.value !== void 0
          }, item.value !== void 0 ? {
            l: common_vendor.o(($event) => preView(item.value, index), index),
            m: item.value
          } : {
            n: common_vendor.o(($event) => upImage(index), index)
          }) : {}, {
            o: item.name == "\u4E8C\u7EF4\u7801"
          }, item.name == "\u4E8C\u7EF4\u7801" ? {
            p: common_vendor.t(item.value),
            q: common_vendor.o(qrcodeInput, index)
          } : {}, {
            r: index
          });
        }),
        y: common_vendor.o(customPrint),
        z: common_vendor.unref(commands),
        A: common_vendor.o(saveConfirm),
        B: common_vendor.o(nameInput),
        C: common_vendor.o(removeCommands),
        D: common_vendor.t(common_vendor.unref(current_commands_name)),
        E: common_vendor.o(getCommands),
        F: common_vendor.o(loadCommands),
        G: common_vendor.unref(commands_name_list)
      } : {}) : {}, {
        H: common_vendor.f(common_vendor.unref(canvas_arr), (item, index, i0) => {
          return {
            a: item.canvasId,
            b: item.height + "px",
            c: item.width + "px",
            d: index
          };
        }),
        I: common_vendor.t(common_vendor.unref(printStatus)),
        J: common_vendor.o(pickUpOnce)
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__file", "/Users/lianjiajie/Documents/privatebutler/code/privatebutler-admin/pages/print/print.vue"]]);
wx.createPage(MiniProgramPage);
