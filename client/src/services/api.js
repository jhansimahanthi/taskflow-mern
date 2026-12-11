import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.error?.message) return error.response.data.error.message
    if (!error.response) return 'Cannot reach the API. Check that the server is running.'
  }
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export const projectApi = {
  list: (params = {}) => api.get('/projects', { params }).then(({ data }) => data),
  get: (id) => api.get(`/projects/${id}`).then(({ data }) => data.data),
  create: (project) => api.post('/projects', project).then(({ data }) => data.data),
  update: (id, project) => api.put(`/projects/${id}`, project).then(({ data }) => data.data),
  delete: (id) => api.delete(`/projects/${id}`).then(({ data }) => data),
}

export const taskApi = {
  list: (params = {}) => api.get('/tasks', { params }).then(({ data }) => data),
  get: (id) => api.get(`/tasks/${id}`).then(({ data }) => data.data),
  create: (task) => api.post('/tasks', task).then(({ data }) => data.data),
  update: (id, task) => api.put(`/tasks/${id}`, task).then(({ data }) => data.data),
  delete: (id) => api.delete(`/tasks/${id}`).then(({ data }) => data),
}

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats').then(({ data }) => data.data),
}

export default api
