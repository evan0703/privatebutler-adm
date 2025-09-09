<template>
	<!-- 上传图片 -->
	<view class="goods-top" style="margin: 20rpx;border-radius: 10rpx;">
		<text style="font-weight: 900;">标题</text>
		<view><input type="text"  placeholder-class="pl-text" :value = 'goodsdata.goods_title' @input="titleInput"/></view>
		<view style="display: flex;justify-content: space-between;">
			<text style="font-weight: 900;">主图</text>
			<text style="color: #b2b2b2;" @click="editBanner" v-if="!goodsdata.banner_downloaded">编辑</text>
			<text style="color: #b2b2b2;" @click="saveBanner" v-if="goodsdata.banner_downloaded">保存</text>
		</view>
		
		<view class="goods-image" v-if="goodsdata.banner_downloaded">
			
			<view class="upload-Image"  v-for="(item,index) in goodsdata.sto_image" :key="index">
				<image :src="item.image" mode="aspectFill" @click="preView(item.image)"></image>
				
				<image src="/static/detail/shanchu.svg" mode="widthFix" @click="deleteImg(index)"></image>
			</view>
			<view @click="upImage"><image src="/static/image/shuxing-img.png" mode="aspectFill"></image></view>
		</view>
	</view>
	<!-- 上传短视频 -->
	<view class="goods-top goods-video" style="margin: 20rpx;border-radius: 10rpx;">
		<view class="video-title">
			<text>短视频(可选)</text>
			<text style="color: #b2b2b2;font-weight: normal" @click="editVideo" v-if="!goodsdata.video_downloaded">编辑</text>
			<text style="color: #b2b2b2;font-weight: normal" @click="saveVideo" v-if="goodsdata.video_downloaded">保存</text>
			<image src="/static/detail/shanchu.svg" v-if="goodsdata.sto_video != ''" @click="goodsdata.sto_video = ''"></image>
		</view>
		<block v-if="goodsdata.video_downloaded">
			<view class="goods-image" v-if="goodsdata.sto_video == ''">
				<view><image src="/static/image/shuxing-img.png" mode="aspectFill" @click="upVideo"></image></view>
			</view>
			<video v-if="goodsdata.sto_video != ''" :src="goodsdata.sto_video" object-fit="cover"></video>
		</block>
		
	</view>
	<!-- 所属分类 -->
	<view class="specs-view">
		<picker mode="selector" :range="sortArray" range-key="sort_name" @change="changeEnd">
		<view class="sort-title specs-title">
			<text>所属分类</text>
			<text>{{sort_value}}</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="widthFix"></image>
		</view>
		</picker>
	</view>
	<!-- 价格库存 -->
	<view class="specs-view price-stock">
		<view>
			<text>价格</text>
			<input type="number" @input='priceInput' :value="goodsdata.goods_price==0?String(goodsdata.goods_price):goodsdata.goods_price" :disabled="goodsdata.specs_data.length > 0 ? true : false"   cursor-spacing="50">
			<text>元</text>
		</view>
		<view>
			<text>库存</text>
			<input type="number" @input='stockInput' :value="goodsdata.stock==0?String(goodsdata.stock):goodsdata.stock" :disabled="goodsdata.specs_data.length > 0 ? true : false"   cursor-spacing="50">
			<text>件</text>
		</view>
	</view>
	<!-- 创建规格 -->
	<view class="specs-view" @click="juMp">
		<view class="specs-title">
			<text>创建规格(可选)</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="widthFix"></image>
		</view>
		<view class="specs-image" v-if="goodsdata.specs_data.length == 0 ">
			<image src="/static/image/guige-img.jpg" mode="widthFix"></image>
		</view>
		<!-- 已有规格展示 -->
		<view class="Se-specs S-flex" v-if="goodsdata.specs_data.length > 0 " v-for="(item,index) in goodsdata.specs_data" :key="index">
			<view><image :src="item.image" mode="aspectFill"></image></view>
			<view class="S-top">
				<view class="S-flex S-right">
					<text v-for="(item_S,index_S) in item.att_data" :key="index_S">{{item_S.att_val}}</text>
				</view>
				<view class="S-flex S-right S-stock">
					<text>库存</text>
					<text>{{item.stock}}件</text>
				</view>
			</view>
			<view class="S-price">{{item.price}}</view>
		</view>
	</view>
	<!-- 详情图 -->
	<view class="specs-view">
		<view style="display: flex;justify-content: space-between;padding:20rpx;">
			<text style="font-weight: 900;">详情页</text>
			<text style="color: #b2b2b2;" @click="editDetail" v-if="!goodsdata.detail_downloaded">编辑</text>
			<text style="color: #b2b2b2;" @click="saveDetail" v-if="goodsdata.detail_downloaded">保存</text>
		</view>
		<!-- <view class="specs-title"><text>商品详情</text></view> -->
		<block v-if="goodsdata.detail_downloaded">
			<view class="detail-image"  v-for="(item,index) in goodsdata.sto_detail" :key="index">
				<image :src="item.image" mode="widthFix" @click="previewDeta(item.image)"></image>
				<image src="/static/detail/delete.svg" mode="widthFix" @click="deleteDeta(index)"></image>
			</view>
			<view class="specs-image">
				<image src="/static/image/shpin-img.jpg" mode="widthFix" @click="upDetail"></image>
			</view>
		</block>
		
	</view>
	
	<!-- 底部新增分类按钮 -->
	<view style="height: 300rpx;"></view>
	<view class="newly-added-view back">
		<view class="newly-added" @click="subMit">确认更改</view>
	</view>
	
	
	
