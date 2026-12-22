const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

async function request(path, options = {}) {
  const url = `${API_URL}${path}`

  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API greška: ${response.status}`)
  }

  return response.json()
}

export const api = {
  getSiteSettings: (signal) => request('/site-settings', { signal, cache: 'no-store' }),
  getProducts: () => request('/products'),
  getProduct: (slug) => request(`/products/${slug}`),
  getCategories: () => request('/categories'),
  getBlogCategories: () => request('/blog-categories'),
  getBlogPosts: () => request('/blog'),
  getBlogPost: (slug) => request(`/blog/${slug}`),
  getLatestBlogPosts: () => request('/blog?limit=5'),
  getPage: (slug) => request(`/${slug}`),
  getMaterials: () => request('/materials'),
  getMaterial: (slug) => request(`/materials/${slug}`),
  sendContact: (payload) =>
    request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  sendOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  subscribeNewsletter: (email) =>
    request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
}