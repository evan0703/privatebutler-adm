<template>
	<!-- 
	1.手机蓝牙打开
	2.微信也许访问蓝牙和位置信息
	3.重启蓝牙设备
	4.不行的时候,删掉手机中蓝牙,重新链接 
	-->
	<view class="content">
		<view class="out-view" >
			<text class="title-text">开启蓝牙</text>
			<switch style="zoom: 0.8;" color="yellowgreen" checked="isOpenBle" @change="connectBlue"></switch>
		</view>
		
		<view v-if="isOpenBle">
			<view>
				<view v-if="canWrite" class="out-view">
					<text class="title-text">已连设备</text>
					<text>{{name}}</text>
					<text @click="closeBLEConnection" style="background-color: orangered;padding: 10rpx 20rpx;color: #fff; border-radius: 20rpx;">断开连接</text>
				</view>
				<view v-else style="margin: 20rpx 20rpx; padding: 20rpx 20rpx;">
					<text style="color: #b2b2b2; ">暂未连接设备</text>
				</view>
			</view>
			
			<view style="margin: 20rpx 20rpx;padding: 10rpx 0; background-color: #efefef;border-radius: 20rpx;">
				<view style="display: flex;justify-content: space-between;align-items: center;padding: 20rpx 20rpx;">
					<text class="title-text">可连设备</text>
					<image  :class=classname @click="searchBlue" @animationend="stopRotate" src="../../static/detail/refresh.svg" style="height: 32rpx;padding: 10rpx 10rpx; background-color: #dfdfdf;border-radius: 50%;" mode="heightFix"></image>
				</view>
				<scroll-view scroll-y="true" show-scrollbar="true" v-if="devicesList.length>0" style="min-height: 0rpx;max-height: 400rpx;">
					<view @click="createBLEConnection(item)" v-for="(item,index) in devicesList" :key="index" style="padding: 20rpx 20rpx;">
						<text style="color: #999999;">{{item.name}}</text>
					</view>
				</scroll-view>
				<text v-else style="color: #b2b2b2;padding: 20rpx 20rpx;" >暂无可连接设备</text>
			</view>
			
			<view class="out-view">
				<text class="title-text">打印模板</text>
				<picker  @change="selectTemplate" value="template_index" mode="selector" :range="templateList">
					<view style="align-items: center;display: flex;justify-content: space-between;">
						
						<text style="color: #999999;">{{print_template}}</text>
						<image src='../../static/detail/xiangyou-jiantou.svg' mode="widthFix" style="width: 50rpx;"></image>
					</view>
				</picker>
				
			</view>
			<view style="border-radius: 20rpx;background-color: #efefef;margin:20rpx 20rpx;padding: 20rpx 0;" v-if="print_template != '自定义'">
				<view class="custom-view" >
					<text class="title-text">选择订单</text>
					<view @click="redoData" style="display: flex;justify-content: space-between;align-items: center;">
						<text style="color: #999999;" v-if="isDataReady">订单号:{{SO_data.order_no}}</text>
						<text v-else style="color: #999999;">请选择要打印的订单</text>
						<image  src='../../static/detail/xiangyou-jiantou.svg' mode="widthFix" style="width: 50rpx;"></image>
					</view>
					
				</view>
				
				<view class="custom-view">
					<view style="align-items: center;display: flex;justify-content: center;">
						<text class="title-text">打印商标</text>
						<!-- <input v-model="logo"/> -->
					</view>
					<switch style="zoom: 0.6;margin-left: 30rpx;" color="yellowgreen" checked="print_logo" @change="showLogo"></switch>
					
				</view>
				<view class="custom-view" >
					<view style="align-items: center;display: flex;justify-content: center;">
						<text class="title-text">打印二维码</text>
					</view>
					<view style="display: flex;justify-content: space-between;align-items: center;">
						<input style="text-align: end;color: #999999;" v-model="qrcode_text"/>
						<switch style="zoom: 0.6;margin-left: 30rpx;" color="yellowgreen" checked="print_qr" @change="showQrcode"></switch>
					</view>
				</view>
			</view>
			<view style="border-radius: 20rpx;background-color: #efefef;margin:20rpx 20rpx;padding: 20rpx 0;" v-if="print_template == '自定义'">
				<view class="custom-view" >
					<view  style="width: 100%;">
						<view v-for="(item,index) in custom_print" :key="index" style="padding:20rpx 0;border-bottom:thin #efefef solid;">
							<view style="display: flex;justify-content: space-between;align-items: center;">
								<text class="title-text">{{item.name}}</text>
								<image src="../../static/detail/delete.svg" @click="removeCommand(index)" style="height: 40rpx;" mode="heightFix"></image>
							</view>
							<input v-if="item.name=='一段文本'" id="{{index}}" style="color: #b2b2b2;margin-right: 80rpx;padding: 10rpx 0;" placeholder="请输入一段文本" @input="textInput" type="text"/>
							<view v-if="item.name=='多段文本'">
								<text>{{item.value}}</text>
								<input id="{{index}}" style="color: #b2b2b2;margin-right: 80rpx; padding: 10rpx 0;" placeholder="请输入文本" @input="multiText" type="text" confirm-type="send" @confirm="textConfirm" :value="multi_text_value"/>
							</view>
							<view v-if="item.name=='图片'">
								<image v-if="item.value!==undefined" @click="preView(item.value,index)" :src="item.value" style="height: 100rpx;" mode="heightFix"></image>
								<image v-else @click="upImage(index)" src="../../static/image/tianjia.png" style="height:80rpx ;" mode="heightFix"></image>
							</view>
							<view v-if="item.name=='二维码'">
								<text>{{item.value}}</text>
								<input id="{{index}}" style="color: #b2b2b2;margin-right: 80rpx; padding: 10rpx 0;" placeholder="请输入链接"  type="text" confirm-type="send" @confirm="qrcodeInput" />
							</view>
						</view>
					</view>
				</view>
				<view class="custom-view" >
					<picker  @change="customPrint" value="666" mode="selector" :range="commands">
						<image  src="../../static/image/tianjia.png" style="height: 80rpx;" mode="heightFix"></image>
					</picker>
				</view>
				<view class="custom-view" >
					<text @click="saveConfirm" style="background-color:yellowgreen;border-radius: 20rpx;padding: 10rpx 20rpx;">保存</text>
					<view style="display: flex;justify-content: end;align-items: center;">
						<input style="color: #b2b2b2;padding: 10rpx 0;text-align: end;" placeholder="输入名称" @input="nameInput" type="text"/>
						<image src='../../static/detail/input.svg' mode="widthFix" style="width: 50rpx;padding-left: 10rpx;"></image>
					</view>
					
				</view>
				<view class="custom-view" >
					<text @click="removeCommands" style="background-color:yellowgreen;border-radius: 20rpx;padding: 10rpx 20rpx;">删除</text>
					<picker @click="getCommands" @change="loadCommands" value="commands_index" mode="selector" :range="commands_name_list">
						<view style="align-items: center;display: flex;justify-content: space-between;">
							
							<text style="color: #999999;">{{current_commands_name}}</text>
							<image src='../../static/detail/xiangyou-jiantou.svg' mode="widthFix" style="width: 50rpx;"></image>
						</view>
					</picker>
				</view>
			</view>

		</view>
		<view v-for="(item,index) in canvas_arr" :key="index">
			<canvas :canvas-id="item.canvasId" :style="{height: item.height+'px',width:item.width+'px'}" ></canvas>
		</view>
	
		<view style="height: 300rpx;"></view>
		
		<view class="newly-added-view back">
			<!-- <view class="newly-added" :class="[!canWrite||printStatus=='正在打印' ? 'prevent_btn' : '']" @click="pickUpOnce">{{printStatus}}</view> -->
			<view class="newly-added"  @click="pickUpOnce">{{printStatus}}</view>
		</view>

	</view>
