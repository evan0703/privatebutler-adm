<template>
	<page-container :show="show" position="bottom" bindenter="onEnter">
		<view class="space-view">
			<view class="address-title">
				<text>收货地址管理</text>
				<icon class="icon-small" type="cancel" size="23" @click="show = false"></icon>
			</view>
			<view class="address-input">
				<text>收货人</text>
				<input type="text" v-model="result.name">
			</view>
			<view class="address-input">
				<text>手机号码</text>
				<input type="number" v-model="result.mobile">
			</view>
			
			<!-- <view class="address-input" @click="seleIO">
				<text>配送方式</text>
				<view>
					<text>{{result.type}}</text>
				</view>	
			</view> -->
			
			<!-- <view class="address-input" v-if="result.type == '店内管家服务'">
				<text>店名</text>
				<view>
					<text>{{result.district}}</text>
				</view>	
			</view> -->
			

			<view class="address-input" >
				<text>选择地址</text>
				<picker class="flex-left" mode="region" @change="regionFun">
					<view>
						<text>{{result.district}}</text>
						<image src="/static/detail/xiangyou-jiantou.svg" mode="aspectFit"></image>
					</view>
				</picker>
			</view>
			
			
			<view class="address-input">
				<text>详细地址</text>
				<input type="text" placeholder="请输入详细地址" v-model="result.address">
			</view>
<!-- 			<view class="address-input">
				<text>设为默认</text>
				<switch color="#9be15d" checked="result.tacitly" @change="setUp" style="margin-left:20rpx;"></switch>
			</view> -->
			
			<view class="New-address" @click="subMit(_id)">
				{{_id == '' ? '保存' : '修改'}}
			</view>
		</view>
	</page-container>
</template>

<script setup>
	import { ref } from "vue";
	function onEnter(){}
	import {show,modify,deci} from '@/Acc-config/answer.js'
	import {onMounted,reactive,toRefs,watch} from 'vue'
	const db = wx.cloud.database()
	import {Plublic} from '@/Acc-config/public.js'
	import {inIt} from '@/Acc-config/init.js'
	
	// 输入框的值
	const data = reactive({
		result:{
			name:'',
			mobile:'',
			district:'',
			address:'',
			// type:'',
			tacitly:false
		},
		store:[],
		_id:''//用于判断是提交新数据还是修改数据
	})
	const {result,_id,store} = toRefs(data)
	
	
	onMounted(async()=>{
		const db = await inIt()
		const res = await db.database().collection("store").get()
		console.log(res)
		data.store = res.data
	})
	// 获取省市区数据
	let str = ''
	function regionFun(event){
		console.log(data.result)
		str = ''
		event.detail.value.forEach(item=>str += item)
		data.result.district = str
	}
	
	let type = ''
		const itemList = ref(['店内管家服务','店外快递配送'])
		function seleIO(){
			console.log(data.store)
			wx.showActionSheet({
				alertText:'配送方式',
				itemList: itemList.value,
				success: (res)=> {
					data.result.type = itemList.value[res.tapIndex]
					if (data.result.type == '店内管家服务'){
						data.result.district = data.store[0].name
						console.log(data.store)
					}else{data.result.district = ''}
				},
				fail (res) {
					console.log(res.errMsg)
				}
			})
		}

	
	// 校验
	function subMit(_id){
		let phone = /^[1][3,4,5,7,8,9][0-9]{9}$/
		switch(true){
			case data.result.name == '':
				new Plublic().toast('请填写姓名')
				break;
			case data.result.mobile == '':
				new Plublic().toast('请填写手机号码')
				break;
			case !phone.test(data.result.mobile):
				new Plublic().toast('手机号格式不对')
				break;
			case data.result.district == '':
				new Plublic().toast('请选择地址')
				break;
			/* case data.result.type == '':
				new Plublic().toast('请选择配送方式')
				break; */				
			case data.result.address == '':
				new Plublic().toast('请填写详细地址')
				break;
			default:database(_id)
		}
	}
	
	let emits = defineEmits(['upLoad'])
	// 提交到数据库
	async function database(_id){
		const db = await inIt()
		try{
			if(_id == ''){//提交新地址
				await db.database().collection('return_address').add({data:data.result})
			}else{//修改地址
				let add_updated = 0
				do{
					const res = await db.database().collection('return_address').doc(_id).update({data:data.result})
					add_updated = res.stats.updated
				}while(add_updated == 0)
				
			}
			show.value = false
			emits('upLoad')
			emPty()
		}catch(e){
			new Plublic().toast('提交失败')
		}
	}
	//设置默认地址
	async function setUp(e){
		const db = await inIt()
		var status = e.detail.value
		const user = wx.getStorageSync('user_infor')
		if (status==true){
					try{
						await db.database().collection('return_address').where({_openid:user.openid}).update({data:{tacitly:false}})
						data.result.tacitly = true
					}catch(e){
						new Plublic().toast('设置失败')
					}
		}else{
			data.result.tacitly = false
		}
		
	}
	
	// 清空输入框里的值
	function emPty(){
		data.result.name = '',
		data.result.mobile = '',
		data.result.district = '',
		data.result.address = '',
		data.result.tacitly = false
		data._id = ''
		// data.result.type = ''
	}
	
	// 监听用户修改地址
	watch(modify,(newVal,oldVal)=>{
		let {name,mobile,district,address,type,tacitly,_id} = newVal.data
		data.result.name = name,
		data.result.mobile = mobile,
		data.result.district = district,
		data.result.address = address,
		data.result.tacitly = tacitly
		data._id = _id
		// data.result.type = type
	})
	
	// 判断用户是新建地址还是修改地址
	watch(deci,(newVal,oldVal)=>{
		if(newVal == '002'){
			emPty()
		}
	})
	
	
	
	
	
	
</script>

<style scoped>
.address-title{
	display: flex;
}
.address-title text{
	flex: 1;
	text-align: center;
	font-weight: bold;
}
.address-title icon{
	margin-left: auto;
}
/* 输入部分 */
.address-input{
	display: flex;
	align-items: center;
	margin: 40rpx 0;
	padding-bottom: 40rpx;
	color: #b4b4b4;
	border-bottom: 1rpx solid #e2e2e2;
}
.address-input image{
	width: 40rpx;
	height: 40rpx;
	display: block;
}
.address-input input{
	flex: 1;
	padding: 0 20rpx;
	color: #000000;
}
.address-input view{
	flex: 1;
	padding: 0 20rpx;
	color: #000000;
}
.flex-left{
	flex: 1;
}
.flex-left view{
	display: flex;
	justify-content: space-between;
}
.flex-left text{
	padding: 0 20rpx;
	color: #000000;
}

.pay-type{
	
	display: flex;
	justify-content: space-between;
	align-items: center;
	background-color: #fff;
	margin: 40rpx 0;
	border-bottom: 1rpx solid #e2e2e2;
}
.pay-title{
	color: #b4b4b4;
}
.wxpay{
	
}
.wxpay icon{
	
}
</style>