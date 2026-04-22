import axios from 'axios';

// Create an Axios instance pointing to the backend
const api = axios.create({
    baseURL: 'http://localhost:5097/api', // Adjust if you use a prefix like '/api'
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
