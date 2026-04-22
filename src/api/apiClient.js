import axios from 'axios';

// Create an Axios instance pointing to the backend defined port
const apiClient = axios.create({
    baseURL: 'http://localhost:5097/api/',
});

// Request interceptor to add Branch ID and Auth Token to headers
apiClient.interceptors.request.use(config => {
    const branchId = localStorage.getItem('activeBranchId');
    if (branchId) {
        config.headers['X-Branch-ID'] = branchId;
    }

    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }

    return config;
}, error => {
    return Promise.reject(error);
});

// Response interceptor to handle session expiry
apiClient.interceptors.response.use(response => {
    return response;
}, error => {
    if (error.response && error.response.status === 401) {
        // Clear expired session
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Redirect to login if not already there
        if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login?expired=true';
        }
    }
    return Promise.reject(error);
});

export default apiClient;
