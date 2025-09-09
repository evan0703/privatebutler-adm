<template>
	<view class="sort-Header sort-position" v-if="staff.length > 0">
		<text>员工</text>
		<text>操作</text>
	</view>
	<view style="height: 90rpx;"></view>
	<view class="sort-Header sort-table" v-for="(item,index) in staff" :key="index">
		<text class="occupy">{{item.name}}</text>
		<text class="occupy">{{item.phone}}</text>
		<text class="occupy">{{item.group}}</text>
		<text class="sort-but" @click="deLete(item.openid,index)">删除</text>
	</view>
	<!-- 没有数据的提示 -->
	<view class="Tips" v-if="staff.length === 0">你还没有员工数据</view>
	<!-- 弹窗 -->
	<page-container :show="show" position="bottom" bindenter="onEnter" bindclickoverlay="clickoverlay">
		<view class="space-view">
			<view class="modify-sub">
				<image src="/static/detail/guanbi.svg" mode="widthFix" @click="show = false"></image>
			</view>
			<view class="staff-input">
				<input type="text" v-model="openid" placeholder="输入openid" placeholder-class="I-style" cursor-spacing="50"/>
				<input type="text" v-model="name" placeholder="输入姓名" placeholder-class="I-style" cursor-spacing="50"/>
				<input type="text" v-model="phone" placeholder="输入手机号" placeholder-class="I-style" cursor-spacing="50"/>
				<input type="text" v-model="group" placeholder="输入组别" placeholder-class="I-style" cursor-spacing="50"/>
				
			</view>
			<view class="newly-added classif" @click="subMit">提交</view>
		</view>
	</page-container>
	<!-- 加载提示 -->
	<view class="loading-hei">
		<Loading v-if="loading"></Loading>
	</view>
	<!-- 底部新增员工按钮 -->
	<view style="height: 300rpx;"></view>
	<view class="newly-added-view">
		<view class="newly-added" @click="show = true">新增员工</view>
	</view>
</template>

<script setup>
	function onEnter(e){
		console.log(e)
	}
	// uniapp目前还不支持该组件，所以该事件还不会触发，
	function clickoverlay(e){
		console.log(e)
	}
	
	import {ref,onMounted,reactive,toRefs} from 'vue'
	import {onReachBottom} from '@dcloudio/uni-app'
	import {inIt} from '@/Acc-config/init.js'
	import Loading from '@/pages/public-view/loading.vue'
	
	// 控制弹窗弹出
	const show = ref(false)
	const data = reactive({staff:[],openid:'',name:'',phone:'',group:''})
	const {staff,openid,name,phone,group} = toRefs(data)
	
	onMounted(()=>{
		getstaff()
	})
	// 请求数据库
	async function getstaff(){
		let DB = await inIt()
		const res = await DB.database().collection('staff').limit(10).get()
		console.log(res)
		data.staff = res.data
	}
	// 提交数据
	import {Feedback} from '@/Acc-config/media.js'
	async function subMit(){
		if(data.openid == ''){
			new Feedback('请输入openid','none').toast()
			return false
		}
		if(data.name == ''){
			new Feedback('请输入姓名','none').toast()
			return false
		}
		if(data.phone == ''){
			new Feedback('请输入手机号','none').toast()
			return false
		}
		if(data.group == ''){
			new Feedback('请输入组别','none').toast()
			return false
		}						
		let DB = await inIt()
		// 查询数据库是否存在相同的员工
		const query_data = await DB.database().collection('staff').where({openid:data.openid}).get()
		if(query_data.data.length > 0){
			new Feedback('该openid已经存在','none').toast()
		}else{
			let res = await DB.database().collection('staff').add({data:{openid:data.openid,name:data.name,phone:data.phone,group:data.group}})
			data.staff.push({openid: data.openid,name: data.name,phone:data.phone,group:data.group})
			data.openid=''
			data.name=''
			data.phone=''
			data.group=''
			show.value = false
		}
	}
	
	// 上拉加载
	let page_n = ref(0)
	let loading = ref(false)
	onReachBottom(async()=>{
		loading.value = true
		page_n.value++
		let sk = page_n.value * 10
		let DB = await inIt()
		const res = await DB.database().collection('staff').limit(10).skip(sk).get()
		let merge = [...data.staff,...res.data]
		// 数组对象去重
		let obj = {}
		let new_data = merge.reduce((prev,item)=>{
			if(!obj[item.openid]){
				prev.push(item)
				obj[item.openid] = true
			}
			return prev
		},[])
		data.staff = new_data
		loading.value = false
	})
	
	// 删除员工
	async function deLete(openid,index){
		try{
			let DB = await inIt()
			await DB.database().collection('staff').doc(openid).remove()
			data.staff.splice(index,1)
		}catch(e){
			new Feedback('删除失败').toast()
		}
	}
	
	
	
	
</script>

<style scoped>
.I-style{
	color: #cccccc;
}
.staff-input input {
	padding: 20rpx;
	background-color: #f7f7f7;
	margin-top: 30rpx;
	border-radius: 7rpx;
}
.classif{
	margin: 60rpx 0 !important;
}
.modify-sub{
	padding-bottom: 60rpx !important;
}

</style>