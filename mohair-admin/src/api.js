import { demoRequest } from './demo'

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
export const SHOP_URL = (import.meta.env.VITE_SHOP_URL || 'http://localhost:3000').replace(/\/$/, '')
export const DEMO = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'
const KEY = 'mohair-admin-token'
export const getToken = () => sessionStorage.getItem(KEY)
export const setToken = t => t ? sessionStorage.setItem(KEY,t) : sessionStorage.removeItem(KEY)

export function imageUrl(path) {
  if (!path) return ''
  if (/^(https?:\/\/|blob:|data:image\/)/i.test(path)) return path
  if (DEMO && path.startsWith('/demo/')) return path
  return SHOP_URL + '/' + path.replace(/^\//, '')
}

export async function request(path, method = 'GET', body) {
  if (DEMO) return demoRequest(path, method, body)
  const token = getToken()
  const headers = token ? {Authorization: 'Bearer ' + token} : {}
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(API_URL + '/admin' + path, {
      method, headers, body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
      cache: 'no-store'
    })
  } catch {
    throw new Error('API nije dostupan. Proverite backend, API URL i CORS.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && path !== '/login') {
      setToken(null)
      window.dispatchEvent(new Event('admin-session-expired'))
    }
    const detail = data?.detail
    throw new Error(Array.isArray(detail) ? detail.map(e => e.msg).join(' · ') : detail || 'API greška: ' + response.status)
  }
  return data
}

export const api = {
  login: data => request('/login','POST',data),
  me: () => request('/me'),
  siteSettings: () => request('/site-settings'),
  saveSiteSettings: data => request('/site-settings','PUT',data),
  dashboard: () => request('/dashboard'),
  lookups: () => request('/lookups'),
  lookup: (kind, id) => request('/' + kind + '/' + id),
  saveLookup: (kind, id, data) => request('/' + kind + (id ? '/' + id : ''), id ? 'PUT' : 'POST', data),
  products: params => request('/products?' + new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null))),
  product: id => request('/products/' + id),
  deleteProduct: id => request('/products/' + id, 'DELETE'),
  saveProduct: (id, data) => request(id ? '/products/' + id : '/products', id ? 'PUT' : 'POST',data),
  visibility: (id, value) => request('/products/' + id + '/visibility','PATCH',{is_available:value}),
  orders: params => request('/orders?' + new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null))),
  orderStatus: (id, status) => request('/orders/' + id + '/status','PATCH',{status}),
  upload: (file, kind = 'products') => {
    const form = new FormData()
    form.append('file',file)
    return request('/uploads/' + kind,'POST',form)
  },
  getSiteSettings: () => request('/site-settings'),
}
