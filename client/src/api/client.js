const API_BASE = '/api/v1';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('civicpulse_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    error.isDuplicate = data.isDuplicate;
    error.existingComplaint = data.existingComplaint;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/auth/me'),
  logout: (refreshToken) => request('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }),

  // Complaints
  getComplaints: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/complaints${query ? `?${query}` : ''}`);
  },
  getComplaintById: (id) => request(`/complaints/${id}`),
  trackComplaint: (ticketNumber) => request(`/complaints/track/${encodeURIComponent(ticketNumber)}`),
  createComplaint: (complaintData) =>
    request('/complaints', { method: 'POST', body: JSON.stringify(complaintData) }),
  updateComplaintStatus: (id, updateData) =>
    request(`/complaints/${id}/status`, { method: 'PATCH', body: JSON.stringify(updateData) }),
  recordWorkDone: (id, workDoneData) =>
    request(`/complaints/${id}/work-done`, { method: 'POST', body: JSON.stringify(workDoneData) }),
  reopenComplaint: (id, reopenData) =>
    request(`/complaints/${id}/reopen`, { method: 'POST', body: JSON.stringify(reopenData) }),
  citizenAction: (id, actionData) =>
    request(`/complaints/${id}/citizen-action`, { method: 'POST', body: JSON.stringify(actionData) }),
  upvoteComplaint: (id) => request(`/complaints/${id}/upvote`, { method: 'POST' }),
  assignComplaint: (id, assignData) =>
    request(`/complaints/${id}/assign`, { method: 'POST', body: JSON.stringify(assignData) }),
  mergeComplaints: (id, mergeData) =>
    request(`/complaints/${id}/merge`, { method: 'POST', body: JSON.stringify(mergeData) }),
  getNearbyComplaints: (lat, lon, radiusKm = 5, category = '') => {
    let url = `/complaints/nearby?latitude=${lat}&longitude=${lon}&radiusKm=${radiusKm}`;
    if (category) url += `&category=${category}`;
    return request(url);
  },

  // Departments
  getDepartments: () => request('/departments'),
  getDepartmentById: (id) => request(`/departments/${id}`),
  createDepartment: (deptData) =>
    request('/departments', { method: 'POST', body: JSON.stringify(deptData) }),
  updateDepartment: (id, deptData) =>
    request(`/departments/${id}`, { method: 'PATCH', body: JSON.stringify(deptData) }),

  // Users
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/users${query ? `?${query}` : ''}`);
  },
  updateUserRole: (id, updateData) =>
    request(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(updateData) }),

  // AI & Hotspots
  getAiPredictions: () => request('/ai/predictions'),
  overrideAiPrediction: (id, overrideData) =>
    request(`/ai/predictions/${id}/override`, { method: 'PATCH', body: JSON.stringify(overrideData) }),
  getHotspots: () => request('/ai/hotspots'),

  // Analytics
  getAnalyticsOverview: () => request('/analytics/overview'),

  // Notifications
  getNotifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
};
