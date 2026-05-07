import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import SubmitConcern from './pages/SubmitConcern';
import TrackTicket from './pages/TrackTicket';
import AdminPanel from './pages/AdminPanel';
import { FileText, Search, Settings, MessageSquare, Menu, X } from 'lucide-react';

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

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { width } = useWindowSize();
  const isMobile = width < 768;

  const navItems = [
    { to: '/', label: 'Submit concern', icon: FileText },
    { to: '/track', label: 'Track ticket', icon: Search },
    { to: '/admin', label: 'Admin panel', icon: Settings },
  ];

  const sidebarStyle = {
    width: 220,
    minHeight: '100vh',
    background: '#fff',
    borderRight: '1px solid #E8E7E3',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 0',
    position: isMobile ? 'fixed' : 'fixed',
    top: 0,
    left: isMobile ? (isOpen ? 0 : '-220px') : 0,
    bottom: 0,
    zIndex: 1000,
    transition: isMobile ? 'left 0.3s ease' : 'none',
  };

  return (
    <>
      {isMobile && isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
          }}
        />
      )}
      <aside style={sidebarStyle}>
        <div style={{ padding: '0 20px 28px', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: '#1E3A5F', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageSquare size={18} color="#fff" />
            </div>
            <span style={{ fontWeight: 600, fontSize: 16, color: '#1a1a1a', fontFamily: 'DM Sans, sans-serif' }}>GrievanceDesk</span>
          </div>
          {isMobile && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <X size={20} color="#6B7280" />
            </button>
          )}
        </div>
        <nav style={{ flex: 1, padding: '0 12px' }}>
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => isMobile && onClose()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  marginBottom: 4,
                  textDecoration: 'none',
                  background: active ? '#EEF2F8' : 'transparent',
                  color: active ? '#1E3A5F' : '#6B7280',
                  fontWeight: active ? 600 : 400,
                  fontSize: 14,
                  transition: 'all 0.15s',
                }}
              >
                <Icon size={16} />
                {label}
              </NavLink>
            );
          })}
        </nav>
        <div style={{ padding: '0 20px 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }}></div>
          <span style={{ fontSize: 12, color: '#6B7280' }}>24hr auto-escalation active</span>
        </div>
      </aside>
    </>
  );
}

function MobileHeader({ onMenuClick }) {
  const { width } = useWindowSize();
  const isMobile = width < 768;

  if (!isMobile) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: 56,
      background: '#fff',
      borderBottom: '1px solid #E8E7E3',
      display: 'flex',
      alignItems: 'center',
      padding: '0 16px',
      zIndex: 900,
    }}>
      <button
        onClick={onMenuClick}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Menu size={24} color="#1E3A5F" />
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 12 }}>
        <div style={{ width: 32, height: 32, background: '#1E3A5F', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MessageSquare size={16} color="#fff" />
        </div>
        <span style={{ fontWeight: 600, fontSize: 14, color: '#1a1a1a' }}>GrievanceDesk</span>
      </div>
    </div>
  );
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { width } = useWindowSize();
  const isMobile = width < 768;

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <MobileHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main
          style={{
            marginLeft: isMobile ? 0 : 220,
            marginTop: isMobile ? 56 : 0,
            flex: 1,
            minHeight: '100vh',
            background: '#F5F4F0',
            width: '100%',
          }}
        >
          <Routes>
            <Route path="/" element={<SubmitConcern />} />
            <Route path="/track" element={<TrackTicket />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
