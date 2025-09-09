//运行资源方云函数 通用函数
export async function runCloud(runName, data) {
	let c1 = new wx.cloud.Cloud({
		// 资源方 AppID
		resourceAppid: 'wxc25732044398fc7d',
		// 资源方环境 ID
		resourceEnv: 'privatebutler-user-2dm1h19451d8a',
	})
	await c1.init()
 
	return await c1.callFunction({
		name: runName,
		data: data,
	})
 
}