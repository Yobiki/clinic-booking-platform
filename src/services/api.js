const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const TOKEN_KEY = 'carepoint_token'
const USER_KEY = 'carepoint_user'

export function getStoredToken() { return localStorage.getItem(TOKEN_KEY) }
export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
}
export function storeSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

async function request(path, options = {}) {
  const token = getStoredToken()
  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      },
      ...options
    })
  } catch (networkError) {
    const error = new Error(`Cannot reach the clinic API at ${API_URL}. Check VITE_API_URL, Render status, and CORS settings.`)
    error.code = 'NETWORK_ERROR'
    error.cause = networkError
    throw error
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || `API request failed (${response.status})`)
    error.status = response.status
    error.code = data.code
    error.data = data
    throw error
  }
  return data
}

export function registerUser(payload) { return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }) }
export function loginUser(email, password) { return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }) }
export function verifyEmailCode(email, code) { return request('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email, code }) }) }
export function resendVerificationEmail(email) { return request('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) }) }
export function getMe() { return request('/auth/me') }

export function getAvailability(date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : ''
  return request(`/availability${query}`)
}

export function getDoctors(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/doctors${query ? `?${query}` : ''}`)
}
export function getDoctor(slug) { return request(`/doctors/${encodeURIComponent(slug)}`) }
export function getDoctorSlots(slug, date) { return request(`/doctors/${encodeURIComponent(slug)}/slots?date=${encodeURIComponent(date)}`) }

export function adminListDoctors(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/doctors/admin/all${query ? `?${query}` : ''}`)
}
export function adminCreateDoctor(payload) {
  return request('/doctors', { method: 'POST', body: JSON.stringify(payload) })
}
export function adminUpdateDoctor(slug, payload) {
  return request(`/doctors/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify(payload) })
}
export function adminDeleteDoctor(slug) {
  return request(`/doctors/${encodeURIComponent(slug)}`, { method: 'DELETE' })
}
export function adminRestoreDoctor(slug) {
  return request(`/doctors/${encodeURIComponent(slug)}/restore`, { method: 'PATCH' })
}

export function createAppointment(payload) { return request('/appointments', { method: 'POST', body: JSON.stringify(payload) }) }
export function listMyAppointments(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/appointments${query ? `?${query}` : ''}`)
}
export function getAppointment(id) { return request(`/appointments/${encodeURIComponent(id)}`) }
export function cancelAppointment(id) { return request(`/appointments/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' }) }
export function rescheduleAppointment(id, payload) { return request(`/appointments/${encodeURIComponent(id)}/reschedule`, { method: 'PATCH', body: JSON.stringify(payload) }) }

export function getReviews(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/reviews${query ? `?${query}` : ''}`)
}
export function submitReview(payload) { return request('/reviews', { method: 'POST', body: JSON.stringify(payload) }) }
export function adminListReviews(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/reviews/admin/all${query ? `?${query}` : ''}`)
}
export function adminModerateReview(id, payload) {
  return request(`/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) })
}
export function adminDeleteReview(id) {
  return request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function getAdminDashboard() { return request('/admin/dashboard') }
export function adminListAppointments(params = {}) {
  const query = new URLSearchParams(params).toString()
  return request(`/appointments${query ? `?${query}` : ''}`)
}
export function adminUpdateAppointmentStatus(id, status) {
  return request(`/appointments/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
}
export function adminLogin(email, password) { return loginUser(email, password) }

export { API_URL }
