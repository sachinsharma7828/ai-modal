import { useState, useRef, useEffect } from 'react'
import { Send, Image as ImageIcon, X, Globe } from 'lucide-react'
import './MessageInput.css'

function MessageInput({ onSendMessage, inputValue, setInputValue }) {
    const [selectedImage, setSelectedImage] = useState(null)
    const [researchMode, setResearchMode] = useState(false)
    const textareaRef = useRef(null)
    const fileInputRef = useRef(null)

    const handleSubmit = (e) => {
        e.preventDefault()
        if ((inputValue.trim() || selectedImage) && !(!inputValue.trim() && !selectedImage)) {
            // Updated onSendMessage to include researchMode
            onSendMessage(inputValue.trim(), selectedImage, researchMode)
            setInputValue('')
            setSelectedImage(null)
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto'
            }
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e)
        }
    }

    const handleInput = (e) => {
        setInputValue(e.target.value)
        e.target.style.height = 'auto'
        e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px'
    }

    const processFile = (file) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setSelectedImage(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleImageSelect = (e) => {
        const file = e.target.files[0]
        processFile(file)
    }

    const handlePaste = (e) => {
        const items = e.clipboardData?.items
        if (!items) return

        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const file = items[i].getAsFile()
                processFile(file)
                e.preventDefault()
                break
            }
        }
    }

    return (
        <div className="message-input-container">
            {selectedImage && (
                <div className="image-preview">
                    <img src={selectedImage} alt="Preview" />
                    <button className="remove-image" onClick={() => setSelectedImage(null)}>
                        <X size={14} />
                    </button>
                </div>
            )}
            <form className="message-input-form" onSubmit={handleSubmit}>
                <div className="input-actions-left">
                    <button
                        type="button"
                        className="attach-btn"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload image"
                    >
                        <ImageIcon size={20} />
                    </button>
                    <button
                        type="button"
                        className={`research-toggle-btn ${researchMode ? 'active' : ''}`}
                        onClick={() => setResearchMode(!researchMode)}
                        title={researchMode ? "Research Mode: ON" : "Research Mode: OFF"}
                    >
                        <Globe size={20} />
                        <span className="tooltip-text">{researchMode ? 'Research ON' : 'Research OFF'}</span>
                    </button>
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageSelect}
                    accept="image/*"
                    style={{ display: 'none' }}
                />
                <textarea
                    ref={textareaRef}
                    className="message-input"
                    placeholder={researchMode ? "Search & Analyze with Neura..." : "Message Neura..."}
                    value={inputValue}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    rows={1}
                />
                <button
                    type="submit"
                    className="send-btn"
                    disabled={!inputValue.trim() && !selectedImage}
                >
                    <Send size={20} />
                </button>
            </form>
            <div className="input-footer">
                <p>Neura can make mistakes. Check important info.</p>
            </div>
        </div>
    )
}

export default MessageInput
