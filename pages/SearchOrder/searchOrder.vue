<template>
	<view class="search-mar">
		<view class="search-input">
			<image src="/static/detail/sousuo.png" mode="aspectFit"></image>
			<input type="text" placeholder="输入商品名称或订单号或地址" :focus="true" v-model="keyword" confirm-type='搜索' @confirm="seArch">
		</view>
		<view @click="seArch">搜索</view>
	</view>
	<!-- 搜索历史 -->
	<block v-if="history.length > 0 && show">
		<view class="history">
			<text>历史记录</text>
			<image src="/static/detail/shanchu.svg" mode="aspectFit" @click="deLete"></image>
		</view>
		<view class="history-text">
			<text v-for="(item,index) in history" :key='index' @click="hiSearch(item)">{{item}}</text>
		</view>
	</block>
	<!-- 订单展示 -->
	<view class="order-item" v-for="(item,index) in order_data" :key="index" >
			
			<!-- 下单时间和订单状态 -->
			<view class='order-status'>
				<label>
					下单时间
					<text>{{moment(item.order_time).format('YYYY-MM-DD HH:mm:ss')}}</text>
				</label>
				<!-- 订单状态 -->
				<label>
					{{item.status}}</label>
			</view>
			
			<!-- 商品列表：图片，商品名，规格，件数，单价 -->
			<view class="goods-item" v-for="(item1,index1) in item.list"  :key="index1" @click='order_detail(item._id)'>
				
				<image class="goods-thumb" :src="item1.goods_image" mode="aspectFill"></image>
				
				<view class="goods-info">
					<view class="goods-title">
						<text >{{item1.goods_title}}</text>
						<text  v-if="item1.specs.length > 0" v-for="(item_a,index_a) in item.specs" :key="index_a">{{item_a.att_val}}</text>
					</view>
					<view class="goods-sale">
						<view class="goods-price">
							<text>￥</text>
							<text>{{item1.goods_price}}</text>
						</view>	
						<view class="goods-num">x{{item1.buy_amount}}</view>
					</view>
				</view>
			</view>
			
			<!-- 计算商品件数和总价 -->
			<view class="order-total">
				<text>共计{{item.list.length}}件商品，合计：</text>
				<text>￥</text>
				<text>{{item.total_price}}</text>
				<text>元</text>
			</view>	
	
			<!-- 按钮 -->
			<view class="order-button" >
				
				<block v-if="item.status == '待配送'">
					<text class="order-button-b" @click="deLiver(item._id)">去配送</text>
				</block>
				
				<block v-if="item.status == '待接受'">
					<text class="order-button-b" @click="loGistics(item._id)">查看配送</text>
				</block>
				
				<block v-if="item.status == '待归还'">
				</block>
			</view>
		</view>
	<!-- 上拉加载提示 -->
	<view class="loading-hei">
		<Loading v-if="loading"></Loading>
	</view>
	<!-- 没有数据的提示 -->
	<view class="Tips" v-if="order_data.length == 0 && show === false">没有搜索结果</view>
</template>

