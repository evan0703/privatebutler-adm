<template>
	<!-- 切换 -->
	<view class="order-tab">
		<view v-for="(item,index) in shiplist.ship" :key="index" @click="swItch(index)">
			<text v-if="length>1">配送信息{{index+1}}</text>
			<text v-if="length==1">配送信息</text>
			<text :class="{order_Select: index == re}"></text>
		</view>
	</view>
	<view style="height: 60rpx;"></view>
	<view class="tracking-page">
		<view class="ship-address" v-if="waybill_no==''">
			<view class="address-title">
				<text>管家信息</text>
			</view>
			<view class="address-detail">
				<view >
					<text class="address-text">{{firstname}}{{user.gender}}</text>
					<!-- <text class="address-text">{{user.gender}}</text> -->
				</view>
				<view @click="phoneClick(user.phone)">
					<text class="address-text" >{{user.phone}}</text>
					<text class="address-text">拨打电话</text>
				</view>
			</view>
		</view>
		<view class="del-type" v-if="waybill_no==''">
			<text class="type-text">配送时间</text>
			<view class="type-sele" >
				<text >{{ship_time}}</text>
			</view>
		</view>
		<view v-if="waybill_no != ''">
			<view class="fast-mail">
				<image :src="logo" mode="aspectFill"></image>
				<text class="fast-mail-Zh">{{kuaidi}}</text>
				<text>{{nu}}</text>
			</view>
			<!-- 步骤条 -->
			<view class="tracking-view" v-for="(item,index) in progress" :key="index">
				<!-- 左边 -->
				<view class="tracking-left">
					<view v-if="index == 0 && state == '3'" class="active">签</view>
					<view v-else></view>
					<view></view>
				</view>
				<!-- 右边 -->
				<view class="tracking-right">
					<view :class="[index == 0 && state == '3' ? 'active-text' : '']">{{item.context}}</view>
					<view>{{item.time}}</view>
				</view>
			</view>
			
			
			<!-- 没有物流轨迹 -->
			<view class="Tips" v-if="message == 1">商品待准备，暂无配送动态</view>
		</view>
		<view class="goods-item" v-for="(item1,index1) in goodslist"  :key="index1" @click='order_detail(item._id)'>
			
			<image class="goods-thumb" :src="item1.goods_image" mode="aspectFill"></image>
			
			<view class="goods-info">
				<view class="goods-title">
					<text >{{item1.goods_title}}</text>
					<text  v-if="item1.specs.length > 0" v-for="(item_a,index_a) in item1.specs" :key="index_a">{{item_a.att_val}}</text>
				</view>
				<view class="goods-sale">
					<!-- <view class="goods-price">
						<text>￥</text>
						<text>{{item1.goods_price}}</text>
					</view>	 -->
					<view class="goods-num">x{{item1.ship_amount}}</view>
				</view>
			</view>
		</view>
		
		<!-- 计算商品件数和总价 -->
		<view class="order-total">
			<text>共计{{total_amount}}件商品</text>
			<!-- <text>￥</text>
			<text>{{item.total_price}}</text>
			<text>元</text> -->
		</view>	

	</view>
	<view style="height: 50rpx;"></view>
	
	<view class="newly-added-view back">
		<view class="newly-added"  @click="printShiplist">打印送货单</view>
	</view>
</template>

