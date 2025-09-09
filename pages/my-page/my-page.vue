<template>
	<view class="my-page">
		<view class="my-name" v-if="exist">
			<image :src="staff.avatarUrl" mode="aspectFit"></image>
			<text>{{staff.nickName}}</text>
			<text class="logout" @click="logout">退出登录</text>
		</view>
		<view class="my-name" v-else="!exist" @click="goLogin">
			<image src="/static/detail/weidenglu.svg" mode="aspectFit"></image>
			<text>点击登录</text>
		</view>
		<!-- <image class="shuibo-img" src="https://qita-1252107261.cos.ap-chengdu.myqcloud.com/boliang" mode="scaleToFill"></image> -->
		<!-- <image class="shuibo-img" src="../../static/detail/wave.gif" mode="scaleToFill"></image> -->
	</view>

	<view class="my-other" v-if="staff!=null">
		<view @click="admin" v-if ="staff.group=='admin'">
			<image src="/static/detail/admin.svg" mode="aspectFit"></image>
			<text>员工管理</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit" class="my-other-deta"></image>
		</view>
		<view @click="storeInf" v-if ="staff.group=='admin'">
			<image src="/static/detail/store.svg" mode="aspectFit"></image>
			<text>店铺信息</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit" class="my-other-deta"></image>
		</view>
		<view @click="printerSetup" v-if ="staff.group=='admin'">
			<image src="/static/detail/printer.svg" mode="aspectFit"></image>
			<text>打印设置</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit" class="my-other-deta"></image>
		</view>
		<view @click="returnAddress" v-if ="staff.group=='admin'">
			<image src="/static/detail/address.svg" mode="aspectFit"></image>
			<text>退货地址</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit" class="my-other-deta"></image>
		</view>
		<view >
			<image src="/static/detail/remind.svg" mode="aspectFit" ></image>
			<text>订单提醒</text>
			<switch color="#9be15d" @change="remind"></switch>
		</view>

	</view>
	<!-- 登陆弹窗 -->
	<Login />
</template>

<script setup>
	import {reactive,toRefs,watch} from 'vue'
	import {onLoad,onShow,onUnload} from '@dcloudio/uni-app'
	import Login from '../login/login.vue'
	import {inIt} from '@/Acc-config/init.js'
	
	
	var app = getApp()

	onLoad(async()=>{
		// staTus()
		
		
	})
	
	/* onLoad(()=>{
		initWatcher()
	})	 */	
	// 查询是否登陆
	onShow(()=>{
		staTus()
	})
	const user = reactive({staff:{},exist:false})
	const {staff,exist} = toRefs(user)
	function staTus(){
		const user_data = wx.getStorageSync('staff')//取出本地缓存的用户信息
		if(user_data){
			user.exist = true
			user.staff = user_data
		}else{
			user.exist = false
		}
	}
	function logout() {
	  wx.setStorageSync('staff', null)
	  
	    user.staff= null,
	    user.exist= false
	  
	}
	import {login_user} from '@/Acc-config/answer.js'
	// 调用登陆弹窗
	function goLogin(){
		login_user.show = true
	}
	
	// 监听登陆是否成功，成功则重新取收藏和购物车的数据
	watch(()=>login_user.response,(newVal,oldVal)=>{
		staTus()
	})

	function remind(e){
		
		var status = e.detail.value
		if (status==false){

			watcher.close()
		}else{
			initWatcher()
			console.log("打开提醒",e)

		}
	}
//监听用户新下单的watch
let watcher = null

//音频播放相关
const innerAudioContext = wx.createInnerAudioContext()
innerAudioContext.autoplay = false //自动播放
innerAudioContext.loop = false //循环播放
innerAudioContext.obeyMuteSwitch =false
let isPlaying = false //是否在播放中

