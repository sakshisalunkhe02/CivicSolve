import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

/* ── SVG Icons (same as ReportIssue sidebar) ──────────────── */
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

/* ── Category config ──────────────────────────────────────── */
const CATEGORY_META = {
  Road:           { icon: '🛣️', color: '#f59e0b', bg: '#f59e0b18' },
  Garbage:        { icon: '🗑️', color: '#10b981', bg: '#10b98118' },
  Water:          { icon: '💧', color: '#3b82f6', bg: '#3b82f618' },
  'Street Light': { icon: '💡', color: '#8b5cf6', bg: '#8b5cf618' },
};

const STATUS_META = {
  Pending:    { color: '#f59e0b', bg: '#f59e0b18', dot: '#f59e0b' },
  'In Progress': { color: '#3b82f6', bg: '#3b82f618', dot: '#3b82f6' },
  Resolved:   { color: '#10b981', bg: '#10b98118', dot: '#10b981' },
};

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const [allIssues, setAllIssues] = useState([]);
  const [myIssues, setMyIssues]   = useState([]);
  const [roleTab, setRoleTab]     = useState('Citizen');
  const [loading, setLoading]     = useState(true);

  useEffect(() => { fetchIssues(); }, []);

  const fetchIssues = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/issues/all');
      const all = response.data;
      setAllIssues(all);
      // Filter only issues reported by the current user
      const mine = all.filter(
        (issue) => issue.createdBy?._id === user?._id || issue.createdBy === user?._id
      );
      setMyIssues(mine);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const resolved = myIssues.filter(i => i.status === 'Resolved').length;
  const pending  = allIssues.filter(i => i.status !== 'Resolved').length;

  return (
    <div style={s.root}>
      {/* ── Sidebar ── */}
      <aside style={s.sidebar}>
        {/* Logo */}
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
          <button style={s.navItemActive} onClick={() => navigate('/dashboard')}>
            <span style={s.navIconWrapActive}><IconGrid /></span>
            <span>Dashboard</span>
          </button>
          <button style={s.navItemGreen} onClick={() => navigate('/report')}>
            <span style={s.navIconWrapGreen}><IconPlus /></span>
            <span>Report Issue</span>
          </button>
          <button style={s.navItem} onClick={() => navigate('/dashboard')}>
            <span style={s.navIconWrap}><IconList /></span>
            <span style={{ flex: 1 }}>All Issues</span>
            <span style={s.badge}>{allIssues.length}</span>
          </button>
        </div>

        {/* TOOLS */}
        <div style={s.navSection}>
          <div style={s.navSectionLabel}>TOOLS</div>
          <button style={s.navItem} onClick={() => navigate('/ai-assistant')}>
            <span style={s.navIconWrap}><IconChat /></span>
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
            {pending > 0 && <span style={s.badge}>{pending}</span>}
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

      {/* ── Main ── */}
      <main style={s.main}>
        {/* Topbar */}
        <header style={s.topbar}>
          <div>
            <div style={s.breadcrumb}>CivicSolve / <span style={s.breadcrumbActive}>My Reports</span></div>
            <h1 style={s.pageTitle}>My Reported Issues</h1>
          </div>
          <div style={s.topbarRight}>
            <div style={s.topbarBadge}>
              <span style={s.badgeDot} />
              <span style={{ fontSize: '13px', color: '#94a3b8' }}>Live System</span>
            </div>
            <button style={s.reportNewBtn} onClick={() => navigate('/report')}>
              + Report New Issue
            </button>
          </div>
        </header>

        {/* Stats Strip */}
        <div style={s.statsStrip}>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#3b82f618', color: '#3b82f6' }}>📋</div>
            <div>
              <div style={{ ...s.statNum, color: '#3b82f6' }}>{myIssues.length}</div>
              <div style={s.statLabel}>Total Reported</div>
            </div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#10b98118', color: '#10b981' }}>✅</div>
            <div>
              <div style={{ ...s.statNum, color: '#10b981' }}>{resolved}</div>
              <div style={s.statLabel}>Resolved</div>
            </div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#f59e0b18', color: '#f59e0b' }}>⏳</div>
            <div>
              <div style={{ ...s.statNum, color: '#f59e0b' }}>{myIssues.length - resolved}</div>
              <div style={s.statLabel}>Pending</div>
            </div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statIcon, background: '#8b5cf618', color: '#8b5cf6' }}>🌆</div>
            <div>
              <div style={{ ...s.statNum, color: '#8b5cf6' }}>{allIssues.length}</div>
              <div style={s.statLabel}>City-wide Total</div>
            </div>
          </div>
        </div>

        {/* Issues Grid */}
        <div style={s.contentPad}>
          {loading ? (
            <div style={s.emptyState}>
              <div style={s.spinner} />
              <p style={{ color: '#64748b', marginTop: '16px' }}>Loading your reports…</p>
            </div>
          ) : myIssues.length === 0 ? (
            <div style={s.emptyState}>
              <div style={{ fontSize: '52px', marginBottom: '12px' }}>📭</div>
              <p style={s.emptyTitle}>No issues reported yet</p>
              <p style={s.emptyDesc}>Start by reporting a civic issue in your area.</p>
              <button style={s.emptyBtn} onClick={() => navigate('/report')}>
                + Report Your First Issue
              </button>
            </div>
          ) : (
            <div style={s.issueGrid}>
              {myIssues.map((issue) => {
                const cat = CATEGORY_META[issue.category] || { icon: '📌', color: '#64748b', bg: '#64748b18' };
                const st  = STATUS_META[issue.status]    || STATUS_META['Pending'];
                return (
                  <div key={issue._id} style={s.issueCard}>
                    {/* Card top row */}
                    <div style={s.cardTopRow}>
                      <div style={{ ...s.categoryBadge, background: cat.bg, color: cat.color }}>
                        {cat.icon} {issue.category}
                      </div>
                      <div style={{ ...s.statusPill, background: st.bg, color: st.color }}>
                        <span style={{ ...s.statusDot, background: st.dot }} />
                        {issue.status || 'Pending'}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 style={s.cardTitle}>{issue.title}</h3>

                    {/* Description */}
                    <p style={s.cardDesc}>{issue.description}</p>

                    {/* Image if present */}
                    {issue.image && (
                      <img
                        src={`http://localhost:5000/${issue.image}`}
                        alt="Issue"
                        style={s.cardImg}
                      />
                    )}

                    {/* Footer */}
                    <div style={s.cardFooter}>
                      <span style={s.cardMeta}>
                        🕐 {issue.createdAt
                          ? new Date(issue.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          : 'Recently'}
                      </span>
                      <span style={{ ...s.cardMeta, color: cat.color }}>#{issue._id?.slice(-6)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ── Styles ───────────────────────────────────────────────── */
const s = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    background: '#0f172a',
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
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
    justifyContent: 'center', flexShrink: 0, color: '#f9fafb',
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
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: '#0f172a' },
  topbar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
    padding: '28px 32px 20px', borderBottom: '1px solid #1e293b',
    background: '#0f172a', position: 'sticky', top: 0, zIndex: 10,
  },
  breadcrumb: { fontSize: '12px', color: '#475569', marginBottom: '6px' },
  breadcrumbActive: { color: '#22c55e', fontWeight: 600 },
  pageTitle: { fontSize: '22px', fontWeight: 800, color: '#f1f5f9', margin: 0 },
  topbarRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  topbarBadge: { display: 'flex', alignItems: 'center', gap: '7px' },
  badgeDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#10b981', boxShadow: '0 0 8px #10b981',
    animation: 'pulse 2s infinite',
  },
  reportNewBtn: {
    background: '#16a34a', border: 'none', color: '#fff',
    fontSize: '13px', fontWeight: 700, padding: '9px 16px',
    borderRadius: '8px', cursor: 'pointer',
  },

  /* Stats Strip */
  statsStrip: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px', padding: '24px 32px 0',
  },
  statCard: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '14px', padding: '18px 20px',
    display: 'flex', alignItems: 'center', gap: '14px',
  },
  statIcon: {
    width: '42px', height: '42px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '20px', flexShrink: 0,
  },
  statNum: { fontSize: '24px', fontWeight: 800 },
  statLabel: { fontSize: '12px', color: '#64748b', marginTop: '2px', fontWeight: 500 },

  /* Content */
  contentPad: { padding: '24px 32px 32px' },
  issueGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },

  /* Issue Card */
  issueCard: {
    background: '#1e293b', border: '1px solid #334155',
    borderRadius: '16px', padding: '20px',
    display: 'flex', flexDirection: 'column', gap: '12px',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  cardTopRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  categoryBadge: {
    fontSize: '12px', fontWeight: 700, padding: '4px 10px',
    borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px',
  },
  statusPill: {
    fontSize: '11px', fontWeight: 700, padding: '4px 10px',
    borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '5px',
  },
  statusDot: { width: '6px', height: '6px', borderRadius: '50%', flexShrink: 0 },
  cardTitle: {
    fontSize: '15px', fontWeight: 700, color: '#f1f5f9',
    margin: 0, lineHeight: '1.4',
  },
  cardDesc: {
    fontSize: '13px', color: '#94a3b8', margin: 0,
    lineHeight: '1.6',
    display: '-webkit-box', WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  cardImg: {
    width: '100%', height: '160px', objectFit: 'cover',
    borderRadius: '10px', marginTop: '4px',
  },
  cardFooter: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderTop: '1px solid #334155', paddingTop: '12px', marginTop: '4px',
  },
  cardMeta: { fontSize: '11px', color: '#64748b', fontWeight: 500 },

  /* Empty state */
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', minHeight: '320px', textAlign: 'center',
  },
  emptyTitle: { fontSize: '18px', fontWeight: 700, color: '#e2e8f0', margin: '0 0 8px' },
  emptyDesc:  { fontSize: '14px', color: '#64748b', margin: '0 0 20px' },
  emptyBtn: {
    background: '#16a34a', border: 'none', color: '#fff',
    fontSize: '14px', fontWeight: 700, padding: '12px 24px',
    borderRadius: '10px', cursor: 'pointer',
  },
  spinner: {
    width: '36px', height: '36px',
    border: '3px solid #334155', borderTop: '3px solid #22c55e',
    borderRadius: '50%', animation: 'spin 0.8s linear infinite',
  },
};

export default Dashboard;