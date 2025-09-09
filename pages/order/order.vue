<template>
	<!-- 搜索框 -->
	<view  class="search-back" :style=" 'height:' + Custom_height + 'px;' ">
		<view :style=" 'height:' + S_top + 'px;' "></view>
		<view @click="searchOrder" class="search-input" :style="['height:' + S_height + 'px;', 'width:' + S_left + 'px;' ]">
			<!-- <image @click="goTo" src="/static/detail/back.svg" mode="widthFix"></image> -->
			<image  src="/static/detail/sousuo.png" mode="widthFix"></image>
			<!-- <image @click="goShcart" src="/static/detail/gouwuche.svg" mode="widthFix"></image> -->
			<input type="text" :style=" 'height:' + S_height + 'px;' " placeholder="请输入搜索的订单" disabled>
		</view>
		<view class="order-title">
			<view  v-for="(item,index) in tab" :key="index" @click="swItch(index,item.query)">
				
				<text :class="{active: index == re}">{{item.name}}</text>
			</view>
		</view>
	</view>

	<view :style=" 'height:' + Custom_height + 'px;' "></view>
	<!-- 订单数据 -->
	<view class="order-item" v-for="(item,index) in order_data" :key="index" >
		
		<!-- 下单时间和订单状态 -->
		<view class='order-status'>
			<label>
				<!-- 下单时间 -->
				<text>{{moment(item.order_time).format('YYYY-MM-DD HH:mm:ss')}}</text>
			</label>
			<!-- 订单状态 -->
			<label>
				{{item.address[0].address}}</label>
		</view>
		
		<!-- 商品列表：图片，商品名，规格，件数，单价 -->
		<view class="image-list" @click='order_detail(item._id)'>
			<view v-for="(item1,index1) in item.list"  :key="index1" class="image-container" style="">
				<image :src="item1.goods_image" mode="heightFix" class="image-item" style=""></image>
			</view>
		</view>
		
		
		<!-- 计算商品件数和总价 -->
		<view class="order-total">
			<text>共计{{item.list.length}}件商品，实付：</text>
			<text>￥</text>
			<text>{{item.total_price}}</text>
			<text>元</text>
		</view>	

		<!-- 按钮 -->
			<view class="order-button" >

				<block v-if="re == 0">
					<text class="order-button-b" @click="deLiver(item._id,index)">去配送</text>
					<text v-if="item.print_time!=undefined" class="order-button-b" @click="printSO(item._id,index)">再次打印</text>
					<text v-else class="order-button-b" @click="printSO(item._id,index,'打印销售单')">打印订单</text>
				</block>
				
				<block v-if="re == 1">
					<text class="order-button-b" @click="loGistics(item._id)">查看配送</text>
					<!-- <text v-if="item.print_time!=undefined" class="order-button-b" @click="printSO(item._id,index)">再次打印</text>
					<text v-else class="order-button-b" @click="printSO(item._id,index,'打印送货单')">打印送货单</text> -->
				</block>
				
				<block v-if="re == 2">
					<text class="order-button-b" @click="Return(item._id,index)">去回收</text>
					<text class="order-button-b" @click="loGistics(item._id)">查看配送</text>
				</block>

		
			</view>
			
		</view>

	
	<!-- 没有数据的提示 -->
	<view class="Tips" v-if="order_data.length == 0 && loading == false">没有订单数据</view>
	<!-- 上拉加载的提示 -->
	<view class="loading-hei">
		<Loading v-if="loading"></Loading>
	</view>
	<!-- 填写运单号的弹窗 -->
	<!-- <view class="modify-att" v-if="waybill">
		<view class="Waybill-view">
			<input type="text" placeholder="请输入运单号" :focus="true" v-model="deliver_on">
			<view>
				<button type="default" size="mini" @click="waybill = false,deliver_on = ''">取消</button>
				
				<button type="primary" size="mini" @click="deLiver">确定</button>
			</view>
		</view>
	</view> -->
</template>

