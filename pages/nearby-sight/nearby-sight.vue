<template>
	
		<!-- 搜索栏 -->
		<view  class="search-back" :style=" 'height:' + Custom_height + 'px;' ">
			<view :style=" 'height:' + S_top + 'px;' "></view>
			<view  class="search-input" :style="['height:' + S_height + 'px;', 'width:' + S_left + 'px;' ]">
				<image @click="goBack" src='../../static/detail/back.svg' mode="widthFix"></image>
				<input @focus="inputFocus" @input="getSuggest" type="text" :style=" 'height:' + S_height + 'px;' " placeholder="请输入搜索的地址">
			</view>
		</view>
	  <!-- 搜索结果 -->
		<view v-if="show_sug" style="position: fixed;left: 0;right: 0;z-index: 98;" :style="['top:' + Custom_height + 'px;','margin-top: 10rpx;']">
			<view v-for="(item,index) in sug" :key="index" style="margin-bottom: 20rpx ;padding: 20rpx 20rpx; border-radius: 20rpx;background-color: #fff;">
					<view>{{item.city}}</view>
					<view v-for="(item1,index1) in item.list" :key="index1" style="display: flex;justify-content: space-between;align-items: center;padding:20rpx 0rpx; border-bottom: thin solid #f9f9f9">
						<view @click="moveToLocation(item1.location.lng,item1.location.lat,item1.title)">
							<view style="display: flex;justify-content: start;align-items: center;">
								<image src="../../static/detail/location.svg" style="height: 38rpx;" mode="heightFix"></image>
								<text style="font-size: 28rpx;">{{item1.title}}</text>
							</view>
							<view style="display: flex;justify-content: start;align-items: center; color: #999999;font-size: 24rpx;">
								<text style="padding-left: 38rpx;">{{item1.address}}</text>
								<!-- <text style="padding-left: 20rpx;">{{item1.category}}</text> -->
							</view>
						</view>
						<view style="display:flexbox;justify-content: center;align-items: center;">
							<view style="display: flex;justify-content: center;align-items: center;">
								<image src="../../static/detail/route.svg" style="height: 46rpx;" mode="heightFix"></image>
							</view>
							<view style="font-size: 24rpx;color: #999999;">到这去</view>
						</view>
					</view>
			</view>
		</view>
		
		<!-- 这是地图部分 -->
		<view style="position: fixed;top: 0;bottom: 0;left: 0;right: 0;z-index: 1;">
			<view style="position: relative;top:80%;left:5%; z-index: 2;" >
				<image @click="getLocation" style="height: 60rpx;border-radius: 50%;background-color: #fff;" mode="heightFix" src="../../static/detail/current_position.svg"></image>
			</view>
		    <map id="myMap" class='map'
				 :scale="17"
				 :show-location="data.show_location" :show-compass='false'
				 :enable-poi='true' :enable-traffic='false' :enable-building='false'
				 :longitude="data.longitude" :latitude="data.latitude"
				 :markers="data.markers" :polyline="data.polyline" :include-points="data.include_points"
				 @markertap="markerSelect" @callouttap="calloutClick" @tap="mapClick" @regionchange="markerMove">
				 
				<cover-view slot="callout" >
					<block v-for="(item,index) in markers" :key="index" >
						<cover-view   :marker-id="item.id" >
							<cover-image  style="height: 100rpx;width: 100rpx;border-radius: 50%;border: #1296db 6rpx solid;" v-if="item.banner.length>0 && markers && markers.length > 0" :src="item.banner[0].image">
							</cover-image>
							<cover-view></cover-view>
						</cover-view>
					</block>
				</cover-view>
		    </map>
		</view>
		
		<!-- 以下是导航部分 -->
		<view style="position: fixed;bottom: 0;left: 0;right: 0;height: 90rpx;display: flex;justify-content: space-between;align-items: center;padding: 20rpx 20rpx;z-index: 99;background-color: #fff;border-radius: 20rpx 20rpx 0 0;padding: 10rpx 80rpx; ">
			<view @click="move" style="display: flex;flex-direction: column;justify-content: space-between;align-items: center;">
				<image :src="data.move_src" style="height: 48rpx;" mode="heightFix"></image>
				<text  :style="['font-size: 24rpx;','color:' + move_color]">移动</text>
				
			</view>
			<view @click="deleteMarker" style="display: flex;flex-direction: column;justify-content: space-between;align-items: center;">
				<image src="../../static/detail/remove.svg"  style="height: 48rpx;" mode="heightFix"></image>
				<text  style="font-size: 24rpx;color: #1296db;">删除</text>
			</view>
			<view  style="display: flex;flex-direction: column;justify-content: space-between;align-items: center;">

				<image @click="sortShow" :src="data.sort_src"  style="height: 48rpx;" mode="heightFix"></image>
				<text @click="sortShow" :style="['font-size: 24rpx;','color:' + sort_color]">分类</text>
				<picker  @change="selectSort" value="sort_selected" mode="selector" :range="sort_array">
					<view v-if="show_sort" style="align-items: center;display: flex;justify-content:center;position: absolute;bottom: 90rpx;padding: 20rpx 20rpx;left:0;width: 100vw;background-color: #fff;">
						
						<text style="color: #999999;">{{sort_selected}}</text>
						<image src='../../static/detail/xiangyou-jiantou.svg' mode="widthFix" style="width: 40rpx;"></image>
					</view>
				</picker>
			</view>
			<view @click="design" style="display: flex;flex-direction: column;justify-content: space-between;align-items: center;">
				<image src="../../static/detail/designed_selected.svg"  style="height: 48rpx;" mode="heightFix"></image>
				<text  style="font-size: 24rpx;color: #1296db;">规划</text>
			</view>
			<view @click="naviagte" style="display: flex;flex-direction: column;justify-content: space-between;align-items: center;">
				<image src="../../static/detail/route_selected.svg"  style="height: 48rpx;" mode="heightFix"></image>
				<text  style="font-size: 24rpx;color: #1296db;">导航</text>
			</view>
			
		</view>
	
		<page-container :show="show" position="bottom" duration='500'  @clickoverlay="clickoverlay" @afterleave='leaveContainer'>
			<view style="height: 86vh;background: #fff;width: 100vw;">
				<!-- <view class="design-view" style="">
					<view class="text-detail" style="">
						<text>活动项目</text>
						<input type="text" v-model="sort" placeholder="请输入活动项目"  cursor-spacing="50">
					</view>
					<view class="text-detail">
						<text>地名</text>
						<input type="text" v-model="content"  placeholder="请输入地名"  cursor-spacing="50">
					</view>
					<view class="text-detail" style="">
						<text>经度</text>
						<input type="text" v-model="cur_marker_lng" placeholder="请输入经度"  cursor-spacing="50">
					</view>
					<view class="text-detail" style="">
						<text>纬度</text>
						<input type="text" v-model="cur_marker_lat" placeholder="请输入纬度"  cursor-spacing="50">
					</view>
					<view class="text-detail">
						<text>主会场</text>
						<switch style="zoom: 0.6;padding-left: 100rpx" color="yellowgreen" :checked="data.isMainVenue" @change="mainVenue"></switch>
					</view>
					
					<text class="title" style="padding: 16rpx 0rpx;">主图</text>
					<view class="goods-image">
						<view class="upload-Image" v-if="banner.length>0" v-for="(item,index) in banner" :key="index">
							<image :src="item.image" mode="aspectFill" @click="preViewBanner(item.image)"></image>
							<image src="/static/detail/delete.svg" mode="widthFix" @click="deleteImgBanner(index)"></image>
						</view>
						<view @click="upImageBanner" v-if="banner.length==0"><image src="/static/image/shuxing-img.png" mode="aspectFill"></image></view>
					</view>
					
					<text class="title" style="padding: 16rpx 0rpx;">场景图片</text>
					<view class="goods-image">
						<view class="upload-Image" v-if="images.length>0" v-for="(item,index) in images" :key="index">
							<image :src="item.image" mode="aspectFill" @click="preView(item.image)"></image>
							<image src="/static/detail/delete.svg" mode="widthFix" @click="deleteImg(index)"></image>
						</view>
						<view @click="upImage" ><image src="/static/image/shuxing-img.png" mode="aspectFill"></image></view>
					</view>
					
				</view> -->
				<WxDragImg
				  defaultImgList="{{imgList}}"
				  bind:updateImageList="updateImageList"
				>
				  <view slot="upload" >...</view>
				</WxDragImg>
				<view class="newly-added-view">
					<view class="newly-added" @click="confirmDesign">确认更改</view>
				</view>
				
			</view>
		</page-container>
	
	
	

