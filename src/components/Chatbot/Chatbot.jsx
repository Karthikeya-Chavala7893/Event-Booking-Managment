import { useState, useRef, useEffect } from 'react';
import { sendMessage } from '../../services/chatbotService';
import './Chatbot.css';

const WELCOME_MSG = {
  role: 'bot',
  text: "Hi! I'm CampusBot 🎓 Ask me about events, bookings, or anything campus-related!",
};

const QUICK_QUESTIONS = [
  'What events are happening this week?',
  'How do I book a ticket?',
  'Can I get a refund?',
];

const Chatbot = () => {
  const [isOpen, setIsOpen]     = useState(false);
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput]       = useState('');
  const [typing, setTyping]     = useState(false);
  const [pulse, setPulse]       = useState(true); // attention pulse on FAB
  const messagesEndRef          = useRef(null);
  const inputRef                = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setPulse(false);
    }
  }, [isOpen]);

  const handleSend = async (text) => {
    const msg = (text || input).trim();
    if (!msg || typing) return;

    // Add user message
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setTyping(true);

    // Get bot reply
    const reply = await sendMessage(msg);

    setMessages((prev) => [...prev, { role: 'bot', text: reply }]);
    setTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const showQuickQuestions = messages.length === 1; // only after welcome msg

  return (
    <>
      {/* ── Chat Window ── */}
      {isOpen && (
        <div className="chatbot" role="dialog" aria-label="CampusBot Chat">
          {/* Header */}
          <div className="chatbot__header">
            <div className="chatbot__header-left">
              <div className="chatbot__avatar">🎓</div>
              <div>
                <h3 className="chatbot__name">CampusBot</h3>
                <span className="chatbot__status">
                  <span className="chatbot__status-dot" />
                  {typing ? 'Typing…' : 'Online'}
                </span>
              </div>
            </div>
            <button
              className="chatbot__minimize"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize chat"
            >
              <span className="material-symbols-outlined">remove</span>
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot__messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot__msg chatbot__msg--${msg.role}`}>
                {msg.role === 'bot' && <div className="chatbot__msg-avatar">🎓</div>}
                <div className={`chatbot__bubble chatbot__bubble--${msg.role}`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Quick Questions */}
            {showQuickQuestions && !typing && (
              <div className="chatbot__quick">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    className="chatbot__quick-btn"
                    onClick={() => handleSend(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Typing indicator */}
            {typing && (
              <div className="chatbot__msg chatbot__msg--bot">
                <div className="chatbot__msg-avatar">🎓</div>
                <div className="chatbot__bubble chatbot__bubble--bot chatbot__typing">
                  <span className="chatbot__dot" />
                  <span className="chatbot__dot" />
                  <span className="chatbot__dot" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chatbot__input-area">
            <input
              ref={inputRef}
              type="text"
              className="chatbot__input"
              placeholder="Ask CampusBot…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={typing}
            />
            <button
              className="chatbot__send"
              onClick={() => handleSend()}
              disabled={!input.trim() || typing}
              aria-label="Send message"
            >
              <span className="material-symbols-outlined">send</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Floating Action Button ── */}
      <button
        className={`chatbot__fab ${pulse ? 'chatbot__fab--pulse' : ''} ${isOpen ? 'chatbot__fab--open' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Close chat' : 'Open CampusBot'}
      >
        <span className="material-symbols-outlined chatbot__fab-icon">
          {isOpen ? 'close' : 'chat'}
        </span>
      </button>
    </>
  );
};

export default Chatbot;