<script setup>
	import {onMounted,onBeforeUnmount,watch,ref,reactive,toRefs} from 'vue'
	import {onLoad,onReachBottom,onShow} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'
	import Loading from '@/pages/public-view/loading.vue'
	import {runCloud} from '@/Acc-config/callfunction.js'
	import {Plublic} from '@/Acc-config/public.js'
	import moment from 'moment'
	import {deliver_index,return_index} from '../../Acc-config/answer.js'
	
	// 获取胶囊按钮的坐标数据
	const search_data = reactive({
		S_height:0,
		S_top:0,
		S_left:0,
		Custom_height:0
	})
	const {S_height,S_top,S_left,Custom_height} = toRefs(search_data)
	onMounted(()=>{
		const but_data = wx.getMenuButtonBoundingClientRect()
		search_data.S_height = but_data.height
		search_data.S_top = but_data.top
		search_data.S_left = but_data.left - 30
		search_data.Custom_height = but_data.height + but_data.top + 40
	})
	function searchOrder(){
		wx.navigateTo({
					url:'/pages/SearchOrder/searchOrder'
				})
	}
	function goTo(){
		wx.navigateBack({
			delta:1
		})
	}
	
	    //引用指令
	
	const data = reactive({
		tab:[
			
			{
				name:'待配送',
				query:{status:'待配送'}
			},
			{
				name:'待接受',
				query:{}
			},
			{
				name:'待归还',
				query:{}
				// query:{'list.unreturn_amount':_.gt(0)}
			},			
			{
				name:'退款/售后',
				query:{}
			}
		]
	})
	const {tab} = toRefs(data)
	
	const re = ref(0)
	
	// tab切换
	function swItch(index){
		re.value = index
		app.globalData.index = re.value
		page_n.value = 0
		res_order.order_data = []
		setTimeout(()=>{
			getOrder(0,data.tab[re.value].query)
		},200)
		
	}
	var app = getApp()
	onLoad(async()=>{
		let index = app.globalData.index
		console.log(index)
		let DB = await inIt()
		const _ = DB.database().command
		data.tab[1].query = {ship:_.elemMatch({waybill_no:_.exists(true)})}
		data.tab[2].query = {'list.unreturn_amount':_.gt(0)}
		data.tab[3].query = {list:_.elemMatch({refund:_.and(_.exists(true),{status:_.and(_.neq('退款完成'),_.neq('拒绝申请'))})})}
		swItch(index)
	})
	
	onShow(async()=>{
		console.log(app.globalData.index)
		if(app.globalData.index!=re.value){
			swItch(app.globalData.index)
		}
	})
	
	// 请求数据
	const res_order = reactive({order_data:[]})
	const {order_data} = toRefs(res_order)
	async function getOrder(sk=0,query){
		loading.value = true
		let DB = await inIt()
		const BASE = DB.database()
		// const _ = BASE.command
		const res = await BASE.collection('order_data').where(query).limit(10).skip(sk).orderBy('order_time','desc').get()
		console.log(res)
		res_order.order_data = [...res_order.order_data,...res.data]
		console.log(res_order.order_data)
		loading.value = false
	}
	
	// 上拉加载
	let loading = ref(false)
	let page_n = ref(0)
	onReachBottom(async()=>{
		console.log('上拉加载')
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		await getOrder(sk,data.tab[re.value].query)
		loading.value = false
	})
	
	import {onPullDownRefresh} from '@dcloudio/uni-app'
	//下拉刷新
	onPullDownRefresh(()=>{
		console.log('下拉刷新')
		page_n.value = 0
		res_order.order_data = []
		loading.value = true
		// wx.showNavigationBarLoading()
		// wx.showLoading({
		//           title: '刷新中...',
		//         })
		getOrder(0,data.tab[re.value].query).then(()=>{
			// wx.hideLoading()
			// wx.hideNavigationBarLoading()
			loading.value = false
			wx.stopPullDownRefresh()
		})
	}) 
	
	// 发货,判断是否需返还
	
	async function deLiver(id,index){
		console.log(res_order.order_data)
		let query = JSON.stringify({id,index})
				wx.navigateTo({
					url:'/pages/deliver/deliver?query=' + query
				})
		
	}
	// 监听发货后更改当前界面某订单的状态
	
	watch(deliver_index,(newVal,oldVal)=>{
		if(typeof newVal == 'number'){
			res_order.order_data.splice(newVal,1)
			console.log(res_order.order_data)	
		}
			deliver_index.value='01'
	},
	)
	
  //打印销售单
  function printSO(order_id,index,print_template){

  	let print_value = JSON.stringify({order_id,index,print_template})
  	wx.navigateTo({
  		url:'/pages/print/print?print_value=' + print_value
  	})
  }
	
	
	
	//订单详情
	function order_detail(order_id){
		let detail_id = JSON.stringify(order_id)
		wx.navigateTo({
			url:'/pages/order-detail/order-detail?detail_id=' + detail_id
		})
	}
	
	//退还
	function Return(id,index){
		console.log(res_order.order_data)
		let return_id = JSON.stringify({id,index})
		wx.navigateTo({
			url:'/pages/return/return?return_id=' + return_id
		})
	}
	
	watch(return_index,(newVal,oldVal)=>{
			if (typeof newVal == 'number'){
				res_order.order_data.splice(newVal,1)
				console.log(res_order.order_data)
			}
			return_index.value='01'
	})
	
	
	//查看物流
	function loGistics(id){
		
			let obj = JSON.stringify(id)
			wx.navigateTo({
				url:'/pages/Order-tracking/tracking?value=' + obj
			})
	}
	
	
	
