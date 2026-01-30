import express from 'express';
import Chat from '../models/Chat.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

const FREELLM_API_URL = 'https://apifreellm.com/api/v1/chat';
const FREELLM_API_KEY = 'apf_zejia15ty4uez1qnbkqqgz71';

router.post('/free-llm', async (req, res) => {
    try {
        const { messages } = req.body;

        const response = await fetch(FREELLM_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${FREELLM_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ messages }),
        });

        const data = await response.json();
        if (data.success) {
            return res.json({ reply: data.response });
        }

        return res.status(500).json({ error: 'Failed to get response from FreeLLM' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Server error' });
    }
});


// Get all chats (filtered by user if authenticated)
router.get('/', optionalAuth, async (req, res) => {
    try {
        // If user is authenticated, get their chats only
        // If not authenticated, get chats without userId (guest chats)
        const filter = req.user ? { userId: req.user._id } : { userId: null };
        const chats = await Chat.find(filter).sort({ updatedAt: -1 });
        res.json(chats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch chats', message: error.message });
    }
});

// Create new chat
router.post('/', optionalAuth, async (req, res) => {
    try {
        const { title, messages } = req.body;
        const chat = new Chat({
            userId: req.user ? req.user._id : null, // Associate with user if logged in
            title: title || 'New Chat',
            messages: messages || []
        });
        await chat.save();
        res.status(201).json(chat);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create chat', message: error.message });
    }
});

// Get single chat by ID
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);
        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        // Check if user owns this chat (if authenticated)
        if (req.user && chat.userId && chat.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to access this chat' });
        }

        res.json(chat);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch chat', message: error.message });
    }
});

// Update chat title
router.put('/:id', optionalAuth, async (req, res) => {
    try {
        const { title } = req.body;
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        // Check if user owns this chat (if authenticated)
        if (req.user && chat.userId && chat.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to update this chat' });
        }

        chat.title = title;
        chat.updatedAt = Date.now();
        await chat.save();

        res.json(chat);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update chat', message: error.message });
    }
});

// Add message to chat
router.post('/:id/messages', optionalAuth, async (req, res) => {
    try {
        const { role, content, timestamp, isLoading } = req.body;
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        // Check if user owns this chat (if authenticated)
        if (req.user && chat.userId && chat.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to add messages to this chat' });
        }

        chat.messages.push({
            role,
            content,
            timestamp: timestamp || Date.now(),
            isLoading: isLoading || false
        });

        chat.updatedAt = Date.now();
        await chat.save();
        res.json(chat);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add message', message: error.message });
    }
});

// Delete chat
router.delete('/:id', optionalAuth, async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({ error: 'Chat not found' });
        }

        // Check if user owns this chat (if authenticated)
        if (req.user && chat.userId && chat.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Not authorized to delete this chat' });
        }

        await Chat.findByIdAndDelete(req.params.id);
        res.json({ message: 'Chat deleted successfully', chat });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete chat', message: error.message });
    }
});

export default router;
