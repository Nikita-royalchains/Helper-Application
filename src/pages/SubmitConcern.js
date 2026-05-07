import React, { useState, useEffect } from 'react';
import { generateTicketId, saveTicket, getBoardMembers, getFounderEmail, getTickets } from '../utils/storage';
import { CheckCircle, ChevronDown, AlertCircle } from 'lucide-react';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low — resolve within 2 weeks' },
  { value: 'normal', label: 'Normal — resolve within a week' },
  { value: 'high', label: 'High — resolve within 48 hours' },
  { value: 'urgent', label: 'Urgent — resolve within 24 hours' },
];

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

export default function SubmitConcern() {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const [form, setForm] = useState({ name: '', empCode: '', email: '', department: '', issue: '', outcome: '', priority: 'normal' });
  const [selectedMember, setSelectedMember] = useState(null);
  const [members, setMembers] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [todayCount, setTodayCount] = useState(0);
  const [founderEmail, setFounderEmail] = useState('');
  const [backendError, setBackendError] = useState('');

  useEffect(() => {
    setMembers(getBoardMembers());
    const today = new Date().toDateString();
    const count = getTickets().filter(t => new Date(t.createdAt).toDateString() === today).length;
    setTodayCount(count);
    setFounderEmail(getFounderEmail());
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.empCode.trim()) e.empCode = 'Required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.issue.trim()) e.issue = 'Required';
    if (!form.outcome.trim()) e.outcome = 'Required';
    if (!selectedMember) e.member = 'Please select a board member';
    if (!founderEmail) e.founder = 'Founder email not configured. Please contact admin.';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);
    const id = generateTicketId();
    const ticket = {
      id, ...form, boardMember: selectedMember,
      status: 'pending', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    };
    saveTicket(ticket);

    // Send email via backend
    try {
      await fetch(`${BACKEND_URL}/api/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket, founderEmail: getFounderEmail() })
      });
    } catch (err) {
      console.warn('Backend not available, ticket saved locally only');
    }

    setTicketId(id);
    setSubmitted(true);
    setTodayCount(c => c + 1);
    setSubmitting(false);
  };

  if (submitted) return (
    <div style={{ padding: isMobile ? '24px 16px' : '48px 40px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: isMobile ? 24 : 48, maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
        <div style={{ width: 64, height: 64, background: '#ECFDF5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <CheckCircle size={32} color="#22C55E" />
        </div>
        <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: isMobile ? 24 : 28, marginBottom: 12, color: '#1a1a1a' }}>Concern Submitted</h2>
        <p style={{ color: '#6B7280', marginBottom: 24, lineHeight: 1.6, fontSize: isMobile ? 13 : 14 }}>Your concern has been routed to <strong>{selectedMember?.name}</strong>. They've been notified via email immediately.</p>
        <div style={{ background: '#F5F4F0', borderRadius: 12, padding: '16px 24px', marginBottom: 28 }}>
          <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 4 }}>Your Ticket ID</div>
          <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 700, color: '#1E3A5F', letterSpacing: 2 }}>{ticketId}</div>
          <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 4 }}>Save this to track your concern</div>
        </div>
        <button onClick={() => { setSubmitted(false); setForm({ name:'',empCode:'',email:'',department:'',issue:'',outcome:'',priority:'normal' }); setSelectedMember(null); }} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 600, cursor: 'pointer', fontSize: 14, width: isMobile ? '100%' : 'auto' }}>
      Submit another concern
        </button>
      </div>
    </div>
  );

  const inp = (key, placeholder, type='text', multiline=false) => {
    const style = { width: '100%', border: `1px solid ${errors[key] ? '#EF4444' : '#E5E7EB'}`, borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#1a1a1a', background: '#FAFAFA', outline: 'none', resize: multiline ? 'vertical' : undefined, fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' };
    return multiline
      ? <textarea value={form[key]} onChange={e => { setForm(f => ({...f,[key]:e.target.value})); setErrors(er=>({...er,[key]:null})); }} placeholder={placeholder} style={{...style, minHeight: 110}} rows={4} />
      : <input type={type} value={form[key]} onChange={e => { setForm(f => ({...f,[key]:e.target.value})); setErrors(er=>({...er,[key]:null})); }} placeholder={placeholder} style={style} />;
  };

  return (
    <div style={{ padding: isMobile ? '16px 12px' : '40px 40px' }}>
      <div style={{ display: isMobile ? 'block' : 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div style={{ marginBottom: isMobile ? 16 : 0 }}>
          <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: isMobile ? 28 : 36, color: '#1a1a1a', marginBottom: 6 }}>Submit a concern</h1>
          <p style={{ color: '#6B7280', fontSize: isMobile ? 13 : 14 }}>Your voice matters. All submissions are confidential and routed directly to your chosen board member.</p>
        </div>
        {!isMobile && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#9CA3AF' }}>Tickets today</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#1E3A5F' }}>{todayCount}</div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 380px', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Employee Details */}
          <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? 20 : 28, border: '1px solid #E8E7E3' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ width: 28, height: 28, background: '#1E3A5F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff', fontWeight: 700 }}>01</div>
              <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: 1, color: '#374151', textTransform: 'uppercase' }}>Employee Details</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Full name <span style={{ color: '#EF4444' }}>*</span></label>
                {inp('name', 'e.g. Riya Sharma')}
                {errors.name && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.name}</p>}
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Employee code <span style={{ color: '#EF4444' }}>*</span></label>
                {inp('empCode', 'e.g. EMP-1042')}
                {errors.empCode && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.empCode}</p>}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Your email address <span style={{ color: '#EF4444' }}>*</span></label>
              {inp('email', 'you@company.com', 'email')}
              {errors.email && <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.email}</p>}
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Department</label>
              {inp('department', 'e.g. Marketing')}
            </div>
          </div>

          {/* Your Concern */}
          <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? 20 : 28, border: '1px solid #E8E7E3' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{ width: 28, height: 28, background: '#1E3A5F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff', fontWeight: 700 }}>02</div>
              <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: 1, color: '#374151', textTransform: 'uppercase' }}>Your Concern</span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Problem / issue <span style={{ color: '#EF4444' }}>*</span></label>
              {inp('issue', 'Describe the problem you are facing in as much detail as possible. Include dates, people involved, and any relevant context...', 'text', true)}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                {errors.issue ? <p style={{ color: '#EF4444', fontSize: 12 }}>{errors.issue}</p> : <span />}
                <span style={{ fontSize: 12, color: '#9CA3AF' }}>{form.issue.length} / 1000</span>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Expected solution / outcome <span style={{ color: '#EF4444' }}>*</span></label>
              {inp('outcome', 'What resolution or action do you expect? Be specific about the outcome you are looking for...', 'text', true)}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                {errors.outcome ? <p style={{ color: '#EF4444', fontSize: 12 }}>{errors.outcome}</p> : <span />}
                <span style={{ fontSize: 12, color: '#9CA3AF' }}>{form.outcome.length} / 500</span>
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', display: 'block', marginBottom: 6 }}>Priority level</label>
              <div style={{ position: 'relative' }}>
                <select value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))} style={{ width: '100%', appearance: 'none', border: '1px solid #E5E7EB', borderRadius: 10, padding: '12px 40px 12px 16px', fontSize: 14, background: '#FAFAFA', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', color: '#1a1a1a' }}>
                  {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Board Member Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? 20 : 28, border: '1px solid #E8E7E3' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, background: '#1E3A5F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#fff', fontWeight: 700 }}>03</div>
              <span style={{ fontWeight: 600, fontSize: 13, letterSpacing: 1, color: '#374151', textTransform: 'uppercase' }}>Select Board Member</span>
            </div>
            <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 20, lineHeight: 1.6 }}>Choose the board member best suited to handle your concern. They will receive an email notification immediately.</p>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr', gap: 10, marginBottom: 4 }}>
              {members.map(m => (
                <button key={m.id} onClick={() => { setSelectedMember(m); setErrors(e => ({...e, member: null})); }}
                  style={{ border: `2px solid ${selectedMember?.id === m.id ? '#1E3A5F' : '#E8E7E3'}`, borderRadius: 12, padding: '14px 12px', textAlign: 'center', cursor: 'pointer', background: selectedMember?.id === m.id ? '#EEF2F8' : '#FAFAFA', transition: 'all 0.15s' }}>
                  <div style={{ width: 36, height: 36, background: selectedMember?.id === m.id ? '#1E3A5F' : '#D1D9E6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: selectedMember?.id === m.id ? '#fff' : '#4B5563', margin: '0 auto 8px' }}>{m.initials}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{m.role}</div>
                </button>
              ))}
            </div>
            {errors.member && <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}><AlertCircle size={14} color="#EF4444" /><p style={{ color: '#EF4444', fontSize: 12 }}>{errors.member}</p></div>}
          </div>

          <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? 16 : 20, border: '1px solid #E8E7E3' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '📧', text: 'Board member notified instantly via email with a **Mark as completed** action.' },
                { icon: '⏰', text: 'No action within **24 hours** → automatically escalated to the founder.' },
                { icon: '✅', text: 'You receive a confirmation email when the issue is marked resolved.' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                  <p style={{ fontSize: isMobile ? 11 : 12, color: '#6B7280', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: item.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={submitting} style={{ background: submitting ? '#93A8C4' : '#1E3A5F', color: '#fff', border: 'none', borderRadius: 12, padding: '16px', fontWeight: 600, fontSize: 15, cursor: submitting ? 'not-allowed' : 'pointer', transition: 'all 0.15s', fontFamily: 'DM Sans, sans-serif', width: '100%' }}>
            {submitting ? 'Submitting...' : 'Submit concern'}
          </button>
        </div>
      </div>
    </div>
  );
}
