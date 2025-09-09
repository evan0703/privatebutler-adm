<template>
	
	<view>
		<block v-for="(item,index) in images" :key="index">
		<image :src="item.image" mode="widthFix" style="width: 100%;"></image>
		</block>
	</view>
	<view style="height: 200rpx;"></view>
	<view class="newly-added-view">
		<view class="newly-added" @click="readyToGo">准备出发</view>
	</view>
</template>

<script setup>
	import {ref,onMounted,reactive,toRefs,watch} from 'vue'
	import {onLoad,onShow,onReady,onUnload} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'
	import {Plublic} from '@/Acc-config/public.js'
	
	
	const data = reactive({images:[],sort:''})
	const {images,sort} = toRefs(data)
	
	onLoad((event)=>{
		let obj = JSON.parse(event.value)
		data.images = obj.images
		data.sort = obj.sort
		console.log(data.images)
	})
	
	var app = getApp()
	function readyToGo(){
		// app.globalData.sort = data.sort
		wx.switchTab({
			url:'/pages/commodity/commodity',
			 success:function(e){
			 	app.globalData.sort=data.sort
			 	var page = getCurrentPages().pop()
			 	if (page == undefined || page == null) return
			 	page.onLoad()
			 }
		})
	}
</script>

<style>
</style>