<script setup>
	import {URL,KEY,CUSTOMER,KUAIDI} from '../../Acc-config/kuaidi.js'
	import {ref,reactive,toRefs} from 'vue'
	import {onLoad} from '@dcloudio/uni-app'
	import md5 from 'js-md5'
	import {inIt} from '@/Acc-config/init.js'
	
	const re = ref(0)
	var order_id =''
	const dat = reactive({shiplist:[],goodslist:[],ship_time:'',user:{},firstname:'',waybill_no:'',length:0,total_amount:0})
	const {shiplist,goodslist,ship_time,user,firstname,waybill_no,total_amount,length} = toRefs(dat)
	onLoad(async (event)=>{
		order_id = JSON.parse(event.value)
		console.log(order_id)
		let DB = await inIt()
		const BASE = DB.database()
		const res = await BASE.collection('order_data').where({_id:order_id}).field({ship:true}).get()
		dat.shiplist = res.data[0]
		swItch(0)
		
	})
	function phoneClick(phone){
		wx.makePhoneCall({
		    phoneNumber: phone,
		    success(){},
		    fail(){}
		  })
	}
	// tab切换
	function swItch(index){
		re.value = index
		// page_n.value = 0
		getOrder(index)
	}
	
	function getOrder(index){
		dat.waybill_no = dat.shiplist.ship[index].waybill_no
		dat.goodslist = dat.shiplist.ship[index].goodslist
		dat.ship_time = dat.shiplist.ship[index].ship_time
		dat.user =dat.shiplist.ship[index].user
		dat.firstname = dat.user.name.slice(0,1)
		dat.length = dat.shiplist.ship.length
		console.log(dat.length)
		dat.total_amount = dat.goodslist.reduce((prev,curr)=>{
						return prev + curr.ship_amount
					},0)

		if(dat.waybill_no != ''){
			data.nu = ''
			data.state = 0
			data.kuaidi = ''
			data.logo = ''
			data.progress = []
			data.message = 0
			post()
		}
		
		
	}
	
	function printShiplist(){
		let index = re.value
		let print_template = '打印送货单'
  	let print_value = JSON.stringify({order_id,index,print_template})
  	wx.navigateTo({
  		url:'/pages/print/print?print_value=' + print_value
  	})
	}
	
	// body要请求的参数
	function getParams(){
		let param = {com:'',num:dat.waybill_no,}
		// 加密
		let md = md5(JSON.stringify(param) + KEY + CUSTOMER).toUpperCase()
		let obj = {customer:CUSTOMER,sign:md,param:JSON.stringify(param)}
		return obj
	}
	
	const data = reactive({nu:'',state:0,kuaidi:'',logo:'',progress:[],message:0})
	const {nu,state,kuaidi,logo,progress,message} = toRefs(data)
	function post(){
		uni.request({
			url:URL,
			method:'POST',
			header:{'Content-Type':'application/x-www-form-urlencoded'},
			data:getParams()
		})
		.then(res=>{
			console.log(res)
			if(res.data.message == "ok"){
				data.nu = res.data.nu
				data.state = res.data.state
				const K_name = KUAIDI.filter(item=>item.com == res.data.com)
				data.kuaidi = K_name[0].name
				data.logo = K_name[0].logo
				data.progress = res.data.data
			}else{
				data.message = 1
			}
		})
		.catch(err=>{
			console.log(err)
		})
	}

</script>

<style>
	page{
			font-size: 28rpx;
			background-color: #efefef;
	}
.order-tab{
	height: 60rpx;
	background-color: #FFFFFF;
	display: flex;
	justify-content: space-around;
	color: #737373;
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
}
.order-tab view{
	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
}
.order_Select{
	display: block;
	width: 40rpx;
	height: 10rpx;
	border-radius: 50rpx;
	background-color: #ea4050;
	position: absolute;
	bottom: 0;
}		
.tracking-page{
	margin: 20rpx 10rpx;
}
.tr-goods{
	display: flex;
	margin-bottom: 10rpx;
	border-bottom: 1rpx solid #f2f2f2;
	padding-bottom: 10rpx;
}
.tr-goods image{
	display: block;
	width: 100rpx;
	height: 100rpx;
}
.tr-text{
	display: flex;
	flex: 1;
	justify-content: space-between;
	margin-left: 20rpx;
}

