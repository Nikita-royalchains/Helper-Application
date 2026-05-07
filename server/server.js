// GrievanceDesk - Node.js Backend Server
// Run: npm install && node server.js
// Required .env variables: EMAIL_SERVICE, EMAIL_USER, EMAIL_PASS, FRONTEND_URL, PORT

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const DB_FILE = path.join(__dirname, 'tickets_db.json');

app.use(cors({ origin: '*' }));
app.use(express.json());

// ────────────────────────────────────────────────
// Simple JSON file-based DB (replace with real DB in production)
// ────────────────────────────────────────────────
function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { tickets: [] }; }
}
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ────────────────────────────────────────────────
// Nodemailer transporter
// ────────────────────────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// ────────────────────────────────────────────────
// Email Templates
// ────────────────────────────────────────────────
function boardMemberEmailHTML(ticket) {
  const solveURL = `${FRONTEND_URL.replace('3000','4000')}/api/action?ticketId=${ticket.id}&action=resolved&token=${ticket.id}`;
  const unsolvedURL = `${FRONTEND_URL.replace('3000','4000')}/api/action?ticketId=${ticket.id}&action=unsolved&token=${ticket.id}`;
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  body { font-family: 'DM Sans', Arial, sans-serif; background: #F5F4F0; margin: 0; padding: 20px; }
  .card { background: #fff; border-radius: 16px; padding: 32px; max-width: 560px; margin: 0 auto; }
  .header { background: #1E3A5F; color: #fff; border-radius: 12px; padding: 20px 24px; margin-bottom: 24px; }
  .ticket-id { font-size: 24px; font-weight: 700; letter-spacing: 2px; color: #A5C4ED; }
  .badge { display: inline-block; background: #FEF3C7; color: #92400E; border-radius: 20px; padding: 4px 12px; font-size: 12px; font-weight: 600; }
  .row { margin-bottom: 14px; }
  .label { font-size: 11px; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 3px; }
  .value { font-size: 14px; color: #1a1a1a; font-weight: 500; }
  .issue-box { background: #F9FAFB; border-radius: 10px; padding: 16px; margin: 16px 0; font-size: 14px; color: #374151; line-height: 1.7; }
  .btn { display: inline-block; padding: 14px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; text-decoration: none; margin: 6px; }
  .footer { text-align: center; font-size: 12px; color: #9CA3AF; margin-top: 24px; }
</style></head>
<body>
<div class="card">
  <div class="header">
    <div style="font-size:12px;color:#A5C4ED;margin-bottom:4px;">NEW CONCERN ASSIGNED TO YOU</div>
    <div class="ticket-id">${ticket.id}</div>
    <span class="badge">${ticket.priority?.toUpperCase()} PRIORITY</span>
  </div>
  <div class="row"><div class="label">From</div><div class="value">${ticket.name} (${ticket.empCode})</div></div>
  <div class="row"><div class="label">Department</div><div class="value">${ticket.department || 'Not specified'}</div></div>
  <div class="row"><div class="label">Employee Email</div><div class="value">${ticket.email}</div></div>
  <div class="row"><div class="label">Issue</div><div class="issue-box">${ticket.issue}</div></div>
  <div class="row"><div class="label">Expected Outcome</div><div class="issue-box">${ticket.outcome}</div></div>
  <div style="background:#FEF3C7;border-radius:10px;padding:14px;margin:20px 0;font-size:13px;color:#92400E;">
   <strong>Action required within 24 hours.</strong> If no action is taken, this ticket will be automatically escalated to the founder.
  </div>
  <div style="text-align:center;padding:20px 0;">
    <a href="${solveURL}" class="btn btn-green" style="background: #22C55E; color: #fff !important; ">✓ Mark as Resolved</a>
    <a href="${unsolvedURL}" class="btn btn-red" style="background: #EF4444; color: #fff !important; ">✗ Mark as Unsolved</a>
  </div>
  <div class="footer">GrievanceDesk · This is an automated notification. Do not reply to this email.</div>
</div>
</body></html>`;
}

function resolvedEmailHTML(ticket) {
  return `
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body { font-family: Arial, sans-serif; background: #F5F4F0; padding: 20px; }
  .card { background: #fff; border-radius: 16px; padding: 32px; max-width: 500px; margin: 0 auto; }
  .icon { font-size: 48px; text-align: center; margin-bottom: 16px; }
  h2 { text-align: center; color: #1a1a1a; margin-bottom: 8px; }
  .ticket-id { background: #F0FDF4; border-radius: 10px; padding: 12px; text-align: center; font-weight: 700; color: #166534; letter-spacing: 2px; margin: 16px 0; }
  .footer { text-align: center; font-size: 12px; color: #9CA3AF; margin-top: 24px; }
</style></head>
<body><div class="card">
  <h2>Your concern has been resolved</h2>
  <p style="text-align:center;color:#6B7280;font-size:14px;">Your concern has been reviewed and marked as resolved by <strong>${ticket.boardMember?.name}</strong>.</p>
  <div class="ticket-id">Ticket ${ticket.id} — RESOLVED</div>
  <p style="font-size:13px;color:#6B7280;line-height:1.7;">If you feel this concern was not adequately addressed, please submit a new ticket or contact your HR department.</p>
  <div class="footer">GrievanceDesk · Thank you for using our grievance system.</div>
</div></body></html>`;
}

function escalationEmailHTML(ticket, reason) {
  return `
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body { font-family: Arial, sans-serif; background: #F5F4F0; padding: 20px; }
  .card { background: #fff; border-radius: 16px; padding: 32px; max-width: 560px; margin: 0 auto; }
  .header { background: #EF4444; color: #fff; border-radius: 12px; padding: 20px 24px; margin-bottom: 24px; }
  .ticket-id { font-size: 20px; font-weight: 700; letter-spacing: 2px; }
  .row { margin-bottom: 14px; }
  .label { font-size: 11px; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.5px; }
  .value { font-size: 14px; color: #1a1a1a; font-weight: 500; }
  .footer { text-align: center; font-size: 12px; color: #9CA3AF; margin-top: 24px; }
</style></head>
<body><div class="card">
  <div class="header">
    <div style="font-size:12px;opacity:0.8;margin-bottom:4px;"> ESCALATED TICKET</div>
    <div class="ticket-id">${ticket.id}</div>
    <div style="font-size:13px;margin-top:6px;opacity:0.9;">${reason}</div>
  </div>
  <div class="row"><div class="label">Submitted by</div><div class="value">${ticket.name} (${ticket.empCode})</div></div>
  <div class="row"><div class="label">Assigned Board Member</div><div class="value">${ticket.boardMember?.name} — ${ticket.boardMember?.role}</div></div>
  <div class="row"><div class="label">Issue</div><div style="background:#F9FAFB;border-radius:8px;padding:12px;font-size:13px;color:#374151;line-height:1.6">${ticket.issue}</div></div>
  <div class="row"><div class="label">Ticket Submitted</div><div class="value">${new Date(ticket.createdAt).toLocaleString()}</div></div>
  <div class="footer">GrievanceDesk · Founder Escalation Notification</div>
</div></body></html>`;
}

// ────────────────────────────────────────────────
// API Routes
// ────────────────────────────────────────────────

// POST /api/submit — Submit a new ticket, send email to board member
app.post('/api/submit', async (req, res) => {
  const { ticket, founderEmail } = req.body;
  if (!ticket) return res.status(400).json({ error: 'Ticket data required' });

  console.log('[Submit] Received ticket:', ticket.id);
  console.log('[Submit] Founder email from request:', founderEmail);

  // Save to DB
  const db = readDB();
  db.tickets.push({ ...ticket, founderEmail });
  writeDB(db);

  // Send email to board member
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME || 'GrievanceDesk'}" <${process.env.EMAIL_USER}>`,
      to: ticket.boardMember.email,
      subject: `[GrievanceDesk] New Concern Assigned: ${ticket.id} — ${ticket.priority?.toUpperCase()} priority`,
      html: boardMemberEmailHTML(ticket),
    });
    console.log(`Notification sent to ${ticket.boardMember.email} for ticket ${ticket.id}`);
  } catch (err) {
    console.error('Email send error:', err.message);
  }

  // Schedule escalation (1 min for testing)
  const delay = 1 * 60 * 1000;
  const savedFounderEmail = founderEmail; // Capture in variable to ensure closure has it
  setTimeout(async () => {
    console.log('[Escalation Timer Triggered] Checking escalation for ticket:', ticket.id);
    const freshDB = readDB();
    const t = freshDB.tickets.find(x => x.id === ticket.id);
    if (!t) {
      console.log(`[Escalation] Ticket ${ticket.id} not found in DB.`);
      return;
    }
    console.log(`[Escalation] Ticket status: ${t.status}`);
    console.log(`[Escalation] Founder email to use: ${savedFounderEmail || t.founderEmail}`);
    if (t.status === 'pending') {
      t.status = 'escalated';
      t.updatedAt = new Date().toISOString();
      writeDB(freshDB);
      console.log(`[Escalation] Auto-escalating ticket ${ticket.id}`);
      const finalFounderEmail = savedFounderEmail || t.founderEmail;
      if (finalFounderEmail) {
        console.log(`[Escalation] Sending escalation email to founder: ${finalFounderEmail}, cc: ${t.boardMember.email}`);
        try {
          const transporter = createTransporter();
          await transporter.sendMail({
            from: `"GrievanceDesk" <${process.env.EMAIL_USER}>`,
            to: finalFounderEmail,
            cc: t.boardMember.email,
            subject: `[ESCALATED] Ticket ${ticket.id} — No response in 24 hours`,
            html: escalationEmailHTML(t, `No response from ${t.boardMember?.name} within 24 hours.`),
          });
          console.log('[Escalation] Escalation email sent successfully.');
        } catch (e) {
          console.error('[Escalation] Escalation email error:', e.message);
        }
      } else {
        console.log('[Escalation] Founder email not set (neither in request nor in DB), cannot send escalation email.');
      }
    } else {
      console.log(`[Escalation] Ticket ${ticket.id} status is not pending, no escalation needed.`);
    }
  }, delay);

  res.json({ success: true, ticketId: ticket.id });
});

// GET /api/action — Board member clicks Resolved or Unsolved from email
app.get('/api/action', async (req, res) => {
  const { ticketId, action, token } = req.query;
  if (!ticketId || !action || token !== ticketId) {
    return res.status(400).send('<h2>Invalid or expired link.</h2>');
  }

  const db = readDB();
  const ticket = db.tickets.find(t => t.id === ticketId);
  if (!ticket) return res.status(404).send('<h2>Ticket not found.</h2>');
  if (ticket.status !== 'pending') {
    return res.send(`<h2>Ticket ${ticketId} has already been marked as <strong>${ticket.status}</strong>.</h2>`);
  }

  ticket.status = action === 'resolved' ? 'resolved' : 'unsolved';
  ticket.updatedAt = new Date().toISOString();
  writeDB(db);

  try {
    const transporter = createTransporter();
    if (action === 'resolved') {
      // Notify employee
      await transporter.sendMail({
        from: `"GrievanceDesk" <${process.env.EMAIL_USER}>`,
        to: ticket.email,
        subject: `Your concern ${ticketId} has been resolved`,
        html: resolvedEmailHTML(ticket),
      });
      // Notify founder
      if (ticket.founderEmail) {
        await transporter.sendMail({
          from: `"GrievanceDesk" <${process.env.EMAIL_USER}>`,
          to: ticket.founderEmail,
          subject: `[Resolved] Ticket ${ticketId} marked resolved by ${ticket.boardMember?.name}`,
          html: escalationEmailHTML(ticket, `Ticket resolved by ${ticket.boardMember?.name}.`),
        });
      }
    } else {
      // Unsolved — notify founder + board member
      const recipients = [ticket.founderEmail, ticket.boardMember?.email].filter(Boolean).join(',');
      if (recipients) {
        await transporter.sendMail({
          from: `"GrievanceDesk" <${process.env.EMAIL_USER}>`,
          to: recipients,
          subject: `[UNSOLVED] Ticket ${ticketId} marked unsolved by ${ticket.boardMember?.name}`,
          html: escalationEmailHTML(ticket, `Ticket marked as UNSOLVED by ${ticket.boardMember?.name}.`),
        });
      }
    }
  } catch (err) {
    console.error('Action email error:', err.message);
  }

  const emoji = action === 'resolved' ? '✅' : '❌';
  res.send(`
    <html><body style="font-family:Arial;text-align:center;padding:60px;background:#F5F4F0;">
      <div style="background:#fff;border-radius:16px;padding:40px;max-width:400px;margin:0 auto">
        <div style="font-size:56px">${emoji}</div>
        <h2>Ticket ${ticketId}</h2>
        <p>Successfully marked as <strong>${ticket.status.toUpperCase()}</strong>.</p>
        <p style="color:#9CA3AF;font-size:13px">Relevant parties have been notified.</p>
      </div>
    </body></html>
  `);
});

// GET /api/tickets — Get all tickets (for frontend sync if needed)
app.get('/api/tickets', (req, res) => {
  const db = readDB();
  res.json(db.tickets);
});

// GET /api/tickets/:id — Get a single ticket by ID
app.get('/api/tickets/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const ticket = db.tickets.find(t => t.id === id.toUpperCase());
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }
  res.json(ticket);
});

app.listen(PORT, () => {
  console.log(`\n🚀 GrievanceDesk backend running on http://localhost:${PORT}`);
  console.log(`📧 Email: ${process.env.EMAIL_USER || 'NOT CONFIGURED'}`);
  console.log(`🌐 Frontend: ${FRONTEND_URL}\n`);
});