</template>

<script setup>
	import {ref,onMounted,reactive,toRefs,watch} from 'vue'
	import {onLoad,onShow,onReady,onUnload} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'
	import {Plublic} from '@/Acc-config/public.js'
	import QQMapWX from '../../utils/qqmap-wx-jssdk1.2/qqmap-wx-jssdk.js'
	import cloneDeep from 'lodash.clonedeep'
  

	
	// 获取胶囊按钮的坐标数据
	const search_data = reactive({
		S_height:0,
		S_top:0,
		S_left:0,
		Custom_height:0
	})
	const {S_height,S_top,S_left,Custom_height} = toRefs(search_data)
	onMounted(()=>{
		const but_data = wx.getMenuButtonBoundingClientRect()
		search_data.S_height = but_data.height
		search_data.S_top = but_data.top
		search_data.S_left = but_data.left - 30
		search_data.Custom_height = but_data.height + but_data.top + 5
	})
	var app = getApp();
	
	const show = ref(false)
	
	const data = reactive({
		latitude:0,
		longitude:0,
		markers:[],
		polyline:[],
		include_points:[],
		sug:[],
		show_sug:false,
		show_location:false,
		current_marker_index:-1,
		move_marker:false,
		move_src:'../../static/detail/move_unselected.svg',
		sort_src:'../../static/detail/sort_unselected.svg',
		move_color: '#000000',
		sort_color: '#000000',
		content:'',
		sort:'',
		isMainVenue:false,
		banner:[],
		images:[],
		imgList: [],
		bannerUpdate:false,
		imagesUpdate:false,
		map:[],
		cur_marker_lat:0,
		cur_marker_lng:0,
		sort_array:[],
		show_sort:false,
		sort_selected:''
		})
	const {
		latitude,
		longitude,
		markers,
		polyline,
		include_points,
		sug,
		banner,
		show_sug,
		show_location,
		current_marker_index,
		cur_marker_lat,
		cur_marker_lng,
		move_marker,
		move_src,
		sort_src,
		move_color,
		sort_color,
		content,
		sort,
		isMainVenue,
		images,
		map,
		imgList,
		sort_array,
		show_sort,
		sort_selected
		} = toRefs(data)
	
	var cxtMap
	var qqmapsdk
	
	onReady(() => {
	  setTimeout(() => {
		cxtMap = wx.createMapContext('myMap')
	  }, 300)
	})   
	
	onLoad(async()=> {
			qqmapsdk = new QQMapWX({
			  key: 'NAWBZ-KIXL5-F6DIA-QLZGX-J7ZNJ-PKBQW'
			})
			
			let DB = await inIt()
			const res = await DB.database().collection('map').get()
			console.log(res)
			if (res.data.length>0){
				data.markers = res.data
				data.markers.forEach((item,index)=>{
					console.log(item.label.content.length)
					console.log(item.label.content.length*14/2)
				})
				let mainVenue = data.markers.find(item=>{
					return item.isMainVenue
				})
				console.log(mainVenue)
				if(mainVenue!=undefined){
					data.latitude = mainVenue.latitude
					data.longitude = mainVenue.longitude
				}
				
				}
				})
				
			
			
			

			
	
	function goBack(){
		wx.navigateBack({
			delta:1
		})
	}
	
	function getLocation(){
		//获取当前的地理位置、速度
		wx.getLocation({
				type: 'gcj02', // 默认为 wgs84 返回 gps 坐标，gcj02 返回可用于 wx.openLocation 的坐标
				success: function (res) {
					console.log(res)
					data.latitude=res.latitude
					data.longitude=res.longitude
					data.show_location = true

						},
						fail:function(res){
														console.log(res)
													}
					 })
	}
	
	function imgDetail(){
		console.log('查看image')
	}
	
	function mainVenue(e){
		data.isMainVenue = e.detail.value 

	}
	
	function updateImageList(e) {
	  console.log(e)
	}
	// 上传横幅图片
		import {Feedback,Upload} from '@/Acc-config/media.js'
		
		async function upImage(){
			const local = await new Upload().image(9)
			local.forEach(item=>{
				data.images.push({image:item.tempFilePath})
			})
			data.imagesUpdate=true
			console.log(data.images)
		}
	// 预览图片
	function preView(image){
		let arr = []
		data.images.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	// 删除详情图
	function deleteImg(index){
		data.images.splice(index,1)
		data.imagesUpdate = true
	}
	
	async function upImageBanner(){
		if(data.banner.length==0){
			const local = await new Upload().image(9)
			local.forEach(item=>{
				data.banner.push({image:item.tempFilePath})
			})
			console.log(data.banner)
		}else{
			new Feedback('只能有一张主图').toast()
		}
		data.bannerUpdate=true	
		}
	// 预览图片
	function preViewBanner(image){
		let arr = []
		data.banner.forEach(item=>{arr.push(item.image)})
		new Upload().preview(image,arr)
	}
	
	// 删除详情图
	function deleteImgBanner(index){
		data.banner.splice(index,1)
		data.bannerUpdate=true
	}
	
	function confirmDesign(){
		switch(true)
		{
			case data.content == '' : new Feedback('请填写地名').toast()
			break;
			case data.sort == '' : new Feedback('请填写活动项目').toast()
			break;
			case data.cur_marker_lng == '' : new Feedback('请填写经度').toast()
			break;
			case data.cur_marker_lat == '' : new Feedback('请填写纬度').toast()
			break;
			case data.banner.length == 0 : new Feedback('请上传主图').toast()
			break;
			case data.images.length == 0 : new Feedback('请上传场景图').toast()
			break;
			default:database()
		}
		// console.log(data.images)
		// console.log(data.markers[data.current_marker_index])
	}
	
	async function database(){
			wx.showLoading({title: '上传中',mask:true})
			// 1.上传图片
			
			
			const DB = await inIt()
			const db = DB.database()
			const _ = db.command
		
			const res1 = await DB.database().collection('goods_sort').where({sort_name:data.sort}).get()
			console.log(res1)
			if(res1.data.length===0){
				let res2 = await DB.database().collection('goods_sort').add({data:{sort_name:data.sort,quantity:0}})
				console.log(res2)
			}
			if(data.isMainVenue){
						const res3 = await DB.database().collection('map').where({isMainVenue:true}).update({data:{isMainVenue:false}})
					}
			
			
			if (data.markers[data.current_marker_index]._id == undefined){
				let res_map =await new Upload().uploadDIY(data.images,[],0,0,0,'image')
				console.log(res_map)
				let res_banner =await new Upload().uploadDIY(data.banner,[],0,0,0,'image')
				data.markers[data.current_marker_index].sort = data.sort
				data.markers[data.current_marker_index].label.content = data.content
				data.markers[data.current_marker_index].label.bgColor = 'transparent'
				data.markers[data.current_marker_index].isMainVenue = data.isMainVenue
				data.markers[data.current_marker_index].longitude = data.cur_marker_lng
				data.markers[data.current_marker_index].latitude = data.cur_marker_lat
				data.markers[data.current_marker_index].images = res_map
				data.markers[data.current_marker_index].banner = res_banner
				try{
					const res4 = await DB.database().collection('map').add({data:data.markers[data.current_marker_index]})
					console.log("增加成功",res4)
					data.markers[data.current_marker_index]._id = res4._id
					wx.hideLoading()
					show.value=false
					data.markers[data.current_marker_index].label.bgColor = '#fff'
				}catch(e){
					console.log(e)
					new Feedback('提交失败').toast()
				}
			}
			else{
				if (data.imagesUpdate==true) {
					data.markers[data.current_marker_index].images.forEach(async(item,index)=>{
						let index1 = data.images.findIndex(item1=>{return item1.image == item.image})
						console.log(index1)
						if (index1 == -1){
							const res5 = await DB.database().collection('map').where({_id:data.markers[data.current_marker_index]._id}).update({data:{images:_.pull({image:item.image})}})
							console.log(res5)
							// data.markers[data.current_marker_index].images.splice(index,1)
							let index2 = data.markers[data.current_marker_index].images.findIndex(item2=>{return item2.image = item.image})
							data.markers[data.current_marker_index].images.splice(index2,1)
						}
					})
					data.images.forEach(async(item,index)=>{
						let index1 = data.markers[data.current_marker_index].images.findIndex(item1=>{return item1.image == item.image})
						console.log(index1)
						if (index1 == -1){
							let img = await new Upload().cloud(item.image)
							const res6 = await DB.database().collection('map').where({_id:data.markers[data.current_marker_index]._id}).update({data:{images:_.push({image:img})}})
							data.markers[data.current_marker_index].images.push({image:img})
						}
					})
					data.imagesUpdate = false
				}
				if(data.bannerUpdate == true){
					let res_banner =await new Upload().uploadDIY(data.banner,[],0,0,0,'image')
					data.markers[data.current_marker_index].banner = res_banner
					const res8 = await DB.database().collection('map').where({_id:data.markers[data.current_marker_index]._id}).update({data:{banner:res_banner}})
					data.bannerUpdate = false
				}
				
				
				data.markers[data.current_marker_index].sort = data.sort
				data.markers[data.current_marker_index].label.content = data.content
				let anchorX = -(14 * data.content.length ) / 2
				data.markers[data.current_marker_index].label.anchorX = anchorX
				data.markers[data.current_marker_index].isMainVenue = data.isMainVenue
				data.markers[data.current_marker_index].longitude = data.cur_marker_lng
				data.markers[data.current_marker_index].latitude = data.cur_marker_lat
				const res7 = await DB.database().collection('map').where({_id:data.markers[data.current_marker_index]._id}).update({data:{sort:data.sort,label:{content:data.content,anchorX:anchorX},isMainVenue:data.isMainVenue,longitude:data.cur_marker_lng,latitude:data.cur_marker_lat}})
				
				wx.hideLoading()
				show.value=false
			}

		}
		
	function move(){
		if(data.current_marker_index == -1){
			new Plublic().toast('请先选择标记位')
		}else{
			data.move_marker = !data.move_marker
			if(data.move_marker){
				data.move_src = '../../static/detail/move_selected.svg'
				data.move_color = '#1296db'
			}else{
				data.move_src= '../../static/detail/move_unselected.svg'
				data.move_color = '#000000'
				}
		}
	}
	
	async function deleteMarker(){
		if(data.current_marker_index == -1){
			new Plublic().toast('请先选择标记位')
		}else{
			wx.showModal({
			content: '确定要删除吗？',
			  success: async function (sm) {
			    if (sm.confirm) {
			      // 用户点击了确定 可以调用删除方法了
						try{
							if(data.markers[data.current_marker_index]._id != undefined){
								let DB = await inIt()
								const res = await DB.database().collection('map').where({_id:data.markers[data.current_marker_index]._id}).remove()
							}
							data.markers.splice(data.current_marker_index,1)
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
		
	}
	
	function sortShow(){
		data.show_sort = !data.show_sort
		if(data.show_sort){
			data.sort_src = '../../static/detail/sort_selected.svg'
			data.sort_color = '#1296db'
		}else{
			data.sort_src= '../../static/detail/sort_unselected.svg'
			data.sort_color = '#000000'
			}
		data.sort_array = data.markers.map(item=>{
			return item.sort
		})
	}
	
	function selectSort(e){
		console.log(e)
		data.sort_selected = data.sort_array[e.detail.value]
		let marker = data.markers.filter(item=>{return item.sort == data.sort_selected})
		console.log(marker[0])
		data.latitude = marker[0].latitude
		data.longitude = marker[0].longitude
	}
	
	function design(){
		// console.log(show.value)
		// show.value = false
		if(data.current_marker_index == -1){
			new Plublic().toast('请先选择标记位')
		}else{
			show.value = true
			if(show.value){
				if(data.markers[data.current_marker_index]._id != undefined){
					data.images =cloneDeep(data.markers[data.current_marker_index].images)
					data.banner =cloneDeep(data.markers[data.current_marker_index].banner)
					data.sort = cloneDeep(data.markers[data.current_marker_index].sort)
					data.isMainVenue = cloneDeep(data.markers[data.current_marker_index].isMainVenue)
				}
				data.content = cloneDeep(data.markers[data.current_marker_index].label.content)
				data.cur_marker_lat = cloneDeep(data.markers[data.current_marker_index].latitude)
				data.cur_marker_lng = cloneDeep(data.markers[data.current_marker_index].longitude)
			}
			
	}	
	console.log(show.value)
	}
	
	function clickoverlay(){
		show.value = false
		console.log('clickoverlay')
	}
	
	function leaveContainer(){
		show.value = false
		console.log('leave page-container')
	}
	
	function naviagte(){
		if(data.current_marker_index == -1){
			new Plublic().toast('请先选择标记位')
		}else{
			wx.openLocation({
			            type: 'gcj02',
			            latitude: data.markers[data.current_marker_index].latitude,
			            longitude: data.markers[data.current_marker_index].longitude,
			            name: data.markers[data.current_marker_index].label.content,
			            scale: 28
			        })
		}
		

	}
	
	function markerMove(){
		// console.log('regionchange')
		if(data.move_marker){
			cxtMap.getCenterLocation({
				success:function(res){
					console.log(res)
					data.markers[data.current_marker_index].latitude = res.latitude
					data.markers[data.current_marker_index].longitude = res.longitude
					cxtMap.translateMarker({
						autoRotate:false,
						rotate:0,
						duration:200,
						markerId:data.markers[data.current_marker_index].id,
						destination:{
							longitude:res.longitude,
							latitude:res.latitude
						},
						success:function(res){
							console.log(res)
						},
						fail:function(err){
							console.log(err)
						}
					})
				},
				fail:function(err){
					console.log(err)
				}
			})
		}
		
	}
	
	function addMarkers(longitude,latitude,title){
		let id = data.markers.length + 1
		let obj = {
			isMainVenue:false,
			banner:[],
			images:[],
			sort:'',
			id,
			latitude,
			longitude,
			iconPath: '../../static/detail/love.png',
			width:38,
			height:38,
			customCallout: {
							    anchorY: -2,
							    anchorX: 0,
							    display: 'ALWAYS'
							  },
			label:{
					content:title,
					fontSize:14,
					color:'#1296db',
					padding:5,
					// textAlign:'center',
					anchorX:-(14 * title.length ) / 2,
					anchorY:5,
					bgColor:'transparent',
					borderRadius: '50'
				},
			
		}
		data.markers.push(obj)
	}
	
	function moveToLocation(longitude,latitude,title){
		data.sug = []
		// data.show_location = true
		data.show_sug = false
		addMarkers(longitude,latitude,title)
		console.log(longitude)
		console.log(latitude)
		data.latitude = latitude
		data.longitude = longitude
		cxtMap.moveToLocation({
			longitude,
			latitude,
			success:function(res){
				console.log(res)
			},
			fail:function(err){
				console.log(err)
			}
		})
	}
			
	function getSuggest(e){
		console.log(e)
		
		qqmapsdk.getSuggestion({
			keyword:e.detail.value,
			success:function(res){
				console.log('关键字搜索',res)
				data.sug = []

				res.data.forEach(item=>{
					const index = data.sug.findIndex(sugItem=>{
						let find = sugItem.province==item.province&&sugItem.city==item.city
						return find
						})
					if (index!=-1){
						data.sug[index].list.push(item)
					}
					else{
						let obj = {
							province:item.province,
							city:item.city,
							list:[item]
						}
						data.sug.push(obj)
					}
				})
				console.log(data.sug)
			},
			fail:function(err){
				console.log(err)
			}
		})
	}
	
	function inputFocus(e){
		data.show_sug = true
	}
	//导航
	function onGuideTap(event) {
		const normalCallout = {
			id:1,
			title:'家',
			latitude:data.latitude,
			longitude:data.longitude,
			iconPath: '../../static/detail/mark.svg',
			width:50,
			height:50,
			callout:{content:'蓝钻'}
		}
		
	}
	
	function markerSelect(e){
		console.log(show.value)
		data.markers.forEach(item=>{
			item.label.bgColor = 'transparent'
		})
		if(data.current_marker_index!=-1 &&data.markers[data.current_marker_index].id == e.detail.markerId){
			data.current_marker_index = -1
		}else{
			data.current_marker_index = data.markers.findIndex(item=>{
				return item.id == e.detail.markerId
			})
		}
		if(data.current_marker_index!=-1){
			data.markers[data.current_marker_index].label.bgColor = '#fff'
		}
	
	}		
	
	function calloutClick(e){
		console.log(e)
		let marker = data.markers.find(item=>{
			return item.id == e.detail.markerId
		})
		let images = marker.images
		let sort = marker.sort
		let value = JSON.stringify({images,sort})
		wx.navigateTo({
			url:'/pages/nearby-sight/marker-detail?value=' + value
		})
	}


</script>

<style>
	page{
		background-color: #f2f2f2;
		font-size: 28rpx;
	}
	.design-view{
		margin: 20rpx 20rpx;
		padding: 20rpx 20rpx;
		border-radius: 10rpx;
		background-color: #ffffff;
	}
	.text-detail{
		display: flex;
		justify-content: flex-start;
		align-items: center;
		
		border-bottom: thin solid #f8f8f8;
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
	.search-back{
		background-color: #FFFFFF;
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 99;
	}
	.search-input{
		background: #f3f3f3;
		border-radius: 50upx;
		margin-left: 20rpx;
		display: flex;
		flex-direction: row;
		flex: 1;
		position: relative;
	}
	.search-input input{
		width: 100%;
		font-size: 30upx;
		color: black;
		padding-left: 20upx;
	}
	.search-input image{
		width: 50upx;
		height: 50upx;
		align-self: center;
		padding-left: 20upx;
	}
	.map_container {
	    
	    margin-bottom: 10rpx;
	    width: 100%;
	}
	
	.map {
	    position: relative;
	    height: 100%;
	    width: 100%;  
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

</style>