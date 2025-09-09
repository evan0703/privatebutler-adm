<template>

	<view style="height: 10rpx;"></view>
	<view  v-for="(item,index) in order" :key="index" >
		
	<view class="ship-address">
		<view class="address-title">
			<text>{{address.type}}</text>
		</view>
		<view class="address-detail">
			<view >
				<text class="address-text">{{address.district}}</text>
				<text class="address-text">{{address.address}}</text>
			</view>
			<view >
				<text class="address-text">{{address.name}}</text>
				<text class="address-text">{{address.mobile}}</text>
			</view>
		</view>
	</view>
		<!-- 订单数据 -->
		<!-- 商品列表：图片，商品名，规格，件数，单价 -->
		
		<view class="goods-list" v-for="(item1,index1) in item.list"  :key="index1">
			<view class="goods-item" >
				<image :src="item1.goods_image" mode="widthFix"></image>
				<view class="goods-info">
					<view class="goods-title">
						<text>{{item1.goods_title}}</text>
						<text v-if="item1.specs.length > 0" v-for="(item_a,index_a) in item1.specs" :key="index_a">{{item_a.att_val}}</text>
					</view>
					<view class="goods-sale">
						<view class="goods-price">
							<text>￥{{item1.goods_price}}</text>
						</view>
						<view class="goods-num">x{{item1.buy_amount}}</view>
						<view class="goods-subtotal">{{item1.subtotal}}</view>
					</view>
					<view class="order-button" >
						<block v-if="item.status == '待配送'">
							<text class="order-button-a" v-if ="item1.subtotal > 0&& (typeof item1.refund != 'undefined')" @click="refund_history(index1,item._id,item1.order_number)">{{item1.refund.status}}</text>
						</block>
						<block v-if="item.status == '待接受'">
							<text class="order-button-a" v-if ="item1.subtotal > 0&& (typeof item1.refund != 'undefined')" @click="refund_history(index1,item._id,item1.order_number)">{{item1.refund.status}}</text>
						</block>
					</view>
				</view>
				<!-- 按钮 -->
				
			</view>
			
		</view>
		<view class="goods-total">
			<view class="g-t-item">
				<text>商品总价</text>
				<text>￥{{item.total_price-item.freight}}元</text>
			</view>
			<view class="g-t-item">
				<text>配送费</text>
				<text>￥{{item.freight}}元</text>
			</view>
			<view class="g-t-item">
				<text>实付金额</text>
				<text>￥{{item.total_price}}元</text>
			</view>
		</view>
		<view class="goods-info">
			<view class="goods-total">
				<view class="g-t-item">
					<text>订单编号</text>
					<text>{{item.order_no}}</text>
					<text @click="idClick(item.order_no)">复制</text>
				</view>
				<view class="g-t-item">
					<text>创建时间</text>
					<text>{{moment(item.order_time).format('YYYY-MM-DD HH:mm:ss')}}</text>
				</view>
				<view class="g-t-item">
					<text>留言</text>
					<text>{{item.comments}}</text>
				</view>
			</view>		
		</view>
	</view>
			
	<!-- 上拉加载提示 -->
	<view class="loading-hei">
		<Loading v-if="loading"></Loading>
	</view>
	<view style="height: 200rpx;"></view>
	
</template>

