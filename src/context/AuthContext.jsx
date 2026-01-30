import { createContext, useState, useContext, useEffect } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [guestSearchCount, setGuestSearchCount] = useState(0);

    // Load user and guest search count on mount
    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                try {
                    // Verify token is still valid
                    const userData = await authApi.getCurrentUser(token);
                    setUser(userData);
                } catch (error) {
                    // Token invalid, clear storage
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    setUser(null);
                }
            }

            // Load guest search count
            const savedCount = localStorage.getItem('guestSearchCount');
            if (savedCount) {
                setGuestSearchCount(parseInt(savedCount));
            }

            setLoading(false);
        };

        loadUser();
    }, []);

    // Signup function
    const signup = async (name, email, password) => {
        try {
            const data = await authApi.signup(name, email, password);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            // Reset guest search count on signup
            setGuestSearchCount(0);
            localStorage.removeItem('guestSearchCount');
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Login function
    const login = async (email, password) => {
        try {
            const data = await authApi.login(email, password);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data);
            // Reset guest search count on login
            setGuestSearchCount(0);
            localStorage.removeItem('guestSearchCount');
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Logout function
    const logout = () => {
        authApi.logout();
        setUser(null);
        setGuestSearchCount(0);
        localStorage.removeItem('guestSearchCount');
    };

    // Increment guest search count
    const incrementGuestSearch = () => {
        if (!user) {
            const newCount = guestSearchCount + 1;
            setGuestSearchCount(newCount);
            localStorage.setItem('guestSearchCount', newCount.toString());
            return newCount;
        }
        return 0;
    };

    // Check if user can search
    const canSearch = () => {
        if (user) {
            return true; // Logged in users have unlimited searches
        }
        return guestSearchCount < 2; // Guest users limited to 2 searches
    };

    // Get remaining searches for guest
    const getRemainingSearches = () => {
        if (user) {
            return Infinity; // Unlimited for logged in users
        }
        return Math.max(0, 2 - guestSearchCount);
    };

    const value = {
        user,
        loading,
        signup,
        login,
        logout,
        guestSearchCount,
        incrementGuestSearch,
        canSearch,
        getRemainingSearches,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
