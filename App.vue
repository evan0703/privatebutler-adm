<script>
	export default {
		onLaunch: function() {
			wx.cloud.init({
			  env: 'privatebutler-user-2dm1h19451d8a',
			  traceUser: true,
			})
			wx.login({
			       success: res => {
			         // 发送 res.code 到后台换取 openId, sessionKey, unionId
			       }
			     })
		},
		globalData: {
				 index:0,
		     userInfo: null,
				 sort:'',
				 mp3Src:'cloud://privatebutler-user-2dm1h19451d8a.7072-privatebutler-user-2dm1h19451d8a-1314055497/MP3/laidanle.wav'	
		   },
		
	}
</script>

<style>
	/*每个页面公共css */
</style>