/* .tr-goods view:nth-child(2){
	flex: 1;
	padding-left: 20rpx;
	display: flex;
	justify-content: space-between;	
} */
/* .tr-text text:nth-child(2){
	font-size: 26rpx;
	color: #f42c37;
	padding-top: 20rpx;
} */
.fast-mail image{
	width: 50rpx;
	height: 50rpx;
	border-radius: 50%;
	display: block;
}
.fast-mail{
	display: flex;
	align-items: center;
	padding-bottom: 40rpx;
}
.fast-mail-Zh{
	padding: 0 30rpx 0 20rpx;
}
.tracking-view{
	display: flex;
}
.tracking-left{
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	width: 40rpx;
}
.tracking-left view:nth-child(2){
	background-color: #cccccc;
	width: 4rpx;
	height: 100%;
}
.tracking-left view:nth-child(1){
	background-color: #cccccc;
	width: 20rpx;
	height: 20rpx;
	border-radius: 50%;
}
.tracking-right{
	padding: 0 0 40rpx 20rpx;
	width: 100%;
}
.tracking-right view:nth-child(1){
	line-height: 1.5;
	padding-bottom: 10rpx;
}
.tracking-right view:nth-child(2){
	color: #c0c0c0;
	font-size: 26rpx;
}
.active{
	width: 35rpx !important;
	height: 35rpx !important;
	font-size: 22rpx;
	color: #FFFFFF;
	background-color: #f42c37 !important;
	text-align: center;
	line-height: 35rpx;
}
.active-text{
	color: #f42c37;
}
.goods-item{
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #f6f6f6;
	margin: 15rpx 0;
	background-color: #FFFFFF;
	margin: 10rpx 20rpx;
	padding: 10rpx 2rpx;
	border-radius: 20rpx;
}
.goods-thumb{
	width: 120rpx;
		height: 120rpx;
		display: block;
		border-radius: 8rpx;
	
}
.goods-info{
	margin-left: 15rpx;
	flex: 1;
}
.goods-title{
	display: flex;
	flex-direction: column;
	margin-top: 15rpx;
}
.goods-title text:nth-child(1){
	font-weight: bold;
}
.goods-title text:nth-child(2){
	color: #999;
	font-size: 26rpx;
}
.goods-sale{
	display: flex;
	justify-content: space-between;
	margin: 10rpx 0;
}
.goods-price text:nth-child(1){
	font-size: 26rpx;
	color: #f00;
}
.goods-price text:nth-child(2){
	font-weight: bold;
	color: #f00;
}
.order-total{
	text-align: right;
	font-size: 28rpx;
	margin: 20rpx 20rpx;
	padding: 20rpx 20rpx;
	background-color: #FFFFFF;
	border-radius: 20rpx;
}
.order-total text:nth-child(3){
	color: #f00;
	font-size: 32rpx;
	font-weight: bold;
}
.ship-address{
	display: flex;
	border-radius: 20rpx;
	overflow: hidden;
	background-color: #FFFFFF;
	margin: 20rpx 20rpx;
	justify-content: space-between;
	padding: 20rpx 20rpx;
	font-size: 28rpx;
}
.address-title{
	color: #999999;
}
.address-detail{
	flex: 1;
	align-items: flex-end;
	display: flex;
	flex-direction: column;
	
}
.address-text{
	margin: 0rpx 10rpx;
}
.ship-list{
	border-radius: 20rpx;
	background-color: #FFFFFF;
	margin: 10rpx 20rpx;
	overflow: hidden;
}
.SH-view{
	background-color: #FFFFFF;
	display: flex;
	padding: 10rpx 20rpx;
	font-size: 28rpx;
	/* margin: 20rpx 0; */
}
.SH-icon{
	height: 120rpx;
	display: flex;
	align-items: center;
}
.SH-img{
	width: 120rpx;
	height: 120rpx;
	padding: 0 20rpx;
}
.SH-img image{
	width: 120rpx;
	height: 120rpx;
	border-radius: 7rpx;
}
.SH-right{
	flex: 1;
}
.SH-zhankai{
	background-color: #fafafa;
	color: #bdbdbd;
	display: inline-block;
	margin: 10rpx 0 20rpx 0;
	padding: 5rpx 10rpx;
	font-size: 26rpx;
}
.SH-zhankai image{
	width: 20rpx;
	height: 20rpx;
	padding-left: 10rpx;
}
.SH-price{
	display: flex;
	align-items: center;
	justify-content: space-between;
}
.SH-price view:nth-child(1){
	color: #ff4b70;
	font-weight: bold;
}
.SH-amount{
	display: flex;
	align-items: center;
	flex: 1;
	justify-content: flex-end;
}
.SH-amount image{
	width: 40rpx;
	height: 40rpx;
}
.SH-amount text{
	padding: 0 30rpx;
}

.del-type{
	display: flex;
	justify-content: space-between;
	margin: 20rpx 20rpx;
	padding: 10rpx 20rpx;
	border-radius: 20rpx;
	overflow: hidden;
	background-color: #FFFFFF;
	font-size: 28rpx;
}
.type-text{
	color: #999999;
}

.type-sele{
	display: flex;
	justify-content: flex-end;
}

</style>