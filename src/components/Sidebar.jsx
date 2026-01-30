import { MessageSquarePlus, Trash2, Menu, X } from 'lucide-react'
import './Sidebar.css'

function Sidebar({ chats, currentChatId, onSelectChat, onNewChat, onDeleteChat, isOpen, onToggle }) {
    return (
        <>
            <button className="sidebar-toggle" onClick={onToggle}>
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <button className="new-chat-btn" onClick={onNewChat}>
                        <MessageSquarePlus size={20} />
                        <span>New Chat</span>
                    </button>
                </div>

                <div className="chat-list">
                    {chats.map(chat => (
                        <div
                            key={chat.id}
                            className={`chat-item ${chat.id === currentChatId ? 'active' : ''}`}
                            onClick={() => onSelectChat(chat.id)}
                        >
                            <div className="chat-item-content">
                                <MessageSquarePlus size={16} />
                                <span className="chat-title">{chat.title}</span>
                            </div>
                            {chats.length > 1 && (
                                <button
                                    className="delete-btn"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        onDeleteChat(chat.id)
                                    }}
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">AI</div>
                        <span>Neura</span>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Sidebar
