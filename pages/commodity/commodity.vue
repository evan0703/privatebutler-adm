<template>
	<view class="sort-view">
		<!-- 左边 -->
		<scroll-view class="sort-left" scroll-y>
			<text v-for="(item,index) in sort" :key="index"
			:class="{addto:index == num}"
			@click="seLect(index,item.sort_name,item._id)"
			>{{item.sort_name}}</text>
			
		</scroll-view>
		<!-- 右边 -->
		<view class="sort-right">
			<view class="Commodity" v-for="(item,index) in goods" :key="index">
				<view class="Com-detail">
					<view class="Com-image">
						<image :src="item.goods_cover" mode="aspectFill"></image>
					</view>
					<view class="Com-price">
						<text class="Com-title over-text">{{item.goods_title}}</text>
						<text class="stock-view">库存 {{item.stock}}</text>
						<text class="Real-price">¥{{item.goods_price}}</text>
					</view>
				</view>
				
				<view class="Button-rig">
						<text class="shelf-true" v-if="item.shelves" @click="shelf(item._id,index,false)">下架</text>	
						<text class="shelf-false" v-if="item.shelves == false" @click="shelf(item._id,index,true)">重新上架</text>	
						<text class="shelf-true"  @click="goodsUpdate(item._id)">修改</text>	
						<text class="shelf-true"  @click="goodsDelete(item._id)">删除</text>
				</view>
				
			</view>
		<!-- 加载提示 -->
		<view class="loading-hei">
			<Loading v-if="loading"></Loading>
		</view>
		<view style="height: 100rpx;"></view>
		</view>
	</view>
	<!-- 底部 -->
	<view class="manage">
		<text @click="rootSoRt">管理分类</text>
		<text @click="rootGoods">添加商品</text>
	</view>
</template>

