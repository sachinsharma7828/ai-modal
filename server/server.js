import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chats.js';
import authRoutes from './routes/auth.js';
import searchRoutes from './routes/search.js';

// Load environment variables
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

console.log('🔌 Connecting to MongoDB...');
if (!process.env.MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI not found in .env file!');
}

// Middleware
app.use(cors({
    origin: '*', // Allow all for debugging, can be restricted later
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB successfully!');
        console.log('📦 Database: ai-chat-db');
    })
    .catch((error) => {
        console.error('❌ MongoDB connection error:', error.message);
        console.warn('⚠️ Server will continue running without database features (Login/History).');
    });

// Database connection check middleware
const dbCheck = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            error: 'Database is not available',
            message: 'Local MongoDB service is not running. Please start MongoDB to use this feature.'
        });
    }
    next();
};

// Routes
app.use('/api/auth', dbCheck, authRoutes);
app.use('/api/chats', dbCheck, chatRoutes);
app.use('/api/search', searchRoutes); // AI Search doesn't need DB

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server is running',
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!', message: err.message });
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
});

// Handle unhandled rejections and exceptions
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});