<script setup>
	import {reactive,toRefs,ref,onBeforeUnmount,watch} from 'vue'
	import {onLoad,onReachBottom} from '@dcloudio/uni-app'
	import Loading from '../public-view/loading.vue'
	import moment from 'moment'
	import {inIt} from '@/Acc-config/init.js'
	
	
	var order_id = ""
	onLoad(async(event)=>{
			order_id = JSON.parse(event.detail_id)
			console.log(order_id)
			
			getOrder(0,order_id)
		})

	// 请求数据
	const res_order = reactive({order:[],address:{},deliver:''})
	const {order,address,deliver} = toRefs(res_order)
	
	
	async function getOrder(sk,_id){
		const db = await inIt()
		const user = wx.getStorageSync('user_infor')//取出本地缓存的用户信息
		const res = await db.database().collection('order_data').where({_id}).limit(10).skip(sk).orderBy('order_time','desc').get()
		console.log(res)
		// let index = 0
		
		res_order.order = [...res_order.order,...res.data]
		res_order.address = res_order.order[0].address[0]
		// res_order.address = [...res_order.address,...res.data.address]
		// console.log(res_order.order)
		
	}
	
	
	// 上拉加载
	let loading = ref(false)
	let page_n = ref(0)
	/* onReachBottom(async()=>{//onReachBottom只能在父组件才能触底
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		await getOrder(sk,order_id)
		loading.value = false
	}) */

	//复制订单号
	function idClick(value){
		var that = this;
		  wx.setClipboardData({
		   data: value,
		   success: function (res) {
		   /* wx.showModal({
		     title: '提示',
		     content: '订单号复制成功，联系客服',
		     success: function (res) {
		      if (res.confirm) {
		       console.log('确定')
		      } else if (res.cancel) {
		       console.log('取消')
		      }
		     }
		    }) */
		   }
		  });
	}
	//打电话
	function phoneClick(phone){
		wx.makePhoneCall({
		    phoneNumber: phone,
		    success(){},
		    fail(){}
		  })
	}
	//
	//返还
	async function reTurn(id,item) {
		let DB = await inIt()
		const BASE = DB.database()
		const _ = BASE.command
		await BASE.collection('goods').doc(item.goods_id).update({data:{stock:_.inc(item.buy_amount)}})
		// 如果有规格：库存自增
		await BASE.collection('sku_data').where({sku_id:item.goods_id,'sku.att_data':_.eq(item.specs)}).update({data:{'sku.$.stock':_.inc(item.buy_amount)}})
		const res = await BASE.collection('order_data').doc(id).update({
			data:{isReturn:true}
			})
		new Feedback('已返还','none').toast()
		res_order.order_data.splice(index,1)
	}
	
	
	//售后详情
	function refund_history(index1,order_id,order_number){
	
		let refund_info = JSON.stringify({index1,order_id,order_number})
				wx.navigateTo({
					url:'/pages/refund-history/refund-history?value=' + refund_info
				})}
				
	import {refund_hist_index,refund_status} from '../../Acc-config/answer.js'
	watch(refund_hist_index,(newVal,oldVal)=>{
			if(typeof newVal == 'number'){
				res_order.order[0].list[newVal].refund.status = refund_status.value
				console.log(res_order.order[0].list[newVal].refund)
			}
			refund_hist_index.value='01'
		})
		
	// 确认退款
	
	import {Feedback} from '@/Acc-config/media.js'
	async function reFund(index,out_trade_no,total_price,subtotal,_id){
		wx.showLoading({title: '退款申请中',mask:true})
		let DB = await inIt()
		const BASE = DB.database()
		const $ = BASE.command.aggregate
		// 查询总金额
		// const tatal_fee = await BASE.collection('order_data').aggregate().match({out_trade_no}).group({_id: null,totalPrice: $.sum('$subtotal')}).end()
		//跨账号调用云函数
		const res = runCloud('refund',{
			out_trade_no,
			total_fee:total_price,
			refund_fee:subtotal
		})
		if(res.result.code == 200){
			// 退款成功
			await BASE.collection('order_data').doc(_id).update({
				data:{deliver:'ref_succ',out_refund_no:res.result.out_refund_no}
			})
			new Feedback('退款申请成功','none').toast()
			res_order.order_data[index].deliver = 'ref_succ'
			res_order.order_data[index].out_refund_no = res.result.out_refund_no
		}else{
			console.log(res)
			new Feedback('退款申请失败','none').toast()
		}
	}
	
	// 查询退款
	async function queryRefund(out_refund_no){
		wx.showLoading({title: '查询中',mask:true})
		const res = runCloud('queryRefund',{out_refund_no})
		new Feedback(res.result.msg,'none').toast()
	}
	
	
</script>

<style>
page{
	background-color: #f8f8f8;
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
/* shangcheng_xk/pages/order/orderdetail/orderdetail.wxss */
.order-status{
	display: flex;
	align-items: center;
	color: #fff;
	font-size: 32rpx;
	height: 200rpx;
	background-image: url(http://www.shancloudy.com/attachment/images/2/2020/07/qFpalRrFB1n3rB3ap31b477z7F4AP3.jpg);
	background-size: 100% 100%;
}
.order-status text{
	margin-left: 30rpx;
	font-weight: bold;
}
.address{
	background-color: #fff;
	margin: 15rpx 10rpx;
	border-radius: 10rpx;
	font-size: 28rpx;
}
.delivery{
	display: flex;
	justify-content: space-between;
	padding: 15rpx;
	border-bottom: 2rpx solid #f6f6f6;
}
.delivery text:nth-child(1){
	color: #666;
}
.address-info{
	display: flex;
	justify-content: space-between;
	padding: 15rpx;
}
.address-info text:nth-child(1){
	color: #666;
	width: 25%;
}
.address-info text:nth-child(2){
	color: #666;
	text-align: right;
	text-align: justify;
}
.goods-list{
	background-color: #fff;
	margin: 0rpx 20rpx;
	padding: 0rpx 20rpx;
	border-radius: 10rpx;
	font-size: 28rpx;
}
.goods-item{
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #f6f6f6;
}
.goods-item image{
	width: 120rpx;
	margin-right: 30rpx;
}
.goods-info{
	flex: 1;
}
.goods-title{
	display: flex;
	flex-direction: column;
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
	padding: 15rpx 0;
}
.goods-price text:nth-child(1){
	color: #999;
	font-size: 28rpx;
	margin-right: 15rpx;
}
.goods-price text:nth-child(2){
	color: #999;
	font-size: 24rpx;
	text-decoration: line-through;
}
.goods-subtotal{
	color: #f00;
}
.goods-total{
	background-color: #fff;
	margin: 20rpx 20rpx;
	padding: 0rpx 20rpx;
	border-radius: 10rpx;
	font-size: 28rpx;
}
.g-t-item{
	display: flex;
	justify-content: space-between;
	margin-bottom: 30rpx;
}
.total-price{
	color: #f00;
	font-weight: bold;
}

.order-button{
	display: flex;
	justify-content: flex-end;
}
.order-button text{
	padding: 10rpx 10rpx;
	margin-left: 20rpx;
	border-radius: 40rpx;
}
.order-button-a{
	border: 1rpx solid #d7d8d8;
	color: #8b8c90;
	font-size: 25rpx;
}
.order-button-b{
	background-color: #ea4050;
	color: #FFFFFF;
}
</style>