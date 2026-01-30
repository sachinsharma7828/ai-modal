import { Menu, User, LogOut } from 'lucide-react'
import MessageList from './MessageList'
import MessageInput from './MessageInput'
import './ChatInterface.css'

function ChatInterface({
    chat,
    onSendMessage,
    onToggleSidebar,
    user,
    onLogout,
    onShowLogin,
    remainingSearches,
    inputValue,
    setInputValue,
    onReply,
    onEdit,
    onRegenerate
}) {
    return (
        <div className="chat-interface">
            <div className="chat-header">
                {/* ... existing header code ... */}
                <button className="menu-btn" onClick={onToggleSidebar}>
                    <Menu size={20} />
                </button>
                <h1>Neura</h1>

                <div className="header-right">
                    {user ? (
                        <div className="user-info">
                            <User size={18} />
                            <span>{user.name}</span>
                            <button className="logout-btn" onClick={onLogout} title="Logout">
                                <LogOut size={18} />
                            </button>
                        </div>
                    ) : (
                        <div className="guest-info">
                            <span className="search-count">{remainingSearches} searches left</span>
                            <button className="login-btn" onClick={onShowLogin}>
                                Login
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <MessageList
                messages={chat?.messages || []}
                onSuggestionClick={onSendMessage}
                onReply={onReply}
                onEdit={onEdit}
                onRegenerate={onRegenerate}
            />
            <MessageInput
                onSendMessage={onSendMessage}
                inputValue={inputValue}
                setInputValue={setInputValue}
            />
        </div>
    )
}

export default ChatInterface
