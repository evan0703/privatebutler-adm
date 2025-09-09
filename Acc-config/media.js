import {inIt} from '@/Acc-config/init.js'
// 及时反馈
class Feedback{
	constructor(title,icon="error"){
		this.title = title
		this.icon = icon
	}
	
	// 消息提示框
	toast(){
		wx.showToast({
		  title: this.title,
		  icon:this.icon,
		  mask:true,
		  duration: 800
		})
	}
}

// 媒体处理
class Upload{
	constructor(){}
	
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
		let DB = await inIt()
		return new Promise((resolve,reject)=>{
			DB.uploadFile({
			  cloudPath: 'media/' + cloudpath,
			  filePath: route, // 文件路径
			  success: async(res) => {
					// console.log(res)
				  DB.getTempFileURL({
					fileList:[res.fileID],
					success:res1=>{
						// console.log(res1)
						resolve(res1.fileList[0].tempFileURL)
					},
					fail:err1=>{
						console.log(err1)
					}
					})
				
			  },
			  fail: err => {
					console.log(err)
				reject(err)
			  }
			})
		})
	}
	
	// 上传图片
	  /* 函数描述：作为上传文件时递归上传的函数体体；
	   * 参数描述： 
	   * filePaths是文件路径数组
	   * successUp是成功上传的个数->0
	   * failUp是上传失败的个数->0
	   * i是文件路径数组的指标->0
	   * length是文件路径数组的长度
	   */
	  async uploadDIY(filePaths,storage,successUp, failUp, i, key) {
			return new Promise(async(resolve,reject)=>{
			let route = filePaths[i].image
			console.log(route)
			let imgion = route.lastIndexOf('.')
			let eximg = route.slice(imgion)
			let cloudpath = `${Date.now()}-${Math.floor(Math.random(0,1) * 10000000)}${eximg}`
			let DB = await inIt()
			
				
			
	    DB.uploadFile({
	      cloudPath: 'media/' + cloudpath,
	      filePath: route,
	      
	      success: (res) => {
					console.log(res)
	        // successUp++
					DB.getTempFileURL({
						fileList:[res.fileID],
						success:res1=>{
							successUp++
							console.log(res1)
							let nm = res1.fileList[0].tempFileURL
							storage.push({[key]:nm})
							// return storage
							
						},
						fail:res2=>{
							console.log(res2)
							failUp++
						},
						complete:()=>{
							i++;
							console.log(i)
							if (i == filePaths.length) {
								console.log(storage)
								// return storage
								resolve(storage)
								
								// resolve(storage)
								console.log('结束上传')
							  // Toast('总共' + successUp + '张上传成功,' + failUp + '张上传失败！');
								// resolve(storage)
								// return storage
							} else { //递归调用uploadDIY函数
								console.log('递归')
								console.log(filePaths)
								console.log(storage)
								console.log(successUp)
								console.log(failUp)
								console.log(i)
								// resolve()
							  resolve(this.uploadDIY(filePaths,storage,successUp, failUp, i, key)) 
							}
						}
						})
					
	      },
	      fail:(res) => {
	        // failUp++;
					console.log(res)
	      },
	      complete: () => {
	        /* i++;
					console.log(i)
	        if (i == filePaths.length) {
						console.log('结束上传')
	          Toast('总共' + successUp + '张上传成功,' + failUp + '张上传失败！');
						
	        } else { //递归调用uploadDIY函数
						console.log('递归')
						console.log(filePaths)
						console.log(storage)
						console.log(successUp)
						console.log(failUp)
						console.log(i)
	          uploadDIY(filePaths,storage,successUp, failUp, i, key);
	        } */
	      }
	    })
			})
	  }
		
	// 多图上传
	multi(uploads,key){
		let storage = []
		
		return new Promise((resolve,reject)=>{

			uploads.forEach(async (item,index)=>{
				let nm = await this.cloud(item.image,index)
				storage.push({[key]:nm,["index"]:index})
				
				if(storage.length == uploads.length){
					storage.sort(function(a,b){
						return a.index - b.index
					})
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

export {Feedback,Upload}