import { X, Lock, Zap, Shield } from 'lucide-react';
import './SearchLimitModal.css';

function SearchLimitModal({ onClose, onLogin, onSignup }) {
    return (
        <div className="limit-modal-overlay" onClick={onClose}>
            <div className="limit-modal" onClick={(e) => e.stopPropagation()}>
                <button className="limit-close-btn" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="limit-icon">
                    <Lock size={48} />
                </div>

                <h2>Search Limit Reached</h2>
                <p className="limit-subtitle">You've used your 2 free searches</p>

                <div className="limit-benefits">
                    <h3>Sign up for unlimited access:</h3>
                    <div className="benefit-item">
                        <Zap size={20} />
                        <span>Unlimited searches</span>
                    </div>
                    <div className="benefit-item">
                        <Shield size={20} />
                        <span>Save your chat history</span>
                    </div>
                    <div className="benefit-item">
                        <Zap size={20} />
                        <span>Access from any device</span>
                    </div>
                </div>

                <div className="limit-actions">
                    <button className="limit-signup-btn" onClick={onSignup}>
                        Sign Up Free
                    </button>
                    <button className="limit-login-btn" onClick={onLogin}>
                        Already have an account? Login
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SearchLimitModal;
