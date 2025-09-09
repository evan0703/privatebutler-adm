// const db = wx.cloud.database()
import {inIt} from '@/Acc-config/init.js'
import { runCloud } from './callfunction'

class Plublic{
	constructor(){}
	
	// 登陆
	login(){
		return new Promise((resolve,reject)=>{
			wx.getUserProfile({
				desc: '获取用户信息',
				success:async(res)=>{
					console.log(res)
					let DB = await inIt()
					let db = DB.database()
					// 存储数据库查询数据库是否存在用户信息，不存在则提交
					const now = new Date().getTime();
					const request = await runCloud('login')
					console.log(request)
					const openid = request.result.event.userInfo.openId

					
					
						const staffInfo = await db.collection('staff').where({openid:openid}).get()
						console.log(staffInfo)
						if(staffInfo.data.length > 0){
							// 存在用户信息
							console.log(staffInfo)
							const staff = staffInfo.data[0]
							wx.setStorageSync('staff', {
								avatarUrl:res.userInfo.avatarUrl,
								nickName:res.userInfo.nickName,
								gender:res.userInfo.gender,
								openid:openid,
								group:staff.group,
								phone:staff.phone,
								name:staff.name})
							wx.switchTab({
											url:'/pages/index/index'
										})
						}else{
							wx.setClipboardData({
							       data: openid,  
							       success: res =>  {
										{wx.hideToast()}
											 
										 }
							     })
							setTimeout(()=>{
							    wx.showToast({
							      title: 'ID已复制，联系管理员添加权限',
							      icon: 'none',
							      mask: true,
							      success:function(){
							        setTimeout(() => {
							          wx.hideToast()
							        }, 2000)
							      }
							    })
							  },1000)

						}
					
					
					resolve('success')
				},
				fail:(err)=>{
					reject(err)
				}
			})
		})
	}
	
	// 消息提示框
	toast(title,icon='none'){
		wx.showToast({
		  title,
		  icon,
		  mask:true,
		  duration: 800
		})
	}
	
	
	// 上传本地图片
	image(count = 1, type = 'image'){
		return new Promise((resolve,reject)=>{
			wx.chooseMedia({
			  count,
			  mediaType: [type],
			  sourceType: ['album']
			})
			.then(res=>{
				resolve(res.tempFiles)
			})
			.catch(err=>{
				reject(err)
			})
		})
	}
	
	// 上传图片或者视频到云存储
	async cloud(route){
		let imgion = route.lastIndexOf('.')
		let eximg = route.slice(imgion)
		let cloudpath = `${Date.now()}-${Math.floor(Math.random(0,1) * 10000000)}${eximg}`
		return new Promise((resolve,reject)=>{
			wx.cloud.uploadFile({
			  cloudPath: 'media/' + cloudpath,
			  filePath: route, // 文件路径
			  success: async(res) => {
				const res_url = await wx.cloud.getTempFileURL({fileList:[res.fileID]})
				resolve(res_url.fileList[0].tempFileURL)
			  },
			  fail: err => {
				reject(err)
			  }
			})
		})
	}
	
	
	// 多图上传
	multi(uploads,key){
		let storage = []
		return new Promise((resolve,reject)=>{
			uploads.forEach(async item=>{
				let nm = await this.cloud(item.image)
				storage.push({[key]:nm})
				if(storage.length == uploads.length){
					resolve(storage)
				}
			})
		})
	}
	
	// 预览图片
	preview(image,arr){
		wx.previewImage({
		  current: image, // 当前显示图片的http链接
		  urls: arr // 需要预览的图片http链接列表['htt.xxx.jpg','htt.xxx.jpg']
		})
	}
	
	
	
	
}

export {Plublic}