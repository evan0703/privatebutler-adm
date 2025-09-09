/* 一些公用的响应式传值 */

import {ref,reactive} from 'vue'

// 用户没有登陆，传值，调用登陆框
let login_user = reactive({show:false,response:'fail'})

// 创建规格后携带值返回上一页面
let sku_val = ref([])

// 选中关联的商品之后，携带值返回上一页面:横幅，秒杀
let select_goods = ref({})

// 发货全部完成后，携带值返回上一页面
let deliver_index = ref('01')

// 回收全部完成后，携带值返回上一页面
let return_index = ref('01')

let refund_hist_index = ref('01')

let refund_status = ref('')

// 收货地址页面，父组件调用子组件弹窗
let show = ref(false)

// 收货地址页面，父组件用户修改地址传值到子组件
let modify = reactive({data:[],id:''})

// 收货地址页面,判断用户是新建地址还是修改地址
let deci = ref('001')

// 收货地址页面,选择地址传值返回上一页面
let new_address = reactive({data:[]})


export {sku_val,select_goods,show,modify,deci,new_address,login_user,deliver_index,return_index,refund_hist_index,refund_status}