async function initWatcher() {
	  let DB = await inIt()

		DB.downloadFile({
		  fileID: app.globalData.mp3Src, // 文件 ID
		  success: res => {
		    // 返回临时文件路径
		    innerAudioContext.src = res.tempFilePath
		  },
		  fail: console.error
		})
		const db = DB.database()

    watcher = db.collection('order_data').where({status:'待配送'})
      .watch({
        onChange: function (res) {
          console.log('更新监听到的数据', res)
          if (res.docChanges[0].dataType !='init'&&res.docChanges.length > 0) {
            let obj = res.docChanges[0].doc
						console.log(obj)
            if (!isPlaying) {
              console.log('有用户新下单了')
              //用户如果下单，会播放音频
							setTimeout(function() {
							     innerAudioContext.play() 
							 }, 200);
              //播放订单提示音频
              innerAudioContext.onPlay(() => {
                console.log('开始播放')
                isPlaying = true
              })
              wx.showModal({
                title: '有新订单！',
                content: '新订单来啦，请及时制作',
                showCancel: false,
                success(res) {
                  //停止音乐
                  innerAudioContext.stop()
                  isPlaying = false
                }
              })
            }
          }
        },
        onError: function (err) {
          console.error('the watch closed because of error', err)
        }
      })
  }
	onUnload(()=>{
    console.log("onUnload")
    innerAudioContext.destroy() //退出页面时销毁音频
		if(watcher!=null){
			watcher.close() //关闭监听
		}
    
	})	
	// 跳转权限管理
	function admin(){
		wx.navigateTo({
			url:'/pages/staff-admin/staff'
		})
	}
	
	// 店铺信息
	function storeInf(){
		wx.navigateTo({
			url:'/pages/storeInf/storeInf'
		})
	}
	
	// 打印设置
	function printerSetup(){
		wx.navigateTo({
			url:'/pages/print/print'
		})
	}
	
	// 退货地址
	function returnAddress(){
		
		wx.navigateTo({
				url:'/pages/Re-address/address'
			})
	}
	
</script>

<style scoped>
.my-page{
	height: 300rpx;
	/* background: #4CD964; */
	background: linear-gradient(to bottom, #9be15d 25%, #4CD964 100%);
	position: relative;
	padding-top: 100rpx;
}
.my-name image{
	display: block;
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	margin-bottom: 10rpx;
}
.my-name{
	color: #FFFFFF;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	height: 230rpx;
	font-size: 33rpx;
	z-index: 9;
	position: absolute;
	left: 0;
	right: 0;
}
.shuibo-img{
	position: absolute;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 170rpx;
	/* z-index: 99; */
	mix-blend-mode: screen;
}
/* 我的订单 */
.my-order{
	margin-top: 20rpx;
	padding: 0 20rpx;
}
.my-order-title image{
	width: 30rpx;
	height: 30rpx;
	display: block;
	margin-left: 10rpx;
}
.my-order-title{
	display: flex;
	justify-content: space-between;
}
.my-order-title view:nth-child(1){
	font-weight: bold;
}
.my-order-title view:nth-child(2){
	font-size: 25rpx;
	color: #cfcfcf;
}
.more{
	display: flex;
	align-items: center;
}
.order-state image{
	display: block;
	width: 50rpx;
	height: 50rpx;
	margin-bottom: 10rpx;
}
.order-state{
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 30rpx;
}
.order-state view{
	display: flex;
	align-items: center;
	flex-direction: column;
	color: #4f4f4f;
}
/* 其他功能 */
.my-other{
	background-color: #FFFFFF;
	margin: 50rpx 20rpx 20rpx 20rpx;
	box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
	border-radius: 6rpx;
	padding: 0 10rpx;
	color: #828282;
}
.my-other image{
	display: block;
	width: 35rpx;
	height: 35rpx;
	margin-right: 20rpx;
}
.my-other view{
	display: flex;
	align-items: center;
	padding: 24rpx 0;
	border-bottom: 1rpx solid #e0e0e0;
}
.my-other view:nth-child(2){
	
	/* border-top: 1rpx solid #e0e0e0; */
}
.my-other text{
	flex: 1;
}
.my-other-deta{
	width: 30rpx !important;
	height: 30rpx !important;
	margin: 0 !important;
}
.button {
  width: 100%;
  background: white;
  border: none;
  text-align: left;
  padding: 0px;
  margin: 0px;
	color: #828282;
  line-height: 1.3;
  font-size: 16px;

}

/*  下面是关键去除边框 */
.button::after {
  border: none;
  border-radius: 0;
}
.logout {
  color: gray;
  padding: 20rpx;
}
</style>