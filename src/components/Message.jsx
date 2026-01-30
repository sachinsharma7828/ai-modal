import { User, Bot, Copy, Check, Reply, Edit2, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import './Message.css'

const CodeBlock = ({ children, language }) => {
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        const textToCopy = typeof children === 'string' ? children :
            Array.isArray(children) ? children.join('') :
                String(children);

        navigator.clipboard.writeText(textToCopy.replace(/\n$/, ''))
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="code-block-wrapper">
            <div className="code-block-header">
                <span className="code-lang">{language || 'code'}</span>
                <button className="copy-code-btn" onClick={handleCopy}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
            </div>
            <pre>
                <code className={language ? `language-${language}` : ''}>
                    {children}
                </code>
            </pre>
        </div>
    )
}

function Message({ message, onReply, onEdit, onResend }) {

    const [copied, setCopied] = useState(false)
    const isUser = message.role === 'user'

    const handleCopy = () => {
        navigator.clipboard.writeText(message.content)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className={`message ${isUser ? 'user' : 'assistant'}`}>
            <div className="message-avatar">
                {isUser ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className="message-content">
                <div className="message-header">
                    <span className="message-role">{isUser ? 'You' : 'Neura'}</span>
                    <div className="message-actions">
                        <button className="action-btn" onClick={() => onReply(message)} title="Reply">
                            <Reply size={14} />
                        </button>
                        {isUser && (
                            <button className="action-btn" onClick={() => onEdit(message)} title="Edit">
                                <Edit2 size={14} />
                            </button>
                        )}
                        {!isUser && (
                            <button className="action-btn" onClick={() => onResend(message)} title="Regenerate">
                                <RefreshCw size={14} />
                            </button>
                        )}
                        <button
                            className="action-btn"
                            onClick={handleCopy}
                            title="Copy message"
                        >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                    </div>
                </div>
                <div className="message-text">
                    {message.image && (
                        <div className="message-image">
                            <img src={message.image} alt="User upload" style={{ maxWidth: '100%', borderRadius: '8px', marginBottom: '8px' }} />
                        </div>
                    )}
                    {isUser ? (
                        <p>{message.content}</p>
                    ) : message.isLoading ? (
                        <div className="loading-container">
                            <div className="loading-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                            {message.status && <span className="loading-status">{message.status}</span>}
                        </div>
                    ) : (
                        <ReactMarkdown
                            className="markdown-content"
                            components={{
                                code({ node, inline, className, children, ...props }) {
                                    const match = /language-(\w+)/.exec(className || '')
                                    const isCodeBlock = match || (node.position && node.position.start.line !== node.position.end.line);

                                    if (match || (node.position && node.position.start.line !== node.position.end.line)) {
                                        return (
                                            <CodeBlock
                                                language={match ? match[1] : ''}
                                                children={children}
                                            />
                                        )
                                    }
                                    return (
                                        <code className={className} {...props}>
                                            {children}
                                        </code>
                                    )
                                }
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Message
