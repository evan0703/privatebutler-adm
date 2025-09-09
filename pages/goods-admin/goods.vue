<template>
	<!-- 上传图片 -->
	<view class="goods-top" style="margin: 20rpx;border-radius: 10rpx;">
		<text style="font-weight: 900;">标题</text>
		<view><input type="text" v-model="cover.goods_title" placeholder="请输入商品标题" placeholder-class="pl-text"/></view>
		<view style="font-weight: 900;padding-bottom: 20rpx;">主图</view>
		<view class="goods-image">
			<view class="upload-Image" v-if="cover.sto_image.length > 0" v-for="(item,index) in cover.sto_image" :key="index">
				<image :src="item.image" mode="aspectFill" @click="preView(item.image)"></image>
				<image src="/static/detail/shanchu-goods.svg" mode="widthFix" @click="deleteImg(index)"></image>
			</view>
			<view ><image src="/static/image/shuxing-img.png" mode="aspectFill" @click="upImage"></image></view>
		</view>
	</view>
	<!-- 上传短视频 -->
	<view class="goods-top goods-video" style="margin: 20rpx;border-radius: 10rpx;">
		<view class="video-title">
			<text>上传短视频(可选)</text>
			<image src="/static/detail/shanchu.svg" v-if="video.sto_video != ''" @click="video.sto_video = ''"></image>
		</view>
		<view class="goods-image" v-if="video.sto_video == ''">
			<view><image src="/static/image/shuxing-img.png" mode="aspectFill" @click="upVideo"></image></view>
		</view>
		<video v-if="video.sto_video != ''" :src="video.sto_video" object-fit="cover"></video>
	</view>
	<!-- 所属分类 -->
	<view class="specs-view">
		<picker mode="selector" :range="sortArray" range-key="sort_name" @change="changeEnd" >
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
			<input type="number" @input='priceInput' :value="String(priceinv.price)" :disabled="specs.specs_data.length > 0 ? true : false" placeholder="请输入价格" placeholder-class="I-style" cursor-spacing="50">
			<text>元</text>
		</view>
		<view>
			<text>库存</text>
			<input type="number" v-model="stock" :disabled="specs.specs_data.length > 0 ? true : false" placeholder="请输入库存" placeholder-class="I-style" cursor-spacing="50">
			<text>件</text>
		</view>
	</view>
	<!-- 创建规格 -->
	<view class="specs-view" @click="juMp">
		<view class="specs-title">
			<text>创建规格(可选)</text>
			<image src="/static/detail/xiangyou-jiantou.svg" mode="widthFix"></image>
		</view>
		<view class="specs-image" v-if="specs.specs_data.length == 0 ">
			<image src="/static/image/guige-img.jpg" mode="widthFix"></image>
		</view>
		<!-- 已有规格展示 -->
		<view class="Se-specs S-flex" v-if="specs.specs_data.length > 0 " v-for="(item,index) in specs.specs_data" :key="index">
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
		<view class="specs-title"><text>商品详情</text></view>
		<view class="detail-image" v-if="detail.sto_detail.length > 0" v-for="(item,index) in detail.sto_detail" :key="index">
			<image :src="item.image" mode="widthFix" @click="previewDeta(item.image)"></image>
			<image src="/static/detail/shanchu-goods.svg" mode="widthFix" @click="deleteDeta(index)"></image>
		</view>
		<view class="specs-image">
			<image src="/static/image/shpin-img.jpg" mode="widthFix" @click="upDetail"></image>
		</view>
	</view>
	
	<!-- 底部新增分类按钮 -->
	<view style="height: 300rpx;"></view>
	<view class="newly-added-view back">
		<view class="newly-added" @click="subMit">上架售卖</view>
	</view>
	
	
	
</template>

