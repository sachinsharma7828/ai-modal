import { useEffect, useRef } from 'react'
import Message from './Message'
import { Sparkles } from 'lucide-react'
import './MessageList.css'

function MessageList({ messages, onSuggestionClick, onReply, onEdit, onRegenerate }) {
    // ... existing refs ...
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    if (messages.length === 0) {
        return (
            <div className="message-list empty">
                <div className="empty-state">
                    <Sparkles size={48} className="empty-icon" />
                    <h2>Neura is here to help.</h2>
                    <p>Start a conversation by typing a message below</p>
                    <div className="suggestion-chips">
                        <div className="chip" onClick={() => onSuggestionClick && onSuggestionClick('Explain quantum computing')}>Explain quantum computing</div>
                        <div className="chip" onClick={() => onSuggestionClick && onSuggestionClick('Write a Python function')}>Write a Python function</div>
                        <div className="chip" onClick={() => onSuggestionClick && onSuggestionClick('Plan a trip to Japan')}>Plan a trip to Japan</div>
                        <div className="chip" onClick={() => onSuggestionClick && onSuggestionClick('Debug my code')}>Debug my code</div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="message-list">
            <div className="messages-container">
                {messages.map(message => (
                    <Message
                        key={message.id}
                        message={message}
                        onReply={onReply}
                        onEdit={onEdit}
                        onResend={onRegenerate}
                    />
                ))}
                <div ref={messagesEndRef} />
            </div>
        </div>
    )
}

export default MessageList