</template>

<script setup>
	import PrinterJobs from '@/common/print/printerjobs.js'
	import printerUtil from '@/common/print/printerutil.js'
	import util from '@/common/print/util.js'
	import drawQrcode from '@/common/print/weapp.qrcode.esm.js'
	import {reactive,toRefs,watch} from 'vue'
	import {onLoad,onShow,onUnload} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'

	const data = reactive({
		isOpenBle: false, //是否已经打开蓝牙，默认为false
		devicesList: [], //设备列表
		serviceList: [], //服务列表
		deviceId: "", //选中的deviceId
		name:'',
		index:0,
		lastDevice:'',
		connected:false,
		discoveryStarted:false,
		canWrite:false,
		_deviceId: "", // 连接到的蓝牙设备的deviceId
		_serviceId: "", // 连接到的蓝牙设备的seviceId
		_characteristicIdWrite: "", 
		_characteristicIdNotify:'',
		qrcodeWidth: 240,
		qrcodeHeight: 240,
		print_template:'自定义',
		templateList:['打印销售单','打印送货单','自定义'],
		template_index:0,
		commandsList:[],
		commands_name_list:[],
		current_commands_name:'选择已保存模版',
		commands_index:0,
		classname:'',
		showRotate:false,
		lastFound:0,
		noUpdate:0,
		logo:'',
		paperWidth: 384,
		maxWidth:384,
		maxHeight:384,
		imageWidth: 384,
		imageHeight: 1,
		threshold:230,
		printStatus:'立即打印',
		isOpenBleCharacValChg:false,
		SO_data:{},
		multi_text_value:'1',
		print_logo:true,
		isDataReady:false,
		print_qr:true,
		qrcode_image:'',
		qrcode_text:'',
		current_canvasId:'',
		canvas_arr:[],
		custom_print:[],
		current_command:'',
		commands_name:'',
		commands:['大字号','小字号','左对齐','右对齐','居中对齐',
		'一段文本','多段文本','单线','双线','空行','回车','图片','二维码',],

	})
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
		current_command,
		} = toRefs(data)
	
	const scanTime = 500
	const noUpdateMax = 10
	var rotateInterval


		//页面卸载是关闭蓝牙链接
		onUnload(()=>{
			
		}) 
		onShow(async(event)=>{
			data.logo = wx.getStorageSync("logo")
			data.qrcode_text =wx.getStorageSync('qrcode')
			// console.log(data.logo)
			if(data.logo == ''||data.qrcode_text ==''){
				let DB = await inIt()
				const res = await DB.database().collection('store').get()
				if (res.data.length>0&&res.data[0].qrcode != null){
					// console.log(res.data[0].logo)
					wx.downloadFile({
						url: res.data[0].qrcode, 
						success (res) {
							if (res.statusCode === 200) {
								wx.setStorageSync('logo',res.tempFilePath)
								data.qrcode_image = res.tempFilePath
								
							}
						}
					})
					}
				
				if (res.data.length>0&&res.data[0].logo != null){
					// console.log(res.data[0].logo)
					wx.downloadFile({
						url: res.data[0].logo, 
						success (res) {
							if (res.statusCode === 200) {
								wx.setStorageSync('logo',res.tempFilePath)
								data.logo = res.tempFilePath
								
							}
						}
					})
					}
			}
			console.log(data.logo)
			
			initConnect()

		})
		//页面打开,获取位置,打开蓝牙链接
		onLoad(async(event)=> {
			console.log(event)
			let DB3 = await inIt()
			const res3 = await DB3.database().collection('print_commands').get()
			data.commandsList = res3.data
			data.commands_name_list = data.commandsList.map(item=>{
				return item.name
			})
			console.log(data.commands_name_list)
			if(event.print_value!=undefined){
				let res = JSON.parse(event.print_value)
				console.log(res)
				data.index = res.index
				data.print_template = res.print_template
				switch(data.print_template){
					case '打印销售单':
					let DB1 = await inIt()
					let res1 = await DB1.database().collection('order_data').where({_id:res.order_id}).get()
					data.SO_data = res1.data[0]
					data.isDataReady = true
					console.log(data.SO_data)
					break
					case '打印送货单':
					let DB2 = await inIt()
					let res2 = await DB2.database().collection('order_data').where({_id:res.order_id}).get()
					data.SO_data = res2.data[0]
					data.isDataReady = true
					console.log(data.SO_data)
					break
					case '自定义':
					
					break
				}
				
			}
			
			
			

		})

		function connectBlue(event){
				var status = event.detail.value;
				if (status==true){
					initConnect()
				}else{
					closeBluetoothAdapter()
					closeBLEConnection()
					closeBleCharacValchg()
				};
			}
			
		function initConnect() {
			
			if (!uni.openBluetoothAdapter) {
				uni.showModal({
					title: '提示',
					content: '当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。'
				})
				return
			}
			uni.openBluetoothAdapter({
				success: (res) => {
					data.isOpenBle = true
					console.log('openBluetoothAdapter success', res)
					// console.log(data.discoveryStarted)
					searchBlue()
					let obj = wx.getStorageSync('LAST_CONNECTED_DEVICE')
					if(obj.deviceId!=''&&obj.deviceId!= undefined){
						createBLEConnection(obj)
					}

				},
				fail: (res) => {
					if (res.errMsg = 'openBluetoothAdapter:fail already opened'){
						data.isOpenBle = true
						console.log(data.discoveryStarted)
						searchBlue()
						let obj = wx.getStorageSync('LAST_CONNECTED_DEVICE')
						if(obj.deviceId!=''&&obj.deviceId!= undefined){
						createBLEConnection(obj)
					}
					}else{console.log('openBluetoothAdapter fail', res)}
					if (res.errCode === 10001) {
						uni.showModal({
							title: '错误',
							content: '未找到蓝牙设备, 请打开蓝牙后重试。',
							showCancel: false
						})
						uni.onBluetoothAdapterdataChange((res) => {
							console.log('onBluetoothAdapterdataChange', res)
							if (res.available) {
								// 取消监听，否则stopBluetoothDevicesDiscovery后仍会继续触发onBluetoothAdapterdataChange，
								// 导致再次调用startBluetoothDevicesDiscovery
								data.isOpenBle = true
								uni.onBluetoothAdapterdataChange(() => {});
								searchBlue()
								let obj = wx.getStorageSync('LAST_CONNECTED_DEVICE')
								if(obj.deviceId!=''&&obj.deviceId!= undefined){
								createBLEConnection(obj)
								}
							}
						})
					}
				}
			})
			uni.onBLEConnectionStateChange((res) => {
				// 该方法回调中可以用于处理连接意外断开等异常情况
				console.log(res)
	
				data.connected = res.connected
			
			})
		
		}
		
		function startRotate(){
			// data.showRotate = true
			data.classname = ''
			let timeout1 = setTimeout(()=>{
				clearTimeout(timeout1)
				data.classname = 'rotate'},0)
			
			/* clearInterval(rotateInterval)
			rotateInterval = setInterval(()=>{
				data.classname = ''
				setTimeout(()=>{data.classname = 'rotate'},0)
			},scanTime) */
		}
		
		function stopRotate(){
			data.showRotate = false
		}
		
		function startBluetoothDevicesDiscovery() {
			if (data.discoveryStarted) {
				return
			}
			uni.startBluetoothDevicesDiscovery({
				success: (res) => {
					data.discoveryStarted = true
					console.log(res)
					// startRotate()
					getBluetoothDevices()
				},
				fail: (res) => {
					console.log('startBluetoothDevicesDiscovery fail', res)
				}
			})
		}
		var timerScan
		
		function getBluetoothDevices(){	
			clearInterval(timerScan)
			timerScan = setInterval(()=>{
				startRotate()
				wx.getBluetoothDevices({
						success:(res)=>{
							// console.log('getBluetoothDevices',res)
							data.devicesList = res.devices.filter(item=>{return item.name.indexOf("未知")<0})
							if (data.devicesList.length<=data.lastFound){
			
								data.noUpdate++
								// console.log(data.noUpdate)
								if (data.noUpdate == noUpdateMax){
									stopBluetoothDevicesDiscovery()
									data.noUpdate = 0
									data.lastFound = 0
									clearInterval(timerScan)
									// clearInterval(rotateInterval)
								}
							}
							else {
								
								data.noUpdate = 0
								data.lastFound = data.devicesList.length
							}
							setTimeout(()=>{})
						}
				})
				setTimeout(()=>{})
				},scanTime)
		}
		
		 // 停止搜索蓝牙
		function stopBluetoothDevicesDiscovery() {
			if (!data.discoveryStarted) {
				return
			}
			uni.stopBluetoothDevicesDiscovery({
				complete: () => {
					console.log('complete，stopBluetoothDevicesDiscovery')
					data.discoveryStarted = false
					
			}
		})
		}
		
		// 监听发现新蓝牙
		function onBluetoothDeviceFound() {
			uni.onBluetoothDeviceFound((res) => {
				// console.log("搜索到的蓝牙", res.devices)
			})
		}
		
		// 连接蓝牙
		function	createBLEConnection(item) {
			if(data.deviceId!=''&&data.deviceId != item.deviceId){
				wx.showModal({
					content:'确定要切换吗？',
					success: function(sm) {
						if (sm.confirm){
							closeBLEConnection()
							setTimeout(()=>{blueConnect(item)},200)
						}else if (sm.cancel) {
		      return
		    }
					}
				})
			}
		
			else{blueConnect(item)} 
			}
			
		function blueConnect(item){
			// console.log("连接的设备", item)
			// uni.showLoading()
			uni.createBLEConnection({
				deviceId: item.deviceId,
				success: () => {
					console.log('createBLEConnection success');
					data.name = item.name
					data.connected = true
					data.deviceId = item.deviceId
					// console.log("连接的设备", data.name)
					getBLEDeviceServices(item.deviceId,'')
					
				},
				complete() {
					// uni.hideLoading()
				},
				fail: (res) => {
					if(res.errMsg == "createBLEConnection:fail:already connect"){
						data.connected = true
						data.canWrite = true
						let obj = wx.getStorageSync('LAST_CONNECTED_DEVICE')
						data._characteristicIdWrite = obj.charId
						data._deviceId = obj.deviceId
						data._serviceId = obj.serviceId
						data.name = obj.name
					}
					
					else {console.log('createBLEConnection fail', res)}
				}
			})
		}

			
			// 断开蓝牙连接
		function	closeBLEConnection() {
				uni.closeBLEConnection({
					deviceId: data.deviceId
				})
				data.name = ""
				data.connected = false
				data.canWrite = false
				data.deviceId = ""
				data._deviceId= ""
				data._serviceId= ""
				data._characteristicIdWrite= ""
				
			}
			
			// 获取蓝牙服务
		function	getBLEDeviceServices(deviceId,lastService) {
				uni.getBLEDeviceServices({
					deviceId,
					success: (res) => {
						console.log('getBLEDeviceServices', res)
						const primaryServices = res.services.filter(item=>item.isPrimary&&item.uuid!=lastService)
						var randomService = primaryServices[Math.floor((Math.random()*primaryServices.length))].uuid
						getBLEDeviceCharacteristics(deviceId,randomService)

					}
				})
			}
			
		function	getBLEDeviceCharacteristics(deviceId,serviceId) {
				
				uni.getBLEDeviceCharacteristics({
					deviceId,
					serviceId,
					success: (res) => {
						console.log('getBLEDeviceCharacteristics success', res.characteristics)
						// 这里会存在特征值是支持write，写入成功但是没有任何反应的情况
						// 只能一个个去试
						const characteristicsWrite = res.characteristics.filter(item=>item.properties.write&&item.properties.notify)
						if(characteristicsWrite.length>0){
							data._characteristicIdWrite = characteristicsWrite[Math.floor((Math.random()*characteristicsWrite.length))].uuid
							data.canWrite = true
							data._deviceId = deviceId
							data._serviceId = serviceId
							uni.setStorageSync('LAST_CONNECTED_DEVICE', {name:data.name,deviceId,serviceId,charId:data._characteristicIdWrite})
						}else{getBLEDeviceServices(deviceId,serviceId)}
						
						
						
						setTimeout(()=>{
							wx.notifyBLECharacteristicValueChange({
								characteristicId:data._characteristicIdWrite,
								deviceId:data._deviceId,
								serviceId:data._serviceId,
								state:true,
								success:function(res){
									data.isOpenBleCharacValChg = true
									wx.onBLECharacteristicValueChange(function(res){
										console.log('特征值变化',res)
									})
								},
								fail:function(res){
									console.log('notify开启失败',res)
								}
							})
						},1000)

					},
					fail(res) {
						console.error('getBLEDeviceCharacteristics', res)
					}
				})
			}
			
		function	closeBluetoothAdapter() {
			if(!data.isOpenBle){
				return
			}
				uni.closeBluetoothAdapter()
				data.discoveryStarted = false
				data.isOpenBle= false
				// console.log("关闭蓝牙")
			}
		
		function closeBleCharacValchg(){
			if(data.isOpenBleCharacValChg){
				wx.offBLECharacteristicValueChange()
				data.isOpenBleCharacValChg = false
			}
		}
			
		function	searchBlue(){

				// startBluetoothDeviceDiscovery()
				stopBluetoothDevicesDiscovery()
				data.devicesList = []
				// console.log(data.discoveryStarted)
				startBluetoothDevicesDiscovery()
			}
			
		async function selectTemplate(e){
			console.log(e.detail.value)
			data.canvas_arr=[]
			data.print_template = data.templateList[e.detail.value]
			if (data.print_template == '自定义'){
				let DB = await inIt()
				const res = await DB.database().collection('print_commands').get()
				data.commandsList = res.data
				data.commands_name_list = data.commandsList.map(item=>{
					return item.name
				})
				console.log(data.commands_name_list)
			}
			data.SO_data = {}
			data.isDataReady = false
			console.log(data.print_template)
		}
		var app = getApp()
		function redoData(){
			console.log(data.print_template)
			switch(data.print_template){
				case '打印销售单':
				app.globalData.index = 0
				console.log(app.globalData.index)
				wx.switchTab({
					url:"/pages/order/order"
				})
				break
				case '打印送货单':
				app.globalData.index = 1
				console.log(app.globalData.index)
				wx.switchTab({
					url:"/pages/order/order"
				})
				break
				case '自定义':
				break
			}
		}
		function showLogo(e){
			console.log(e.detail.value)
			data.print_logo = e.detail.value
		}
		function showQrcode(e){
			console.log(e.detail.value)
			data.print_qr = e.detail.value
		}
		
		import {outTradeno,coDe} from '../../Acc-config/orde_number.js'
		
		function getImage(src){
			return new Promise((resolve, reject) => {
				data.current_canvasId = coDe()
				console.log(data.current_canvasId)
				const ctx = wx.createCanvasContext(data.current_canvasId)
				wx.getSystemInfo({
					success:(res)=>{
						data.maxWidth = Math.min(data.maxWidth,res.windowWidth)
					}
				})
				wx.getImageInfo({
				    src,
				    success: (res) => {

								data.imageWidth = res.width<data.maxWidth? res.width: data.maxWidth
								const mw = data.imageWidth % 8;
				        data.imageWidth = mw === 0 ? data.imageWidth : data.imageWidth - mw;
				        data.imageHeight = Math.floor((res.height * data.imageWidth) / res.width);

								data.canvas_arr.push({value:src,canvasId:data.current_canvasId,height:data.imageHeight,width:data.imageWidth})
				        // 在canvas 画一张图片
								// data.imageHeight = 1
								setTimeout(()=>{
									ctx.fillStyle = 'rgba(255,255,255,1)';
									ctx.clearRect(0, 0, data.imageWidth, data.imageHeight);
									ctx.fillRect(0, 0, data.imageWidth, data.imageHeight);
									ctx.drawImage(src, 0, 0, data.imageWidth, data.imageHeight);
									ctx.draw();
								},0)
				        
				    },
				    fail: (res) => {
				        console.log('get info fail', res);
				        // wx.hideLoading();
				    },
				})
				setTimeout(()=>{
					wx.canvasGetImageData({
					    canvasId:data.current_canvasId,
					    x: 0,
					    y: 0,
					    width: data.imageWidth,
					    height: data.imageHeight,
					    success(res) {
								console.log(res)
								resolve(util.zip_image(res,data.threshold));
							}
					})
				},1000)
				
			})
			
		}	
			
		function	get_Qrcode(text) {
				
				return new Promise((resolve, reject) => {
					data.current_canvasId = coDe()
					const ctx = uni.createCanvasContext(data.current_canvasId);
					data.canvas_arr.push({value:text,canvasId:data.current_canvasId,height:data.qrcodeHeight,width:data.qrcodeWidth})
					// console.log(data.qrcodeWidth);
					ctx.clearRect(0, 0, data.qrcodeWidth, data.qrcodeHeight);
		
					drawQrcode({
						canvasId:data.current_canvasId,
						text,
						width: data.qrcodeWidth,
						height: data.qrcodeHeight,
						callback(e) {
							setTimeout(() => {
								// console.log(data.qrcodeWidth);
								// 获取图片数据
								uni.canvasGetImageData({
									canvasId:data.current_canvasId,
									x: 0,
									y: 0,
									width: data.qrcodeWidth,
									height: data.qrcodeHeight,
									success(res) {
										console.log(res)
										resolve(util.zip_image(res,data.threshold));
										
									}
								})
							}, 1000);
						}
					});
				});
			}
			
		
			//打印一次
		function	pickUpOnce() {
			data.printStatus = '正在打印'
			switch(data.print_template){
				case '打印销售单':
				salesOrder()
				break
				case '打印送货单':
				shipOrder()
				break
				case '自定义':
				let err = 0
				data.custom_print.forEach(item=>{
					if(item.command==''){
						new Feedback('命令行不能为空').toast()
						++err 
					}
				})
				if(err==0){
					customToPrint()
				}
				
				break
			}
			}
		
	
		function customPrint(e){
			
			// console.log(data.print_commands[2].command)
			console.log(e.detail.value)
			let command = data.commands[e.detail.value]
			switch(command){
				case '小字号':
				data.custom_print.push({name:'小字号'})
				break;
				case '大字号':
				data.custom_print.push({name:'大字号'})
				break;
				case '左对齐':
				data.custom_print.push({name:'左对齐'})
				break;
				case '右对齐':
				data.custom_print.push({name:'右对齐'})
				break;
				case '居中对齐':
				data.custom_print.push({name:'居中对齐'})
				break;
				case '单线':
				data.custom_print.push({name:'单线'})
				break;
				case '双线':
				data.custom_print.push({name:'双线'})
				break;
				case '空行':
				data.custom_print.push({name:'空行'})
				break;
				case '回车':
				data.custom_print.push({name:'回车'})
				break;
				case '一段文本':
				data.custom_print.push({name:'一段文本'})
				break;
				case '多段文本':
				data.custom_print.push({name:'多段文本'})
				break;
				case '图片':
				data.custom_print.push({name:'图片'})
				break;
				case '二维码':
				data.custom_print.push({name:'二维码'})
				break;
				
			}
			console.log(data.custom_print)
		}
			
		function textInput(event){
			console.log(event)
			let index = event.target.id
			let text = event.target.value
			data.custom_print[index].value = text

		}
		
		function nameInput(event){
			console.log(event)
			data.commands_name = event.detail.value
		}
		async function saveConfirm(){
			if(data.commands_name_list.indexOf(data.commands_name)==-1){
				let DB = await inIt()
				let obj ={name:data.commands_name,commands:data.custom_print}
				const res = await DB.database().collection('print_commands').add({data:obj})
				new Feedback('保存成功').toast()
				data.commandsList.push(obj)
				console.log(data.commandsList)
				data.commands_name_list.push(data.commands_name)
				console.log(data.commands_name_list)
				
			}else{
				new Feedback('名字已存在').toast()
			}
			
		}
		async function getCommands(){
			
		}
		function loadCommands(e){
			console.log(e.detail.value)
			data.custom_print = data.commandsList[e.detail.value].commands
			data.current_commands_name =data.commandsList[e.detail.value].name 
		}
		async function removeCommands(){
			if (data.current_commands_name!='选择已保存模版'){
				console.log(data.current_commands_name)
				let cur_commands_index = data.commands_name_list.indexOf(data.current_commands_name)
				console.log(cur_commands_index)
				wx.showModal({
				content: '确定要删除吗？',
				  success: async function (sm) {
				    if (sm.confirm) {
							let DB = await inIt()
							const res = await DB.database().collection('print_commands').where({name:data.current_commands_name}).remove()
							console.log(res)
							data.commandsList.splice(cur_commands_index,1)
							data.commands_name_list.splice(cur_commands_index,1)
							data.current_commands_name='选择已保存模板'
							console.log(data.commandsList)
							console.log(data.commands_name_list)
							console.log(data.current_commands_name)
				    } else if (sm.cancel) {
				      console.log('用户点击取消')
				    }
				  }
				})
				
			} else{
				new Feedback('尚未选择模版').toast()
			}
			
		}
		
		function textConfirm(event){
			console.log(event)
			let index = event.target.id
			let text = event.target.value
			if(data.custom_print[index].value==undefined){
				data.custom_print[index].value = '\''+text+'\''
			}else{
				data.custom_print[index].value =data.custom_print[index].value +','+ '\''+text+'\''
			}
		
			data.multi_text_value = ''
		}
		import {Feedback,Upload} from '@/Acc-config/media.js'
		
		async function upImage(index){
				const local = await new Upload().image(9)
				console.log(local)
				data.custom_print[index].value =local[0].tempFilePath
				console.log(data.custom_print[index].value)
				data.custom_print[index].image = await getImage(data.custom_print[index].value)
				data.custom_print[index].width = data.imageWidth
				data.custom_print[index].height = data.imageHeight
				data.custom_print[index].canvasId = data.current_canvasId
			}
		// 预览图片
		function preView(image,index){
			let arr = []
			arr.push(data.custom_print[index].value)
			new Upload().preview(image,arr)
		}
		
		async function qrcodeInput(event){
			console.log(event)
			let index = event.target.id
			data.custom_print[index].value = event.target.value
			data.custom_print[index].qrcode = await get_Qrcode(data.custom_print[index].value)
			data.custom_print[index].command = '.printQrcode(data.custom_print[index].qrcode)'
			data.custom_print[index].canvasId = data.current_canvasId
			console.log(data.custom_print[index].command)
		}
		
		function removeCommand(index){
			console.log(index)
			wx.showModal({
			content: '确定要删除吗？',
			  success: async function (sm) {
			    if (sm.confirm) {
						if(data.custom_print[index].canvasId!=undefined){
							let canvas_index = data.canvas_arr.findIndex(item=>{
								return item.canvasId == data.custom_print[index].canvasId
							})
							data.canvas_arr.splice(canvas_index,1)
						}
			     data.custom_print.splice(index,1)
					 
			    } else if (sm.cancel) {
			      console.log('用户点击取消')
			    }
			  }
			})
		}
		async function customToPrint(){
			let printerJobs = new PrinterJobs();
			printerJobs.clear()
			data.custom_print.forEach(function(item,index){
				if(item.name=='左对齐'){
					printerJobs.setAlign('lt')
				}
				if(item.name=='右对齐'){
					printerJobs.setAlign('rt')
				}
				if(item.name=='居中对齐'){
					printerJobs.setAlign('ct')
				}
				if(item.name=='小字号'){
					printerJobs.setSize(1,1)
				}
				if(item.name=='大字号'){
					printerJobs.setSize(2,2)
				}
				if(item.name=='单线'){
					printerJobs.print(printerUtil.fillLine())
				}
				if(item.name=='双线'){
					printerJobs.print(printerUtil.doubleFillLine())
				}
				if(item.name=='空行'){
					printerJobs.lineFeed()
				}
				if(item.name=='回车'){
					printerJobs.println()
				}
				if(item.name=='一段文本'){
					printerJobs.print(item.value)
				}
				if(item.name=='多段文本'){
					printerJobs.print(printerUtil.inline(item.value))
				}
				if(item.name=='图片'){
					
					printerJobs.printImg(item.image,item.width)
				}
				if(item.name=='二维码'){
					printerJobs.printQrcode(item.qrcode)
				}
				
				
			})

			let buffer = printerJobs.buffer()
			console.log(buffer)
			printbuffs(buffer)
		}
	
		async function shipOrder(){
			let printerJobs = new PrinterJobs();
			printerJobs.clear()

			if(data.print_logo){
					let logo_res = await getImage(data.logo);
					console.log(logo_res)
					printerJobs.printImg(logo_res,data.imageWidth)
	
				}
			
			printerJobs
				.setAlign('ct')
				.setSize(2, 2)
				.print(data.SO_data.address[0].type)
				.setSize(1,1)
				.print(printerUtil.doubleFillLine())
				.setAlign('LT')
				.setSize(2,2)
				.print(data.SO_data.address[0].district)
				.print(data.SO_data.address[0].address)
				.print(data.SO_data.address[0].name)
				.print(data.SO_data.address[0].mobile)
				.setSize(1, 1)
				.print(printerUtil.fillLine())
				.print(printerUtil.inline('订单编号:',data.SO_data.order_no))
				.print(printerUtil.inline('下单时间:',data.SO_data.order_time))
				.print(printerUtil.fillLine())
				.print(printerUtil.inline('商品','数量'))
				.print(printerUtil.fillLine())
			var total_amount = 0
			data.SO_data.ship[data.index].goodslist.forEach(item=>{
					printerJobs.print(printerUtil.inline(item.goods_title,`${item.ship_amount}`))
					total_amount = total_amount + item.ship_amount
					if(item.specs.length>0){
						printerJobs.print(`  (${item.specs.map(item=>{return item.att_val}).join(',')})`)
					}
					
				})
			printerJobs	
				.setSize(2, 2)
				.setAlign('ct')
				.print(`发货总数: ${total_amount}`)
				.setAlign('lt')
				.setSize(1, 1)
				.print(printerUtil.fillLine())
				.print('备注:')
				.print(data.SO_data.comments)
				.print(printerUtil.doubleFillLine())
			
		if(data.print_qr){
			let qrcode_res = await getImage(data.qrcode_image);
			console.log(qrcode_res)
			printerJobs.printImg(qrcode_res,data.imageWidth)
		}
		printerJobs
			.lineFeed()
			
			console.log(printerJobs)
			
			let buffer = printerJobs.buffer()
			
			printbuffs(buffer)
			data.canvas_arr=[]
		}	

		async function salesOrder(){
			let printerJobs = new PrinterJobs();
			printerJobs.clear()

			if(data.print_logo){
					let logo_res = await getImage(data.logo);
					console.log(logo_res)
					printerJobs.printImg(logo_res,data.imageWidth)
				}
			
			printerJobs
				.setAlign('ct')
				.setSize(2, 2)
				.print(data.SO_data.address[0].type)
				.setSize(1,1)
				.print(printerUtil.doubleFillLine())
				.setAlign('LT')
				.setSize(2,2)
				.print(data.SO_data.address[0].district)
				.print(data.SO_data.address[0].address)
				.print(data.SO_data.address[0].name)
				.print(data.SO_data.address[0].mobile)
				.setSize(1, 1)
				.print(printerUtil.fillLine())
				.print(printerUtil.inline('订单编号:',data.SO_data.order_no))
				.print(printerUtil.inline('下单时间:',data.SO_data.order_time))
				.print(printerUtil.fillLine())
				.print(printerUtil.inline('商品','数量'))
				.print(printerUtil.fillLine())
			var total_amount = 0
			data.SO_data.list.forEach(item=>{
					let ship_amount_remaind =item.buy_amount-item.ship_amount
					if(ship_amount_remaind>0){
						printerJobs.print(printerUtil.inline(item.goods_title,`${ship_amount_remaind}`))
						if(item.specs.length>0){
							printerJobs.print(`  (${item.specs.map(item=>{return item.att_val}).join(',')})`)
						}
					}
					total_amount = total_amount + ship_amount_remaind
				})
			printerJobs	
				.setSize(2, 2)
				.setAlign('ct')
				.print(`商品总数: ${total_amount}`)
				.setAlign('lt')
				.setSize(1, 1)
				.print(printerUtil.fillLine())
				.print('备注:')
				.print(data.SO_data.comments)
				.print(printerUtil.doubleFillLine())
			
		if(data.print_qr){
			let qrcode_res = await getImage(data.qrcode_image);
			console.log(qrcode_res)
			printerJobs.printImg(qrcode_res,data.imageWidth)
		}
		printerJobs
			.lineFeed()
			
			console.log(printerJobs)
			
			let buffer = printerJobs.buffer()
			console.log(buffer)
			printbuffs(buffer)
			data.canvas_arr=[]
		}

			//写入控制命令
		async function writeBLECharacteristicValue() {

				let Qrcode_res = await get_Qrcode(data.qrcode_text);
				console.log(Qrcode_res)
				let logo_res = await getImage(data.logo);
				console.log(image_res)
				let printerJobs = new PrinterJobs();
				printerJobs
					.printImg(logo_res,data.imageWidth,data.imageHeight)
					.println()
					.print(util.formatTime(new Date()))
					.print(printerUtil.fillLine())
					.setAlign('ct')
					.setSize(2, 2)
					.print('#20外卖')
					.setSize(1, 1)
					.print('切尔西Chelsea')
					.setSize(2, 2)
					.print('在线支付(已支付)')
					.setSize(1, 1)
					.print('订单号：5415221202244734')
					.print('下单时间：' + util.formatTime(new Date()))
					.setAlign('lt')
					.print(printerUtil.fillAround('一号口袋'))
					.print(printerUtil.inline('意大利茄汁一面 * 1', '15'))
					.print(printerUtil.fillAround('其他'))
					.print('餐盒费：1')
					.print('[赠送康师傅冰红茶] * 1')
					.print(printerUtil.fillLine())
					.setAlign('rt')
					.print('原价：￥16')
					.print('总价：￥16')
					.setAlign('lt')
					.print(printerUtil.fillLine())
					.print('备注')
					.print("无")
					.print(printerUtil.fillLine())
					.printQrcode(Qrcode_res)
					.println()

				;

				console.log(printerJobs)

				let buffer = printerJobs.buffer()
				console.log(buffer)

				printbuffs(buffer)
			}

		function	printbuffs(buffer) {
				// 1.并行调用多次会存在写失败的可能性
				// 2.建议每次写入不超过20字节，默认20
				// 分包处理，延时调用，默认20
				const maxChunk = 20;
				const delay = 20;
				for (let i = 0, j = 0, length = buffer.byteLength; i < length; i += maxChunk, j++) {
					let subPackage = buffer.slice(i, i + maxChunk <= length ? (i + maxChunk) : length);
					setTimeout(printbuff, j * delay, subPackage);
				}
				data.printStatus = '立即打印'
				// wx.navigateBack({delta:1})
			}

		function	printbuff(buffer) {
				return new Promise((resolve, reject) => {
							uni.writeBLECharacteristicValue({
								deviceId:data._deviceId,
								serviceId:data._serviceId,
								characteristicId:data._characteristicIdWrite,
								value: buffer,
								success(res) {
									console.log('message发送成功', JSON.stringify(res));
									resolve(res);
								},
								fail(err) {
									console.log('message发送失败', JSON.stringify(err));
									reject(err);
								}
							});
						})
						
			}

		


</script>

<style>
	.content {}

	page {
		color: #333;
		font-size: 28rpx;
	}
	.out-view{
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 10rpx 20rpx;
		padding: 10rpx 20rpx;
	}
	.custom-view{
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin: 20rpx 20rpx;
	}
	.title-text{
		font-size: 32rpx;
		width: 180rpx;
		text-align: justify;
		text-align-last: justify;
		text-justify: distribute-all-lines;
		display: inline-block;
	}
	.rotate{
		
		animation: rotateInterval 500ms linear;

	}
	@keyframes rotateInterval {
		0% {transform: rotate(0deg);}
		25% {transform: rotate(90deg);}
		50% {transform: rotate(180deg);}
		75% {transform: rotate(270deg);}
		100% {transform: rotate(360deg);}
	}
	.prevent_btn{
		opacity: 0.4;
		pointer-events: none;
	}
	
</style>
