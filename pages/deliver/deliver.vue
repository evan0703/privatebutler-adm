<template>
	<!-- <view class="Manage" @click="manAge">{{manage}}</view> -->
	<!-- <view class="Manage" @click="delGoods">删除</view> -->
	<view v-if="list.length>0">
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
			<view class="del-type" v-if="comments !=''">
				<text class="type-text">客户留言</text>
				<view class="type-sele" >
					<text >{{comments}}</text>
				</view>
			</view>
			<view class="ship-list">
				<view class="SH-view" v-for="(item,index) in list" :key="index">
					<view class="SH-icon">
						<icon type="success" color="#ea445a" v-if="item.select" @click="seLect(index,item.select)"></icon>
						<icon type="circle" v-else @click="seLect(index,item.select)"></icon>
					</view>
					<view class="SH-img">
						<image :src="item.goods_image" mode="aspectFill"></image>
					</view>
					<view class="SH-right">
						<view class="overflow">{{item.goods_title}}</view>
						<view class="SH-zhankai" v-if="item.specs.length > 0">
							<text v-for="(item_a,index_a) in item.specs" :key="index_a">{{item_a.att_val}}</text>
						</view>
						<view v-else class="SH-zhankai" style="background-color: initial;"></view>
						<view class="SH-price">
							<view>应发{{item.remain_amount}}</view>
							<view class="SH-amount">
								<image src="/static/image/jianshao.png" mode="aspectFit" @click="reDuce(index,item._id)" :class="[item.buy_amount == 1 ? 'prevent_style' : '']"></image>
								<text>实发{{item.ship_amount}}</text>
								<image src="/static/image/tianjia.png" mode="aspectFit" @click="plUs(index,item._id)"></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		<!-- 	<view class="del-type">
				<text class="type-text">配送方式</text>
				<view class="type-sele" >
					<text >{{address.type}}</text>
				</view>
			</view> -->
			<view class="del-type" v-if="address.type=='店外快递配送'">
				<text class="type-text">快递单号</text>
				<view class="type-sele" >
					<input style="text-align: end;" type="text" v-model="shiplist.waybill_no" placeholder="请输入运单号" placeholder-class="pl-text"/>
				</view>
			</view>
			<!-- <view class="del-type" v-if="address.type=='店内管家服务'">
				<text class="type-text">配送单号</text>
				<text class="type-text">{{shiplist.waybill_no}}</text>
			</view> -->
			<view class="ship-address" v-if="address.type=='店内管家服务'">
				<view class="address-title">
					<text>管家信息</text>
				</view>
				<view class="address-detail">
					<view >
						<text class="address-text">{{shiplist.user.name}}</text>
						<text class="address-text">{{shiplist.user.gender}}</text>
					</view>
					<view >
						<text class="address-text">{{shiplist.user.phone}}</text>
					</view>
				</view>
			</view>
	</view>
	
	
	
	<!-- 没有数据的提示 -->
	<view class="Tips" v-if="list.length == 0">订单已完成配送</view>
	<view style="height: 200rpx;"></view>
	<!-- 底部 -->
	<view class="SH-bottom">
		<!-- 取消全选 -->
		<block v-if="totalPrice.sele">
			<icon type="success" color="#ea445a" @click="cancelSelect"></icon>
			<text class="space" @click="cancelSelect">全选</text>
		</block>
		<!-- 全选 -->
		<block v-else>
			<icon type="circle" color="#ea445a" @click="selectAll"></icon>
			<text class="space" @click="selectAll">全选</text>
		</block>
		<text class="cut-apart"></text>
		<text class="space">发货总数: </text>
		<text class="SH-total">{{totalPrice.price}}</text>
		<!-- <text class="SH-settle"
		:class="[totalPrice.price < 0 ? 'prevent_btn' : '']"
		@click="getInfo(manage)"
		>{{manage == '管理' ? '结算' : '删除'}}</text> -->
		<text class="SH-settle"
		:class="[totalPrice.price === 0 ? 'prevent_btn' : '']"
		@click="subMit"
		>确认发货</text>
	</view>
</template>

