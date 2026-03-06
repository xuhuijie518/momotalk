import axios from 'axios';

const request = axios.create({
  baseURL: '/api', // ✅ 使用本地代理路径
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 封装 GET 请求
const get = async (url, params) => {
  try {
    return await request.get(url, { params })
  } catch (error) {
    throw error
  }
}

export default {
  get,
};