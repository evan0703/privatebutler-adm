<template>
	<view class="ship-address">
		<view class="address-title">
			<text>{{address.type}}</text>
		</view>
		<view class="address-detail">
			<view >
				<text class="address-text">{{address.district}}</text>
				<text class="address-text">{{address.address}}</text>
			</view>
			<view >
				<text class="address-text">{{address.name}}</text>
				<text class="address-text">{{address.mobile}}</text>
			</view>
		</view>
	</view>
</template>

<script>
</script>

<style>
	.ship-address{
		display: flex;
		border-radius: 20rpx;
		overflow: hidden;
		background-color: #FFFFFF;
		margin: 20rpx 20rpx;
		justify-content: space-between;
		padding: 20rpx 20rpx;
		font-size: 28rpx;
	}
	.address-title{
		color: #999999;
		
	}
	.address-detail{
		flex: 1;
		align-items: flex-end;
		display: flex;
		flex-direction: column;
		
	}
	.address-text{
		margin: 0rpx 10rpx;
	}
</style>