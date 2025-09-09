<template>
	<view class="sort-Header sort-position" v-if="banner_data.length > 0">
		<text>横幅图片</text>
		<text>操作</text>
	</view>
	<view style="height: 90rpx;"></view>
	<view class="sort-Header sort-table" v-for="(item,index) in banner_data" :key="index">
		<image :src="item.banner_cover" mode="aspectFill"></image>
		<text class="sort-but" @click="deLete(item._id,index)">删除</text>
	</view>
	<!-- 没有数据的提示 -->
	<view class="Tips" v-if="banner_data.length === 0">你还没有横幅数据</view>
	<!-- 底部 -->
	<view style="300rpx"></view>
	<view class="newly-added-view">
		<view class="newly-added" @click="show = true">新增横幅</view>
	</view>
	<!-- 弹窗 -->
	<page-container :show="show" position="bottom" bindenter="onEnter">
		<view class="space-view">
			<view class="modify-sub modify-padding">
				<image src="/static/detail/guanbi.svg" mode="widthFix" @click="show = false"></image>
				<text>新增横幅</text>
				<text @click="subMit">提交</text>
			</view>
			<view class="upload-cover">
				<image src="/static/image/miaosha-img.jpg" mode="aspectFill" v-if="banner_cover == ''" @click="upImage"></image>
				<image :src="banner_cover" mode="aspectFill"></image>
				<image src="../../static/detail/shanchu-goods.svg" mode="widthFix" v-if="banner_cover != ''" @click="banner_cover = ''"></image>
			</view>
			<view class="relation relation-back" @click="addTo">
				<text>关联分类</text>
				<text class="over-text">{{re_goods.sort_name == '' ? '添加' : re_goods.sort_name}}</text>
			</view>
		</view>
	</page-container>
</template>

<script setup>
	import {ref,onMounted,reactive,toRefs,watch} from 'vue'
	import {inIt} from '@/Acc-config/init.js'
	function onEnter(){}
	const show = ref(false)
	
	onMounted(()=>{
		getBanner()
		// updatesort()
	})
	
	const data = reactive({
		banner_data:[],
		banner_cover : '',
		re_goods:{
			/* title:'',
			goods_id:'',
			video_url:'' */
			sort_id:'',
			sort_name:''
		}
	})
	const {banner_data,banner_cover,re_goods} = toRefs(data)
	// 获取数据
	async function getBanner(){
		let DB = await inIt()
		let res = await DB.database().collection('banner').get()
		data.banner_data = res.data
	}
	async function updatesort(){
		let DB = await inIt()
		let db = DB.database()
		let sort_count = await db.collection('goods_sort').count()
		sort_count = sort_count.total
		console.log(sort_count)
		let all_sort = []
		for(let i = 0;i<sort_count;i+=20){
			let list = await db.collection('goods_sort').skip(i).get()
			all_sort = all_sort.concat(list.data)
		}
		console.log(all_sort)
		let goods_count = await db.collection('goods').count()
		goods_count = goods_count.total
		console.log(goods_count)
		let all_goods = []
		
		for(let i = 0;i<goods_count;i+=20){
			let list = await db.collection('goods').skip(i).get()
			all_goods = all_goods.concat(list.data)
		}
		console.log(all_goods)
		all_goods.forEach(item=>{
			let sort_id = all_sort.find(it => it.sort_name == item.category)
			if(sort_id!=undefined){
				sort_id = sort_id._id
				console.log(sort_id)
				let res =  db.collection('goods').where({ _id: item._id }).update({ data: { category: sort_id } })
				console.log(res)
			}
			
		})
	}
	
	// 上传轮播图
	import {Feedback,Upload} from '@/Acc-config/media.js'
	async function upImage(){
		const local = await new Upload().image()
		wx.showLoading({title: '正在上传',mask:true})
		const res = await new Upload().cloud(local[0].tempFilePath)
		data.banner_cover = res
		wx.hideLoading()
	}
	
	// 去选择关联商品
	function addTo(){
		const rel_id = data.banner_data.map(item=>item.sort_id)
		console.log(rel_id)
		const str_id = JSON.stringify(rel_id)
		console.log(str_id)
		wx.navigateTo({
			url:'/pages/goods-list/list?ref_id=' + str_id
		})
	}
	
	// 监听关联的商品
	import {select_goods} from '@/Acc-config/answer.js'
	watch(select_goods,(newVal,oldVal)=>{
		// data.re_goods.title = newVal.goods_title
		// data.re_goods.goods_id = newVal.goods_id
		// data.re_goods.video_url = newVal.video_url
		data.re_goods.sort_id = newVal.sort_id
		data.re_goods.sort_name = newVal.sort_name
	})
	
	// 提交
	function subMit(){
		switch(true){
			case data.banner_cover == '' : new Feedback('请上传封面图').toast()
			break;
			case data.re_goods.sort_name == '' : new Feedback('请关联一个商品').toast()
			break;
			default:database()
		}
	}
	
	// 提交数据库
	async function database(){
		wx.showLoading({title: '正在提交',mask:true})
		let obj = {banner_cover:data.banner_cover,sort_id:data.re_goods.sort_id}
		try{
			let DB = await inIt()
			await DB.database().collection('banner').add({data:obj})
			show.value = false
			data.banner_cover = '';
			data.re_goods.sort_name = ''
			wx.hideLoading()
			getBanner()
		}catch(e){
			new Feedback('提交失败').toast()
		}
	}
	
	// 删除
	async function deLete(id,index){
		console.log(id)
		try{
			let DB = await inIt()
			await DB.database().collection('banner').doc(id).remove()
			data.banner_data.splice(index,1)
			new Feedback('删除成功','success').toast()
		}catch(e){
			console.log(e)
			new Feedback('删除失败').toast()
		}
	}
	
	
	
</script>

<style scoped>
.modify-padding{
	padding-bottom: 60rpx !important;
}
.upload-cover{
	position: relative;
}
.upload-cover image:nth-child(1){
	width: 100%;
	height: 380rpx;
	display: block;
}
.upload-cover image:nth-child(2){
	width: 40rpx;
	height: 40rpx;
	position: absolute;
	top: 6rpx;
	right: 6rpx;
}
.relation-back{
	background-color: #f7f7f7 !important;
	color: #000000 !important;
}
.over-text{
	color: #ed6b51 !important;
}
</style>