const BASE_URL = 'http://localhost:3000';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);


  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
  }


  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const usersAPI = {

  getAll() {
    return request('/users');
  },


  getByEmail(email) {
    return request(`/users?email=${encodeURIComponent(email)}`);
  },
};

export const projectsAPI = {

  getAll() {
    return request('/projects');
  },


  getByUser(userId) {
    return request(`/projects?assignedTo=${userId}`);
  },


  getById(id) {
    return request(`/projects/${id}`);
  },


  create(projectData) {
    return request('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
  },


  update(id, projectData) {
    return request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
  },


  patch(id, fields) {
    return request(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(fields),
    });
  },


  delete(id) {
    return request(`/projects/${id}`, {
      method: 'DELETE',
    });
  },
};
