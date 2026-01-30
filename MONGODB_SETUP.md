# Running the AI Chat App with MongoDB

## Prerequisites
- Node.js installed
- MongoDB Atlas account (already configured)

## Quick Start

### 1. Start Backend Server
```bash
cd server
npm start
```
You should see:
- ✅ Connected to MongoDB successfully!
- 🚀 Server running on http://localhost:5000

### 2. Start Frontend (in a new terminal)
```bash
npm run dev
```
The app will open at http://localhost:3000

## What's New?

✅ **MongoDB Integration**
- All chats are now saved to MongoDB Atlas
- Chats persist across browser refreshes
- Messages are stored in the database
- Real-time sync between frontend and backend

✅ **Backend API Endpoints**
- `GET /api/chats` - Fetch all chats
- `POST /api/chats` - Create new chat
- `GET /api/chats/:id` - Get single chat
- `PUT /api/chats/:id` - Update chat title
- `POST /api/chats/:id/messages` - Add message
- `DELETE /api/chats/:id` - Delete chat
- `GET /api/health` - Server health check

## Testing

1. **Create a chat** - Click "New Chat"
2. **Send messages** - Type and send messages
3. **Refresh browser** - Your chats should still be there!
4. **Delete a chat** - Click the trash icon
5. **Check MongoDB Atlas** - View your data in the database

## Troubleshooting

**Backend won't start?**
- Check if port 5000 is available
- Verify MongoDB connection string in `server/.env`

**Frontend can't connect to backend?**
- Make sure backend is running first
- Check console for errors
- Verify proxy settings in `vite.config.js`

**Data not persisting?**
- Check MongoDB Atlas connection
- Look at server console for errors
- Verify network connection

## Environment Variables

Backend uses `server/.env`:
```
MONGODB_URI=mongodb+srv://...
PORT=5000
```

**Note:** `.env` file is in `.gitignore` to protect credentials.