</template>

<script setup>
	
import loginVue from '../login/login.vue';
	const goodsdata = reactive({
			goods_id:'',
			goodsArray:[],
			goods_title:'',
			sto_image:[],
			sto_video:'',
			sort_value:'',
			sortArray:[],
			sort_id:'',
			goods_price:'',
			stock:'',
			specs_data:[],
			sto_detail:[],
			sold:'',
			shelves:'',
			skeckill:'',
			banner_downloaded:false,
			banner_changed:false,
			video_changed:false,
			video_downloaded:false,
			detail_changed:false,
			detail_downloaded:false,
		})
	var {
		goodsArray,
		goods_title,
		goods_id,
		sto_image,
		sto_video,
		sortArray,
		sort_value,
		sort_id,
		goods_price,
		stock,
		sto_detail,
		banner_changed,
		banner_downloaded,
		video_changed,
		video_downloaded,
		detail_changed,
		detail_downloaded,
		} = toRefs(goodsdata)
	var app = getApp()	

	
	//接受上个页面传来的值,获取初始值
	import {inIt} from '@/Acc-config/init.js'	
	import {onLoad} from '@dcloudio/uni-app'
	import {watch,reactive,toRefs,onMounted} from 'vue'
	import cloneDeep from 'lodash.clonedeep'
	onLoad(async(event)=>{
		// console.log('onLoad')
		goodsdata.goods_id = JSON.parse(event._id)
		let DB = await inIt()
		const res = await DB.database().collection('goods').doc(goodsdata.goods_id).get()
		console.log(res)
		if(res.data.sku == true){
			const res1 = await DB.database().collection('sku_data').where({sku_id:goodsdata.goods_id}).get()
			goodsdata.specs_data = res1.data[0].sku
			console.log(res1)
		}
		let db = DB.database()
		let sort_count = await db.collection('goods_sort').count()
		sort_count = sort_count.total
		// console.log(sort_count)
		let res_sort = []
		for(let i = 0;i<sort_count;i+=20){
			let list = await db.collection('goods_sort').limit(20).field({sort_name:true,_id:true}).skip(i).get()
			res_sort = res_sort.concat(list.data)
		}
		// const res2 = await DB.database().collection('goods_sort').field({_openid:false}).get()
		// console.log(res2)
		goodsdata.goodsArray = res.data
		// console.log(goodsdata.goodsArray)
		goodsdata.sortArray = res_sort
		// console.log(goodsdata.sortArray)
		goodsdata.goods_title = goodsdata.goodsArray.goods_title
		
		
		goodsdata.sort_id = goodsdata.goodsArray.category
		goodsdata.sort_value = goodsdata.sortArray.find(item=>item._id == goodsdata.sort_id).sort_name
		// goodsdata.sort_id = goodsdata.goodsArray.category
		goodsdata.goods_price = goodsdata.goodsArray.goods_price
		// console.log("价格为"+goodsdata.goods_price)
		goodsdata.stock = goodsdata.goodsArray.stock
		
		
	
		
		
		
		goodsdata.sold = goodsdata.goodsArray.sold
		goodsdata.shelves = goodsdata.goodsArray.shelves
		goodsdata.seckill = goodsdata.goodsArray.shelves
		})
	
	onMounted(async()=>{
		// console.log("onMounted")
	})
	//商品标题
	function titleInput(event){
			 goodsdata.goods_title = event.detail.value
	}
	
	async function editBanner(){
		let localImage = goodsdata.goodsArray.goods_banner
		console.log(localImage)
		localImage.forEach(item=>{
			wx.downloadFile({
			  url: item.image, 
			  success (res) {
			    if (res.statusCode === 200) {
						console.log(res)
						goodsdata.sto_image.push({image:res.tempFilePath})
			    }
			  }
			})
		})
		goodsdata.banner_downloaded = true
	}
	
	
	
	async function saveBanner(){
		
		// 1.上传横幅
		let DB = await inIt()
		const _ = DB.database().command
		if(goodsdata.banner_changed)
		{
			wx.showLoading({title: '上传中',mask:true})

			let res_banner = await new Upload().multi(goodsdata.sto_image,'image')
			setTimeout(async()=>{
				console.log(res_banner.length)
				const res1 = await DB.database().collection('goods').doc(goodsdata.goods_id).update({data:{goods_banner:res_banner,goods_cover:res_banner[0].image}})
				},500)

		}else{
			new Feedback('数据没变动','success').toast()
		}
		new Feedback('上传成功','success').toast()
	}
	
	async function editDetail(){
		let localDetails = goodsdata.goodsArray.goods_details
		// console.log(localImage)
		 localDetails.forEach(item=>{
			wx.downloadFile({
			  url: item.image, 
			  success (res) {
			    if (res.statusCode === 200) {
						goodsdata.sto_detail.push({image:res.tempFilePath})
			    }
			  }
			})
		})
		goodsdata.detail_downloaded = true
	}
	
	async function saveDetail(){
		
		// 1.上传横幅
		let DB = await inIt()
		const _ = DB.database().command
		if(goodsdata.detail_changed)
		{
			wx.showLoading({title: '上传中',mask:true})
	
			let res_detail = await new Upload().multi(goodsdata.sto_detail,'image')
			setTimeout(async()=>{
				console.log(res_detail.length)
				const res1 = await DB.database().collection('goods').doc(goodsdata.goods_id).update({data:{goods_details:res_detail}})
				},500)
	
		}else{
			new Feedback('数据没变动','success').toast()
		}
		new Feedback('上传成功','success').toast()
	}
	
	async function editVideo(){
		let localVideo = goodsdata.goodsArray.video_url
		if (localVideo != null) {
			await	wx.downloadFile({
				  url: localVideo, 
				  success (res) {
				    if (res.statusCode === 200) {
							goodsdata.sto_video=res.tempFilePath
				    }
				  }
				})
		}
		goodsdata.video_downloaded = true
	}
	
	async function saveVideo(){
		
		// 1.上传横幅
		let DB = await inIt()
		const _ = DB.database().command
		if(goodsdata.banner_changed)
		{
			wx.showLoading({title: '上传中',mask:true})
			let res_video = goodsdata.sto_video == '' ? '' : await new Upload().cloud(goodsdata.sto_video)
			setTimeout(async()=>{
				const res1 = await DB.database().collection('goods').doc(goodsdata.goods_id).update({data:{video_url:res_video}})
				},500)
	
		}else{
			new Feedback('数据没变动','success').toast()
		}
		new Feedback('上传成功','success').toast()
	}
		
	// 上传横幅图片
	import {Feedback,Upload} from '@/Acc-config/media.js'
	async function upImage(){
		goodsdata.banner_changed = true
		const local = await new Upload().image(9)
		local.forEach(item=>{
			goodsdata.sto_image.push({image:item.tempFilePath})
		})
	}
	
	// 删除横幅图片
	function deleteImg(index){
		goodsdata.banner_changed = true
		goodsdata.sto_image.splice(index,1)
	}
	
	// 预览图片
	function preView(image){
		let arr = []
		goodsdata.sto_image.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	// 所属分类
	function changeEnd(e){
		goodsdata.sort_value = goodsdata.sortArray[e.detail.value].sort_name
		goodsdata.sort_id = goodsdata.sortArray[e.detail.value]._id
	}
	
	// 价格和库存
	function priceInput(event){
		goodsdata.goods_price = event.detail.value
	}
	function stockInput(event){
		goodsdata.stock = event.detail.value
	}
	
	// 跳转规格页面
	function juMp(){
		let arr = JSON.stringify(goodsdata.specs_data)
		wx.navigateTo({
			url:'/pages/specs/specs?sku=' + arr
		})
	}
	
	// 监听创建规格后返回上一页面的值
	import {sku_val} from '@/Acc-config/answer.js'
	watch(sku_val,(newVal,oldVal)=>{
		goodsdata.specs_data = newVal
		console.log(goodsdata.specs_data)
		// 取规格里价格最小的作为封面展示
		let SORT = newVal
		let min_price = SORT.sort((A,B)=>{return (A.price - B.price)})
		goodsdata.goods_price = min_price[0].price
		// 计算总库存
		let STOCK = 0
		newVal.forEach(item=>STOCK += item.stock)
		goodsdata.stock = STOCK
	})
	

	// 上传短视频
	async function upVideo(){
		goodsdata.video_changed = true
		const local = await new Upload().image(1,'video')
		goodsdata.sto_video = local[0].tempFilePath
	}
	
	// 上传详情图
	async function upDetail(){
		goodsdata.detail_changed = true
		const local = await new Upload().image(9)
		local.forEach(item=>{
		goodsdata.sto_detail.push({image:item.tempFilePath})
		})
	}
	// 删除详情图
	function deleteDeta(index){
		goodsdata.detail_changed = true
		goodsdata.sto_detail.splice(index,1)
	}
	// 预览详情图
	function previewDeta(image){
		let arr = []
		goodsdata.sto_detail.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	
	// 提交校验
	function subMit(){
		switch(true)
		{
			case goodsdata.goods_title == '' : new Feedback('请填写标题').toast()
			break;
			/* case goodsdata.sto_image.length == 0 : new Feedback('请上传图片').toast()
			break; */
			case goodsdata.sort_value == '' : new Feedback('请选择分类').toast()
			break;
			case goodsdata.price === '' : new Feedback('请输入价格').toast()
			break;
			case goodsdata.stock === '' : new Feedback('请输入库存').toast()
			break;
			/* case goodsdata.sto_detail.length == 0 : new Feedback('请上传详情图').toast()
			break; */
			default:database()
		}
	}
	
	// 提交到数据库
	async function database(){
		let DB = await inIt()
		// console.log("当前库存是"+goodsdata.stock)
		// console.log("当前id是"+goodsdata.goods_id)
		wx.showLoading({title: '上传中',mask:true})
		
		let obj = {
			goods_title:goodsdata.goods_title,
			/* goods_banner:res_banner,
			goods_cover:res_banner[0].image,
			video_url:res_video, */
			category:goodsdata.sort_id,
			goods_price:Number(goodsdata.goods_price),
			stock:Number(goodsdata.stock),
			sku:goodsdata.specs_data.length == 0 ? false : true,
			// goods_details:res_detail,
			sold:goodsdata.sold,
			shelves:goodsdata.shelves,
			seckill:goodsdata.seckill
		}
		try{
			
			console.log(obj)
			let goods_updated =0
			// do{
				const res = await DB.database().collection('goods').doc(goodsdata.goods_id).update({data:obj})
				goods_updated = res.stats.updated
				console.log(res)
			// }while(goods_updated==0)
			
			// 获取商品的_id。上传sku
			
			
			
			
			if(goodsdata.specs_data.length > 0){
				let specs_updated = 0
				// do{
				const res4 =	await DB.database().collection('sku_data').where({sku_id:goodsdata.goods_id}).update({data:{sku:goodsdata.specs_data}})
				// }
				console.log(goodsdata.specs_data)
				
			}
			new Feedback('上传成功','success').toast()
			wx.switchTab({
				url:"/pages/commodity/commodity",
				success:function(e){
					app.globalData.sort=goodsdata.sort_value
					var page = getCurrentPages().pop()
					if (page == undefined || page == null) return
					page.onLoad()
				}
			})
			
		}catch(e){
			console.log(e)
			new Feedback('提交失败').toast()
		}
	}
	
</script>

<style>
page{
	background-color: #f2f2f2;
}
.goods-top{
	background-color: #FFFFFF;
	padding: 20rpx;
}
.pl-text{
	font-weight: 100;
}
.goods-top input{
	padding: 30rpx 0;
	color: #b2b2b2;
	/* font-weight: bold; */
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
	margin-top: 40rpx;
	font-weight: bold;
}
.video-title{
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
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