<script setup>
	import {ref,reactive,toRefs,computed} from 'vue'
	import {onShow,onLoad,onReachBottom} from '@dcloudio/uni-app'
	import Loading from '../public-view/loading.vue'
	import {Plublic} from '@/Acc-config/public.js'
	import moment from 'moment'
	import {inIt} from '@/Acc-config/init.js'
	import {Feedback,Upload} from '@/Acc-config/media.js'
	import {deliver_index} from '../../Acc-config/answer'

	var order_id = ""
	var index = 0
	onLoad((event)=>{
		let res = JSON.parse(event.query)
		order_id = res.id
		index = res.index
		getOrder(0,order_id)
	})
	
	const res_order = reactive({order:[],address:{},list:[],deliver_type:'',comments:'',})
	const {order,list,address,deliver_type,comments} = toRefs(res_order)
	const data = reactive({shiplist:{waybill_no:'',user:{name:'',gender:'',phone:''},goodslist:[],ship_time:''}})
	const {shiplist} = toRefs(data)
	async function getOrder(sk,_id){
		const db = await inIt()
		const user = wx.getStorageSync('staff')//取出本地缓存的用户信息
		// console.log(user)
		data.shiplist.user.name = user.name
		data.shiplist.user.phone = user.phone
		data.shiplist.user.gender = user.gender == 0?'先生':'女士'
		// console.log(data.shiplist)
		const res = await db.database().collection('order_data').where({_id}).limit(10).skip(sk).orderBy('order_time','desc').get()
		res_order.order = [...res_order.order,...res.data]
		// console.log(res_order.order)
		res_order.address = JSON.parse(JSON.stringify(res_order.order[0].address[0]))
		/* if(res_order.address.type == "店内管家服务"){
			data.shiplist.waybill_no = coDe()
		} */
		// console.log(data.shiplist)
		res_order.comments = res_order.order[0].comments
		// console.log(res_order.address)
		
		res_order.list = res_order.order[0].list.map(x =>{
			let amount = x.buy_amount-x.ship_amount
			if(amount>0){
				return {
					goods_id:x.goods_id,
					goods_title:x.goods_title,
					goods_image:x.goods_image,
					specs:x.specs,
					remain_amount:amount,
					ship_amount:amount,
					select:true,
				}
			}
		}).filter(ite => typeof ite !== 'undefined') 
		// console.log(res_order.list)
		// res_order.total_amount = res_order.list.reduce((prev,curr)=>{
		// 			return prev + curr.ship_amount
		// 		},0)
	}
	
	// 上拉加载
	/* let loading = ref(false)
	let page_n = ref(0)
	onReachBottom(async()=>{//onReachBottom只能在父组件才能触底
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		await getOrder(sk,order_id)
		loading.value = false
	}) */
	
	let coDe = function(){
		let code = ''
		for (let i = 0; i < 6; i++){
			code += Math.floor(Math.random() * 10)
		}
		code = "self"+new Date().getTime() + code
		return code
	}
	
	//删除
	function delGoods(){
		res_order.list.forEach(async(item,index)=>{
			if(item.select){
				res_order.list.splice(res_order.list.findIndex(item_a => item_a._id == item._id),1)
			}
		})
	}

	// 减少
	function reDuce(index,_id){
		
		if(res_order.list[index].ship_amount-1 >= 0){
			res_order.list[index].ship_amount--
			// res_order.list[index].remain_amount++
			// res_order.total_amount--
		}
	}
	// 加
	function plUs(index,_id){
		if(res_order.list[index].ship_amount+1 <= res_order.list[index].remain_amount){
			res_order.list[index].ship_amount++
			// res_order.list[index].remain_amount--
			// res_order.total_amount++
		}
	}

	// 单个商品的选中或者取消选中
	function seLect(index,select){
		if(res_order.list[index].select){
			res_order.list[index].select = false
			// res_order.total_amount = res_order.total_amount - res_order.list[index].ship_amount
		}
		else{
			res_order.list[index].select = true
			// res_order.total_amount = res_order.total_amount + res_order.list[index].ship_amount
		}
	}
	
	// 监听全选或者取消全选
	const totalPrice = computed(()=>{
		let sum = 0
		let all = []
		res_order.list.forEach(item=>{
			if(item.select){
				sum += item.ship_amount
				all.push(item.select)
			}
		})
		return {
			price:parseFloat((sum).toFixed(10)),
			sele:all.length == res_order.list.length ? true : false
		}
	})
	
	// 取消全选
	function cancelSelect(){
		res_order.list.forEach(item=>item.select = false)
	}
	// 去选
	function selectAll(){
		res_order.list.forEach(item=>item.select = true)
	}
	
	function subMit(){
		switch(true){
			case res_order.address.type =="店外快递配送" && data.shiplist.waybill_no =="":
				new Feedback('请填写快递单号').toast()
				break;
			case totalPrice.value.price === 0:
				new Feedback('实发数量须大于零').toast()
				break;

			default:database()
		}
	}
			
			
	async function database(){
		data.shiplist.goodslist= res_order.list.map(x =>{
			if(x.select&&x.ship_amount>0){
				return {
					goods_id:x.goods_id,
					goods_title:x.goods_title,
					goods_image:x.goods_image,
					specs:x.specs,
					ship_amount:x.ship_amount,
				}
			}
		}).filter(ite => typeof ite !== 'undefined') 
		data.shiplist.ship_time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
		// console.log(data.shiplist)
		
		const db = await inIt()
		const _ = db.database().command
		let shiplist_updated = 0
		do{
			const res = await db.database().collection('order_data').where({'_id':order_id}).
			update({data:{ship:_.push(data.shiplist)},})
			// console.log('shiplist',)
			shiplist_updated = res.stats.updated
		}while(shiplist_updated == 0)
		
		let arr = data.shiplist.goodslist.filter(item=>{
			let arr1 = item.specs.filter(item1=>{
				return item1.att_val.includes('还')
			})
			return arr1.length > 0
			})
		console.log(arr)
		arr.forEach(async item=>{
			let return_updated = 0
			do{
				const res2 = await db.database().collection('order_data').where({
					'_id':order_id,'list.goods_id':item.goods_id,'list.specs':item.specs}).update({
						data:{'list.$.unreturn_amount':_.inc(item.ship_amount)},})
				console.log(res2)
				return_updated = res2.stats.updated
			}while(return_updated == 0)
		})
			
		data.shiplist.goodslist.forEach(async(item,index)=>{
			let ship_updated = 0
			do{
				const res1 = await db.database().collection('order_data').where({
					'_id':order_id,'list.goods_id':item.goods_id}).update({
						data:{'list.$.ship_amount':_.inc(item.ship_amount)},})
				// console.log(res1.stats.updated)
				ship_updated = res1.stats.updated
			}while(ship_updated == 0)
		})
		
		let initial_amount = res_order.list.reduce((prev,curr)=>{
					return prev +  curr.remain_amount
				},0)
		let remained_amount = initial_amount-totalPrice.value.price		
		if(remained_amount === 0) {
			let status_updated =0
			do{
				const res3 = await db.database().collection('order_data').where({'_id':order_id}).update({data:{status:"待接受"},})
				// console.log(res3)
				status_updated = res3.stats.updated
			}while(status_updated == 0)
			
			deliver_index.value = index
		}
		new Feedback('已发货','none').toast()
		wx.navigateBack({delta:1})
	}			

</script>

<style>
page{background-color: #f3f3f3;
		font-size: 28rpx;
}
.Manage{
	padding: 20rpx 20rpx 0 0;
	text-align: right;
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
	
}
.type-text{
	color: #999999;
}

.type-sele{
	display: flex;
	justify-content: flex-end;
}
/* .type-sele text{
	margin: 0rpx 20rpx;
} */

/* 底部购物车 */
.SH-bottom{
	background-color: #ffffff;
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 100rpx;
	padding: 0 20rpx;
	display: flex;
	align-items: center;
	font-size: 32rpx;
}
.SH-bottom text{
	display: block;
}
.space{
	padding: 0 15rpx;
}
.SH-total{
	flex: 1;
	color: #dd4055;
	font-weight: bold;
}
.SH-settle{
	background-color: #ea445a;
	padding: 20rpx 90rpx;
	border-radius: 40rpx;
	color: #FFFFFF;
}
.cut-apart{
	width: 7rpx;
	height: 30rpx;
	background-color: #dadada;
}
.prevent_btn{
	opacity: 0.4;
	pointer-events: none;
}
</style>