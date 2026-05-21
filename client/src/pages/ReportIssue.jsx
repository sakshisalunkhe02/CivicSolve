import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
  { value: 'Road', label: 'Road & Potholes', icon: '🛣️', color: '#f59e0b' },
  { value: 'Garbage', label: 'Garbage & Waste', icon: '🗑️', color: '#10b981' },
  { value: 'Water', label: 'Water & Drainage', icon: '💧', color: '#3b82f6' },
  { value: 'Street Light', label: 'Street Lighting', icon: '💡', color: '#8b5cf6' },
];

const INFO_CARDS = [
  {
    icon: '⚡',
    title: 'Quick Response',
    desc: 'Avg. resolution time is 48 hours for critical issues.',
    accent: '#f59e0b',
  },
  {
    icon: '📍',
    title: 'Auto Location',
    desc: 'Location is auto-tagged to your report for faster dispatch.',
    accent: '#3b82f6',
  },
  {
    icon: '🔔',
    title: 'Live Updates',
    desc: 'Track your complaint status in real-time on Dashboard.',
    accent: '#10b981',
  },
  {
    icon: '🛡️',
    title: 'Anonymous Safe',
    desc: 'Your identity is protected. Only admins see your profile.',
    accent: '#8b5cf6',
  },
];

// SVG icon components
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

