// LocalStorage-based storage utility for demo (replace with DB in production)

export const generateTicketId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'TKT-';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
};

export const getTickets = () => {
  try { return JSON.parse(localStorage.getItem('gd_tickets') || '[]'); }
  catch { return []; }
};

export const saveTicket = (ticket) => {
  const tickets = getTickets();
  tickets.push(ticket);
  localStorage.setItem('gd_tickets', JSON.stringify(tickets));
  return ticket;
};

export const updateTicketStatus = (ticketId, status) => {
  const tickets = getTickets();
  const idx = tickets.findIndex(t => t.id === ticketId);
  if (idx !== -1) {
    tickets[idx].status = status;
    tickets[idx].updatedAt = new Date().toISOString();
    localStorage.setItem('gd_tickets', JSON.stringify(tickets));
    return tickets[idx];
  }
  return null;
};

export const getTicketById = (id) => {
  return getTickets().find(t => t.id === id) || null;
};

export const getBoardMembers = () => {
  const defaults = [
    { id: 1, name: 'Amit Verma', role: 'Operations', email: 'amit.verma@company.com', initials: 'AV' },
    { id: 2, name: 'Priya Nair', role: 'HR & Culture', email: 'priya.nair@company.com', initials: 'PN' },
    { id: 3, name: 'Rakesh Mehta', role: 'Finance', email: 'rakesh.mehta@company.com', initials: 'RM' },
    { id: 4, name: 'Sunita Joshi', role: 'Technology', email: 'sunita.joshi@company.com', initials: 'SJ' },
    { id: 5, name: 'Vikram Pillai', role: 'Strategy', email: 'vikram.pillai@company.com', initials: 'VP' },
    { id: 6, name: 'Aman Singh', role: 'Software Developer', email: 'amankumar6201067208@gmail.com', initials: 'AS' },
  ];
  try { return JSON.parse(localStorage.getItem('gd_members') || JSON.stringify(defaults)); }
  catch { return defaults; }
};

export const saveBoardMembers = (members) => {
  localStorage.setItem('gd_members', JSON.stringify(members));
};

export const getFounderEmail = () => localStorage.getItem('gd_founder_email') || '';
export const saveFounderEmail = (email) => localStorage.setItem('gd_founder_email', email);

export const getEmailJSConfig = () => {
  try { return JSON.parse(localStorage.getItem('gd_emailjs') || '{}'); }
  catch { return {}; }
};
export const saveEmailJSConfig = (config) => localStorage.setItem('gd_emailjs', JSON.stringify(config));

// Check & escalate overdue tickets (24hr)
export const checkEscalations = () => {
  const tickets = getTickets();
  const now = Date.now();
  let changed = false;
  tickets.forEach(t => {
    if (t.status === 'pending') {
      const created = new Date(t.createdAt).getTime();
      if (now - created > 1 * 60 * 1000) {
        t.status = 'escalated';
        t.updatedAt = new Date().toISOString();
        changed = true;
      }
    }
  });
  if (changed) localStorage.setItem('gd_tickets', JSON.stringify(tickets));
  return tickets;
};
