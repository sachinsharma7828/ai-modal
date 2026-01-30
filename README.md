# Neura - Professional AI Research Assistant

Neura is a modern, responsive AI chat application built with **React (Vite)** and a **Node.js (Express)** backend. It features institutional-grade research capabilities, real-time streaming responses, and specialized financial analysis.

![Neura Dashboard](file:///d:/xampp/htdocs/practice/web1/public/screenshot.png) *(Note: Add your screenshot to public/screenshot.png)*

## 🚀 Key Features

- **⚡ Real-time AI Streaming**: Zero-latency responses using Server-Sent Events (SSE).
- **🔍 Deep Research Mode**: Specialized mode for grounded, fact-based analysis.
- **📈 Financial Expertise**: Intelligent stock market insight with "Trade Insight" reports.
- **🖼️ Vision Capabilities**: Upload images for instant AI analysis and description.
- **🇮🇳 Multi-Lingual**: Native-level support for English, Hindi, and Hinglish.
- **📱 Responsive Design**: Fully optimized for Mobile and Desktop.

## 🛠️ Architecture

- **Frontend**: React 18, Vite, Lucide React, React Markdown.
- **Backend**: Node.js, Express, MongoDB (Atlas).
- **AI Engine**: Proxy layer to Pollinations.ai / OpenAI models.

## 📋 Prerequisites

- **Node.js**: v18 or higher.
- **Git**: [Download and Install Git](https://git-scm.com/downloads) (Required for pushing to GitHub).
- **MongoDB**: A running instance or MongoDB Atlas URI.

## ⚙️ Setup Instructions (For Any System)

Follow these steps to run the project on a new computer:

### 1. Installation
Clone the repository and install dependencies in both the **root** and **server** folders:

```bash
# root folder
npm install

# server folder
cd server
npm install
cd ..
```

### 2. Required Environment Configuration
Since files like `.env` are private and not uploaded to Git, you **MUST** create them manually on a new system:

1. Create a file named `.env` inside the `server/` folder.
2. Add the following lines and fill in your values:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_url
JWT_SECRET=your_random_secret_string
```

> [!IMPORTANT]
> For a detailed guide on setting up your database, see [MONGODB_SETUP.md](file:///d:/xampp/htdocs/practice/web1/MONGODB_SETUP.md).

### 3. Running the App
You can start everything with a single command from the root folder:

```bash
npm run dev
```

This uses `concurrently` to start the backend (`localhost:5000`) and the frontend (`localhost:5173`) at the same time.

## 📁 Project Structure

- `server/`: Node.js Express backend (API logic, Database connection).
- `src/`: React frontend (UI components, styling).
- `public/`: Static assets (images, icons).
- `.gitignore`: Configured to keep your API keys and `node_modules` safe.

## 🌐 Deployment Guide

### Frontend (Netlify / Vercel)
1. Push your code to GitHub.
2. Connect your repository to Netlify.
3. Set **Build Command**: `npm run build`.
4. Set **Publish Directory**: `dist`.
5. Add an environment variable `VITE_API_URL` pointing to your deployed backend.

### Backend (Render / Railway / Fly.io)
1. Netlify does **not** host long-running Node.js servers.
2. Deploy the `server/` folder to a service like **Render** or **Railway**.
3. Add your `MONGODB_URI` and `JWT_SECRET` to the deployment platform's environment variables.
4. Ensure the backend allows CORS from your Netlify frontend URL.

## 🤝 Contributing
Feel free to fork this project and submit Pull Requests!

## 📄 License
MIT License. Created with ❤️ by Neura Team.