<script setup>
	import {reactive,toRefs,ref} from 'vue'
	import {onLoad,onShow,onReachBottom} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'
	import Loading from '@/pages/public-view/loading.vue'
	import cloneDeep from 'lodash.clonedeep'
	var app = getApp()
	
	onLoad(async(event)=>{
		
		
		// console.log(sort)
		// 请求分类的数据
		let DB = await inIt()
		const _ = DB.database().command
		// const res_sort = await DB.database().collection('goods_sort').where({quantity:_.gt(0)}).get()
		// console.log(res_sort)
		let db = DB.database()
		let sort_count = await db.collection('goods_sort').count()
		sort_count = sort_count.total
		let all_sort = []
		for(let i = 0;i<sort_count;i+=20){
			let list = await db.collection('goods_sort').where({quantity:_.gt(0)}).limit(20).field({sort_name:true,_id:true}).skip(i).get()
			all_sort = all_sort.concat(list.data)
		}
		const res_sort = all_sort
		
		if(res_sort.length > 0){
			data.sort = res_sort.sort(function(a,b){
				return b.quantity - a.quantity
			})
			var sort= data.sort[0].sort_name
			var id = data.sort[0]._id
			var index = 0
			let global_sort =cloneDeep(app.globalData.sort) 
			if(global_sort!=''){
				 sort = global_sort
				 console.log(sort)
				 index = data.sort.findIndex(item=>{
					return item.sort_name == sort
				})
				const res = data.sort.find(item=>{
					return item.sort_name == sort
				})
				
				console.log(res)
				id = res._id
				app.globalData.sort=''
			}
			seLect(index,sort,id)
		}
		
	})
	onShow(async()=>{
		/* const res_sort = await DB.database().collection('goods_sort').where({quantity:_.gt(0)}).field({sort_name:true}).get()
		console.log(data.num,data.sort_name,data.sort_id)
		data.goods = res_goods.data
		seLect(data.num,data.sort_name,data.sort_id) */
		console.log(app.globalData.sort)
	})
	
	const data = reactive({
		sort:[],//分类数据
		goods:[],//商品数据
		num:0,
		sort_name:'',
		sort_id:''
	})
	const {sort,goods,num} = toRefs(data)

	// 请求数据库数据
	let field_obj = {goods_title:true,goods_cover:true,goods_price:true,stock:true,shelves:true}
	async function gooDs(){
		// 请求分类的数据
		let DB = await inIt()
		const _ = DB.database().command
		let db = DB.database()
		let sort_count = await db.collection('goods_sort').count()
		sort_count = sort_count.total
		let all_sort = []
		for(let i = 0;i<sort_count;i+=20){
			let list = await db.collection('goods_sort').where({quantity:_.gt(0)}).limit(20).field({sort_name:true,_id:true}).skip(i).get()
			all_sort = all_sort.concat(list.data)
		}
		const res_sort = all_sort
		// const res_sort = await DB.database().collection('goods_sort').where({quantity:_.gt(0)}).field({sort_name:true,_id:true}).get()
		console.log(res_sort)
		// 请求商品数据
		if(res_sort.data.length > 0){
			const res_goods = await DB.database().collection('goods').where({category:res_sort.data[0]._id}).limit(10).field(field_obj).get()
			if (res_goods.data.length > 0){console.log(res_goods)
			data.sort = res_sort.data
			data.goods = res_goods.data
			data.sort_name = res_sort.data[0].sort_name
			data.sort_id = res_sort.data[0]._id
			data.num = 0
			page_n.value = 0}
			
		}
		
	}
	
	// 选中分类
	async function seLect(index,sort_name,id){
		data.num = index
		data.sort_name = sort_name
		data.sort_id = id
		let DB = await inIt()
		const res_goods = await DB.database().collection('goods').where({category:id}).limit(10).field(field_obj).get()
		console.log(res_goods)
		data.goods = res_goods.data
	}
	
	// 下架
	import {Feedback} from '@/Acc-config/media.js'
	async function shelf(id,index,value){
		let DB = await inIt()
		try{
			await DB.database().collection('goods').doc(id).update({data:{shelves:value}})
			data.goods[index].shelves = value
			// 下架之后对该分类的数量自减
			const _ = DB.database().command
			await DB.database().collection('goods_sort').doc(data.sort_id).update({data:{quantity: _.inc(value==false?-1:1)}})
		}catch(e){
			new Feedback('下架失败','none').toast()
		}
	}
	
	//删除商品
	function goodsDelete(id,index){
		wx.showModal({
		content: '确定要删除吗？',
		  success: async function (sm) {
		    if (sm.confirm) {
		      // 用户点击了确定 可以调用删除方法了
					let DB = await inIt()
					try{
						const _ = DB.database().command
						await DB.database().collection('goods_sort').doc(data.sort_id).update({data:{quantity: _.inc(-1)}})
						await DB.database().collection('goods').doc(id).remove()
						data.goods.splice(index,1)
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
	//修改商品
	function goodsUpdate(id){
		const str_id = JSON.stringify(id)
		wx.navigateTo({
		  url: '/pages/goods-admin/goods-update?_id=' + str_id
		})
	}
	
	// 上拉加载
	let loading = ref(false)
	let page_n = ref(0)
	onReachBottom(async()=>{
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		let DB = await inIt()
		const res_goods = await DB.database().collection('goods').where({category:data.sort_id}).limit(10).skip(sk).field(field_obj).get()
		data.goods = [...data.goods,...res_goods.data]
		loading.value = false
	})
	
	import {onPullDownRefresh} from '@dcloudio/uni-app'
	//下拉刷新
	onPullDownRefresh(()=>{
		console.log('下拉刷新')
		page_n.value = 0
		data.sort =[]
		data.goods = []
		loading.value = true
		// wx.showNavigationBarLoading()
		// wx.showLoading({
		//           title: '刷新中...',
		//         })
		gooDs().then(()=>{
			// wx.hideLoading()
			// wx.hideNavigationBarLoading()
			loading.value = false
			wx.stopPullDownRefresh()
		})
	}) 
	
	
	// 跳转分类
	function rootSoRt(){
		wx.navigateTo({
			url:'/pages/sort-admin/sort'
		})
	}
	// 新增商品
	function rootGoods(){
		wx.navigateTo({
			url:'/pages/goods-admin/goods'
		})
	}
	
	
	
	
	
	
	
	
	
</script>

<style scoped>
.sort-view{
	display: flex;
}
.sort-left{
	width: 200rpx;
	text-align: center;
	background-color: #f6f6f6;
	height: 100vh;
	position: fixed;
	left: 0;
	top: 0;
	/* bottom: 0; */
}

.sort-left text{
	display: block;
	color: #5f5f5f;
	padding: 20rpx 0;
	border-bottom: 1px solid #FFFFFF;
	font-size: 28rpx;
}
.addto{
	background-color: #FFFFFF;
	font-weight: bold;
}
/* 右边 */
.sort-right{
	margin: 0 20rpx 0 220rpx;
	flex: 1;
}
.Com-image image{
	display: block;
	width: 150rpx;
	height: 150rpx;
	border-radius: 10rpx;
}
.Commodity text{
	display: block;
}
.Commodity{
	margin-bottom: 50rpx;
}
.Com-detail{
	display: flex; 
}
.Com-price{
	flex: 1;
	padding-left: 20rpx;
}

.Com-title{
	font-weight: bold;
}
.stock-view{
	padding: 10rpx 0;
	color: #c1c1c1;
	font-size: 26rpx;
}
.Real-price{
	color: #b1865b;
	font-weight: bold;
}
.Button-rig{
	display: flex;
	justify-content: flex-end;
	padding-top: 20rpx;
}
.Button-rig text{
	border-radius: 7rpx;
	padding: 7rpx 20rpx;
	margin-left: 20rpx;
	font-size: 26rpx;
}
.shelf-true{
	color: #FFFFFF;
	background-color: #E64340;
}
.shelf-false{
	background-color: #F8F8F8;
	color: rgba(0, 0, 0, 0.2);
}
/* 底部 */
.manage{
	position: fixed;
	bottom: 0;
	right: 0;
	left: 200rpx;
	display: flex;
	justify-content: space-between;
}
.manage text{
	width: 50%;
	text-align: center;
	padding: 20rpx 0;
}
.manage text:nth-child(1){
	background-color: antiquewhite;
}
.manage text:nth-child(2){
	background-color: aliceblue;
}
</style>