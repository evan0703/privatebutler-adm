<template>
	
	<view class="store-text" style="">
		<view class="text-detail" style="">
			<text>店名</text>
			<input type="text" v-model="store.name" placeholder="请输入店名"  cursor-spacing="50">
		</view>
		<view class="text-detail">
			<text>地址</text>
			<input type="text" v-model="store.address"  placeholder="请输入地址"  cursor-spacing="50">
		</view>
		<view class="text-detail">
			<text>联系人</text>
			<input type="number" v-model="store.contact"  placeholder="请输入联系人"  cursor-spacing="50">
		</view>
		<view class="text-detail">
			<text>电话</text>
			<input type="number" v-model="store.phone"  placeholder="请输入联系电话"  cursor-spacing="50">
		</view>
		<view class="text-detail">
			<text>标语</text>
			<input type="text" v-model="store.slogan"  placeholder="请输入标语"  cursor-spacing="50">
		</view>
		<view class="text-detail">
			<text>网址</text>
			<input type="text" v-model="store.website"  placeholder="请输入网址"  cursor-spacing="50">
		</view>
	</view>
	
	<view class="goods-top">
		<text class="title">店铺logo</text>
		<view class="goods-image">
			<view class="upload-Image" v-if="image!=''" >
				<image :src="image" mode="aspectFill" @click="preView"></image>
				<image src="/static/detail/delete.svg" mode="widthFix" @click="deleteImg"></image>
			</view>
			<view @click="upImage" v-if="image== ''"><image src="/static/image/shuxing-img.png" mode="aspectFill"></image></view>
		</view>
	</view>
	
	<view class="goods-top">
		<text class="title">二维码</text>
		<view class="goods-image">
			<view class="upload-Image" v-if="card_image!=''" >
				<image :src="card_image" mode="aspectFill" @click="preViewCard"></image>
				<image src="/static/detail/delete.svg" mode="widthFix" @click="deleteImgCard"></image>
			</view>
			<view @click="upcard_image" v-if="card_image== ''"><image src="/static/image/shuxing-img.png" mode="aspectFill"></image></view>
		</view>
	</view>
	
	<!-- 底部新增分类按钮 -->
	<view style="height: 300rpx;"></view>
	<view class="newly-added-view back">
		<view class="newly-added" @click="subMit">确认更改</view>
	</view>
	
	
	
</template>

<script setup>
	import {watch,reactive,toRefs,onMounted} from 'vue'
	
	const data = reactive({store:{name:'',address:'',contact:'',phone:'',logo:'',slogan:'',qrcode:'',_id:'',website:''},image:'',card_image:''})
	const {store,image,card_image} = toRefs(data)
	
	import {inIt} from '@/Acc-config/init.js'
	onMounted(async()=>{
		let DB = await inIt()
		const res = await DB.database().collection('store').get()
		if (res.data.length>0){
			data.store = res.data[0]
			}
		console.log(res)
		if (data.store.logo != null){
			wx.downloadFile({
			  url: data.store.logo, 
			  success (res) {
			    if (res.statusCode === 200) {
						data.image = res.tempFilePath
			    }
			  }
			})
		}
		if (data.store.qrcode != null){
			wx.downloadFile({
			  url: data.store.qrcode, 
			  success (res) {
			    if (res.statusCode === 200) {
						data.card_image = res.tempFilePath
			    }
			  }
			})
		}
		console.log(data.image)
		console.log(data.store)
		console.log(data.card_image)
	})

	// 上传横幅图片
	import {Feedback,Upload} from '@/Acc-config/media.js'
	
	async function upImage(){
		const local = await new Upload().image(9)
		console.log(local)
		data.image = local[0].tempFilePath
		console.log(data.image)
	}
	
	// 删除logo图片
	function deleteImg(){
		data.image = ''
	}
	
	// 预览图片
	function preView(){
		let arr = [data.image]
		new Upload().preview(data.image,arr)
	}
	
	async function upcard_image(){
		const local = await new Upload().image(9)
		console.log(local)
		data.card_image = local[0].tempFilePath
		console.log(data.card_image)
	}
	
	// 删除横幅图片
	function deleteImgCard(){
		data.card_image = ''
	}
	
	// 预览图片
	function preViewCard(){
		let arr = [data.card_image]
		new Upload().preview(data.card_image,arr)
	}
	
	
	// 提交校验
	function subMit(){
		console.log(data.store.address)
		// let phone = /^[1][3,4,5,7,8,9][0-9]{9}$/
		switch(true)
		{
			case data.store.name == '' : new Feedback('请填写店名').toast()
			break;
			case data.store.address == '' : new Feedback('请填写地址').toast()
			break;
			case data.store.contact == '' : new Feedback('请填写联系人').toast()
			break;
			case data.store.phone =='': new Feedback('请输入联系电话').toast()
			break;
			case data.store.slogan =='': new Feedback('请输入标语').toast()
			break;
			// case !phone.test(data.store.phone): new Feedback('手机号格式不对').toast()
			// break;
			case data.image == '' : new Feedback('请上传logo').toast()
			break;
			
			default:database()
		}
	}
	
	// 提交到数据库
	async function database(){
		wx.showLoading({title: '上传中',mask:true})
		console.log(data.image)
		let logo = await new Upload().cloud(data.image)
		console.log(logo)
		var qrcode = ''
		if (data.card_image!=''){
			qrcode = await new Upload().cloud(data.card_image)
		}
		
		let obj = {
			name:data.store.name,
			address:data.store.address,
			contact:data.store.contact,
			phone:data.store.phone,
			slogan:data.store.slogan,
			logo,
			qrcode,
			website:data.store.website,
		}
		try{
			let DB = await inIt()
			if(data.store._id == ''){
				const res = await DB.database().collection('store').add({data:obj})
				console.log(res)
			}else{
				let store_updated =0
				do{
					const res1 = await DB.database().collection('store').where({_id:data.store._id}).update({data:obj})
					store_updated = res1.stats.store_updated
				}while(store_updated ==0)
			}

			new Feedback('上传成功','success').toast()
			/* wx.switchTab({
							url:"/pages/my-page/my-page"
						}) */
		}catch(e){
			console.log(e)
			new Feedback('提交失败').toast()
		}
	}
	
