import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import ChatInterface from './components/ChatInterface'
import Login from './components/Login'
import Signup from './components/Signup'
import SearchLimitModal from './components/SearchLimitModal'
import { generateAIResponse } from './utils/aiApi'
import { chatApi } from './services/chatApi'
import { AuthProvider, useAuth } from './context/AuthContext'
import './App.css'

function AppContent() {
    const { user, login, signup, logout, incrementGuestSearch, canSearch, getRemainingSearches } = useAuth()
    const [chats, setChats] = useState([])
    const [currentChatId, setCurrentChatId] = useState(null)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [loading, setLoading] = useState(true)
    const [showLogin, setShowLogin] = useState(false)
    const [showSignup, setShowSignup] = useState(false)
    const [showLimitModal, setShowLimitModal] = useState(false)
    const [inputValue, setInputValue] = useState('')

    // Load chats from database on mount
    useEffect(() => {
        loadChats()
    }, [])

    const loadChats = async () => {
        try {
            const fetchedChats = await chatApi.fetchChats()
            if (fetchedChats.length > 0) {
                // Convert MongoDB _id to id for frontend compatibility
                const formattedChats = fetchedChats.map(chat => ({
                    ...chat,
                    id: chat._id,
                    messages: (chat.messages || []).map(msg => ({
                        ...msg,
                        id: msg._id || msg.id || Date.now() + Math.random() // Fallback to ensure ID exists
                    }))
                }))
                setChats(formattedChats)
                setCurrentChatId(formattedChats[0].id)
            } else {
                // Create initial chat if none exist
                await createNewChat()
            }
        } catch (error) {
            console.error('Failed to load chats:', error)
            // Fallback to local state if server is unavailable
            const newChat = { id: Date.now(), title: 'New Chat', messages: [] }
            setChats([newChat])
            setCurrentChatId(newChat.id)
        } finally {
            setLoading(false)
        }
    }

    const currentChat = chats.find(chat => chat.id === currentChatId)

    const createNewChat = async () => {
        try {
            const newChatData = {
                title: 'New Chat',
                messages: []
            }
            const savedChat = await chatApi.createChat(newChatData)
            const formattedChat = { ...savedChat, id: savedChat._id }
            setChats([formattedChat, ...chats])
            setCurrentChatId(formattedChat.id)
        } catch (error) {
            console.error('Failed to create chat:', error)
            // Fallback to local state
            const newChat = {
                id: Date.now(),
                title: 'New Chat',
                messages: []
            }
            setChats([newChat, ...chats])
            setCurrentChatId(newChat.id)
        }
    }

    const sendMessage = async (content, image = null, researchMode = false) => {
        // Check search limit for guest users
        if (!canSearch()) {
            setShowLimitModal(true)
            return
        }

        // Increment guest search count
        if (!user) {
            incrementGuestSearch()
        }

        const userMessage = {
            id: Date.now(),
            role: 'user',
            content,
            image, // Store image in message
            timestamp: new Date()
        }

        // Update chat with user message locally
        setChats(chats.map(chat =>
            chat.id === currentChatId
                ? {
                    ...chat,
                    messages: [...chat.messages, userMessage],
                    title: chat.messages.length === 0 ? content.slice(0, 30) + '...' : chat.title
                }
                : chat
        ))

        // Save user message to database
        try {
            await chatApi.addMessage(currentChatId, {
                role: 'user',
                content,
                image, // Persist image if supported by backend schema
                timestamp: new Date()
            })

            // Update title if it's the first message
            const currentChatData = chats.find(c => c.id === currentChatId)
            if (currentChatData.messages.length === 0) {
                await chatApi.updateChatTitle(currentChatId, content.slice(0, 30) + '...')
            }
        } catch (error) {
            console.error('Failed to save user message:', error)
        }

        // Add loading message
        const loadingMessage = {
            id: Date.now() + 0.5,
            role: 'assistant',
            content: '...',
            timestamp: new Date(),
            isLoading: true,
            status: researchMode ? 'Neura is researching the web...' : 'Neura is thinking...'
        }

        setChats(chats => chats.map(chat =>
            chat.id === currentChatId
                ? { ...chat, messages: [...chat.messages, loadingMessage] }
                : chat
        ))

        // Get AI response
        try {
            // Re-importing or ensuring generateAIResponseStream is available
            const { generateAIResponseStream } = await import('./utils/aiApi')

            let lastContent = ''
            const stream = generateAIResponseStream(content, chats.find(c => c.id === currentChatId).messages, image, researchMode)

            for await (const fullContent of stream) {
                lastContent = fullContent

                // Update the loading message with the current content using stable ID
                setChats(chats => chats.map(chat =>
                    chat.id === currentChatId
                        ? {
                            ...chat,
                            messages: chat.messages.map(m =>
                                m.id === loadingMessage.id ? { ...m, content: fullContent, isLoading: false, isStreaming: true } : m
                            )
                        }
                        : chat
                ))
            }

            // Final state: finalize the message (remove isStreaming flag if any)
            setChats(chats => chats.map(chat =>
                chat.id === currentChatId
                    ? {
                        ...chat,
                        messages: chat.messages.map(m =>
                            m.id === loadingMessage.id ? { ...m, content: lastContent, isStreaming: false } : m
                        )
                    }
                    : chat
            ))

            // Save AI message to database
            try {
                await chatApi.addMessage(currentChatId, {
                    role: 'assistant',
                    content: lastContent,
                    timestamp: new Date()
                })
            } catch (error) {
                console.error('Failed to save AI message:', error)
            }
        } catch (error) {
            console.error('Error generating AI response:', error)

            const errorMessage = {
                id: Date.now() + 1,
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date()
            }

            setChats(chats => chats.map(chat =>
                chat.id === currentChatId
                    ? {
                        ...chat,
                        messages: chat.messages.filter(m => !m.isLoading).concat(errorMessage)
                    }
                    : chat
            ))
        }
    }

    const deleteChat = async (chatId) => {
        if (chats.length === 1) return // Keep at least one chat

        try {
            await chatApi.deleteChat(chatId)
            setChats(chats.filter(chat => chat.id !== chatId))
            if (currentChatId === chatId) {
                setCurrentChatId(chats[0].id === chatId ? chats[1].id : chats[0].id)
            }
        } catch (error) {
            console.error('Failed to delete chat:', error)
        }
    }

    if (loading) {
        return (
            <div className="app" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Loading chats...</h2>
                </div>
            </div>
        )
    }



    // ... (existing code)

    const handleReply = (message) => {
        const quote = `> ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}\n\n`
        setInputValue(prev => quote + prev)
    }

    const handleEdit = (message) => {
        setInputValue(message.content)
        // Optionally delete the message being edited? For now, just populate input.
    }

    const handleRegenerate = async (aiMessage) => {
        // Find the user message before this AI message
        const chat = chats.find(c => c.id === currentChatId)
        if (!chat) return

        const msgIndex = chat.messages.findIndex(m => m.id === aiMessage.id)
        if (msgIndex > 0) {
            const userMsg = chat.messages[msgIndex - 1]
            if (userMsg && userMsg.role === 'user') {
                // Remove the AI message and any subsequent messages
                const newMessages = chat.messages.slice(0, msgIndex)
                setChats(chats.map(c => c.id === currentChatId ? { ...c, messages: newMessages } : c))

                // Re-send the user message
                await sendMessage(userMsg.content, userMsg.image)
            }
        }
    }

    return (
        <div className="app">
            <Sidebar
                chats={chats}
                currentChatId={currentChatId}
                onSelectChat={setCurrentChatId}
                onNewChat={createNewChat}
                onDeleteChat={deleteChat}
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
            />
            <ChatInterface
                chat={currentChat}
                onSendMessage={sendMessage}
                onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
                user={user}
                onLogout={logout}
                onShowLogin={() => setShowLogin(true)}
                remainingSearches={getRemainingSearches()}
                inputValue={inputValue}
                setInputValue={setInputValue}
                onReply={handleReply}
                onEdit={handleEdit}
                onRegenerate={handleRegenerate}
            />

            {showLogin && (
                <Login
                    onClose={() => setShowLogin(false)}
                    onSwitchToSignup={() => {
                        setShowLogin(false)
                        setShowSignup(true)
                    }}
                    onLoginSuccess={login}
                />
            )}

            {showSignup && (
                <Signup
                    onClose={() => setShowSignup(false)}
                    onSwitchToLogin={() => {
                        setShowSignup(false)
                        setShowLogin(true)
                    }}
                    onSignupSuccess={signup}
                />
            )}

            {showLimitModal && (
                <SearchLimitModal
                    onClose={() => setShowLimitModal(false)}
                    onLogin={() => {
                        setShowLimitModal(false)
                        setShowLogin(true)
                    }}
                    onSignup={() => {
                        setShowLimitModal(false)
                        setShowSignup(true)
                    }}
                />
            )}
        </div>
    )
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    )
}

export default App
