<template>

	<!-- <view style="height: 60rpx;"></view> -->
	<view class="tracking-page" v-if="refund.status == '待审核'&&refund.type == '退货退款'">
			<text>同意退货</text>
		<view class="pay-address" v-if=" return_address.length>0" v-for="(item,index) in return_address" :key="index" @click="choIce">
			<view class="pay-address-left">
				<image src="/static/detail/address.svg" mode="aspectFit"></image>
			</view>
			<view class="pay-address-name">
				<view>
					<text>{{item.name}}</text>
					<text>{{item.mobile}}</text>
				</view>
				<text>{{item.district + item.address}}</text>
			</view>
			<view class="pay-address-right">
				<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit"></image>
			</view>
		</view>
		<view v-else class="my-other" @click="choIce">
			<view>
				<image src="/static/detail/address.svg" mode="aspectFit"></image>
				<text>请选择地址</text>
				<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit"></image>
			</view>
		</view>
			<view @click="submitAddress" class="button" >
					<text >确认同意退货</text>
			</view>
	</view>
	
	<view class="tracking-page" v-if="refund.status != '拒绝申请'">
		<text>拒绝申请</text>
		<view class="detail-view">
			<text>拒绝原因</text>
			<input style="padding-left: 40rpx; flex: 1;" type="text" v-model="reject_context" placeholder="请填写拒绝说明">
		</view>
		<view @click="submitReject" class="button" >
				<text>确认拒绝</text>
		</view>
	</view>
	

	
	<view class="tracking-page">
		<text>退款进度</text>
		<!-- 步骤条 -->
		<view class="tracking-view" v-for="(item,index) in progress" :key="index">
			<!-- 左边 -->
			<view class="tracking-left">
				<view v-if="item.type == '退款成功'" class="active">退</view>
				<view v-else></view>
				<view></view>
			</view>
			<!-- 右边 -->
			<view class="tracking-right">
				<view>{{item.type}}</view>
				<view :class="[item.type =='退款成功' ? 'active-text' : '']">{{item.context}}</view>
				<view>{{item.time}}</view>
			</view>
		</view>
	</view>
	
	<view class="tracking-page">
		<text>
			退款详情
		</text>
		<view class="goods-item" v-for="(item1,index1) in goodslist"  :key="index1" @click='order_detail(item._id)'>
			
			<image class="goods-thumb" :src="item1.goods_image" mode="aspectFill"></image>
			
			<view class="goods-info">
				<view class="goods-title">
					<text >{{item1.goods_title}}</text>
					<text  v-if="item1.specs.length > 0" v-for="(item_a,index_a) in item1.specs" :key="index_a">{{item_a.att_val}}</text>
				</view>
				<view class="goods-sale">
					<view class="goods-num">
						<text>￥</text>
						<text>{{item1.goods_price}}</text>
						<text style="padding-left: 40rpx;">x{{item1.buy_amount}}</text>
					</view>
					<view class="goods-price"><text>{{item1.subtotal}}</text></view>
				</view>
			</view>
		</view>
		
		<view class="detail-view">
			<text>申请类型</text>
			<text>{{refund.type}}</text>
		</view>
		<view class="detail-view">
			<text>退款原因</text>
			<text>{{refund.reason}}</text>
		</view>
		<view class="detail-view">
			<text>申请金额</text>
			<text>{{refund.amount}}</text>
		</view>
		<view class="detail-view">
			<text>问题描述</text>
			<text>{{refund.description}}</text>
		</view>
		<view class="detail-view">
			<text>联系电话</text>
			<text @click="phoneClick">{{refund.phone}}</text>
		</view>
		<view class="specs-view">
			<view class="detail-image" v-for="(item,index) in refund.images" :key="index">
				<image :src="item.image" mode="widthFix" @click="previewDeta(item.image)"></image>
			</view>
		</view>
	</view>
	
	<view v-if="showWaybill == true">
		<view class="fast-mail">
			<image :src="logo" mode="aspectFill"></image>
			<text class="fast-mail-Zh">{{kuaidi}}</text>
			<text>{{nu}}</text>
		</view>
		<!-- 步骤条 -->
		<view class="tracking-view" v-for="(item,index) in RTprogress" :key="index">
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
		<view class="Tips" v-if="message == 1">暂无物流信息</view>
	</view>
	
	<view style="height: 200rpx;"></view>
	<view class="bottome-view"  >
		<text v-if="(refund.status =='待退款')" @click="confirmRefund" class="bottom-item" >确认退款</text>
		<text v-if="(refund.status =='退款完成')" @click="queryRefund" class="bottom-item" >查询退款</text>
		<text v-if="(refund.status =='待收货')" @click="confirmReceive" class="bottom-item" >确认收获</text>
		<text v-if="(refund.status =='待审核'&&refund.type =='仅退款')" @click="agreeRefund" class="bottom-item" >同意申请</text>
		<text v-if="(typeof refund.return_waybill !='undefined')" @click="post" class="bottom-item" >查看退货</text>
	</view>