<script setup>
	import {watch,reactive,toRefs,onMounted,ref} from 'vue'
	import {onReachBottom} from '@dcloudio/uni-app'
	
	var app = getApp()
	
	// 价格和库存
	const priceinv = reactive({price:'',stock:''})
	const {price,stock} = toRefs(priceinv)
	
	function priceInput(event){
		priceinv.price = event.detail.value
	}
	
	// 跳转规格页面
	function juMp(){
		let arr = JSON.stringify(specs.specs_data)
		wx.navigateTo({
			url:'/pages/specs/specs?sku=' + arr
		})
	}
	
	// 监听创建规格后返回上一页面的值
	import {sku_val} from '@/Acc-config/answer.js'
	const specs = reactive({specs_data:[]})
	watch(sku_val,(newVal,oldVal)=>{
		specs.specs_data = newVal
		// 取规格里价格最小的作为封面展示
		let SORT = newVal
		let min_price = SORT.sort((A,B)=>{return (A.price - B.price)})
		priceinv.price = min_price[0].price
		console.log(priceinv.price)
		// 计算总库存
		let STOCK = 0
		newVal.forEach(item=>STOCK += item.stock)
		priceinv.stock = STOCK
	})
	
	// 上传横幅图片
	import {Feedback,Upload} from '@/Acc-config/media.js'
	const cover = reactive({goods_title:'',sto_image:[]})
	async function upImage(){
		const local = await new Upload().image(9)
		local.forEach(item=>{
			cover.sto_image.push({image:item.tempFilePath})
		})
	}
	
	// 删除横幅图片
	function deleteImg(index){
		cover.sto_image.splice(index,1)
	}
	
	// 预览图片
	function preView(image){
		let arr = []
		cover.sto_image.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	// 上传短视频
	const video = reactive({sto_video:''})
	async function upVideo(){
		const local = await new Upload().image(1,'video')
		video.sto_video = local[0].tempFilePath
	}
	

	 function getListCount() {
	  return new Promise(async(resolve, reject) => {
			let DB = await inIt()
			let db = DB.database()
	    db.collection('goods_sort').count().then(res => {
	      resolve(res.total);
	    }).catch(e => {
	      console.log(e)
	      reject("查询失败")
	    })
	  })
	}
	
	 function getListIndexSkip(skip) {
	  return new Promise(async(resolve, reject) => {
			let DB = await inIt()
			let db = DB.database()
	    let statusList = []
	    let selectPromise;	
	    if (skip > 0) {
	      selectPromise = db.collection('goods_sort').skip(skip).get()
	    } else {
	      //skip值为0时，会报错
	      selectPromise = db.collection('goods_sort').get()
	    }
	    selectPromise.then(res => {
	      resolve(res.data);
	    }).catch(e => {
	      console.error(e)
	      reject("查询失败!")
	    })
	  })
	}
	
	function getlist(){
		return new Promise((resolve,reject)=>{
			getListCount().then(res => {
			     let count = res
			     let list = []
			     for (let i = 0; i < count ; i += 20) {
			       getListIndexSkip(i).then(res => {
			           list = list.concat(res);
			           if (list.length == count ) {
			             resolve(list)
			           }
			         })
			         .catch(e => {
			           console.error(e)
			           reject("查询失败")
			         })
			     }
			   })
		})
	}
	 
	 




	// 所属分类
	import {inIt} from '@/Acc-config/init.js'
	onMounted(async()=>{
		// let DB = await inIt()
		// const res = await DB.database().collection('goods_sort').field({_openid:false}).get()
		 getlist().then(val=>{
			 console.log(val)
			 sortdata.sortArray = val
			 console.log(sortdata.sortArray)
			 })
		
	})
	const sortdata = reactive({
		sortArray:[],
		sort_value:'',
		sort_id:'',//分类的id，用于提交数据时对选中的分类下的quantity++
	})
	const {sortArray,sort_value} = toRefs(sortdata)
	
	let loading = ref(false)
	let page_n = ref(0)
	/* onReachBottom(async()=>{
		loading.value = true
		page_n.value++
		let sk = page_n.value * 20
		let DB = await inIt()
		const res = await DB.database().collection('goods_sort').limit(20).skip(sk).field({_openid:false}).get()
		sortdata.sortArray = [...sortdata.sortArray,...res.data]
		loading.value = false
	}) */
	
	function changeEnd(e){
		sortdata.sort_value = sortdata.sortArray[e.detail.value].sort_name
		sortdata.sort_id = sortdata.sortArray[e.detail.value]._id
	}
	
	// 上传详情图
	const detail = reactive({sto_detail:[]})
	async function upDetail(){
		const local = await new Upload().image(9)
		local.forEach(item=>{
			detail.sto_detail.push({image:item.tempFilePath})
		})
	}
	// 删除详情图
	function deleteDeta(index){
		detail.sto_detail.splice(index,1)
	}
	// 预览详情图
	function previewDeta(image){
		let arr = []
		detail.sto_detail.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	
	// 提交校验
	function subMit(){
		console.log(priceinv.price == '')
		switch(true)
		{
			case cover.goods_title == '' : new Feedback('请填写标题').toast()
			break;
			case cover.sto_image.length == 0 : new Feedback('请上传图片').toast()
			break;
			case sortdata.sort_id == '' : new Feedback('请选择分类').toast()
			break;
			case priceinv.price ==='': new Feedback('请输入价格').toast()
			break;
			case priceinv.stock === '' : new Feedback('请输入库存').toast()
			break;
			case detail.sto_detail.length == 0 : new Feedback('请上传详情图').toast()
			break;
			default:database()
		}
	}
	
	// 提交到数据库
	async function database(){
		wx.showLoading({title: '上传中',mask:true})
		// 1.上传横幅
		let res_banner = await new Upload().multi(cover.sto_image,'image')
		// 2.上传详情图
		let res_detail = await new Upload().multi(detail.sto_detail,'image')
		// 3.短视频，存在短视频再上传
		let res_video = video.sto_video == '' ? '' : await new Upload().cloud(video.sto_video)
		let obj = {
			goods_title:cover.goods_title,
			goods_banner:res_banner,
			goods_cover:res_banner[0].image,
			video_url:res_video,
			category:sortdata.sort_id,
			goods_price:Number(priceinv.price),
			stock:Number(priceinv.stock),
			sku:specs.specs_data.length == 0 ? false : true,
			goods_details:res_detail,
			sold:0,
			shelves:true,
			seckill:false
		}
		try{
			let DB = await inIt()
			const res = await DB.database().collection('goods').add({data:obj})
			// 获取商品的_id。上传sku
			if(specs.specs_data.length > 0){
				await DB.database().collection('sku_data').add({data:{sku_id:res._id,sku:specs.specs_data}})
			}
			// 对选择的分类下的数量++
			const _ = DB.database().command
			await DB.database().collection('goods_sort').doc(sortdata.sort_id).update({data:{quantity:_.inc(1)}})
			new Feedback('上传成功','success').toast()
			wx.switchTab({
							url:"/pages/commodity/commodity",
							success:function(e){
								app.globalData.sort=sortdata.sort_value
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