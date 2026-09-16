const BASE_URL = 'https://instakilo-production-7975.up.railway.app';

// Helper to get auth headers with JSON content type
const getHeaders = () => {
  const token = localStorage.getItem('instakilo_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Helper to get auth header only (for FormData uploads — browser sets Content-Type)
const getAuthHeader = () => {
  const token = localStorage.getItem('instakilo_token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Generic JSON fetch wrapper
const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return { success: true };
    }

    // Handle expired/invalid token - clear and redirect to login
    if (response.status === 401) {
      localStorage.removeItem('instakilo_token');
      // Only redirect if not already on login/signup page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/signup')) {
        window.location.href = '/login';
      }
      const data = await response.json().catch(() => ({}));
      throw { status: 401, ...data };
    }

    const data = await response.json();
    if (!response.ok) {
      throw data;
    }
    return data;
  } catch (err) {
    throw err;
  }
};

// FormData fetch wrapper (for file uploads — no Content-Type header)
const requestFormData = async (endpoint, formData, method = 'POST') => {
  const url = `${BASE_URL}${endpoint}`;

  const config = {
    method,
    headers: getAuthHeader(),
    body: formData,
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return { success: true };
    }

    const data = await response.json();
    if (!response.ok) {
      throw data;
    }
    return data;
  } catch (err) {
    throw err;
  }
};

export const api = {
  // ─── Auth ────────────────────────────────────────────
  login: (body) => request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  refreshToken: () => request('/api/v1/auth/refresh-token', { method: 'POST' }),
  forgotPassword: (body) => request('/api/v1/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  resetPassword: (body) => request('/api/v1/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  // ─── Profile / Users ────────────────────────────────
  getMe: () => request('/api/v1/users/me'),
  updateMe: (body) => request('/api/v1/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  getProfile: (username) => request(`/api/v1/users/${username}`),
  searchUsers: (query) => request(`/api/v1/users/search?q=${encodeURIComponent(query)}`),

  // ─── Follow & Block System ────────────────────────────
  follow: (username) => request(`/api/v1/users/${username}/follow`, { method: 'POST' }),
  unfollow: (username) => request(`/api/v1/users/${username}/unfollow`, { method: 'POST' }),
  blockUser: (username) => request(`/api/v1/users/${username}/block`, { method: 'POST' }),
  unblockUser: (username) => request(`/api/v1/users/${username}/unblock`, { method: 'POST' }),
  getBlockedUsers: () => request('/api/v1/users/me/blocked'),
  getFollowers: (username) => request(`/api/v1/users/${username}/followers`),
  getFollowing: (username) => request(`/api/v1/users/${username}/following`),

  // ─── Suggestions ────────────────────────────────────
  getSuggestions: (username) => request(`/api/v1/users/${username}/suggestions`),

  // ─── Posts ──────────────────────────────────────────
  getFeed: (page = 1) => request(`/api/v1/posts/feed?page=${page}`),
  getExplore: () => request('/api/v1/posts/explore'),
  getAllPosts: () => request('/api/v1/posts'),
  createPost: (formData) => requestFormData('/api/v1/posts', formData),
  getPost: (id) => request(`/api/v1/posts/${id}`),
  deletePost: (id) => request(`/api/v1/posts/${id}`, { method: 'DELETE' }),
  editPost: (id, body) => request(`/api/v1/posts/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  likePost: (id) => request(`/api/v1/posts/${id}/like`, { method: 'POST' }),
  unlikePost: (id) => request(`/api/v1/posts/${id}/unlike`, { method: 'POST' }),
  getPostLikes: (id) => request(`/api/v1/posts/${id}/likes`),
  savePost: (id) => request(`/api/v1/posts/${id}/save`, { method: 'POST' }),
  unsavePost: (id) => request(`/api/v1/posts/${id}/unsave`, { method: 'POST' }),
  getSavedPosts: () => request('/api/v1/posts/saved'),
  getUserPosts: (usernameOrId) => request(`/api/v1/posts/user/${usernameOrId}`),
  addComment: (postId, body) => request(`/api/v1/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify(body) }),
  getPostComments: (postId) => request(`/api/v1/posts/${postId}/comments`),

  // ─── Comments ───────────────────────────────────────
  deleteComment: (id) => request(`/api/v1/comments/${id}`, { method: 'DELETE' }),
  likeComment: (id) => request(`/api/v1/comments/${id}/like`, { method: 'POST' }),

  // ─── Stories ────────────────────────────────────────
  getStoryFeed: () => request('/api/v1/stories/feed'),
  createStory: (formData) => requestFormData('/api/v1/stories', formData),
  viewStory: (id) => request(`/api/v1/stories/${id}/view`, { method: 'POST' }),
  deleteStory: (id) => request(`/api/v1/stories/${id}`, { method: 'DELETE' }),

  // ─── Notifications ──────────────────────────────────
  getNotifications: () => request('/api/v1/notifications'),
  markNotificationsAsRead: () => request('/api/v1/notifications/read', { method: 'PATCH' }),

  // ─── Messages ───────────────────────────────────────
  getMessages: (otherUserId) => request(`/api/v1/messages/${otherUserId}`),
  sendMessage: (otherUserId, body) => request(`/api/v1/messages/${otherUserId}`, { method: 'POST', body: JSON.stringify(body) }),
};
