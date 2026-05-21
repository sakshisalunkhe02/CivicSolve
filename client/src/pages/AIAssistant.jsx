import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

/* ── SVG Icons ── */
const IconGrid = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
  </svg>
);
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconList = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);
const IconChat = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const IconBar = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);
const IconShield = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const SUGGESTIONS = [
  "Show me road complaints summary",
  "Status of garbage cleanup requests",
  "Are there any water leakage complaints?",
  "Summarize overall city status stats"
];

function AIAssistant() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const chatEndRef = useRef(null);

  const [roleTab, setRoleTab] = useState('Citizen');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: "🤖 Hello! I am your CivicSolve Smart City AI Companion. I can retrieve real-time status updates directly from our database. Ask me about road repairs, garbage cleanup, water supply issues, or general stats!"
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [totalIssues, setTotalIssues] = useState(0);
  const [pendingIssues, setPendingIssues] = useState(0);

  useEffect(() => {
    // Scroll chat to bottom on new message
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    fetchIssueCounts();
  }, []);

  const fetchIssueCounts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/issues/all');
      setTotalIssues(res.data.length);
      setPendingIssues(res.data.filter(i => i.status !== 'Resolved').length);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputText("");

    setIsTyping(true);

    try {
      // POST to our custom lightweight REST API
      const res = await axios.post('http://localhost:5000/api/issues/ai-assist', { message: text });
      
      // Add AI Response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          sender: 'assistant',
          text: res.data.reply
        }]);
        setIsTyping(false);
      }, 500); // Small realistic delay for UI satisfaction

    } catch (err) {
      console.log(err);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'assistant',
        text: "❌ Sorry, I had trouble communicating with the database server. Please try again!"
      }]);
    }
  };

  return (
    <div style={s.root}>
      {/* ── Sidebar ── */}
      <aside style={s.sidebar}>
        <div style={s.sidebarLogo}>
          <div style={s.logoTile}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
          <div>
            <div style={s.logoText}>CivicSolve</div>
            <div style={s.logoSub}>Smart City Platform</div>
          </div>
        </div>

        {/* MAIN */}
        <div style={s.navSection}>
          <div style={s.navSectionLabel}>MAIN</div>
          <button style={s.navItem} onClick={() => navigate('/dashboard')}>
            <span style={s.navIconWrap}><IconGrid /></span>
            <span>Dashboard</span>
          </button>
          <button style={s.navItemGreen} onClick={() => navigate('/report')}>
            <span style={s.navIconWrapGreen}><IconPlus /></span>
            <span>Report Issue</span>
          </button>
          <button style={s.navItem} onClick={() => navigate('/dashboard')}>
            <span style={s.navIconWrap}><IconList /></span>
            <span style={{ flex: 1 }}>All Issues</span>
            <span style={s.badge}>{totalIssues}</span>
          </button>
        </div>

        {/* TOOLS */}
        <div style={s.navSection}>
          <div style={s.navSectionLabel}>TOOLS</div>
          <button style={s.navItemActive} onClick={() => navigate('/ai-assistant')}>
            <span style={s.navIconWrapActive}><IconChat /></span>
            <span>AI Assistant</span>
          </button>
          <button style={s.navItem} onClick={() => navigate('/dashboard')}>
            <span style={s.navIconWrap}><IconBar /></span>
            <span>Analytics</span>
          </button>
        </div>

        {/* ADMIN */}
        <div style={s.navSection}>
          <div style={s.navSectionLabel}>ADMIN</div>
          <button style={s.navItem} onClick={() => navigate('/admin')}>
            <span style={s.navIconWrap}><IconShield /></span>
            <span style={{ flex: 1 }}>Admin Panel</span>
            {pendingIssues > 0 && <span style={s.badge}>{pendingIssues}</span>}
          </button>
        </div>

        <div style={{ flex: 1 }} />

        {/* Role Toggle */}
        <div style={s.roleToggle}>
          {['Citizen', 'Admin'].map(role => (
            <button
              key={role}
              style={{ ...s.roleBtn, ...(roleTab === role ? s.roleBtnActive : {}) }}
              onClick={() => {
                setRoleTab(role);
                if (role === 'Admin') navigate('/admin');
                else navigate('/dashboard');
              }}
            >
              {role}
            </button>
          ))}
        </div>

        {/* User footer */}
        <div style={s.sidebarFooter}>
          <div style={s.avatarGreen}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <div>
            <div style={s.userName}>{user?.name || 'Admin User'}</div>
            <div style={s.userRole}>Full Access</div>
          </div>
        </div>
      </aside>

      {/* ── Main Panel (Chat Interface) ── */}
      <main style={s.main}>
        {/* Topbar */}
        <header style={s.topbar}>
          <div>
            <div style={s.breadcrumb}>Tools / <span style={s.breadcrumbActive}>AI Assistant</span></div>
            <h1 style={s.pageTitle}>Civic AI Copilot</h1>
          </div>
          <div style={s.botStatus}>
            <span style={s.statusDot} />
            <span style={s.statusText}>AI Server Online</span>
          </div>
        </header>

        {/* Chat Area */}
        <div style={s.chatBox}>
          <div style={s.messageList}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  ...s.messageRow,
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    ...s.bubble,
                    ...(msg.sender === 'user' ? s.bubbleUser : s.bubbleBot)
                  }}
                >
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{msg.text}</div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div style={{ ...s.messageRow, justifyContent: 'flex-start' }}>
                <div style={{ ...s.bubble, ...s.bubbleBot, color: '#94a3b8' }}>
                  <span style={s.typing}>🤖 AI is scanning the database...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div style={s.suggestionsBox}>
            {SUGGESTIONS.map(sug => (
              <button
                key={sug}
                style={s.sugChip}
                onClick={() => handleSendMessage(sug)}
              >
                💡 {sug}
              </button>
            ))}
          </div>

          {/* Input Panel */}
          <div style={s.inputPanel}>
            <input
              type="text"
              placeholder="Ask anything about city reports, potholes, waste cleanup..."
              style={s.chatInput}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(); }}
            />
            <button style={s.sendBtn} onClick={() => handleSendMessage()}>
              Send 🚀
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ── Styles ── */
const s = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    background: '#0f172a',
    fontFamily: "'Inter', sans-serif",
    color: '#e2e8f0',
  },

  /* Sidebar */
  sidebar: {
    width: '250px',
    minWidth: '250px',
    background: '#111827',
    borderRight: '1px solid #1f2937',
    display: 'flex',
    flexDirection: 'column',
    padding: '20px 0 16px',
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflowY: 'auto',
  },
  sidebarLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '0 16px 20px',
    borderBottom: '1px solid #1f2937',
    marginBottom: '8px',
  },
  logoTile: {
    width: '40px', height: '40px', borderRadius: '10px',
    background: '#16a34a',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  logoText: { fontSize: '16px', fontWeight: 800, color: '#f9fafb', letterSpacing: '-0.3px' },
  logoSub:  { fontSize: '11px', color: '#6b7280', marginTop: '1px' },
  navSection: { padding: '8px 12px 4px' },
  navSectionLabel: {
    fontSize: '10px', fontWeight: 700, color: '#4b5563',
    letterSpacing: '1.2px', textTransform: 'uppercase', padding: '6px 8px 4px',
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'transparent', border: 'none', color: '#9ca3af',
    fontSize: '14px', fontWeight: 500, padding: '9px 10px',
    borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
    width: '100%', transition: 'all 0.15s',
  },
  navItemActive: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: '#1f2937', border: 'none', color: '#f9fafb',
    fontSize: '14px', fontWeight: 700, padding: '9px 10px',
    borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
    width: '100%', transition: 'all 0.15s',
  },
  navItemGreen: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: '#16a34a', border: 'none', color: '#ffffff',
    fontSize: '14px', fontWeight: 700, padding: '10px 12px',
    borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
    width: '100%', transition: 'all 0.15s', marginTop: '2px',
  },
  navIconWrap: {
    width: '22px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, color: '#6b7280',
  },
  navIconWrapActive: {
    width: '22px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, color: '#16a34a',
  },
  navIconWrapGreen: {
    width: '22px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, color: '#ffffff',
  },
  badge: {
    background: '#dc2626', color: '#fff', fontSize: '10px',
    fontWeight: 700, padding: '2px 6px', borderRadius: '10px',
    minWidth: '18px', textAlign: 'center',
  },
  roleToggle: {
    display: 'flex', margin: '8px 12px', background: '#1f2937',
    borderRadius: '8px', padding: '3px', gap: '2px',
  },
  roleBtn: {
    flex: 1, padding: '7px', border: 'none', borderRadius: '6px',
    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
    background: 'transparent', color: '#6b7280', transition: 'all 0.15s',
  },
  roleBtnActive: { background: '#16a34a', color: '#ffffff' },
  sidebarFooter: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px', borderTop: '1px solid #1f2937', marginTop: '4px',
  },
  avatarGreen: {
    width: '36px', height: '36px', borderRadius: '50%',
    background: '#16a34a', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: 800, fontSize: '14px',
    color: 'white', flexShrink: 0,
  },
  userName: { fontSize: '13px', fontWeight: 700, color: '#f9fafb' },
  userRole: { fontSize: '11px', color: '#6b7280', marginTop: '1px' },

  /* Main */
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: '#0f172a',
  },

  /* Topbar */
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px 32px',
    borderBottom: '1px solid #1e293b',
  },
  breadcrumb: { fontSize: '12px', color: '#475569', marginBottom: '4px' },
  breadcrumbActive: { color: '#16a34a', fontWeight: 600 },
  pageTitle: { fontSize: '22px', fontWeight: 800, color: '#f1f5f9', margin: 0 },
  botStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#16a34a18',
    border: '1px solid #16a34a40',
    padding: '8px 14px',
    borderRadius: '12px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 8px #10b981',
    animation: 'pulse 2s infinite',
  },
  statusText: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#10b981',
  },

  /* Chat Box Container */
  chatBox: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 32px 32px',
    overflow: 'hidden',
    boxSizing: 'border-box',
  },
  messageList: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    paddingRight: '8px',
    marginBottom: '16px',
  },
  messageRow: {
    display: 'flex',
    width: '100%',
  },
  bubble: {
    maxWidth: '70%',
    borderRadius: '16px',
    padding: '14px 18px',
    fontSize: '14px',
  },
  bubbleBot: {
    background: '#1e293b',
    border: '1px solid #334155',
    color: '#e2e8f0',
    borderRadiusBottomLeft: '4px',
  },
  bubbleUser: {
    background: 'linear-gradient(135deg, #16a34a, #15803d)',
    color: '#ffffff',
    borderRadiusBottomRight: '4px',
  },
  typing: {
    fontSize: '13px',
    fontStyle: 'italic',
  },

  /* Suggestions */
  suggestionsBox: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '16px',
  },
  sugChip: {
    background: '#1e293b',
    border: '1px solid #334155',
    color: '#94a3b8',
    fontSize: '12px',
    fontWeight: 500,
    padding: '8px 14px',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.15s',
    outline: 'none',
    textAlign: 'left',
  },

  /* Input Panel */
  inputPanel: {
    display: 'flex',
    gap: '12px',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '10px 14px',
  },
  chatInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: '#e2e8f0',
    fontSize: '14px',
    outline: 'none',
  },
  sendBtn: {
    background: '#16a34a',
    border: 'none',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 700,
    padding: '10px 18px',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  },
};

export default AIAssistant;
