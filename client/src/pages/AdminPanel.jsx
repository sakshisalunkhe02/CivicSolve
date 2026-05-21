import { useEffect, useState } from 'react';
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

const CATEGORY_MAP = {
  Road: { label: 'Road', color: '#6b7280', bg: '#f3f4f6' },
  Garbage: { label: 'Waste', color: '#10b981', bg: '#ecfdf5' },
  Water: { label: 'Water', color: '#3b82f6', bg: '#eff6ff' },
  'Street Light': { label: 'Power', color: '#8b5cf6', bg: '#f5f3ff' },
};

function AdminPanel() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [stats, setStats] = useState({ total: 0, reported: 0, inProgress: 0, resolved: 0, overdue: 0 });
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [roleTab, setRoleTab] = useState('Admin');

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/issues/all');
      const data = res.data;
      setIssues(data);
      calculateStats(data);
      applyFilter(data, activeFilter);
    } catch (err) {
      console.log('Error fetching issues:', err);
    }
  };

  const calculateStats = (data) => {
    const reported = data.filter(i => i.status === 'Pending' || i.status === 'Reported').length;
    const inProgress = data.filter(i => i.status === 'In Progress').length;
    const resolved = data.filter(i => i.status === 'Resolved').length;
    // Overdue: reported issues older than 24 hours (simulated or real)
    const overdue = data.filter(i => {
      const isPending = i.status === 'Pending' || i.status === 'Reported';
      const isOld = new Date() - new Date(i.createdAt) > 24 * 60 * 60 * 1000;
      return isPending || isOld;
    }).length;

    setStats({
      total: data.length,
      reported,
      inProgress,
      resolved,
      overdue
    });
  };

  const applyFilter = (data, filter) => {
    if (filter === 'All') {
      setFilteredIssues(data);
    } else if (filter === 'Reported') {
      setFilteredIssues(data.filter(i => i.status === 'Pending' || i.status === 'Reported'));
    } else if (filter === 'In Progress') {
      setFilteredIssues(data.filter(i => i.status === 'In Progress'));
    } else if (filter === 'Resolved') {
      setFilteredIssues(data.filter(i => i.status === 'Resolved'));
    }
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    applyFilter(issues, filter);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/issues/update/${id}`, { status: newStatus });
      fetchIssues();
    } catch (err) {
      console.log('Error updating status:', err);
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this issue?')) {
      try {
        await axios.delete(`http://localhost:5000/api/issues/delete/${id}`);
        fetchIssues();
      } catch (err) {
        console.log('Error deleting issue:', err);
        alert('Failed to delete issue');
      }
    }
  };

  const getPriority = (category) => {
    if (category === 'Road' || category === 'Water') return { label: 'urgent', color: '#ef4444', bg: '#fef2f2' };
    if (category === 'Street Light') return { label: 'critical', color: '#f97316', bg: '#fff7ed' };
    return { label: 'normal', color: '#3b82f6', bg: '#eff6ff' };
  };

  const handleRoleToggle = (role) => {
    setRoleTab(role);
    if (role === 'Citizen') {
      navigate('/dashboard');
    }
  };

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

        {/* MAIN section */}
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
            <span style={s.badge}>{issues.length}</span>
          </button>
        </div>

        {/* TOOLS section */}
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

        {/* ADMIN section */}
        <div style={s.navSection}>
          <div style={s.navSectionLabel}>ADMIN</div>
          <button style={s.navItemActive} onClick={() => navigate('/admin')}>
            <span style={s.navIconWrapActive}><IconShield /></span>
            <span style={{ flex: 1 }}>Admin Panel</span>
            {stats.reported > 0 && <span style={s.badge}>{stats.reported}</span>}
          </button>
        </div>

        <div style={{ flex: 1 }} />

        {/* Role Toggle */}
        <div style={s.roleToggle}>
          {['Citizen', 'Admin'].map(role => (
            <button
              key={role}
              style={{ ...s.roleBtn, ...(roleTab === role ? s.roleBtnActive : {}) }}
              onClick={() => handleRoleToggle(role)}
            >
              {role}
            </button>
          ))}
        </div>

        {/* User footer */}
        <div style={s.sidebarFooter}>
          <div style={s.avatarGreen}>{user?.name?.[0]?.toUpperCase() || 'A'}</div>
          <div>
            <div style={s.userName}>{user?.name || 'Admin User'}</div>
            <div style={s.userRole}>Full Access</div>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <main style={s.main}>
        {/* Header with Filters */}
        <header style={s.header}>
          <div>
            <h1 style={s.pageTitle}>Admin Panel</h1>
            <p style={s.pageSub}>Manage issues, update status, send notifications</p>
          </div>

          <div style={s.filterTabs}>
            {['All', 'Reported', 'In Progress', 'Resolved'].map(filter => (
              <button
                key={filter}
                style={{
                  ...s.filterBtn,
                  ...(activeFilter === filter ? s.filterBtnActive(filter) : {})
                }}
                onClick={() => handleFilterChange(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </header>

        {/* Stats Strip */}
        <div style={s.statsGrid}>
          {/* Card 1: Reported */}
          <div style={s.statCard}>
            <div style={s.statCardContent}>
              <div style={s.statLabel}>REPORTED</div>
              <div style={s.statNumber}>{stats.reported}</div>
            </div>
            <div style={{ ...s.statIconCircle, background: '#eff6ff', color: '#3b82f6' }}>📋</div>
          </div>

          {/* Card 2: In Progress */}
          <div style={s.statCard}>
            <div style={s.statCardContent}>
              <div style={s.statLabel}>IN PROGRESS</div>
              <div style={s.statNumber}>{stats.inProgress}</div>
            </div>
            <div style={{ ...s.statIconCircle, background: '#fffbeb', color: '#d97706' }}>🔧</div>
          </div>

          {/* Card 3: Resolved */}
          <div style={s.statCard}>
            <div style={s.statCardContent}>
              <div style={s.statLabel}>RESOLVED</div>
              <div style={s.statNumber}>{stats.resolved}</div>
            </div>
            <div style={{ ...s.statIconCircle, background: '#ecfdf5', color: '#10b981' }}>✅</div>
          </div>

          {/* Card 4: Overdue */}
          <div style={s.statCard}>
            <div style={s.statCardContent}>
              <div style={s.statLabel}>OVERDUE</div>
              <div style={s.statNumber}>{stats.overdue}</div>
            </div>
            <div style={{ ...s.statIconCircle, background: '#fef2f2', color: '#ef4444' }}>⚠️</div>
          </div>
        </div>

        {/* Issues Table Container */}
        <div style={s.tableContainer}>
          <table style={s.table}>
            <thead>
              <tr style={s.thRow}>
                <th style={{ ...s.th, width: '90px' }}>ID</th>
                <th style={s.th}>ISSUE</th>
                <th style={{ ...s.th, width: '110px' }}>CATEGORY</th>
                <th style={s.th}>REPORTER</th>
                <th style={s.th}>EMAIL</th>
                <th style={{ ...s.th, width: '100px' }}>PRIORITY</th>
                <th style={{ ...s.th, width: '140px' }}>STATUS</th>
                <th style={{ ...s.th, width: '140px', textAlign: 'center' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan="8" style={s.emptyCell}>
                    No issues found for this status.
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue, index) => {
                  const cat = CATEGORY_MAP[issue.category] || { label: 'Other', color: '#4b5563', bg: '#f3f4f6' };
                  const prio = getPriority(issue.category);
                  const displayId = `ISS-${String(index + 1).padStart(3, '0')}`;
                  
                  return (
                    <tr key={issue._id} style={s.tr}>
                      {/* ID */}
                      <td style={s.tdId}>{displayId}</td>
                      
                      {/* ISSUE */}
                      <td style={s.td}>
                        <div style={s.issueTitleRow}>
                          <span style={s.issueEmoji}>{issue.category === 'Road' ? '🛣️' : issue.category === 'Garbage' ? '🗑️' : issue.category === 'Water' ? '💧' : '💡'}</span>
                          <span style={s.issueTitleText}>{issue.title}</span>
                        </div>
                        <div style={s.issueSub}>{issue.description.slice(0, 40)}...</div>
                      </td>

                      {/* CATEGORY */}
                      <td style={s.td}>
                        <span style={{ ...s.catBadge, color: cat.color, background: cat.bg }}>
                          {cat.label}
                        </span>
                      </td>

                      {/* REPORTER */}
                      <td style={s.td}>
                        <div style={s.reporterName}>{issue.createdBy?.name || 'Citizen'}</div>
                        <div style={s.reporterEmailSub}>{issue.createdBy?.email || 'citizen@civicsolve.com'}</div>
                      </td>

                      {/* EMAIL */}
                      <td style={s.tdEmail}>{issue.createdBy?.email || 'citizen@civicsolve.com'}</td>

                      {/* PRIORITY */}
                      <td style={s.td}>
                        <span style={{ ...s.prioBadge, color: prio.color, background: prio.bg }}>
                          {prio.label}
                        </span>
                      </td>

                      {/* STATUS SELECT */}
                      <td style={s.td}>
                        <select
                          value={issue.status === 'Pending' ? 'Reported' : issue.status}
                          onChange={(e) => handleStatusChange(issue._id, e.target.value)}
                          style={s.statusSelect}
                        >
                          <option value="Reported">Reported</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>

                      {/* ACTIONS */}
                      <td style={s.tdActions}>
                        <button style={s.actionViewBtn} onClick={() => setSelectedIssue(issue)}>View</button>
                        <button style={s.actionDeleteBtn} onClick={() => handleDelete(issue._id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* ── View Detail Modal ── */}
      {selectedIssue && (
        <div style={s.modalOverlay}>
          <div style={s.modalContent}>
            <div style={s.modalHeader}>
              <h2 style={s.modalTitle}>Issue Detail View</h2>
              <button style={s.modalCloseBtn} onClick={() => setSelectedIssue(null)}>✕</button>
            </div>
            <div style={s.modalBody}>
              <div style={s.modalGrid}>
                <div>
                  <div style={s.modalLabel}>TITLE</div>
                  <div style={s.modalVal}>{selectedIssue.title}</div>

                  <div style={s.modalLabel}>CATEGORY</div>
                  <div style={s.modalVal}>{selectedIssue.category}</div>

                  <div style={s.modalLabel}>DESCRIPTION</div>
                  <div style={s.modalVal}>{selectedIssue.description}</div>

                  <div style={s.modalLabel}>REPORTER</div>
                  <div style={s.modalVal}>
                    {selectedIssue.createdBy?.name || 'Citizen'} ({selectedIssue.createdBy?.email || 'N/A'})
                  </div>
                </div>

                {selectedIssue.image && (
                  <div>
                    <div style={s.modalLabel}>ATTACHED EVIDENCE</div>
                    <img
                      src={`http://localhost:5000/${selectedIssue.image}`}
                      alt="Evidence"
                      style={s.modalImg}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Styles ── */
const s = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f3f4f6',
    fontFamily: "'Inter', sans-serif",
    color: '#1f2937',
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
    padding: '24px 30px',
    overflowY: 'auto',
    height: '100vh',
    boxSizing: 'border-box',
  },

  /* Header */
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  pageTitle: { fontSize: '24px', fontWeight: 700, color: '#111827', margin: 0 },
  pageSub: { fontSize: '14px', color: '#6b7280', margin: '4px 0 0' },

  /* Filter Tabs */
  filterTabs: {
    display: 'flex',
    background: '#e5e7eb',
    borderRadius: '8px',
    padding: '3px',
    gap: '4px',
  },
  filterBtn: {
    padding: '6px 14px',
    border: 'none',
    background: 'transparent',
    color: '#4b5563',
    fontWeight: 600,
    fontSize: '13px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  filterBtnActive: (filter) => {
    let bg = '#ffffff';
    let color = '#111827';
    if (filter === 'Reported') { bg = '#3b82f6'; color = '#ffffff'; }
    if (filter === 'In Progress') { bg = '#f97316'; color = '#ffffff'; }
    if (filter === 'Resolved') { bg = '#16a34a'; color = '#ffffff'; }
    return { background: bg, color };
  },

  /* Stats Grid */
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '24px',
  },
  statCard: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '20px 24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.02)',
    border: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statCardContent: {
    display: 'flex',
    flexDirection: 'column',
  },
  statLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: '#9ca3af',
    letterSpacing: '0.8px',
  },
  statNumber: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#1f2937',
    marginTop: '6px',
  },
  statIconCircle: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
  },

  /* Table */
  tableContainer: {
    background: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.01)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  thRow: {
    background: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
  },
  th: {
    padding: '14px 18px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#6b7280',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  tr: {
    borderBottom: '1px solid #f3f4f6',
    transition: 'background 0.15s',
  },
  td: {
    padding: '14px 18px',
    fontSize: '13px',
    verticalAlign: 'middle',
  },
  tdId: {
    padding: '14px 18px',
    fontSize: '13px',
    fontWeight: 700,
    color: '#10b981',
    verticalAlign: 'middle',
  },
  tdEmail: {
    padding: '14px 18px',
    fontSize: '13px',
    color: '#4b5563',
    verticalAlign: 'middle',
  },
  issueTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  issueEmoji: {
    fontSize: '16px',
  },
  issueTitleText: {
    fontWeight: 700,
    color: '#111827',
  },
  issueSub: {
    fontSize: '11px',
    color: '#6b7280',
    marginTop: '3px',
    paddingLeft: '24px',
  },
  catBadge: {
    fontSize: '11px',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: '6px',
    display: 'inline-block',
  },
  reporterName: {
    fontWeight: 700,
    color: '#111827',
  },
  reporterEmailSub: {
    fontSize: '11px',
    color: '#9ca3af',
    marginTop: '1px',
  },
  prioBadge: {
    fontSize: '11px',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: '6px',
    display: 'inline-block',
    textTransform: 'capitalize',
  },
  statusSelect: {
    fontSize: '13px',
    fontWeight: 600,
    padding: '6px 10px',
    borderRadius: '8px',
    border: '1.5px solid #d1d5db',
    background: '#ffffff',
    color: '#1f2937',
    outline: 'none',
    cursor: 'pointer',
    width: '100%',
  },
  tdActions: {
    padding: '14px 18px',
    verticalAlign: 'middle',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    height: '64px',
    boxSizing: 'border-box',
  },
  actionViewBtn: {
    padding: '6px 12px',
    background: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#374151',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  actionDeleteBtn: {
    padding: '6px 12px',
    background: '#ef4444',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  emptyCell: {
    padding: '40px',
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '14px',
  },

  /* Modal */
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  modalContent: {
    background: '#ffffff',
    borderRadius: '16px',
    width: '600px',
    maxWidth: '90%',
    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 20px',
    borderBottom: '1px solid #f3f4f6',
  },
  modalTitle: {
    fontSize: '16px',
    fontWeight: 700,
    margin: 0,
    color: '#111827',
  },
  modalCloseBtn: {
    border: 'none',
    background: 'transparent',
    fontSize: '16px',
    cursor: 'pointer',
    color: '#9ca3af',
  },
  modalBody: {
    padding: '20px',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  modalLabel: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#9ca3af',
    letterSpacing: '0.8px',
    marginBottom: '4px',
    marginTop: '12px',
  },
  modalVal: {
    fontSize: '13px',
    color: '#1f2937',
    fontWeight: 600,
  },
  modalImg: {
    width: '100%',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    marginTop: '6px',
    maxHeight: '200px',
    objectFit: 'cover',
  },
};

export default AdminPanel;