function ReportIssue() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [roleTab, setRoleTab] = useState('Citizen');
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({ title: '', description: '', category: '' });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/issues/all');
        const issues = res.data;
        const resolved = issues.filter(i => i.status === 'Resolved').length;
        const pending = issues.filter(i => i.status !== 'Resolved').length;
        setStats({ total: issues.length, resolved, pending });
      } catch (err) {
        console.log('Stats fetch failed:', err);
      }
    };
    fetchStats();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('createdBy', user?._id);
      if (image) data.append('image', image);

      const response = await axios.post('http://localhost:5000/api/issues/create', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      alert(response.data.message);
      navigate('/dashboard');
    } catch (error) {
      console.log(error);
      alert('Issue Submission Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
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
            <span style={s.badge}>{stats.total}</span>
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

          <button style={s.navItem} onClick={() => navigate('/admin')}>
            <span style={s.navIconWrap}><IconShield /></span>
            <span style={{ flex: 1 }}>Admin Panel</span>
            {stats.pending > 0 && <span style={s.badge}>{stats.pending}</span>}
          </button>
        </div>

        {/* Spacer */}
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

      {/* ── Main Content ── */}
      <main style={s.main}>
        {/* Top Header Bar */}
        <header style={s.topbar}>
          <div>
            <div style={s.breadcrumb}>Dashboard / <span style={s.breadcrumbActive}>Report Issue</span></div>
            <h1 style={s.pageTitle}>File a Civic Complaint</h1>
          </div>
          <div style={s.topbarBadge}>
            <span style={s.badgeDot} />
            <span style={{ fontSize: '13px', color: '#94a3b8' }}>Live System</span>
          </div>
        </header>

        {/* Content Grid */}
        <div style={s.grid}>
          {/* ── Left: Form ── */}
          <section style={s.formCard}>
            <div style={s.formCardHeader}>
              <span style={s.formCardIcon}>📝</span>
              <div>
                <h2 style={s.formCardTitle}>Complaint Details</h2>
                <p style={s.formCardSub}>Provide accurate info for faster resolution</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={s.form}>
              {/* Issue Title */}
              <div style={s.fieldGroup}>
                <label style={s.label}>Issue Title <span style={s.req}>*</span></label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Large pothole on Main Street near Bus Stop 4"
                  onChange={handleChange}
                  value={formData.title}
                  style={s.input}
                  required
                />
              </div>

              {/* Category */}
              <div style={s.fieldGroup}>
                <label style={s.label}>Category <span style={s.req}>*</span></label>
                <div style={s.categoryGrid}>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      style={{
                        ...s.categoryChip,
                        ...(formData.category === cat.value
                          ? { ...s.categoryChipActive, borderColor: cat.color, boxShadow: `0 0 0 3px ${cat.color}30` }
                          : {}),
                      }}
                      onClick={() => setFormData({ ...formData, category: cat.value })}
                    >
                      <span style={{ fontSize: '20px' }}>{cat.icon}</span>
                      <span style={{ fontSize: '12px', fontWeight: 600 }}>{cat.label}</span>
                    </button>
                  ))}
                </div>
                {/* Hidden select for form validation */}
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0 }}
                >
                  <option value="">Select</option>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>

              {/* Description */}
              <div style={s.fieldGroup}>
                <label style={s.label}>Description <span style={s.req}>*</span></label>
                <textarea
                  name="description"
                  placeholder="Describe the issue in detail — location landmarks, severity, impact on residents…"
                  onChange={handleChange}
                  value={formData.description}
                  style={s.textarea}
                  required
                />
              </div>

              {/* Image Upload */}
              <div style={s.fieldGroup}>
                <label style={s.label}>Attach Evidence <span style={s.optional}>(optional)</span></label>
                {!imagePreview ? (
                  <div
                    style={{ ...s.dropzone, ...(dragOver ? s.dropzoneActive : {}) }}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span style={{ fontSize: '32px' }}>📷</span>
                    <p style={s.dropzoneText}>Drag & drop an image, or <span style={s.dropzoneLink}>browse</span></p>
                    <p style={s.dropzoneSub}>Supports JPG, PNG, WEBP — max 10MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                    />
                  </div>
                ) : (
                  <div style={s.previewBox}>
                    <img src={imagePreview} alt="Preview" style={s.previewImg} />
                    <div style={s.previewOverlay}>
                      <button type="button" style={s.removeBtn} onClick={removeImage}>✕ Remove</button>
                    </div>
                    <div style={s.previewLabel}>{image?.name}</div>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button type="submit" style={{ ...s.submitBtn, ...(submitting ? s.submitBtnLoading : {}) }} disabled={submitting}>
                {submitting ? (
                  <><span style={s.spinner} />Submitting…</>
                ) : (
                  <><span>🚀</span> Submit Complaint</>
                )}
              </button>
            </form>
          </section>

          {/* ── Right: Info Cards ── */}
          <aside style={s.rightPanel}>
            <div style={s.statsRow}>
              <div style={s.statBox}>
                <div style={{ ...s.statNum, color: '#3b82f6' }}>{stats.total}</div>
                <div style={s.statLabel}>Reported</div>
              </div>
              <div style={s.statDivider} />
              <div style={s.statBox}>
                <div style={{ ...s.statNum, color: '#10b981' }}>{stats.resolved}</div>
                <div style={s.statLabel}>Resolved</div>
              </div>
              <div style={s.statDivider} />
              <div style={s.statBox}>
                <div style={{ ...s.statNum, color: '#f59e0b' }}>{stats.pending}</div>
                <div style={s.statLabel}>Pending</div>
              </div>
            </div>

            <h3 style={s.infoHeading}>How It Works</h3>
            {INFO_CARDS.map((card) => (
              <div key={card.title} style={s.infoCard}>
                <div style={{ ...s.infoIcon, background: `${card.accent}18`, color: card.accent }}>
                  {card.icon}
                </div>
                <div>
                  <div style={s.infoTitle}>{card.title}</div>
                  <div style={s.infoDesc}>{card.desc}</div>
                </div>
              </div>
            ))}

            <div style={s.tipBox}>
              <div style={s.tipTitle}>💡 Pro Tip</div>
              <p style={s.tipText}>Adding a clear photo increases your complaint's priority score by up to 40%.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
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
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: '#16a34a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logoText: {
    fontSize: '16px',
    fontWeight: 800,
    color: '#f9fafb',
    letterSpacing: '-0.3px',
  },
  logoSub: {
    fontSize: '11px',
    color: '#6b7280',
    marginTop: '1px',
  },
  navSection: {
    padding: '8px 12px 4px',
  },
  navSectionLabel: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#4b5563',
    letterSpacing: '1.2px',
    textTransform: 'uppercase',
    padding: '6px 8px 4px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'transparent',
    border: 'none',
    color: '#9ca3af',
    fontSize: '14px',
    fontWeight: 500,
    padding: '9px 10px',
    borderRadius: '8px',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%',
    transition: 'all 0.15s',
  },
  navItemGreen: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#16a34a',
    border: 'none',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 700,
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%',
    transition: 'all 0.15s',
    marginTop: '2px',
  },
  navIconWrap: {
    width: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: '#6b7280',
  },
  navIconWrapGreen: {
    width: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: '#ffffff',
  },
  badge: {
    background: '#dc2626',
    color: '#fff',
    fontSize: '10px',
    fontWeight: 700,
    padding: '2px 6px',
    borderRadius: '10px',
    minWidth: '18px',
    textAlign: 'center',
  },
  roleToggle: {
    display: 'flex',
    margin: '8px 12px',
    background: '#1f2937',
    borderRadius: '8px',
    padding: '3px',
    gap: '2px',
  },
  roleBtn: {
    flex: 1,
    padding: '7px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    background: 'transparent',
    color: '#6b7280',
    transition: 'all 0.15s',
  },
  roleBtnActive: {
    background: '#16a34a',
    color: '#ffffff',
  },
  sidebarFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderTop: '1px solid #1f2937',
    marginTop: '4px',
  },
  avatarGreen: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#16a34a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '14px',
    color: 'white',
    flexShrink: 0,
  },
  userName: { fontSize: '13px', fontWeight: 700, color: '#f9fafb' },
  userRole: { fontSize: '11px', color: '#6b7280', marginTop: '1px' },

  /* Main */
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    background: '#0f172a',
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: '28px 32px 20px',
    borderBottom: '1px solid #1e293b',
    background: '#0f172a',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  breadcrumb: { fontSize: '12px', color: '#475569', marginBottom: '6px' },
  breadcrumbActive: { color: '#60a5fa', fontWeight: 600 },
  pageTitle: { fontSize: '22px', fontWeight: 800, color: '#f1f5f9', margin: 0 },
  topbarBadge: { display: 'flex', alignItems: 'center', gap: '7px' },
  badgeDot: {
    width: '8px', height: '8px', borderRadius: '50%',
    background: '#10b981', boxShadow: '0 0 8px #10b981',
    animation: 'pulse 2s infinite',
  },

  /* Content Grid */
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gap: '24px',
    padding: '28px 32px',
    alignItems: 'start',
  },

  /* Form Card */
  formCard: {
    background: '#1e293b',
    borderRadius: '16px',
    border: '1px solid #334155',
    overflow: 'hidden',
  },
  formCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '22px 28px',
    borderBottom: '1px solid #334155',
    background: '#162032',
  },
  formCardIcon: { fontSize: '28px' },
  formCardTitle: { fontSize: '17px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 2px' },
  formCardSub: { fontSize: '12px', color: '#64748b', margin: 0 },
  form: { padding: '28px', display: 'flex', flexDirection: 'column', gap: '22px' },

  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '13px', fontWeight: 600, color: '#94a3b8', letterSpacing: '0.3px' },
  req: { color: '#f87171' },
  optional: { color: '#475569', fontWeight: 400 },
  input: {
    background: '#0f172a',
    border: '1.5px solid #334155',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontSize: '14px',
    padding: '12px 14px',
    outline: 'none',
    transition: 'border-color 0.2s',
    width: '100%',
    boxSizing: 'border-box',
  },
  textarea: {
    background: '#0f172a',
    border: '1.5px solid #334155',
    borderRadius: '10px',
    color: '#e2e8f0',
    fontSize: '14px',
    padding: '12px 14px',
    outline: 'none',
    resize: 'vertical',
    minHeight: '120px',
    fontFamily: 'inherit',
    width: '100%',
    boxSizing: 'border-box',
  },

  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px',
  },
  categoryChip: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    padding: '14px 10px',
    background: '#0f172a',
    border: '1.5px solid #334155',
    borderRadius: '12px',
    color: '#94a3b8',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '13px',
  },
  categoryChipActive: {
    background: '#1e3a5f',
    color: '#e2e8f0',
  },

  dropzone: {
    border: '2px dashed #334155',
    borderRadius: '12px',
    padding: '32px',
    textAlign: 'center',
    cursor: 'pointer',
    background: '#0f172a',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s',
  },
  dropzoneActive: { borderColor: '#3b82f6', background: '#1e3a5f30' },
  dropzoneText: { fontSize: '14px', color: '#94a3b8', margin: 0 },
  dropzoneLink: { color: '#60a5fa', fontWeight: 600, cursor: 'pointer' },
  dropzoneSub: { fontSize: '11px', color: '#475569', margin: 0 },

  previewBox: {
    position: 'relative',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1.5px solid #334155',
  },
  previewImg: { width: '100%', maxHeight: '220px', objectFit: 'cover', display: 'block' },
  previewOverlay: {
    position: 'absolute',
    top: '10px',
    right: '10px',
  },
  removeBtn: {
    background: '#0f172aCC',
    border: '1px solid #334155',
    color: '#f87171',
    fontSize: '12px',
    fontWeight: 600,
    padding: '6px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  previewLabel: {
    fontSize: '12px',
    color: '#64748b',
    padding: '8px 12px',
    background: '#0f172a',
  },

  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '14px',
    background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '15px',
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: '0.3px',
    transition: 'opacity 0.2s',
    marginTop: '4px',
  },
  submitBtnLoading: { opacity: 0.7, cursor: 'not-allowed' },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid #ffffff50',
    borderTop: '2px solid #fff',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'spin 0.7s linear infinite',
  },

  /* Right Panel */
  rightPanel: { display: 'flex', flexDirection: 'column', gap: '16px' },
  statsRow: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    padding: '20px',
    gap: '8px',
  },
  statBox: { flex: 1, textAlign: 'center' },
  statNum: { fontSize: '22px', fontWeight: 800 },
  statLabel: { fontSize: '11px', color: '#64748b', fontWeight: 500, marginTop: '2px' },
  statDivider: { width: '1px', height: '36px', background: '#334155' },

  infoHeading: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#64748b',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    margin: '4px 0 0',
  },
  infoCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '14px',
    padding: '16px',
  },
  infoIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    flexShrink: 0,
  },
  infoTitle: { fontSize: '13px', fontWeight: 700, color: '#e2e8f0', marginBottom: '4px' },
  infoDesc: { fontSize: '12px', color: '#64748b', lineHeight: '1.5' },

  tipBox: {
    background: 'linear-gradient(135deg, #1d4ed815, #7c3aed15)',
    border: '1px solid #3b82f630',
    borderRadius: '14px',
    padding: '16px',
  },
  tipTitle: { fontSize: '13px', fontWeight: 700, color: '#60a5fa', marginBottom: '6px' },
  tipText: { fontSize: '12px', color: '#94a3b8', lineHeight: '1.6', margin: 0 },
};

export default ReportIssue;