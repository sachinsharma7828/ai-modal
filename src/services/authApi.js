const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/auth';

export const authApi = {
    // Signup new user
    async signup(name, email, password) {
        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Signup failed');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Login user
    async login(email, password) {
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Get current user
    async getCurrentUser(token) {
        try {
            const response = await fetch(`${API_URL}/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get user');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    // Logout (client-side)
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }
};
