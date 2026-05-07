import React, { useState, useEffect } from 'react';
import { getTicketById, checkEscalations } from '../utils/storage';
import { Search, Clock, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: '#F59E0B', bg: '#FFFBEB', icon: Clock },
  resolved: { label: 'Resolved', color: '#22C55E', bg: '#F0FDF4', icon: CheckCircle },
  escalated: { label: 'Escalated', color: '#EF4444', bg: '#FEF2F2', icon: AlertTriangle },
  unsolved: { label: 'Unsolved', color: '#6B7280', bg: '#F9FAFB', icon: XCircle },
};

const PRIORITY_LABELS = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };
const PRIORITY_COLORS = { low: '#22C55E', normal: '#3B82F6', high: '#F59E0B', urgent: '#EF4444' };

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

export default function TrackTicket() {
  const { width } = useWindowSize();
  const isMobile = width < 768;
  const [query, setQuery] = useState('');
  const [ticket, setTicket] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { checkEscalations(); }, []);

  const handleLookup = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    const ticketId = query.trim().toUpperCase();

    // Try to fetch from backend first (real status)
    try {
      const res = await fetch(`${BACKEND_URL}/api/tickets/${ticketId}`);
      if (res.ok) {
        const t = await res.json();
        setTicket(t);
        setNotFound(false);
        setLoading(false);
        return;
      }
    } catch (err) {
      console.log('Backend not available, checking local storage...');
    }

    // Fallback to localStorage if backend not available
    const t = getTicketById(ticketId);
    setTicket(t);
    setNotFound(!t);
    setLoading(false);
  };

  const status = ticket ? STATUS_CONFIG[ticket.status] || STATUS_CONFIG.pending : null;

  return (
    <div style={{ padding: isMobile ? '16px 12px' : '40px 40px' }}>
      <h1 style={{ fontFamily: 'DM Serif Display, serif', fontSize: isMobile ? 28 : 36, color: '#1a1a1a', marginBottom: 8 }}>Track your ticket</h1>
      <p style={{ color: '#6B7280', fontSize: isMobile ? 13 : 14, marginBottom: 32 }}>Enter your ticket ID to check the current status of your submitted concern.</p>

      <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? 16 : 24, border: '1px solid #E8E7E3', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 12, flexDirection: isMobile ? 'column' : 'row' }}>
          <input
            value={query}
            onChange={e => { setQuery(e.target.value.toUpperCase()); setSearched(false); }}
            onKeyDown={e => e.key === 'Enter' && handleLookup()}
            placeholder="E.G. TKT-A1B2C3"
            style={{ flex: 1, border: '1px solid #E5E7EB', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#1a1a1a', background: '#FAFAFA', fontFamily: 'DM Sans, sans-serif', letterSpacing: 1, outline: 'none', boxSizing: 'border-box' }}
          />
          <button onClick={handleLookup} disabled={loading} style={{ background: '#1E3A5F', color: '#fff', border: 'none', borderRadius: 10, padding: isMobile ? '12px 16px' : '12px 24px', fontWeight: 600, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'DM Sans, sans-serif', opacity: loading ? 0.6 : 1, whiteSpace: 'nowrap', width: isMobile ? '100%' : 'auto' }}>
            <Search size={16} /> {loading ? 'Looking up...' : 'Look up'}
          </button>
        </div>
      </div>

      {searched && notFound && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 16, padding: isMobile ? 20 : 24, textAlign: 'center' }}>
          <XCircle size={32} color="#EF4444" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontWeight: 600, color: '#1a1a1a' }}>Ticket not found</p>
          <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>Please check the ticket ID and try again.</p>
        </div>
      )}

      {ticket && status && (
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #E8E7E3', overflow: 'hidden' }}>
          <div style={{ background: status.bg, borderBottom: `1px solid #E8E7E3`, padding: isMobile ? '16px 20px' : '20px 28px', display: 'flex', alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'space-between', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 12 : 0, alignItems: isMobile ? 'flex-start' : 'center' }}>
            <div>
              <div style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 4 }}>Ticket ID</div>
              <div style={{ fontSize: isMobile ? 16 : 20, fontWeight: 700, color: '#1E3A5F', letterSpacing: 2 }}>{ticket.id}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 20, padding: '8px 16px', border: `1px solid ${status.color}20` }}>
              <status.icon size={16} color={status.color} />
              <span style={{ fontSize: 14, fontWeight: 600, color: status.color }}>{status.label}</span>
            </div>
          </div>

          <div style={{ padding: isMobile ? 16 : 28 }}>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 20, marginBottom: 24 }}>
              {[
                { label: 'Submitted by', value: ticket.name },
                { label: 'Employee code', value: ticket.empCode },
                { label: 'Department', value: ticket.department || '—' },
                { label: 'Assigned to', value: ticket.boardMember?.name },
                { label: 'Priority', value: PRIORITY_LABELS[ticket.priority], color: PRIORITY_COLORS[ticket.priority] },
                { label: 'Submitted on', value: new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
              ].map((item, i) => (
                <div key={i}>
                  <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: item.color || '#1a1a1a' }}>{item.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Issue</div>
              <div style={{ background: '#F9FAFB', borderRadius: 10, padding: '14px 16px', fontSize: 14, color: '#374151', lineHeight: 1.7 }}>{ticket.issue}</div>
            </div>

            <div>
              <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Expected outcome</div>
              <div style={{ background: '#F9FAFB', borderRadius: 10, padding: '14px 16px', fontSize: 14, color: '#374151', lineHeight: 1.7 }}>{ticket.outcome}</div>
            </div>

            {ticket.status === 'pending' && (
              <div style={{ marginTop: 20, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Clock size={16} color="#F59E0B" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 13, color: '#92400E', lineHeight: 1.6 }}>
                  Awaiting response from {ticket.boardMember?.name}. Auto-escalates to founder if not resolved within 24 hours of submission.
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
