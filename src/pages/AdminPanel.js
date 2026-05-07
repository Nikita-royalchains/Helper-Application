import React, { useState, useEffect } from 'react';
import { getTickets, getBoardMembers, saveBoardMembers, getFounderEmail, saveFounderEmail, getEmailJSConfig, saveEmailJSConfig, checkEscalations } from '../utils/storage';
import { Plus, Edit2, Trash2, Save, X, Users, Mail, Ticket } from 'lucide-react';

const STATUS_COLORS = {
  pending: { bg: '#FFFBEB', color: '#92400E', label: 'Pending' },
  resolved: { bg: '#F0FDF4', color: '#166534', label: 'Resolved' },
  escalated: { bg: '#FEF2F2', color: '#991B1B', label: 'Escalated' },
  unsolved: { bg: '#F3F4F6', color: '#374151', label: 'Unsolved' },
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:4000';

function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', border: '1px solid #E8E7E3' }}>
      <div style={{ fontSize: 32, fontWeight: 700, color: color || '#1a1a1a' }}>{value}</div>
      <div style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{label}</div>
    </div>
  );
}

export default function AdminPanel() {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const isTablet = width < 1024 && !isMobile;
  const [tab, setTab] = useState('members');
  const [tickets, setTickets] = useState([]);
  const [members, setMembers] = useState([]);
  const [founderEmail, setFounderEmailState] = useState('');
  const [emailConfig, setEmailConfig] = useState({ service: '', user: '', pass: '', fromName: 'GrievanceDesk' });
  const [editingMember, setEditingMember] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', role: '', email: '' });
  const [saved, setSaved] = useState('');

  const fetchTickets = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/tickets`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      } else {
        setTickets(getTickets());
      }
    } catch {
      setTickets(getTickets());
    }
  };

  useEffect(() => {
    checkEscalations();
    fetchTickets();
    setMembers(getBoardMembers());
    setFounderEmailState(getFounderEmail());
    const ec = getEmailJSConfig();
    if (Object.keys(ec).length) setEmailConfig(ec);
  }, []);

  const stats = {
    total: tickets.length,
    pending: tickets.filter(t => t.status === 'pending').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
    escalated: tickets.filter(t => t.status === 'escalated').length,
  };

  const getInitials = (name) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const handleSaveMember = (m) => {
    const updated = members.map(mem => mem.id === m.id ? { ...m, initials: getInitials(m.name) } : mem);
    saveBoardMembers(updated);
    setMembers(updated);
    setEditingMember(null);
    flashSave('Member updated!');
  };

  const handleAddMember = () => {
    if (!newMember.name || !newMember.email) return;
    const m = { ...newMember, id: Date.now(), initials: getInitials(newMember.name) };
    const updated = [...members, m];
    saveBoardMembers(updated);
    setMembers(updated);
    setNewMember({ name: '', role: '', email: '' });
    setShowAddForm(false);
    flashSave('Member added!');
  };

  const handleRemove = (id) => {
    const updated = members.filter(m => m.id !== id);
    saveBoardMembers(updated);
    setMembers(updated);
  };

  const flashSave = (msg) => { setSaved(msg); setTimeout(() => setSaved(''), 2500); };

  const inpStyle = { border: '1px solid #E5E7EB', borderRadius: 8, padding: '8px 12px', fontSize: 13, fontFamily: 'DM Sans, sans-serif', outline: 'none', background: '#FAFAFA' };

  return (
    <div style={{ padding: isMobile ? '16px 12px' : '40px 40px' }}>
      <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: isMobile ? 28 : 36, color: '#1a1a1a', marginBottom: 8 }}>Admin panel</h1>
      <p style={{ color: '#6B7280', fontSize: isMobile ? 13 : 14, marginBottom: 28 }}>Manage board members, email configuration, and view all submitted tickets.</p>

      {saved && (
        <div style={{ position: 'fixed', top: isMobile ? 70 : 20, right: 20, background: '#1E3A5F', color: '#fff', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, zIndex: 1000 }}>✓ {saved}</div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total tickets" value={stats.total} />
        <StatCard label="Pending" value={stats.pending} color="#F59E0B" />
        <StatCard label="Resolved" value={stats.resolved} color="#22C55E" />
        <StatCard label="Escalated" value={stats.escalated} color="#EF4444" />
      </div>

      {/* Tabs */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E8E7E3', overflow: 'hidden' }}>
        <div style={{ borderBottom: '1px solid #E8E7E3', padding: isMobile ? '0 12px' : '0 24px', display: 'flex', gap: 0, overflowX: isMobile ? 'auto' : 'visible' }}>
          {[['members', Users, 'Board members'], ['email', Mail, 'Email config'], ['tickets', Ticket, 'All tickets']].map(([key, Icon, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: isMobile ? '14px 12px' : '16px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: isMobile ? 12 : 14, fontWeight: tab === key ? 600 : 400, color: tab === key ? '#1E3A5F' : '#6B7280', borderBottom: tab === key ? '2px solid #1E3A5F' : '2px solid transparent', marginBottom: -1, whiteSpace: 'nowrap', flexShrink: 0 }}>
              <Icon size={15} />{isMobile ? '' : label}
            </button>
          ))}
        </div>

        <div style={{ padding: isMobile ? 16 : 28 }}>
          {/* Board Members Tab */}
          {tab === 'members' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', marginBottom: 20, gap: 12, flexDirection: isMobile ? 'column' : 'row' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 600, fontSize: 16 }}>Board members</span>
                  <span style={{ background: '#EEF2F8', color: '#1E3A5F', borderRadius: 20, padding: '2px 10px', fontSize: 13, fontWeight: 600 }}>{members.length}</span>
                </div>
                <button onClick={() => setShowAddForm(!showAddForm)} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'DM Sans, sans-serif', width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'center' : 'flex-start' }}>
                  <Plus size={14} /> Add member
                </button>
              </div>

              {showAddForm && (
                <div style={{ background: '#F5F4F0', borderRadius: 12, padding: isMobile ? 16 : 20, marginBottom: 20, display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr auto auto', gap: 12, alignItems: 'end' }}>
                  {['name', 'role', 'email'].map(k => (
                    <div key={k}>
                      <label style={{ fontSize: 12, color: '#6B7280', display: 'block', marginBottom: 4, textTransform: 'capitalize' }}>{k}</label>
                      <input value={newMember[k]} onChange={e => setNewMember(n => ({...n, [k]: e.target.value}))} placeholder={k === 'email' ? 'email@company.com' : ''} style={{ ...inpStyle, width: '100%', boxSizing: 'border-box' }} />
                    </div>
                  ))}
                  <button onClick={handleAddMember} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 16px', cursor: 'pointer', fontWeight: 600, fontSize: 13, width: isMobile ? '100%' : 'auto' }}>Add</button>
                  <button onClick={() => setShowAddForm(false)} style={{ background: '#E5E7EB', color: '#374151', border: 'none', borderRadius: 8, padding: '9px 12px', cursor: 'pointer', width: isMobile ? '100%' : 'auto' }}><X size={14} /></button>
                </div>
              )}

              {isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {members.map(m => {
                    const assigned = tickets.filter(t => t.boardMember?.id === m.id).length;
                    const isEditing = editingMember?.id === m.id;
                    return (
                      <div key={m.id} style={{ background: '#F9FAFB', borderRadius: 12, padding: 16, border: '1px solid #E8E7E3' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                          <div style={{ width: 32, height: 32, background: '#D1D9E6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#4B5563', flexShrink: 0 }}>{m.initials}</div>
                          <div>
                            {isEditing ? <input value={editingMember.name} onChange={e => setEditingMember(em => ({...em, name: e.target.value}))} style={{...inpStyle, width: 150}} /> : <div style={{ fontSize: 14, fontWeight: 600 }}>{m.name}</div>}
                            {isEditing ? <input value={editingMember.email} onChange={e => setEditingMember(em => ({...em, email: e.target.value}))} style={{...inpStyle, width: 150, marginTop: 6}} /> : <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>{m.email}</div>}
                          </div>
                        </div>
                        <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}>
                          <div>Role: {isEditing ? <input value={editingMember.role} onChange={e => setEditingMember(em => ({...em, role: e.target.value}))} style={{...inpStyle, width: '100%'}} /> : m.role}</div>
                          <div>Tickets Assigned: {assigned}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {isEditing ? (
                            <>
                              <button onClick={() => handleSaveMember(editingMember)} style={{ border: '1px solid #22C55E', color: '#22C55E', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600, flex: 1 }}>Save</button>
                              <button onClick={() => setEditingMember(null)} style={{ border: '1px solid #E5E7EB', color: '#6B7280', background: 'transparent', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', flex: 1 }}><X size={12} /></button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => setEditingMember({...m})} style={{ border: '1px solid #E5E7EB', color: '#374151', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500, flex: 1 }}>Edit</button>
                              <button onClick={() => handleRemove(m.id)} style={{ border: '1px solid #FECACA', color: '#EF4444', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500, flex: 1 }}>Remove</button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: isMobile ? 12 : 14 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #E8E7E3' }}>
                      {['Name', 'Role', 'Email', 'Tickets Assigned', 'Actions'].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(m => {
                      const assigned = tickets.filter(t => t.boardMember?.id === m.id).length;
                      const isEditing = editingMember?.id === m.id;
                      return (
                        <tr key={m.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                          <td style={{ padding: '14px 12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 32, height: 32, background: '#D1D9E6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#4B5563', flexShrink: 0 }}>{m.initials}</div>
                              {isEditing ? <input value={editingMember.name} onChange={e => setEditingMember(em => ({...em, name: e.target.value}))} style={inpStyle} /> : <span style={{ fontSize: 14, fontWeight: 500 }}>{m.name}</span>}
                            </div>
                          </td>
                          <td style={{ padding: '14px 12px' }}>{isEditing ? <input value={editingMember.role} onChange={e => setEditingMember(em => ({...em, role: e.target.value}))} style={inpStyle} /> : <span style={{ fontSize: 14, color: '#6B7280' }}>{m.role}</span>}</td>
                          <td style={{ padding: '14px 12px' }}>{isEditing ? <input value={editingMember.email} onChange={e => setEditingMember(em => ({...em, email: e.target.value}))} style={inpStyle} /> : <span style={{ fontSize: 14, color: '#6B7280' }}>{m.email}</span>}</td>
                          <td style={{ padding: '14px 12px' }}><span style={{ fontSize: 14, color: '#1a1a1a' }}>{assigned}</span></td>
                          <td style={{ padding: '14px 12px' }}>
                            <div style={{ display: 'flex', gap: 8 }}>
                              {isEditing ? (
                                <>
                                  <button onClick={() => handleSaveMember(editingMember)} style={{ border: '1px solid #22C55E', color: '#22C55E', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Save</button>
                                  <button onClick={() => setEditingMember(null)} style={{ border: '1px solid #E5E7EB', color: '#6B7280', background: 'transparent', borderRadius: 6, padding: '5px 10px', cursor: 'pointer' }}><X size={12} /></button>
                                </>
                              ) : (
                                <>
                                  <button onClick={() => setEditingMember({...m})} style={{ border: '1px solid #E5E7EB', color: '#374151', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}>Edit</button>
                                  <button onClick={() => handleRemove(m.id)} style={{ border: '1px solid #FECACA', color: '#EF4444', background: 'transparent', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}>Remove</button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              <div style={{ marginTop: 28, borderTop: '1px solid #E8E7E3', paddingTop: 24 }}>
                <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Founder escalation email</h3>
                <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 14 }}>Tickets not resolved within 24 hours are automatically escalated to this address.</p>
                <div style={{ display: 'flex', gap: 12, flexDirection: isMobile ? 'column' : 'row' }}>
                  <input value={founderEmail} onChange={e => setFounderEmailState(e.target.value)} placeholder="founder@company.com" style={{ ...inpStyle, flex: 1, padding: '12px 16px', fontSize: 14, boxSizing: 'border-box' }} />
                  <button onClick={() => { saveFounderEmail(founderEmail); flashSave('Founder email saved!'); }} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14, width: isMobile ? '100%' : 'auto' }}>Save</button>
                </div>
              </div>
            </>
          )}

          {/* Email Config Tab */}
          {tab === 'email' && (
            <div>
              <h3 style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>Nodemailer Configuration</h3>
              <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 24 }}>Configure your SMTP settings. These are saved locally and used by your Node.js backend server.</p>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : '1fr 1fr', gap: 20, maxWidth: 640 }}>
                {[
                  { key: 'service', label: 'Email Service', placeholder: 'gmail' },
                  { key: 'user', label: 'Email Address (sender)', placeholder: 'noreply@company.com' },
                  { key: 'pass', label: 'App Password', placeholder: '••••••••••••', type: 'password' },
                  { key: 'fromName', label: 'From Name', placeholder: 'GrievanceDesk' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>{f.label}</label>
                    <input type={f.type || 'text'} value={emailConfig[f.key]} onChange={e => setEmailConfig(c => ({...c, [f.key]: e.target.value}))} placeholder={f.placeholder} style={{ ...inpStyle, width: '100%', boxSizing: 'border-box', padding: '11px 14px', fontSize: 14 }} />
                  </div>
                ))}
              </div>
              <div style={{ background: '#EEF2F8', borderRadius: 10, padding: isMobile ? '12px 14px' : '14px 18px', marginTop: 20, marginBottom: 20, maxWidth: 640 }}>
                <p style={{ fontSize: isMobile ? 12 : 13, color: '#1E3A5F', lineHeight: 1.7 }}>
                  <strong>Setup note:</strong> Save your config here, then copy the values to your <code style={{ background: '#D1D9E6', borderRadius: 4, padding: '1px 5px' }}>.env</code> file for the backend server:<br />
                  <code style={{ display: 'block', marginTop: 8, background: '#1E3A5F', color: '#A5C4ED', borderRadius: 8, padding: isMobile ? '8px 10px' : '10px 14px', fontSize: isMobile ? 11 : 12, overflow: 'auto' }}>
                    EMAIL_SERVICE=gmail<br />
                    EMAIL_USER=your@email.com<br />
                    EMAIL_PASS=your_app_password<br />
                    BACKEND_URL=http://localhost:4000
                  </code>
                </p>
              </div>
              <button onClick={() => { saveEmailJSConfig(emailConfig); flashSave('Email config saved!'); }} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 24px', fontWeight: 600, cursor: 'pointer', fontSize: 14, width: isMobile ? '100%' : 'auto' }}>
                Save configuration
              </button>
            </div>
          )}

          {/* All Tickets Tab */}
          {tab === 'tickets' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', marginBottom: 20, gap: 12, flexDirection: isMobile ? 'column' : 'row' }}>
                <span style={{ fontWeight: 600, fontSize: 16 }}>All tickets ({tickets.length})</span>
                <button onClick={() => { checkEscalations(); fetchTickets(); flashSave('Refreshed!'); }} style={{ border: '1px solid #E5E7EB', background: 'transparent', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13, color: '#374151', fontFamily: 'DM Sans, sans-serif', width: isMobile ? '100%' : 'auto' }}>Refresh</button>
              </div>
              {tickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#9CA3AF' }}>
                  <Ticket size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                  <p>No tickets submitted yet.</p>
                </div>
              ) : isMobile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[...tickets].reverse().map(t => {
                    const sc = STATUS_COLORS[t.status] || STATUS_COLORS.pending;
                    return (
                      <div key={t.id} style={{ background: '#F9FAFB', borderRadius: 12, padding: 16, border: '1px solid #E8E7E3' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: '#1E3A5F', letterSpacing: 1 }}>{t.id}</div>
                          <span style={{ background: sc.bg, color: sc.color, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 600 }}>{sc.label}</span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>{t.name}</div>
                        <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 8 }}>{t.empCode}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                          <div><strong>Assigned to:</strong> {t.boardMember?.name || '—'}</div>
                          <div><strong>Priority:</strong> <span style={{ color: t.priority === 'urgent' ? '#EF4444' : t.priority === 'high' ? '#F59E0B' : '#374151', fontWeight: 600 }}>{t.priority?.charAt(0).toUpperCase() + t.priority?.slice(1)}</span></div>
                          <div><strong>Date:</strong> {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #E8E7E3' }}>
                        {['Ticket ID', 'Employee', 'Assigned To', 'Priority', 'Status', 'Date'].map(h => (
                          <th key={h} style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...tickets].reverse().map(t => {
                        const sc = STATUS_COLORS[t.status] || STATUS_COLORS.pending;
                        return (
                          <tr key={t.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                            <td style={{ padding: '12px 12px', fontWeight: 700, fontSize: 13, color: '#1E3A5F', letterSpacing: 1, whiteSpace: 'nowrap' }}>{t.id}</td>
                            <td style={{ padding: '12px 12px' }}>
                              <div style={{ fontSize: 13, fontWeight: 500 }}>{t.name}</div>
                              <div style={{ fontSize: 11, color: '#9CA3AF' }}>{t.empCode}</div>
                            </td>
                            <td style={{ padding: '12px 12px', fontSize: 13, color: '#374151', whiteSpace: 'nowrap' }}>{t.boardMember?.name || '—'}</td>
                            <td style={{ padding: '12px 12px' }}>
                              <span style={{ fontSize: 12, fontWeight: 600, color: t.priority === 'urgent' ? '#EF4444' : t.priority === 'high' ? '#F59E0B' : '#374151' }}>
                                {t.priority?.charAt(0).toUpperCase() + t.priority?.slice(1)}
                              </span>
                            </td>
                            <td style={{ padding: '12px 12px' }}>
                              <span style={{ background: sc.bg, color: sc.color, borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{sc.label}</span>
                            </td>
                            <td style={{ padding: '12px 12px', fontSize: 12, color: '#9CA3AF', whiteSpace: 'nowrap' }}>{new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
