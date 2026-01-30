import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Chat API functions
export const chatApi = {
    // Fetch all chats
    fetchChats: async () => {
        try {
            const response = await api.get('/chats');
            return response.data;
        } catch (error) {
            console.error('Error fetching chats:', error);
            throw error;
        }
    },

    // Create new chat
    createChat: async (chat) => {
        try {
            const response = await api.post('/chats', chat);
            return response.data;
        } catch (error) {
            console.error('Error creating chat:', error);
            throw error;
        }
    },

    // Get single chat
    getChat: async (chatId) => {
        try {
            const response = await api.get(`/chats/${chatId}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching chat:', error);
            throw error;
        }
    },

    // Update chat title
    updateChatTitle: async (chatId, title) => {
        try {
            const response = await api.put(`/chats/${chatId}`, { title });
            return response.data;
        } catch (error) {
            console.error('Error updating chat title:', error);
            throw error;
        }
    },

    // Add message to chat
    addMessage: async (chatId, message) => {
        try {
            const response = await api.post(`/chats/${chatId}/messages`, message);
            return response.data;
        } catch (error) {
            console.error('Error adding message:', error);
            throw error;
        }
    },

    // Delete chat
    deleteChat: async (chatId) => {
        try {
            const response = await api.delete(`/chats/${chatId}`);
            return response.data;
        } catch (error) {
            console.error('Error deleting chat:', error);
            throw error;
        }
    },

    // Health check
    healthCheck: async () => {
        try {
            const response = await api.get('/health');
            return response.data;
        } catch (error) {
            console.error('Error checking server health:', error);
            throw error;
        }
    }
};

export default chatApi;
