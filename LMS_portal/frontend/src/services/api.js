const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth endpoints
  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  async signup(name, email, password, role) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    return data;
  },

  async getProfile() {
    const res = await fetch(`${API_URL}/auth/profile`, {
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Profile fetch failed');
    return data;
  },

  // Leaves endpoints
  async applyLeave(leaveData) {
    const res = await fetch(`${API_URL}/leaves/apply`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(leaveData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to apply leave');
    return data;
  },

  async getLeaveHistory(page = 1, limit = 5) {
    const res = await fetch(`${API_URL}/leaves/history?page=${page}&limit=${limit}`, {
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch history');
    return data;
  },

  // Admin endpoints
  async getPendingLeaves(page = 1, limit = 5) {
    const res = await fetch(`${API_URL}/leaves/pending?page=${page}&limit=${limit}`, {
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch pending leaves');
    return data;
  },

  async getLeaveStats() {
    const res = await fetch(`${API_URL}/leaves/stats`, {
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch leave stats');
    return data;
  },

  async actionLeave(leaveId, action, remarks) {
    const res = await fetch(`${API_URL}/leaves/${leaveId}/action`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ action, remarks })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to action leave');
    return data;
  },

  async getEmployees(search = '', page = 1, limit = 5) {
    const res = await fetch(`${API_URL}/employees?search=${search}&page=${page}&limit=${limit}`, {
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch employees');
    return data;
  },

  async deleteEmployee(employeeId) {
    const res = await fetch(`${API_URL}/employees/${employeeId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete employee');
    return data;
  }
};