<script setup>
	
	import {onMounted,reactive,toRefs,ref,onBeforeUnmount,watch} from 'vue'
	import {onLoad,onReachBottom} from '@dcloudio/uni-app'
	import Loading from '../public-view/loading.vue'
	import moment from 'moment'
	import {inIt} from '@/Acc-config/init.js'
	
	const keyword = ref('')
	
	// 触发搜索
	function seArch(){
		// 本地缓存搜索历史
		if(keyword.value.split(" ").join("").length != 0){
			let sear_array = wx.getStorageSync('search_order') || []//存储之前先取出来
			sear_array.unshift(keyword.value)
			wx.setStorageSync('search_order', sear_array)
			card.value = []
			page_n.value = 0
			searchQuery()
		}
	}
	
	const db = wx.cloud.database()
	const _ = db.command
	// 数据库模糊查询
	const card = ref([])
	const show = ref(true)
	const res_order = reactive({order_data:[],status:""})
	const {order_data,status} = toRefs(res_order)
	async function searchQuery(sk=0){
		const DB = await inIt()
		const db = DB.database()
		const _ = db.command
		// 设置模糊字段匹配
		let query = _.or([
			{
				order_no:db.RegExp({
				    regexp: keyword.value,
				    options: 'i',
				})
			},
			{
				list:_.all([_.elemMatch({
					goods_title:db.RegExp({
				    regexp: keyword.value,
				    options: 'i',
				})
				})])
			},
			{
				address:_.all([_.elemMatch({
					address:db.RegExp({
				    regexp: keyword.value,
				    options: 'i',
				})
				})])
			},
			{
				address:_.all([_.elemMatch({
					mobile:db.RegExp({
				    regexp: keyword.value,
				    options: 'i',
				})
				})])
			},
		])

			const user = wx.getStorageSync('user_infor')//取出本地缓存的用户信息
			query['_openid'] = user.openid
			const res = await db.collection('order_data').where(query).limit(10).skip(sk).orderBy('order_time','desc').get()
			console.log(res)
			show.value = false
			res_order.order_data = [...res_order.order_data,...res.data]
			console.log(res_order.order_data)
		}
	
	
	// 上拉加载

	let loading = ref(false)
	let page_n = ref(0)
	onReachBottom(async()=>{
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		await searchQuery(sk)
		loading.value = false
	})
	

	//订单详情
	function order_detail(order_id){
		let detail_id = JSON.stringify(order_id)
		wx.navigateTo({
			url:'/pages/order-detail/order-detail?detail_id=' + detail_id
		})
	}
	
	// 发货,判断是否需返还
	const waybill = ref(false)//弹窗显示
	const deliver_id = ref('')//获取_id
	const deliver_index = ref(0)//获取的下标
	const deliver_on = ref('')//input输入框的值
	async function deLiver(id){
		let deliver_id = JSON.stringify(id)
				wx.navigateTo({
					url:'/pages/deliver/deliver?deliver_id=' + deliver_id
				})
		
	}

	

	
	//查看物流
		function loGistics(id){
			
				let obj = JSON.stringify(id)
				wx.navigateTo({
					url:'/pages/Order-tracking/tracking?value=' + obj
				})
		}
	
	// 取出本地缓存搜索历史
	const history = ref([])
	onMounted(()=>{
		let key = wx.getStorageSync('search_order')
		// 去重
		let res = Array.from(new Set(key))
		history.value = res
	})
	
	// 搜索历史触发搜索
	function hiSearch(key){
		keyword.value = key
		card.value = []
		page_n.value = 0
		searchQuery()
	}
	
	// 清空搜索历史
	function deLete(){
		wx.removeStorageSync('search_key')
		history.value = []
	}
	
</script>

<style scoped>
.search-mar{
	margin: 0 20rpx;
	display: flex;
	align-items: center;
}
.search-mar view:nth-child(2){
	height: 70rpx;
	line-height: 70rpx;
	padding-left: 30rpx;
}
.search-input{
	display: flex;
	flex-direction: row;
	flex: 1;
	position: relative;
}
.search-input image{
	width: 35rpx;
	height: 35rpx;
	position: absolute;
	left: 20rpx;
	align-self: center;
}
.search-input input{
	background-color: #f4f4f4;
	width: 100%;
	height: 70rpx;
	padding: 0 20rpx 0 75rpx;
	border-radius: 8rpx;
}
/* 历史记录 */
.history image{
	display: block;
	width: 30rpx;
	height: 30rpx;
}
.history{
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 40rpx 20rpx;
	font-size: 30rpx;
	font-weight: bold;
}
.history-text{
	display: flex;
	flex-wrap: wrap;
	margin: 0 20rpx;
}
.history-text text{
	background-color: #f4f4f4;
	margin: 0 20rpx 20rpx 0;
	border-radius: 7rpx;
	padding: 10rpx 20rpx;
	font-size: 28rpx;
}
/* 按钮 */
.order-button{
	display: flex;
	justify-content: flex-end;
}
.order-button text{
	padding: 15rpx 35rpx;
	margin-left: 20rpx;
	border-radius: 20rpx;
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
</style>