</script>

<style>
page{
	background-color: #f4f4f4;
}
.search-back{
	background-color: #FFFFFF;
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 99;
}
.search-input{
	background: #f3f3f3;
	border-radius: 50upx;
	margin-left: 20rpx;
	display: flex;
	flex-direction: row;
	flex: 1;
	position: relative;
}
.search-input input{
	width: 100%;
	font-size: 30upx;
	color: #ffffff;
	padding-left: 80upx;
}
.search-input image{
	width: 50upx;
	height: 50upx;
	align-self: center;
	padding-left: 20upx;
}

/* 按钮 */
.order-button{
	display: flex;
	justify-content: flex-end;
}
.order-button text{
	padding: 10rpx 20rpx;
	margin-left: 20rpx;
	border-radius: 40rpx;
	font-size: 24rpx;
}
.order-button-a{
	border: 1rpx solid #d7d8d8;
	color: #8b8c90;
}
.order-button-b{
	background-color: #ea4050;
	color: #FFFFFF;
}


/* shangcheng_xk/pages/order/myorder/myorder.wxss */
/* 订单标题开始 */
.order-title{
	display: flex;
	justify-content: space-between;
	font-size: 30rpx;
	padding: 15rpx 15rpx;
	background-color: #fff;
}
.active{
	font-weight: bold;
	border-bottom: 8rpx solid #ff6700;
	padding:0 15rpx 10rpx 15rpx;
}
/* 订单标题结束 */
/* 订单内容开始 */
.order-item{
	color: #333;
	padding: 15rpx;
	margin: 15rpx 15rpx;
	border-radius: 10rpx;
	font-size: 30rpx;
	background-color: #fff;
}
.order-status{
	font-size: 28rpx;
	display: flex;
	justify-content: space-between;
}
.image-list{
	display: flex;
	padding: 10rpx 10rpx ;
	border-radius: 20rpx;
	margin: 20rpx 0rpx;
	justify-content:flex-start;
	background-color:#efefef;
	overflow:scroll;
}
.image-container{
	margin: 10rpx 10rpx ;
	display: flex;
	align-items: center;
}
.image-item{
	height:120rpx;
	background-color: #ffffff;
	padding: 10rpx 10rpx;
	border-radius: 20rpx;
}
.goods-item{
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #f6f6f6;
	margin: 15rpx 0;
}
.goods-thumb{
	width: 150rpx;
		height: 150rpx;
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
	margin: 10rpx 0;
}
.order-total text:nth-child(3){
	color: #f00;
	font-size: 32rpx;
	font-weight: bold;
}
.order-operation{
	text-align: right;
	margin: 15rpx 0 10rpx 0;
}
.order-operation text:nth-child(1){
	background-color: #c6c6c6;
	color: #666;
	padding: 5rpx 30rpx;
	border-radius: 30rpx;
	text-align: center;
	margin-right: 30rpx;
}
.order-operation text:nth-child(2){
	background-color: #ff6700;
	padding: 5rpx 30rpx;
	border-radius: 30rpx;
	text-align: center;
}
/* 订单内容结束 */


/* 运单号 */
.Waybill-view{
	position:absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 400rpx;
	height: 200rpx;
	background-color: #FFFFFF;
	padding: 20rpx;
	border-radius: 10rpx;
}
.Waybill-view button{
	margin: inherit;
}
.Waybill-view view{
	display: flex;
	justify-content: space-between;
	position: absolute;
	bottom: 20rpx;
	left: 20rpx;
	right: 20rpx;
}
.Re-flex{
	display: flex;
	align-items: center;
}
.Re-name text:nth-child(1){
	font-weight: bold;
	padding-right: 20rpx;
}
.Re-name text:nth-child(2){
	color: #8c8c8c;
}
.order-add{
	background-color: #fafafa;
	font-size: 20rpx;
	color: #767676;
	padding: 10rpx;
	border-radius: 9rpx;
}
</style>