</template>

<script setup>
	import {URL,KEY,CUSTOMER,KUAIDI} from '../../Acc-config/kuaidi.js'
	import {onMounted,watch,ref,reactive,toRefs} from 'vue'
	import {onLoad} from '@dcloudio/uni-app'
	import md5 from 'js-md5'
	import moment from 'moment'
	import {Feedback,Upload} from '@/Acc-config/media.js'
	import {inIt} from '@/Acc-config/init.js'
	import {runCloud} from '@/Acc-config/callfunction.js'
	
	// const db = wx.cloud.database()
	// const _ = db.command
	
	onMounted(async()=>{
		const db = await inIt()
		const res = await db.database().collection('return_address').where({tacitly:true}).get()
		data.return_address = res.data
		console.log(data.return_address)
	})
	
	const re = ref(0)
	var index = 0
	var order_id =''
	var order_number = ''
	const data = reactive({refund:{},return_waybill:'',out_trade_no:'', total_price:0,progress:[],goodslist:[],return_address:[],reject_context:''})
	const {refund,return_waybill,out_trade_no,total_price,progress,goodslist,return_address,reject_context} = toRefs(data)
	onLoad(async (event)=>{
		const res = JSON.parse(event.value)
		console.log(res)
		order_id = res.order_id
		order_number = res.order_number
		index = res.index1
		const db = await inIt()
		const _ = db.database().command
		const res1 = await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).get()
		console.log(res1)
		data.out_trade_no = res1.data[0].out_trade_no
		data.total_price = res1.data[0].total_price
		data.goodslist = res1.data[0].list.filter((item)=>{
			return item.order_number == order_number
		})
		data.refund = data.goodslist[0].refund
		data.refund.log.forEach(item=>{
			if(typeof item.apply_time !="undefined"){
				data.progress.push({type:'提交申请',time:item.apply_time,context:'您的退款已提交，待客服审核'})
			}
			if(typeof item.reject_time !="undefined"){
				data.progress.push({type:'不同意退款申请',time:item.reject_time,context:item.reject_context})
			}
			if(typeof item.agreeReturn_time !="undefined"){
				data.progress.push({type:'同意退货',time:item.agreeReturn_time,context:'您的退货申请已通过，货收到后再确认退款'})
			}
			if(typeof item.return_time !="undefined"){
				data.progress.push({type:'退货中',time:item.return_time,context:'已退货，待卖家收货'})
			}
			if(typeof item.confirmReceive_time !="undefined"){
				data.progress.push({type:'确认收到退货',time:item.receive_time,context:'卖家已确认收货无误，待财务退款'})
			}
			if(typeof item.agreeRefund_time !="undefined"){
				data.progress.push({type:'退款中',time:item.agreeRefund_time,context:'您的退款申请已通过，待财务退款'})
			}
			if(typeof item.confirmRefund_time !="undefined"){
				data.progress.push({type:'退款成功',time:item.confirmRefund_time,context:'您的退款申请已通过，待财务退款'})
			}
		})
		
		data.progress.sort(function(a,b){
				return moment(a.time).isBefore(b.time) ? 1:-1
		})
	})
	
	// 跳转退货地址
		import {new_address} from '../../Acc-config/answer.js'
		function choIce(){
			wx.navigateTo({
				url:'/pages/Re-address/address'
			})
		}
		watch(new_address,(newVal,oldVal)=>{
			data.return_address = [newVal.data]
			console.log(data.return_address)
		})
	
	//同意申请
	async function agreeRefund(){
		let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
		let agree_updated = 0
		const db = await inIt()
		const _ = db.database().command
		do{
			const res =await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).
				update({data:{'list.$.refund.log':_.push([{agreeRefund_time:time}]),'list.$.refund.status':'待退款'}})
			console.log(res)
			agree_updated = res.stats.updated
		}while(agree_updated==0)
		refund_hist_index.value = index
		refund_status.value = '待退款'
		wx.navigateBack({delta:1})
	}
	
	//确认收货
	async function confirmReceive(){
		let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
		let receive_updated = 0
		const db = await inIt()
		const _ = db.database().command
		do{
			const res =await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).
				update({data:{'list.$.refund.log':_.push([{confirmReceive_time:time}]),'list.$.refund.status':'待退款'}})
			console.log(res)
			receive_updated = res.stats.updated
		}while(receive_updated==0)
		refund_hist_index.value = index
		refund_status.value = '待退款'
		wx.navigateBack({delta:1})
	}
	
	//确认退款
	async function confirmRefund(){
		let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
		let refund_updated = 0
		const db = await inIt()
		const _ = db.database().command
		wx.showLoading({title: '退款申请中',mask:true})
		// 查询总金额
		// const tatal_fee = await BASE.collection('order_data').aggregate().match({out_trade_no}).group({_id: null,totalPrice: $.sum('$subtotal')}).end()
		//跨账号调用云函数
		const res =await runCloud('refund',{
			out_trade_no:data.out_trade_no,
			total_fee:data.total_price,
			refund_fee:data.refund.amount
		})
		console.log(res)
		if(res.result.code == 200){
			// 退款成功
			do{
				const res1 =await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).
					update({data:{'list.$.refund.out_refund_no':res.result.out_refund_no,'list.$.refund.log':_.push([{confirmRefund_time:time}]),'list.$.refund.status':'退款完成'}})
				refund.updated = res1.stats.updated
			}while(refund.updated == 0)
			new Feedback('退款申请成功','none').toast()
			refund_hist_index.value = index
			refund_status.value = '退款完成'
			wx.navigateBack({delta:1})
		}else{
			console.log(res)
			new Feedback('退款申请失败','none').toast()
		}

	}
	
	//查询退款
	async function queryRefund(){
		let out_refund_no = data.refund.out_refund_no
		console.log(out_refund_no)
			wx.showLoading({title: '查询中',mask:true})
			const res =await runCloud('queryRefund',{out_refund_no:data.refund.out_refund_no})
			console.log(res)
			new Feedback(res.result.msg,'none').toast()
		}
		
	//拒绝申请
	async function submitReject(){
		if(data.reject_context!=''){
			let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
			let reject_updated = 0
			const db = await inIt()
			const _ = db.database().command
			do{
				const res =await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).
					update({data:{'list.$.refund.return_address':data.return_address,'list.$.refund.log':_.push([{reject_time:time,reject_context:data.reject_context}]),'list.$.refund.status':'拒绝申请'}})
				console.log(res)
				reject_updated = res.stats.updated
			}while(reject_updated==0)
			refund_hist_index.value = index
			refund_status.value = '拒绝申请'
			wx.navigateBack({delta:1})
		}
		else{new Feedback('原因不能为空').toast()}
		
	}
	//打电话
	function phoneClick(phone){
		wx.makePhoneCall({
		    phoneNumber: phone,
		    success(){},
		    fail(){}
		  })
	}
	//复制退货地址
	function idClick(value){
		var that = this;
		  wx.setClipboardData({
		   data: value,
		   success: function (res) {
		   }
		  });
	}
	//提交退货地址
	async function submitAddress(){
		if(data.return_address.length != 0){
			const db = await inIt()
			const _ = db.database().command
			let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
			let address_updated = 0
			do{
				const res = await db.database().collection('order_data').where({_id:order_id,'list.order_number':order_number}).
				update({data:{'list.$.refund.return_address':data.return_address[0],'list.$.refund.log':_.push([{agreeReturn_time:time}]),'list.$.refund.status':'待退货'}})
				address_updated = res.stats.updated
			}while(address_updated == 0)
			refund_hist_index.value = index
			refund_status.value = '待退货'
			wx.navigateBack({delta:1})
		}
		else{
			new Feedback('地址不能为空').toast()
		}
	}
	//提交退货快递单号
	async function submitWaybill(){
		if(data.return_waybill !=""){
			let time = moment().utcOffset(8).format('YYYY-MM-DD HH:mm:ss')
			let waybill_updated = 0
			do{
				const res = await db.collection('order_data').where({_id:order_id,'list.order_number':order_number}).
				update({data:{'list.$.refund.return_waybill':data.return_waybill,'list.$.refund.return_time':time,'list.$.refund.status':'待收货'}})
				waybill_updated = res.stats.updated
			}while(waybill_updated == 0)
		}
		else{
			new Feedback('快递单号不能为空').toast()
		}
	}
	//撤销申请
	import {refund_hist_index,refund_status} from '../../Acc-config/answer.js'
	async function cancelRefund(){
		wx.showModal({
		content: '确定要撤销吗？',
		  success: async function (sm) {
		    if (sm.confirm) {
		      // 用户点击了确定 可以调用删除方法了
					
					try{
						let refund_removed = 0
						do{
							const res = await db.collection('order_data').where({_id:order_id,'list.order_number':order_number}).
							update({data:{'list.$.refund':_.remove()}})
							refund_removed = res.stats.updated
						}while(refund_removed == 0)
						refund_hist_index.value = index
						wx.navigateBack({delta:1})
					}catch(e){
						console.log(e)
						new Feedback('删除失败','none').toast()
					}
		    } else if (sm.cancel) {
		      console.log('用户点击取消')
		    }
		  }
		})   
		
	}
	// 预览详情图
	function previewDeta(image){
		let arr = []
		data.refund.images.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	//查看退货物流
	// body要请求的参数
	function getParams(){
		let param = {com:'',num:data.refund.return_waybill,}
		// 加密
		let md = md5(JSON.stringify(param) + KEY + CUSTOMER).toUpperCase()
		let obj = {customer:CUSTOMER,sign:md,param:JSON.stringify(param)}
		return obj
	}
	
	const RTdata = reactive({nu:'',state:0,kuaidi:'',logo:'',RTprogress:[],message:0,showWaybill:false})
	const {nu,state,kuaidi,logo,RTprogress,message,showWaybill} = toRefs(RTdata)
	function post(){
		uni.request({
			url:URL,
			method:'POST',
			header:{'Content-Type':'application/x-www-form-urlencoded'},
			RTdata:getParams()
		})
		.then(res=>{
			console.log(res)
			if(res.data.message == "ok"){
				RTdata.nu = res.data.nu
				RTdata.state = res.data.state
				const K_name = KUAIDI.filter(item=>item.com == res.data.com)
				RTdata.kuaidi = K_name[0].name
				RTdata.logo = K_name[0].logo
				RTdata.RTprogress = res.data.data
			}else{
				RTdata.message = 1
			}
		})
		.catch(err=>{
			console.log(err)
		})
		RTdata.showWaybill = true
	}
	

</script>

<style>
	page{
			font-size: 28rpx;
			background-color: #efefef;
	}
.button{
	background-color: #fc3955;
	border-radius: 15rpx;
}
.button text{
	padding: 20rpx 0rpx;
	color: #ffffff; 
	font-size: 32rpx;
	display: flex; 
	justify-content: center;
	align-items: center;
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
	background-color: #FFFFFF;
	margin: 20rpx 20rpx;
	padding: 20rpx 20rpx;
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
.tracking-right view:nth-child(3){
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
	/* margin: 15rpx 0; */
	background-color: #FFFFFF;
	/* margin: 10rpx 20rpx; */
	padding: 10rpx 20rpx;
	/* border-radius: 20rpx; */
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

.detail-view{
	display: flex;
	justify-content: flex-start;
	align-items: center;
	margin-top: 5rpx;
}
.detail-view text:nth-child(1){
	color: #bdbdbd;
}
.detail-view text:nth-child(2){
	padding-left: 40rpx;
}
.specs-view{
		background-color: #FFFFFF;
		padding: 20rpx 20rpx;
		display: flex;
		justify-content:flex-start;
		align-items: center;
	}
	.detail-image{
		position: relative;
		
	}
	.detail-image image:nth-child(1){
		width: 120rpx;
		display: block;
	}
	.detail-image image:nth-child(2){
		width: 40rpx;
		position: absolute;
		top: 5rpx;
		right: 5rpx;
	}
	.specs-image image{
		width: 120rpx;
		
		display: block;
		border-radius: 8rpx;
	}
	.specs-image{
		padding: 20rpx;
	}
	.bottome-view{
		border-top: thin solid #cbcbcb;
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		height: 100rpx;
		background-color: #ffffff; 
		padding: 20rpx 20rpx;
		display: flex;
		justify-content: flex-end;
		align-items: center;
	}
	.bottom-item{
		font-size: 32rpx;
		color: #808080; 
		border:thin solid #cbcbcb; 
		border-radius: 15rpx;
		padding: 10rpx 10rpx;
		margin-left: 20rpx;
	}
	.pay-address{
		display: flex;
		align-items: center;
		background-color: #FFFFFF;
		padding: 20rpx 0;
		
	}
	.pay-address-left image{
		display: block;
		width: 40rpx;
		height: 40rpx;
	}
	.pay-address-right image{
		display: block;
		width: 30rpx;
		height: 30rpx;
	}
	.pay-address-name{
		flex: 1;
		padding: 0 20rpx;
	}
	.pay-address-name view{
		display: flex;
		align-items: center;
	}
	.pay-address-name view text:nth-child(1){
		padding-right: 10rpx;
		font-weight: bold;
	}
	.pay-address-name view text:nth-child(2){
		color: #8b8b8d;
	}
	.my-other{
		background-color: #FFFFFF;
		margin: 20rpx 0rpx 20rpx 0rpx;
		box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
		border-radius: 10rpx;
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
		padding: 30rpx 0;
	}
	.my-other view:nth-child(2){
		border-bottom: 1rpx solid #e0e0e0;
		border-top: 1rpx solid #e0e0e0;
	}
	.my-other text{
		flex: 1;
		
	}
	.my-other-deta{
		width: 30rpx !important;
		height: 30rpx !important;
		margin: 0 !important;
	}

</style>