</script>

<style>
page{
	background-color: #f2f2f2;
	font-size: 28rpx;
}
.store-text{
	margin: 20rpx 20rpx;
	padding: 20rpx 20rpx;
	border-radius: 10rpx;
	background-color: #ffffff;
}
.text-detail{
	display: flex;
	justify-content: space-between;
	align-items: center;
	
	border-bottom: thin solid #e6e6e6;
	padding: 16rpx 0rpx;
}
.text-detail text{
	width: 120rpx;
	text-align: justify;
	text-align-last: justify;
	text-justify: distribute-all-lines;
	color: #999999;
	display: inline-block;
}
.text-detail input{
	text-align: start;
	flex: 1;
	padding-left: 60rpx;
}
.title{
	width: 120rpx;
	text-align: justify;
	text-align-last: justify;
	text-justify: distribute-all-lines;
	color: #999999;
	display: inline-block;
}
.goods-top{
	background-color: #FFFFFF;
	padding: 20rpx;
	margin: 20rpx 20rpx;
	border-radius: 10rpx;
}
.pl-text{
	font-weight: 100;
}
.goods-top input{
	padding: 30rpx 0;
	font-weight: bold;
}
.goods-image{
	display: flex;
	flex-wrap: wrap;
}
.goods-image view{
	width: calc(33.3% - 5rpx*2);
	height: 200rpx;
	margin: 5rpx;
}
.goods-image image{
	width: 100%;
	height: 100%;
	display: block;
	border-radius: 7rpx;
}
.upload-Image {
	position: relative;
}
.upload-Image image:nth-child(2){
	width: 30rpx !important;
	height: 30rpx !important;
	position: absolute;
	top: 0;
	right: 0;
}
/* 视频 */
.goods-video{
	margin: 20rpx 20rpx;
	
}
.video-title{
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
	color: #999999;
}
.video-title image{
	width: 35rpx;
	height: 35rpx;
	display: block;
}
.goods-video video{
	height: 400rpx;
	width: 100%;
}
/* 所属分类 */
.sort-title text:nth-child(1){
	flex: 1;
}
.sort-title text:nth-child(2){
	padding-right: 20rpx;
}
/* 价格，库存 */
.price-stock view{
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 20rpx;
}
.price-stock view:nth-child(1){
	padding-bottom: 20rpx;
}
.price-stock text:nth-child(1){
	flex: 1;
}
.price-stock input{
	padding: 0 20rpx;
	text-align: right;
}
.I-style{
	color: #a8a8a8;
	font-size: 28rpx !important;
}
/* 规格 */
.specs-view{
	background-color: #FFFFFF;
	margin: 40rpx 20rpx;
	border-radius: 8rpx;
}
.specs-title image{
	width: 35rpx;
	height: 35rpx;
	display: block;
}
.specs-title{
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 20rpx;
	font-weight: bold;
}
.specs-image image{
	width: 100%;
	height: 100%;
	display: block;
	border-radius: 8rpx;
}
.specs-image{
	padding: 20rpx;
}
.detail-image{
	position: relative;
}
.detail-image image:nth-child(1){
	width: 100%;
	height: 100%;
	display: block;
}
.detail-image image:nth-child(2){
	width: 40rpx;
	height: 40rpx;
	position: absolute;
	top: 5rpx;
	right: 5rpx;
}
/* 已选规格 */
.S-flex{
	display: flex;
	align-items: center;
}
.S-flex image{
	width: 100rpx;
	height: 100rpx;
	display: block;
	border-radius: 8rpx;
}
.Se-specs{
	padding: 20rpx;
	border-bottom: 1rpx solid #e6e6e6;
}
.S-top{
	flex: 1;
}
.S-top view:nth-child(1){
	padding-bottom: 10rpx;
}
.S-right text{
	padding: 0 20rpx;
}
.S-stock{
	color: #c3c3c3;
}
.S-price{
	font-weight: bold;
}
/* 底部 */
.back{
	background-color: #fafafa !important;
	padding-top: 10rpx !important;
}
</style>